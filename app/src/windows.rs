use std::ffi::OsStr;
use std::os::windows::ffi::OsStrExt;
use std::ptr::null;
use tao::dpi::{PhysicalPosition, PhysicalSize};
use tao::monitor::MonitorHandle;
use tao::platform::windows::{IconExtWindows, MonitorHandleExtWindows, WindowBuilderExtWindows};
use tao::window::{Icon, WindowBuilder};
use wry::{ScrollBarStyle, WebViewBuilder, WebViewBuilderExtWindows};

const CLASS: &str = "ClawdRPC";
const RESTORE: i32 = 9;

#[repr(C)]
#[derive(Default)]
struct Rect {
    left: i32,
    top: i32,
    right: i32,
    bottom: i32,
}

#[repr(C)]
#[derive(Default)]
struct MonitorInfo {
    size: u32,
    whole: Rect,
    free: Rect,
    flags: u32,
}

#[link(name = "user32")]
unsafe extern "system" {
    fn FindWindowW(class: *const u16, title: *const u16) -> isize;
    fn IsIconic(window: isize) -> i32;
    fn ShowWindow(window: isize, command: i32) -> i32;
    fn SetForegroundWindow(window: isize) -> i32;
    fn GetMonitorInfoW(monitor: isize, info: *mut MonitorInfo) -> i32;
}

pub fn wide(text: impl AsRef<OsStr>) -> Vec<u16> {
    text.as_ref().encode_wide().chain([0]).collect()
}

pub fn show_open_app() -> bool {
    unsafe {
        let window = FindWindowW(wide(CLASS).as_ptr(), null());
        if window == 0 {
            return false;
        }
        if IsIconic(window) != 0 {
            ShowWindow(window, RESTORE);
        }
        SetForegroundWindow(window);
        true
    }
}

pub fn free_area(monitor: &MonitorHandle) -> (PhysicalPosition<i32>, PhysicalSize<u32>) {
    let mut info = MonitorInfo {
        size: size_of::<MonitorInfo>() as u32,
        ..Default::default()
    };
    if unsafe { GetMonitorInfoW(monitor.hmonitor(), &mut info) } == 0 {
        return (monitor.position(), monitor.size());
    }
    let Rect {
        left,
        top,
        right,
        bottom,
    } = info.free;
    let size = PhysicalSize::new((right - left) as u32, (bottom - top) as u32);
    (PhysicalPosition::new(left, top), size)
}

pub fn without_frame(window: WindowBuilder) -> WindowBuilder {
    let icon = Icon::from_resource(1, None).ok();
    window
        .with_decorations(false)
        .with_undecorated_shadow(true)
        .with_visible(false)
        .with_window_classname(CLASS)
        .with_taskbar_icon(icon.clone())
        .with_window_icon(icon)
}

pub fn with_native_touches(webview: WebViewBuilder) -> WebViewBuilder {
    webview
        .with_browser_accelerator_keys(false)
        .with_scroll_bar_style(ScrollBarStyle::FluentOverlay)
}
