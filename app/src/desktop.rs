use std::path::{Path, PathBuf};

pub fn folder(home: &Path) -> PathBuf {
    home.join(".local/share/clawd-rpc")
}

pub fn cache(home: &Path) -> PathBuf {
    home.join(".cache/clawd-rpc")
}

pub fn menu_entry(home: &Path) -> PathBuf {
    home.join(".local/share/applications/clawd-rpc.desktop")
}

fn quote(path: &Path) -> String {
    let mut text = String::new();
    for letter in path.to_string_lossy().chars() {
        match letter {
            '"' | '`' | '$' => text.extend(["\\\\", &letter.to_string()]),
            '\\' => text.push_str(r"\\\\"),
            '%' => text.push_str("%%"),
            _ => text.push(letter),
        }
    }
    format!("\"{text}\"")
}

pub fn entry(home: &Path) -> String {
    let folder = folder(home);
    let program = quote(&folder.join("clawd-rpc"));
    let icon = folder.join("icon.png").display().to_string();
    let icon = icon.replace('\\', r"\\");
    format!(
        "[Desktop Entry]\nType=Application\nName=Clawd RPC\nExec={program}\nIcon={icon}\n\
         Categories=Development;\nStartupWMClass=clawd-rpc\n"
    )
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn special_letters_of_a_path_are_escaped() {
        assert_eq!(quote(Path::new("/home/zoé/a b")), "\"/home/zoé/a b\"");
        assert_eq!(quote(Path::new("/h/100%$x")), r#""/h/100%%\\$x""#);
        assert_eq!(quote(Path::new(r"/h/a\b")), r#""/h/a\\\\b""#);
    }
}
