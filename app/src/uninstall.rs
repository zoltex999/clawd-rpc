use crate::settings::failure;
use serde_json::Value;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::thread::sleep;
use std::time::Duration;

const TRIES: usize = 30;
const PAUSE: Duration = Duration::from_millis(150);

fn refused(detail: impl std::fmt::Display) -> Value {
    failure("uninstallFailed", detail)
}

fn quiet(program: &str) -> Command {
    let mut command = Command::new(program);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const NO_WINDOW: u32 = 0x0800_0000;
        command.creation_flags(NO_WINDOW);
    }
    command.stdin(Stdio::null());
    command
}

fn remove_tool(home: &Path) -> Result<(), Value> {
    let script = home.join(".clawd-rp/app/bin/clawd-rp.js");
    if !script.exists() {
        return Ok(());
    }
    let text = fs::read_to_string(&script).map_err(refused)?;
    let node = text.lines().next().and_then(|line| line.strip_prefix("#!"));
    let output = quiet(node.ok_or_else(|| refused(script.display()))?)
        .arg(&script)
        .arg("uninstall")
        .current_dir(home)
        .env(if cfg!(windows) { "USERPROFILE" } else { "HOME" }, home)
        .output()
        .map_err(refused)?;
    if output.status.success() {
        return Ok(());
    }
    Err(refused(String::from_utf8_lossy(&output.stderr).trim()))
}

fn remove_folder(folder: &Path) -> io::Result<()> {
    for _ in 1..TRIES {
        if fs::remove_dir_all(folder).is_ok() {
            return Ok(());
        }
        sleep(PAUSE);
    }
    fs::remove_dir_all(folder)
}

fn remove_node(home: &Path) -> Result<(), Value> {
    let entries = fs::read_dir(home.join(".clawd-rp")).into_iter().flatten();
    for entry in entries.flatten() {
        if entry.file_name().to_string_lossy().starts_with("node-") {
            remove_folder(&entry.path()).map_err(refused)?;
        }
    }
    Ok(())
}

#[cfg(target_os = "macos")]
fn remove_app(_: &Path, program: &Path) -> io::Result<()> {
    let bundle = program.ancestors().nth(3).filter(|bundle| {
        bundle.extension().is_some_and(|kind| kind == "app")
            && bundle.join("Contents/MacOS/clawd") == program
    });
    bundle.map_or(Ok(()), fs::remove_dir_all)
}

#[cfg(target_os = "linux")]
fn remove_app(home: &Path, program: &Path) -> io::Result<()> {
    let folder = crate::desktop::folder(home);
    if program.parent() != Some(&folder) {
        return Ok(());
    }
    let _ = fs::remove_file(crate::desktop::menu_entry(home));
    let _ = fs::remove_dir_all(crate::desktop::cache(home));
    fs::remove_dir_all(folder)
}

#[cfg(windows)]
fn remove_app(home: &Path, program: &Path) -> io::Result<()> {
    let menu = "AppData/Roaming/Microsoft/Windows/Start Menu/Programs/Clawd RPC.lnk";
    let _ = fs::remove_file(home.join(menu));
    remove_after(std::process::id(), home, program).map(drop)
}

#[cfg(windows)]
fn remove_after(pid: u32, home: &Path, program: &Path) -> io::Result<std::process::Child> {
    const SCRIPT: &str = "$ErrorActionPreference = 'SilentlyContinue'; \
        Wait-Process -Id $env:CLAWD_PID; \
        foreach ($try in 1..40) { \
        Remove-Item -LiteralPath $env:CLAWD_APP -Force; \
        Remove-Item -LiteralPath $env:CLAWD_DATA -Recurse -Force; \
        if (-not ((Test-Path -LiteralPath $env:CLAWD_APP) -or (Test-Path -LiteralPath $env:CLAWD_DATA))) { break } \
        Start-Sleep -Milliseconds 250 }; \
        [IO.Directory]::Delete($env:CLAWD_FOLDER)";
    let root = std::env::var("SystemRoot").unwrap_or_else(|_| r"C:\Windows".into());
    let native = |path: &Path| path.display().to_string().replace('/', "\\");
    let local = home.join("AppData/Local");
    quiet(&format!(
        r"{root}\System32\WindowsPowerShell\v1.0\powershell.exe"
    ))
    .args(["-NoProfile", "-NonInteractive", "-Command", SCRIPT])
    .current_dir(home)
    .env("CLAWD_PID", pid.to_string())
    .env("CLAWD_APP", native(program))
    .env("CLAWD_DATA", native(&local.join("Clawd RPC")))
    .env("CLAWD_FOLDER", native(&local.join("Programs/Clawd RPC")))
    .stdout(Stdio::null())
    .stderr(Stdio::null())
    .spawn()
}

pub fn run(home: &Path, program: &Path, forget_startup: impl Fn()) -> Result<(), Value> {
    remove_tool(home)?;
    remove_node(home)?;
    forget_startup();
    remove_app(home, program).map_err(|error| refused(format!("{} ({error})", program.display())))
}

