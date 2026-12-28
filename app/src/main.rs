#![cfg_attr(windows, windows_subsystem = "windows")]

mod daemon;
#[cfg(target_os = "linux")]
mod desktop;
#[cfg(target_os = "macos")]
mod discord;
#[cfg(target_os = "macos")]
mod keyboard;
#[cfg(target_os = "linux")]
mod linux;
#[cfg(target_os = "macos")]
mod objc;
mod settings;
#[cfg_attr(windows, path = "startup_windows.rs")]
#[cfg_attr(target_os = "linux", path = "startup_linux.rs")]
mod startup;
mod uninstall;
#[cfg(windows)]
mod windows;

use daemon::Daemon;
#[cfg(target_os = "linux")]
use linux::{free_area, without_frame};
use serde_json::{Value, json};
use settings::Settings;
use std::path::PathBuf;
use std::sync::mpsc::{Receiver, RecvTimeoutError, channel};
use std::thread;
use std::time::Duration;
use tao::dpi::{LogicalPosition, LogicalSize, PhysicalPosition};
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder, EventLoopProxy};
#[cfg(target_os = "macos")]
use tao::monitor::MonitorHandle;
use tao::window::{ResizeDirection, Theme, Window, WindowBuilder};
#[cfg(windows)]
use windows::{free_area, without_frame};
use wry::{NewWindowResponse, WebContext, WebViewBuilder};

const GALLERY: &str = include_str!("../../shared/gifs.json");
const LANGUAGES: &str = include_str!("../../shared/languages.json");
const FONT: &str = include_str!("../../shared/font.css");
const CARD_FONT: &str = include_str!("../page/card.css");
const STYLE: &str = include_str!("../page/style.css");
const SCRIPT: &str = include_str!("../page/script.js");
const PAGE: &str = include_str!("../page/index.html");
const REFRESH: Duration = Duration::from_secs(2);
const FULL: (f64, f64) = (1140.0, 800.0);
const FULL_MIN: (f64, f64) = (760.0, 600.0);
const COMPACT: (f64, f64) = (400.0, 660.0);
const COMPACT_MIN: (f64, f64) = (380.0, 480.0);
const CREAM: (u8, u8, u8, u8) = (251, 242, 223, 255);

enum Action {
    Show(Value),
    Drag,
    Stretch(ResizeDirection),
    #[cfg(target_os = "linux")]
    Front,
    Minimize,
    Zoom,
    Resize(bool),
    #[cfg(target_os = "macos")]
    Edit(String),
    Quit,
}

fn apply(message: &Value, settings: &Settings) -> Result<(), Value> {
    let text = |key: &str| message[key].as_str().unwrap_or_default();
    match text("type") {
        "update" => settings.update(message),
        "connect" => settings.connect(true),
        "disconnect" => settings.connect(false),
        "language" => settings.speak(text("code")),
        "compact" => settings.shrink(message["enabled"] == true),
        "startup" => startup::set(message["enabled"] == true),
        _ => Ok(()),
    }
}

fn edge(name: &Value) -> ResizeDirection {
    match name.as_str().unwrap_or_default() {
        "ne" => ResizeDirection::NorthEast,
        "e" => ResizeDirection::East,
        "se" => ResizeDirection::SouthEast,
        "s" => ResizeDirection::South,
        "sw" => ResizeDirection::SouthWest,
        "w" => ResizeDirection::West,
        "nw" => ResizeDirection::NorthWest,
        _ => ResizeDirection::North,
    }
}

fn keep_inside(
    (x, y): (f64, f64),
    (width, height): (f64, f64),
    ((left, top), (screen_width, screen_height)): ((f64, f64), (f64, f64)),
) -> (f64, f64) {
    (
        x.min(left + screen_width - width).max(left),
        y.min(top + screen_height - height).max(top),
    )
}

