use serde_json::Value;
use std::fs;
use std::io::{self, ErrorKind, Write};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

const PAYLOAD: &[u8] = include_bytes!("../target/payload.tar.gz");
const APPLICATION_ID: &str = "1586716656032419972";
const APP: &str = match std::env::consts::OS.as_bytes() {
    b"windows" => "Clawd RPC.exe",
    b"linux" => "clawd-rpc",
    _ => "Clawd RPC.app",
};
const NODE: &str = if cfg!(windows) { "node.exe" } else { "node" };

#[derive(Debug)]
pub enum Failure {
    IsOpen,
    Other(String),
}

impl From<io::Error> for Failure {
    fn from(error: io::Error) -> Self {
        Self::Other(error.to_string())
    }
}

struct Staging(PathBuf);

impl Drop for Staging {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

pub struct Setup {
    home: PathBuf,
    apps: PathBuf,
}

impl Setup {
    pub fn new(home: PathBuf) -> Self {
        let apps = if cfg!(windows) {
            home.join("AppData/Local/Programs/Clawd RPC")
        } else if cfg!(target_os = "linux") {
            home.join(".local/share")
        } else if can_write(Path::new("/Applications")) {
            PathBuf::from("/Applications")
        } else {
            home.join("Applications")
        };
        Self { home, apps }
    }

    fn app(&self) -> PathBuf {
        self.apps.join(APP)
    }

    pub fn open(&self) -> io::Result<()> {
        let mut command = match std::env::consts::OS {
            "windows" => Command::new(self.app()),
            "linux" => Command::new(self.app().join("clawd-rpc")),
            _ => {
                let mut open = Command::new("/usr/bin/open");
                open.arg(self.app());
                open
            }
        };
        command.spawn().map(drop)
    }

    pub fn run(&self, language: &str, tell: impl Fn(&str)) -> Result<(), Failure> {
        if is_open(&self.app()) {
            return Err(Failure::IsOpen);
        }
        tell("installerFiles");
        let runtime = self.home.join(".clawd-rp");
        create_private(&runtime)?;
        let staging = Staging(runtime.join(format!("installer-{}", std::process::id())));
        create_private(&staging.0)?;
        unpack(&staging.0)?;
        let node = keep_node(&staging.0, &runtime)?;

        tell("installerClaude");
        self.install_tool(&node, &staging.0.join("tool"), language)?;

        tell("installerApp");
        fs::create_dir_all(&self.apps)?;
        replace(&staging.0.join(APP), &self.app(), &staging.0.join("old"))?;
        #[cfg(windows)]
        self.add_to_start_menu()?;
        #[cfg(target_os = "linux")]
        self.add_to_app_menu()?;
        Ok(())
    }

    fn install_tool(&self, node: &Path, tool: &Path, language: &str) -> Result<(), Failure> {
        let config = fs::read_to_string(self.home.join(".clawd-rp/config.json"));
        let is_known = config
            .ok()
            .and_then(|text| serde_json::from_str::<Value>(&text).ok())
            .is_some_and(|config| config["applicationId"].is_string());
        let mut command = quiet(node);
        command
            .arg(tool.join("bin/clawd-rp.js"))
            .arg("install")
            .current_dir(&self.home)
            .env(
                if cfg!(windows) { "USERPROFILE" } else { "HOME" },
                &self.home,
            )
            .env("CLAWD_RP_LANGUAGE", language)
            .env("PATH", self.path()?);
        if !is_known {
            command.args(["--app-id", APPLICATION_ID]);
        }
        finish(command.stdin(Stdio::null()).output()?)
    }

    fn path(&self) -> Result<std::ffi::OsString, Failure> {
        let current = std::env::var_os("PATH").unwrap_or_default();
        let mut folders: Vec<PathBuf> = std::env::split_paths(&current).collect();
        folders.push(self.home.join(".local/bin"));
        if cfg!(unix) {
            folders.extend(["/opt/homebrew/bin", "/usr/local/bin"].map(PathBuf::from));
        }
        std::env::join_paths(folders).map_err(|error| Failure::Other(error.to_string()))
    }

