use serde_json::{Map, Value};
use std::ffi::c_void;
use std::fs::{self, File};
use std::io::Read;
use std::path::{Path, PathBuf};
use std::ptr::null_mut;

const APPS: [&str; 3] = ["discord", "discordcanary", "discordptb"];
const ICONS: [(&str, &str); 3] = [
    ("playing", "GameControllerIcon"),
    ("listening", "MusicIcon"),
    ("watching", "TvIcon"),
];
const LARGEST: usize = 10;
const HEADER: usize = 24;
const MAX_KEY: usize = 4096;
const MAX_SCRIPT: usize = 64 << 20;
const MAX_COMPONENT: usize = 1000;
const BROTLI: u32 = 0xB02;

#[link(name = "compression")]
unsafe extern "C" {
    fn compression_decode_buffer(
        output: *mut u8,
        output_size: usize,
        input: *const u8,
        input_size: usize,
        scratch: *mut c_void,
        algorithm: u32,
    ) -> usize;
}

fn unpack(input: &[u8]) -> String {
    let mut output = vec![0; MAX_SCRIPT];
    let length = unsafe {
        compression_decode_buffer(
            output.as_mut_ptr(),
            output.len(),
            input.as_ptr(),
            input.len(),
            null_mut(),
            BROTLI,
        )
    };
    String::from_utf8_lossy(&output[..length]).into_owned()
}

fn read_script(entry: &Path) -> Option<String> {
    let mut file = File::open(entry).ok()?;
    let mut header = [0; HEADER];
    file.read_exact(&mut header).ok()?;
    let length = u32::from_le_bytes(header[12..16].try_into().ok()?) as usize;
    if length > MAX_KEY {
        return None;
    }
    let mut key = vec![0; length];
    file.read_exact(&mut key).ok()?;
    let url = String::from_utf8(key).ok()?;
    if !url.contains("discord.com/assets/") || !url.ends_with(".js") {
        return None;
    }
    let mut packed = Vec::new();
    file.read_to_end(&mut packed).ok()?;
    Some(unpack(&packed))
}

fn find_drawing(script: &str, name: &str) -> Option<String> {
    let (_, component) = script.split_once(&format!("{{{name}:"))?;
    let (code, drawing) = component.split_once(",d:\"")?;
    let (path, _) = drawing.split_once('"')?;
    let is_path = path.starts_with('M')
        && path
            .chars()
            .all(|letter| letter.is_ascii_alphanumeric() || " .,-".contains(letter));
    (is_path && code.len() < MAX_COMPONENT).then(|| path.into())
}

fn list_largest_first(cache: &Path) -> Vec<PathBuf> {
    let mut entries: Vec<_> = fs::read_dir(cache)
        .into_iter()
        .flatten()
        .flatten()
        .filter_map(|entry| Some((entry.metadata().ok()?.len(), entry.path())))
        .collect();
    entries.sort_by(|a, b| b.cmp(a));
    entries.into_iter().map(|(_, path)| path).collect()
}

pub fn icons(library: &Path) -> Option<Map<String, Value>> {
    APPS.iter().find_map(|app| {
        list_largest_first(&library.join(app).join("Cache/Cache_Data"))
            .iter()
            .filter_map(|entry| read_script(entry))
            .take(LARGEST)
            .find_map(|script| {
                ICONS
                    .iter()
                    .map(|(activity, name)| {
                        Some((activity.to_string(), find_drawing(&script, name)?.into()))
                    })
                    .collect()
            })
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    unsafe extern "C" {
        fn compression_encode_buffer(
            output: *mut u8,
            output_size: usize,
            input: *const u8,
            input_size: usize,
            scratch: *mut c_void,
            algorithm: u32,
        ) -> usize;
    }

    const SCRIPT_URL: &str = "1/0/https://canary.discord.com/assets/web.0123.js";

    fn component(name: &str, path: &str) -> String {
        format!(
            "n.d(t,{{}},{{{name}:function(e){{return(0,i.jsx)(\"path\",{{fill:o,d:\"{path}\"}})}}}})"
        )
    }

    fn library(test: &str, app: &str, key: &str, script: &str) -> PathBuf {
        let library = std::env::temp_dir().join(format!("clawd-{test}-{}", std::process::id()));
        let cache = library.join(app).join("Cache/Cache_Data");
        fs::create_dir_all(&cache).unwrap();
        let mut packed = vec![0; script.len() + 1024];
        let length = unsafe {
            compression_encode_buffer(
                packed.as_mut_ptr(),
                packed.len(),
                script.as_ptr(),
                script.len(),
                null_mut(),
                BROTLI,
            )
        };
        assert!(length > 0);
        let mut entry = vec![0; HEADER];
        entry[12..16].copy_from_slice(&(key.len() as u32).to_le_bytes());
        entry.extend(key.as_bytes());
        entry.extend(&packed[..length]);
        entry.extend(b"HTTP/1.1 200 content-encoding:br");
        fs::write(cache.join("0123_0"), entry).unwrap();
        fs::write(cache.join("short_0"), "x").unwrap();
        library
    }

    fn all(path: &str) -> String {
        ["GameControllerIcon", "MusicIcon", "TvIcon"]
            .map(|name| component(name, path))
            .join(",")
    }

    fn read(library: PathBuf) -> Option<Value> {
        let found = icons(&library).map(Value::from);
        fs::remove_dir_all(library).unwrap();
        found
    }

    #[test]
    fn icons_come_from_the_scripts_kept_by_discord() {
        let script = [
            component("MusicSlashIcon", "M9 9Z"),
            component("GameControllerIcon", "M1 1Z"),
            component("MusicIcon", "M2 2a.5.5 0 0 1-1,1Z"),
            component("TvIcon", "M3 3Z"),
        ]
        .join(",");
        assert_eq!(
            read(library("icons", "discordcanary", SCRIPT_URL, &script)),
            Some(
                json!({ "playing": "M1 1Z", "listening": "M2 2a.5.5 0 0 1-1,1Z", "watching": "M3 3Z" })
            )
        );
    }

    #[test]
    fn other_cached_files_are_ignored() {
        let page = "1/0/https://canary.discord.com/api/v9/users/@me";
        assert_eq!(read(library("page", "discord", page, &all("M1 1Z"))), None);
        let other = "1/0/https://example.com/assets/web.js";
        assert_eq!(
            read(library("other", "discord", other, &all("M1 1Z"))),
            None
        );
    }

    #[test]
    fn a_missing_or_odd_icon_is_refused() {
        let missing = component("TvIcon", "M1 1Z");
        assert_eq!(
            read(library("missing", "discord", SCRIPT_URL, &missing)),
            None
        );
        assert_eq!(
            read(library("odd", "discord", SCRIPT_URL, &all("M1<b>"))),
            None
        );
        assert_eq!(icons(Path::new("/nonexistent")), None);
    }
}