fn resize(window: &Window, size: (f64, f64), min: (f64, f64)) {
    let scale = window.scale_factor();
    let corner = window.inner_position().ok();
    window.set_min_inner_size(Some(LogicalSize::<f64>::from(min)));
    let (Some(corner), Some(monitor)) = (corner, window.current_monitor()) else {
        window.set_inner_size(LogicalSize::<f64>::from(size));
        return;
    };
    let (start, room) = free_area(&monitor);
    let start = start.to_logical::<f64>(scale).into();
    let room: (f64, f64) = room.to_logical::<f64>(scale).into();
    let size = (size.0.min(room.0), size.1.min(room.1));
    let corner = keep_inside(corner.to_logical::<f64>(scale).into(), size, (start, room));
    window.set_inner_size(LogicalSize::<f64>::from(size));
    let border = border(window).to_logical::<f64>(scale);
    window.set_outer_position(LogicalPosition::new(
        corner.0 - border.x,
        corner.1 - border.y,
    ));
}

fn border(window: &Window) -> PhysicalPosition<i32> {
    match (window.inner_position(), window.outer_position()) {
        (Ok(inner), Ok(outer)) => PhysicalPosition::new(inner.x - outer.x, inner.y - outer.y),
        _ => PhysicalPosition::new(0, 0),
    }
}

#[cfg(target_os = "macos")]
fn free_area(monitor: &MonitorHandle) -> (PhysicalPosition<i32>, tao::dpi::PhysicalSize<u32>) {
    (monitor.position(), monitor.size())
}

#[cfg(target_os = "macos")]
fn without_frame(window: WindowBuilder) -> WindowBuilder {
    use tao::platform::macos::WindowBuilderExtMacOS;
    window
        .with_title_hidden(true)
        .with_titlebar_transparent(true)
        .with_titlebar_buttons_hidden(true)
        .with_fullsize_content_view(true)
}

fn serve(
    messages: Receiver<Value>,
    proxy: EventLoopProxy<Action>,
    home: PathBuf,
    settings: Settings,
    daemon: Daemon,
    icons: Value,
) {
    let mut last = Value::Null;
    loop {
        let mut failure = None;
        match messages.recv_timeout(REFRESH) {
            Ok(message) if message["type"] == "quit" => {
                let _ = proxy.send_event(Action::Quit);
                return;
            }
            Ok(message) if message["type"] == "uninstall" => {
                last = Value::Null;
                let forget_startup = || drop(startup::set(false));
                match uninstall::run(&home, &uninstall::program(), forget_startup) {
                    Ok(()) => {
                        let _ = proxy.send_event(Action::Show(json!({ "isRemoved": true })));
                        while messages
                            .recv()
                            .is_ok_and(|message| message["type"] != "quit")
                        {
                        }
                        let _ = proxy.send_event(Action::Quit);
                        return;
                    }
                    Err(error) => failure = Some(error),
                }
            }
            Ok(message) => {
                last = Value::Null;
                match apply(&message, &settings) {
                    Ok(()) if message["type"] == "compact" => {
                        let _ = proxy.send_event(Action::Resize(message["enabled"] == true));
                    }
                    Ok(()) if message["type"] != "ready" => {
                        daemon.reload(message["type"] == "update")
                    }
                    Ok(()) => {}
                    Err(error) => failure = Some(error),
                }
            }
            Err(RecvTimeoutError::Timeout) => {}
            Err(RecvTimeoutError::Disconnected) => return,
        }
        let state = match settings.view() {
            Ok(view) => json!({
                "settings": view,
                "status": daemon.status(),
                "startup": startup::is_enabled(),
                "icons": icons,
                "error": failure,
            }),
            Err(error) => json!({ "error": error }),
        };
        if state != last && proxy.send_event(Action::Show(state.clone())).is_err() {
            return;
        }
        last = state;
    }
}