    #[cfg(target_os = "linux")]
    fn add_to_app_menu(&self) -> io::Result<()> {
        let entry = crate::desktop::menu_entry(&self.home);
        fs::create_dir_all(entry.with_file_name(""))?;
        fs::write(entry, crate::desktop::entry(&self.home))
    }

    #[cfg(windows)]
    fn add_to_start_menu(&self) -> Result<(), Failure> {
        const SCRIPT: &str = "$ErrorActionPreference = 'Stop'; \
            $link = (New-Object -ComObject WScript.Shell).CreateShortcut($env:CLAWD_LINK); \
            $link.TargetPath = $env:CLAWD_APP; $link.Save()";
        let menu = self
            .home
            .join("AppData/Roaming/Microsoft/Windows/Start Menu/Programs");
        fs::create_dir_all(&menu)?;
        let mut command = quiet(&system("WindowsPowerShell/v1.0/powershell.exe"));
        command
            .args(["-NoProfile", "-NonInteractive", "-Command", SCRIPT])
            .env("CLAWD_LINK", native(&menu.join("Clawd RPC.lnk")))
            .env("CLAWD_APP", native(&self.app()));
        finish(command.stdin(Stdio::null()).output()?)
    }
}

#[cfg(windows)]
fn native(path: &Path) -> String {
    path.display().to_string().replace('/', "\\")
}

#[cfg(windows)]
pub fn system(file: &str) -> PathBuf {
    let root = std::env::var_os("SystemRoot").unwrap_or_else(|| "C:\\Windows".into());
    PathBuf::from(root).join("System32").join(file)
}

fn quiet(program: &Path) -> Command {
    let mut command = Command::new(program);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const NO_WINDOW: u32 = 0x0800_0000;
        command.creation_flags(NO_WINDOW);
    }
    command.stdout(Stdio::piped()).stderr(Stdio::piped());
    command
}

fn finish(output: std::process::Output) -> Result<(), Failure> {
    if output.status.success() {
        return Ok(());
    }
    let text = String::from_utf8_lossy(&output.stderr).trim().to_string();
    let is_empty = text.is_empty();
    Err(Failure::Other(if is_empty {
        output.status.to_string()
    } else {
        text
    }))
}

fn can_write(folder: &Path) -> bool {
    let trial = folder.join(format!(".clawd-rpc-{}", std::process::id()));
    fs::create_dir(&trial).is_ok() && fs::remove_dir(&trial).is_ok()
}

fn create_private(folder: &Path) -> io::Result<()> {
    let mut builder = fs::DirBuilder::new();
    builder.recursive(true);
    #[cfg(unix)]
    std::os::unix::fs::DirBuilderExt::mode(&mut builder, 0o700);
    builder.create(folder)
}

#[cfg(windows)]
fn is_open(app: &Path) -> bool {
    const SHARING_VIOLATION: i32 = 32;
    let error = fs::OpenOptions::new().write(true).open(app).err();
    error.and_then(|error| error.raw_os_error()) == Some(SHARING_VIOLATION)
}

#[cfg(unix)]
fn is_open(app: &Path) -> bool {
    let program = app.join(if cfg!(target_os = "macos") {
        "Contents/MacOS/clawd"
    } else {
        "clawd-rpc"
    });
    Command::new("/usr/bin/pgrep")
        .arg("-fx")
        .arg(program)
        .stdout(Stdio::null())
        .status()
        .is_ok_and(|status| status.success())
}

fn unpack(folder: &Path) -> Result<(), Failure> {
    #[cfg(windows)]
    let program = system("tar.exe");
    #[cfg(unix)]
    let program = PathBuf::from("/usr/bin/tar");
    let mut tar = quiet(&program)
        .args(["-xzf", "-"])
        .current_dir(folder)
        .stdin(Stdio::piped())
        .spawn()?;
    let written = tar.stdin.take().map(|mut input| input.write_all(PAYLOAD));
    finish(tar.wait_with_output()?)?;
    Ok(written.unwrap_or(Ok(()))?)
}

