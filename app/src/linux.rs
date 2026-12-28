use std::fs;
use std::io;
use std::os::unix::net::{UnixListener, UnixStream};
use std::path::Path;
use tao::monitor::MonitorHandle;
use tao::window::WindowBuilder;

pub fn without_frame(window: WindowBuilder) -> WindowBuilder {
    window.with_decorations(false)
}

pub fn avoid_blank_window() {
    if Path::new("/proc/driver/nvidia/version").exists() {
        unsafe { std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1") };
    }
}

pub fn free_area(
    monitor: &MonitorHandle,
) -> (tao::dpi::PhysicalPosition<i32>, tao::dpi::PhysicalSize<u32>) {
    (monitor.position(), monitor.size())
}

pub fn claim(folder: &Path) -> io::Result<Option<UnixListener>> {
    let socket = folder.join("app.sock");
    if UnixStream::connect(&socket).is_ok() {
        return Ok(None);
    }
    fs::create_dir_all(folder)?;
    let _ = fs::remove_file(&socket);
    UnixListener::bind(socket).map(Some)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_second_app_wakes_the_first_one() {
        let folder = std::env::temp_dir().join(format!("clawd-open-{}", std::process::id()));
        let first = claim(&folder).unwrap().unwrap();
        assert!(claim(&folder).unwrap().is_none());
        first.accept().unwrap();
        drop(first);
        assert!(claim(&folder).unwrap().is_some());
        fs::remove_dir_all(folder).unwrap();
    }
}