fn main() -> wry::Result<()> {
    #[cfg(windows)]
    if windows::show_open_app() {
        return Ok(());
    }
    let home = std::env::home_dir().expect("dossier personnel");
    #[cfg(target_os = "linux")]
    let claimed = match linux::claim(&desktop::cache(&home)) {
        Ok(None) => return Ok(()),
        claimed => claimed.ok().flatten(),
    };
    #[cfg(target_os = "linux")]
    linux::avoid_blank_window();
    let daemon = Daemon::new(&home);
    let settings = Settings::new(home.join(".clawd-rp"), GALLERY, LANGUAGES);

    let is_compact = settings.view().is_ok_and(|view| view["compact"] == true);
    let (size, min, body) = if is_compact {
        (COMPACT, COMPACT_MIN, "loading compact")
    } else {
        (FULL, FULL_MIN, "loading")
    };

    let event_loop = EventLoopBuilder::<Action>::with_user_event().build();
    let window = without_frame(WindowBuilder::new())
        .with_title("Clawd RPC")
        .with_theme(Some(Theme::Light))
        .with_background_color(CREAM)
        .with_inner_size(LogicalSize::<f64>::from(size))
        .with_min_inner_size(LogicalSize::<f64>::from(min))
        .build(&event_loop)
        .expect("fenêtre");

    #[cfg(windows)]
    resize(&window, size, min);

    let (sender, messages) = channel();
    let buttons = event_loop.create_proxy();
    let storage = match std::env::consts::OS {
        "windows" => Some(home.join("AppData/Local/Clawd RPC")),
        "linux" => Some(home.join(".cache/clawd-rpc")),
        _ => None,
    };
    let mut context = WebContext::new(storage);
    let builder = WebViewBuilder::new_with_web_context(&mut context);
    #[cfg(windows)]
    let builder = windows::with_native_touches(builder);
    let webview = builder
        .with_background_color(CREAM)
        .with_accept_first_mouse(true)
        .with_html(
            PAGE.replace("__SYSTEM__", std::env::consts::OS)
                .replace("__BODY__", body)
                .replace("__STYLE__", STYLE)
                .replace("__SCRIPT__", SCRIPT)
                .replace("__GALLERY__", GALLERY)
                .replace("__LANGUAGES__", LANGUAGES)
                .replace("__FONT__", FONT)
                .replace("__CARD_FONT__", CARD_FONT),
        )
        .with_ipc_handler(move |request| {
            let Ok(message) = serde_json::from_str::<Value>(request.body()) else {
                return;
            };
            let action = match message["type"].as_str() {
                Some("drag") => Action::Drag,
                Some("stretch") => Action::Stretch(edge(&message["edge"])),
                Some("minimize") => Action::Minimize,
                Some("zoom") => Action::Zoom,
                #[cfg(target_os = "macos")]
                Some("edit") => {
                    Action::Edit(message["command"].as_str().unwrap_or_default().into())
                }
                _ => {
                    let _ = sender.send(message);
                    return;
                }
            };
            let _ = buttons.send_event(action);
        })
        .with_navigation_handler(|url| {
            url == "about:blank" || (cfg!(windows) && url.starts_with("data:text/html"))
        })
        .with_new_window_req_handler(|_, _| NewWindowResponse::Deny);
    #[cfg(target_os = "linux")]
    let webview = {
        use tao::platform::unix::WindowExtUnix;
        use wry::WebViewBuilderExtUnix;
        webview.build_gtk(window.default_vbox().expect("fenêtre"))?
    };
    #[cfg(not(target_os = "linux"))]
    let webview = webview.build(&window)?;
    #[cfg(windows)]
    window.set_visible(true);

    let proxy = event_loop.create_proxy();
    thread::spawn(move || {
        #[cfg(target_os = "macos")]
        let icons = json!(discord::icons(&home.join("Library/Application Support")));
        #[cfg(not(target_os = "macos"))]
        let icons = Value::Null;
        serve(messages, proxy, home, settings, daemon, icons)
    });

    #[cfg(target_os = "linux")]
    if let Some(listener) = claimed {
        let proxy = event_loop.create_proxy();
        thread::spawn(move || {
            for _ in listener.incoming() {
                let _ = proxy.send_event(Action::Front);
            }
        });
    }

    let mut full = FULL;
    event_loop.run(move |event, _, control_flow| {
        *control_flow = ControlFlow::Wait;
        match event {
            Event::UserEvent(Action::Show(state)) => {
                let _ = webview.evaluate_script(&format!("receive({state})"));
            }
            Event::UserEvent(Action::Drag) => {
                let _ = window.drag_window();
            }
            Event::UserEvent(Action::Stretch(edge)) => {
                let _ = window.drag_resize_window(edge);
            }
            #[cfg(target_os = "linux")]
            Event::UserEvent(Action::Front) => {
                window.set_minimized(false);
                window.set_focus();
            }
            Event::UserEvent(Action::Minimize) => window.set_minimized(true),
            Event::UserEvent(Action::Zoom) => window.set_maximized(!window.is_maximized()),
            Event::UserEvent(Action::Resize(true)) => {
                if !window.is_maximized() {
                    let size = if cfg!(target_os = "macos") {
                        window.outer_size()
                    } else {
                        window.inner_size()
                    };
                    full = size.to_logical::<f64>(window.scale_factor()).into();
                }
                resize(&window, COMPACT, COMPACT_MIN);
            }
            Event::UserEvent(Action::Resize(false)) => resize(&window, full, FULL_MIN),
            #[cfg(target_os = "macos")]
            Event::UserEvent(Action::Edit(command)) => keyboard::edit(&command),
            Event::UserEvent(Action::Quit)
            | Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => *control_flow = ControlFlow::Exit,
            _ => {}
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_window_that_grows_stays_on_the_screen() {
        let screen = ((0.0, 0.0), (1440.0, 900.0));
        assert_eq!(keep_inside((100.0, 50.0), FULL, screen), (100.0, 50.0));
        assert_eq!(keep_inside((1000.0, 600.0), FULL, screen), (300.0, 100.0));
        assert_eq!(
            keep_inside((-5.0, 40.0), (2000.0, 1000.0), screen),
            (0.0, 0.0)
        );
        let left = ((-1440.0, 0.0), (1440.0, 900.0));
        assert_eq!(keep_inside((-400.0, 50.0), FULL, left), (-1140.0, 50.0));
    }

    #[test]
    fn page_messages_change_the_settings() {
        let folder = std::env::temp_dir().join(format!("clawd-page-{}", std::process::id()));
        let settings = Settings::new(folder.clone(), GALLERY, LANGUAGES);
        let show = json!({ "project": true, "sessions": false, "action": true, "model": true, "time": false });
        let send = |message: Value| apply(&message, &settings);
        send(json!({ "type": "update", "gif": "jade", "show": show, "activity": "listening", "buttons": [], "random": true, "every": 5, "playlist": ["cave"], "pause": 15 })).unwrap();
        send(json!({ "type": "disconnect" })).unwrap();
        send(json!({ "type": "language", "code": "en" })).unwrap();
        assert!(send(json!({ "type": "update", "gif": "jade" })).is_err());
        assert!(send(json!({ "type": "language" })).is_err());
        let view = settings.view().unwrap();
        std::fs::remove_dir_all(folder).unwrap();
        assert_eq!(view["gif"], "jade");
        assert_eq!(view["show"]["time"], false);
        assert_eq!(view["show"]["project"], true);
        assert_eq!(view["activity"], "listening");
        assert_eq!(view["random"], true);
        assert_eq!(view["every"], 5);
        assert_eq!(view["playlist"], json!(["cave"]));
        assert_eq!(view["pause"], 15);
        assert_eq!(view["connected"], false);
        assert_eq!(view["language"], "en");
    }
}
