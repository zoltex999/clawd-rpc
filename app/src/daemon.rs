use serde_json::{Value, json};
use std::io::{self, BufRead, BufReader, Read, Write};
use std::path::{Path, PathBuf};
use std::sync::mpsc::channel;
use std::thread;
use std::time::Duration;

const TIMEOUT: Duration = Duration::from_secs(2);
#[cfg(windows)]
const IDENTIFICATION: u32 = 0x10000;

pub struct Daemon {
    address: PathBuf,
}

#[cfg(unix)]
fn open(address: &Path) -> io::Result<impl Read + Write> {
    std::os::unix::net::UnixStream::connect(address)
}

#[cfg(windows)]
fn open(address: &Path) -> io::Result<impl Read + Write> {
    use std::os::windows::fs::OpenOptionsExt;
    std::fs::OpenOptions::new()
        .read(true)
        .write(true)
        .security_qos_flags(IDENTIFICATION)
        .open(address)
}

fn exchange(address: &Path, message: &Value) -> Option<Value> {
    let mut stream = open(address).ok()?;
    stream.write_all(format!("{message}\n").as_bytes()).ok()?;
    let mut answer = String::new();
    BufReader::new(stream).read_line(&mut answer).ok()?;
    serde_json::from_str(&answer).ok()
}

impl Daemon {
    pub fn new(home: &Path) -> Self {
        let address = if cfg!(windows) {
            let name = home.to_string_lossy().replace(['\\', '/', ':'], "-");
            format!(r"\\.\pipe\clawd-rp-{name}").into()
        } else {
            home.join(".clawd-rp/daemon.sock")
        };
        Self { address }
    }

    fn ask(&self, message: Value) -> Option<Value> {
        let (sender, answer) = channel();
        let address = self.address.clone();
        thread::spawn(move || sender.send(exchange(&address, &message)));
        answer.recv_timeout(TIMEOUT).ok()?
    }

    pub fn reload(&self, resend: bool) {
        self.ask(json!({ "type": "reload", "resend": resend }));
    }

    pub fn status(&self) -> Value {
        match self.ask(json!({ "type": "status" })) {
            Some(answer) => json!({
                "discord": answer["accounts"].as_u64().unwrap_or(0) > 0,
                "sessions": answer["sessions"].as_array().map_or(0, Vec::len),
                "session": answer["session"],
            }),
            None => json!({ "discord": false, "sessions": 0, "session": null }),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(unix)]
    #[test]
    fn status_is_read_from_the_socket() {
        let socket = std::env::temp_dir().join(format!("clawd-{}.sock", std::process::id()));
        let _ = std::fs::remove_file(&socket);
        let listener = std::os::unix::net::UnixListener::bind(&socket).unwrap();
        let server = thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            let mut question = String::new();
            BufReader::new(&stream).read_line(&mut question).unwrap();
            let answer = json!({ "pid": 1, "accounts": 1, "sessions": [{ "project": "a" }], "session": { "action": "b" } });
            writeln!(stream, "{answer}").unwrap();
            question
        });
        let status = Daemon {
            address: socket.clone(),
        }
        .status();
        assert_eq!(
            status,
            json!({ "discord": true, "sessions": 1, "session": { "action": "b" } })
        );
        assert_eq!(server.join().unwrap(), "{\"type\":\"status\"}\n");
        std::fs::remove_file(socket).unwrap();
    }

    #[test]
    fn the_address_is_the_one_used_by_the_hooks() {
        let address = |home: &str| Daemon::new(Path::new(home)).address;
        if cfg!(windows) {
            let expected = r"\\.\pipe\clawd-rp-C--Users-Zoé";
            assert_eq!(address(r"C:\Users\Zoé"), Path::new(expected));
        } else {
            let expected = "/Users/zoé/.clawd-rp/daemon.sock";
            assert_eq!(address("/Users/zoé"), Path::new(expected));
        }
    }

    #[test]
    fn a_stopped_daemon_is_not_an_error() {
        let daemon = Daemon {
            address: "/nonexistent/daemon.sock".into(),
        };
        daemon.reload(true);
        assert_eq!(
            daemon.status(),
            json!({ "discord": false, "sessions": 0, "session": null })
        );
    }
}