fn keep_node(staging: &Path, runtime: &Path) -> io::Result<PathBuf> {
    let folder = fs::read_dir(staging)?
        .flatten()
        .find(|entry| entry.file_name().to_string_lossy().starts_with("node-"))
        .ok_or(ErrorKind::NotFound)?;
    let kept = runtime.join(folder.file_name());
    if !kept.join(NODE).exists() {
        fs::rename(folder.path(), &kept)?;
    }
    Ok(kept.join(NODE))
}

fn replace(new: &Path, target: &Path, old: &Path) -> io::Result<()> {
    let had_one = target.exists();
    if had_one {
        fs::rename(target, old)?;
    }
    fs::rename(new, target).inspect_err(|_| {
        if had_one {
            let _ = fs::rename(old, target);
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;

    #[test]
    fn installs_everything_then_updates_without_losing_settings() {
        let base = std::env::temp_dir().join(format!("clawd-setup-{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);
        let home = base.join("Zoé");
        fs::create_dir_all(&home).unwrap();
        let home = fs::canonicalize(&home).unwrap();
        let home = PathBuf::from(home.to_string_lossy().trim_start_matches(r"\\?\"));
        let apps = home.join("Programmes");
        let link = home.join("commandes/clawd-rp.cmd");
        unsafe { std::env::set_var("CLAWD_RP_LINK", &link) };
        let setup = Setup {
            home: home.clone(),
            apps,
        };
        let steps = RefCell::new(Vec::new());
        let run = || setup.run("de", |step| steps.borrow_mut().push(step.to_string()));
        let read = |file: &str| -> Value {
            serde_json::from_str(&fs::read_to_string(home.join(file)).unwrap()).unwrap()
        };

        run().unwrap();
        assert_eq!(
            *steps.borrow(),
            ["installerFiles", "installerClaude", "installerApp"]
        );
        assert!(setup.app().exists());
        assert_eq!(
            read(".clawd-rp/config.json")["applicationId"],
            APPLICATION_ID
        );
        assert_eq!(read(".clawd-rp/config.json")["language"], "de");
        let settings = read(".claude/settings.json");
        let hook = &settings["hooks"]["Stop"][0]["hooks"][0];
        let node = Path::new(hook["command"].as_str().unwrap());
        assert!(node.starts_with(home.join(".clawd-rp")), "{hook}");
        let answer = Command::new(node)
            .arg(hook["args"][0].as_str().unwrap())
            .stdin(Stdio::null())
            .output()
            .unwrap();
        assert!(answer.status.success(), "{answer:?}");
        let help = Command::new(&link)
            .env(if cfg!(windows) { "USERPROFILE" } else { "HOME" }, &home)
            .output()
            .unwrap();
        assert!(String::from_utf8_lossy(&help.stdout).contains("clawd-rp install"));
        if cfg!(windows) {
            let menu = "AppData/Roaming/Microsoft/Windows/Start Menu/Programs/Clawd RPC.lnk";
            assert!(home.join(menu).exists());
        }
        if cfg!(target_os = "linux") {
            assert!(setup.app().join("clawd-rpc").exists());
            assert!(setup.app().join("icon.png").exists());
            let menu = home.join(".local/share/applications/clawd-rpc.desktop");
            assert!(menu.exists());
        }

        let mine = r#"{"applicationId":"123456789012345678","gif":"jade"}"#;
        fs::write(home.join(".clawd-rp/config.json"), mine).unwrap();
        run().unwrap();
        assert_eq!(
            read(".clawd-rp/config.json")["applicationId"],
            "123456789012345678"
        );
        assert_eq!(read(".clawd-rp/config.json")["gif"], "jade");
        assert_eq!(read(".claude/settings.json"), settings);

        fs::write(home.join(".claude/settings.json"), "{ cassé").unwrap();
        assert!(
            matches!(run(), Err(Failure::Other(text)) if text.contains("settings.json")),
            "réglages abîmés"
        );
        let kept = fs::read_to_string(home.join(".claude/settings.json")).unwrap();
        assert_eq!(kept, "{ cassé");
        let left = fs::read_dir(home.join(".clawd-rp")).unwrap().flatten();
        assert!(
            left.map(|entry| entry.file_name())
                .all(|name| !name.to_string_lossy().starts_with("installer-"))
        );
        fs::remove_dir_all(&base).unwrap();
    }
}
