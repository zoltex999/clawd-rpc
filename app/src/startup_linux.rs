use crate::desktop::entry;
use crate::settings::failure;
use serde_json::Value;
use std::fs;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

fn home() -> PathBuf {
    std::env::home_dir().unwrap_or_default()
}

fn file(home: &Path) -> PathBuf {
    home.join(".config/autostart/clawd-rpc.desktop")
}

fn is_saved(home: &Path) -> bool {
    fs::read_to_string(file(home)).is_ok_and(|text| text == entry(home))
}

fn save(home: &Path, enabled: bool) -> Result<(), Value> {
    let file = file(home);
    let result = if enabled {
        fs::create_dir_all(file.with_file_name("")).and_then(|()| fs::write(&file, entry(home)))
    } else {
        fs::remove_file(&file).or_else(|error| match error.kind() {
            ErrorKind::NotFound => Ok(()),
            _ => Err(error),
        })
    };
    result.map_err(|error| failure("startupFailed", error))
}

pub fn is_enabled() -> bool {
    is_saved(&home())
}

pub fn set(enabled: bool) -> Result<(), Value> {
    save(&home(), enabled)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn startup_is_written_then_removed() {
        let home = std::env::temp_dir().join(format!("clawd-startup-{}", std::process::id()));
        assert!(!is_saved(&home));
        save(&home, true).unwrap();
        save(&home, true).unwrap();
        assert!(is_saved(&home));
        save(&home, false).unwrap();
        save(&home, false).unwrap();
        assert!(!is_saved(&home));
        fs::remove_dir_all(home).unwrap();
    }
}
