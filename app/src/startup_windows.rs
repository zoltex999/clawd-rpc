use crate::settings::failure;
use crate::windows::wide;
use serde_json::Value;
use std::ffi::{OsString, c_void};
use std::io::Error;
use std::ptr::null_mut;

const CURRENT_USER: isize = 0x8000_0001_u32 as i32 as isize;
const RUN: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
const NAME: &str = "Clawd RPC";
const TEXT: u32 = 1;
const ONLY_TEXT: u32 = 2;
const MAX_TEXT: usize = 1024;

#[link(name = "advapi32")]
unsafe extern "system" {
    fn RegGetValueW(
        root: isize,
        key: *const u16,
        name: *const u16,
        flags: u32,
        kind: *mut u32,
        data: *mut c_void,
        size: *mut u32,
    ) -> i32;
    fn RegSetKeyValueW(
        root: isize,
        key: *const u16,
        name: *const u16,
        kind: u32,
        data: *const c_void,
        size: u32,
    ) -> i32;
    fn RegDeleteKeyValueW(root: isize, key: *const u16, name: *const u16) -> i32;
}

fn command() -> Vec<u16> {
    let program = std::env::current_exe().unwrap_or_default();
    let mut text = OsString::from("\"");
    text.push(program);
    text.push("\"");
    wide(text)
}

fn saved(name: &str) -> Option<Vec<u16>> {
    let mut text = vec![0_u16; MAX_TEXT];
    let mut size = (MAX_TEXT * 2) as u32;
    let status = unsafe {
        RegGetValueW(
            CURRENT_USER,
            wide(RUN).as_ptr(),
            wide(name).as_ptr(),
            ONLY_TEXT,
            null_mut(),
            text.as_mut_ptr().cast(),
            &mut size,
        )
    };
    text.truncate(size as usize / 2);
    (status == 0).then_some(text)
}

fn save(name: &str, enabled: bool) -> Result<(), Value> {
    if enabled == (saved(name) == Some(command())) {
        return Ok(());
    }
    let (key, value, text) = (wide(RUN), wide(name), command());
    let status = unsafe {
        if enabled {
            let size = (text.len() * 2) as u32;
            RegSetKeyValueW(
                CURRENT_USER,
                key.as_ptr(),
                value.as_ptr(),
                TEXT,
                text.as_ptr().cast(),
                size,
            )
        } else {
            RegDeleteKeyValueW(CURRENT_USER, key.as_ptr(), value.as_ptr())
        }
    };
    if status == 0 {
        return Ok(());
    }
    Err(failure("startupFailed", Error::from_raw_os_error(status)))
}

pub fn is_enabled() -> bool {
    saved(NAME) == Some(command())
}

pub fn set(enabled: bool) -> Result<(), Value> {
    save(NAME, enabled)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn startup_is_written_then_removed() {
        let name = format!("Clawd RPC test {}", std::process::id());
        assert_eq!(saved(&name), None);
        save(&name, true).unwrap();
        save(&name, true).unwrap();
        assert_eq!(saved(&name), Some(command()));
        save(&name, false).unwrap();
        save(&name, false).unwrap();
        assert_eq!(saved(&name), None);
    }
}