pub fn program() -> PathBuf {
    std::env::current_exe().unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Sandbox(PathBuf);

    impl Drop for Sandbox {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    fn sandbox(name: &str) -> Sandbox {
        let base = std::env::temp_dir().join(format!("clawd-remove-{}-{name}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        fs::create_dir_all(base.join("Zoé")).unwrap();
        let home = fs::canonicalize(base.join("Zoé")).unwrap();
        Sandbox(home.to_string_lossy().trim_start_matches(r"\\?\").into())
    }

    fn put(file: PathBuf, text: &str) -> PathBuf {
        fs::create_dir_all(file.parent().unwrap()).unwrap();
        fs::write(&file, text).unwrap();
        file
    }

    #[test]
    fn the_tool_goes_except_the_settings_and_other_hooks() {
        let home = sandbox("tool");
        let home = &home.0;
        let settings = put(
            home.join(".claude/settings.json"),
            r#"{"hooks":{"Stop":[{"hooks":[{"type":"command","command":"autre"}]}]}}"#,
        );
        let link = home.join("commandes/clawd-rp.cmd");
        unsafe { std::env::set_var("CLAWD_RP_LINK", &link) };
        let own = put(home.join(".clawd-rp/node-1/node.exe"), "");
        let mut node = PathBuf::from("node");
        if cfg!(windows) {
            let found = quiet("node").args(["-p", "process.execPath"]).output();
            let found = String::from_utf8(found.unwrap().stdout).unwrap();
            fs::copy(found.trim(), &own).unwrap();
            node = own;
        }
        let tool = Path::new(env!("CARGO_MANIFEST_DIR")).join("../bin/clawd-rp.js");
        let installed = Command::new(node)
            .arg(tool)
            .args(["install", "--app-id", "123456789012345678"])
            .env(if cfg!(windows) { "USERPROFILE" } else { "HOME" }, home)
            .output()
            .unwrap();
        assert!(installed.status.success(), "{installed:?}");
        assert!(fs::read_to_string(&settings).unwrap().contains(".clawd-rp"));
        assert!(fs::symlink_metadata(&link).is_ok());

        remove_tool(home).unwrap();
        remove_node(home).unwrap();
        let text = fs::read_to_string(&settings).unwrap();
        assert!(text.contains("autre") && !text.contains(".clawd-rp"));
        assert!(fs::symlink_metadata(link).is_err());
        assert!(!home.join(".clawd-rp/app").exists());
        assert!(!home.join(".clawd-rp/node-1").exists());
        assert!(home.join(".clawd-rp/config.json").exists());
        remove_tool(home).unwrap();
        remove_node(home).unwrap();
    }

    #[cfg(target_os = "macos")]
    #[test]
    fn only_this_app_is_removed() {
        let home = sandbox("app");
        let home = &home.0;
        let bundle = home.join("Clawd RPC.app");
        let program = put(bundle.join("Contents/MacOS/clawd"), "");
        let other = put(home.join("Autre.app/Contents/MacOS/autre"), "");
        let calls = std::cell::Cell::new(0);
        let forget = || calls.set(calls.get() + 1);
        run(home, &program, forget).unwrap();
        assert!(!bundle.exists());
        run(home, &other, forget).unwrap();
        assert!(other.exists());
        assert_eq!(calls.get(), 2);
        let error = run(home, &program, forget).unwrap_err();
        assert!(error["detail"].as_str().unwrap().contains("Clawd RPC.app"));
    }

    #[cfg(target_os = "linux")]
    #[test]
    fn the_app_goes_with_its_menu_entry() {
        let home = sandbox("app");
        let home = &home.0;
        let folder = crate::desktop::folder(home);
        let program = put(folder.join("clawd-rpc"), "");
        let entry = put(crate::desktop::menu_entry(home), "");
        let neighbour = put(home.join(".local/share/applications/autre.desktop"), "");
        run(home, &home.join("ailleurs/clawd-rpc"), || ()).unwrap();
        assert!(program.exists() && entry.exists());
        run(home, &program, || ()).unwrap();
        assert!(!folder.exists() && !entry.exists());
        assert!(neighbour.exists());
        assert!(run(home, &program, || ()).is_err());
    }

    #[test]
    fn a_tool_that_refuses_keeps_the_app() {
        let home = sandbox("refused");
        let home = &home.0;
        put(
            home.join(".clawd-rp/app/bin/clawd-rp.js"),
            "sans interpréteur",
        );
        let program = put(home.join("Clawd RPC.app/Contents/MacOS/clawd"), "");
        assert_eq!(
            run(home, &program, || panic!("trop tôt")).unwrap_err()["text"],
            "uninstallFailed"
        );
        assert!(program.exists());
    }

    #[cfg(windows)]
    #[test]
    fn the_app_is_removed_once_it_is_closed() {
        let home = sandbox("closed");
        let home = &home.0;
        let folder = home.join("AppData/Local/Programs/Clawd RPC");
        let program = put(folder.join("Clawd RPC.exe"), "");
        let data = home.join("AppData/Local/Clawd RPC");
        put(data.join("EBWebView/x"), "");
        let neighbour = put(home.join("AppData/Local/Programs/Autre/a.exe"), "");
        let mut open = quiet("ping")
            .args(["-n", "4", "127.0.0.1"])
            .stdout(Stdio::null())
            .spawn()
            .unwrap();
        let mut cleaner = remove_after(open.id(), home, &program).unwrap();
        sleep(Duration::from_secs(1));
        assert!(program.exists());
        open.wait().unwrap();
        cleaner.wait().unwrap();
        assert!(!folder.exists());
        assert!(!data.exists());
        assert!(neighbour.exists());
    }
}
