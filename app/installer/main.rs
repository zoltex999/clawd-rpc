#![cfg_attr(windows, windows_subsystem = "windows")]

#[cfg(target_os = "linux")]
#[path = "../src/desktop.rs"]
mod desktop;
mod setup;

use serde_json::{Value, json};
use setup::{Failure, Setup};
use std::sync::Arc;
use std::thread;
use tao::dpi::LogicalSize;
use tao::event::{Event, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder};
use tao::window::{Theme, WindowBuilder};
use wry::{NewWindowResponse, WebContext, WebViewBuilder};

const LANGUAGES: &str = include_str!("../../shared/languages.json");
const FONT: &str = include_str!("../../shared/font.css");
const PAGE: &str = include_str!("page.html");
const SIZE: (f64, f64) = (440.0, 480.0);
const CREAM: (u8, u8, u8, u8) = (251, 242, 223, 255);

enum Action {
    Tell(Value),
    Quit,
}

#[cfg(windows)]
fn add_webview() {
    const SETUP: &[u8] = include_bytes!("../target/webview2.exe");
    if wry::webview_version().is_ok() {
        return;
    }
    let folder = std::env::temp_dir().join(format!("clawd-webview2-{}", std::process::id()));
    let file = folder.join("MicrosoftEdgeWebview2Setup.exe");
    let _ = std::fs::create_dir(&folder)
        .and_then(|()| std::fs::write(&file, SETUP))
        .and_then(|()| std::process::Command::new(&file).arg("/install").status());
    let _ = std::fs::remove_dir_all(folder);
}

fn install(setup: &Setup, language: &str, tell: impl Fn(Value)) {
    let result = setup.run(language, |step| tell(json!({ "step": step })));
    tell(match result {
        Ok(()) => json!({ "step": "installerDone" }),
        Err(Failure::IsOpen) => json!({ "step": "installerIsOpen" }),
        Err(Failure::Other(detail)) => json!({ "step": "installerFailed", "detail": detail }),
    });
}

fn main() -> wry::Result<()> {
    #[cfg(windows)]
    add_webview();
    let home = std::env::home_dir().expect("dossier personnel");
    let setup = Arc::new(Setup::new(home));

    let event_loop = EventLoopBuilder::<Action>::with_user_event().build();
    let window = WindowBuilder::new()
        .with_title("Clawd RPC Installer")
        .with_theme(Some(Theme::Light))
        .with_background_color(CREAM)
        .with_inner_size(LogicalSize::<f64>::from(SIZE))
        .with_resizable(false)
        .with_maximizable(false);
    #[cfg(target_os = "macos")]
    let window = {
        use tao::platform::macos::WindowBuilderExtMacOS;
        window
            .with_title_hidden(true)
            .with_titlebar_transparent(true)
            .with_fullsize_content_view(true)
    };
    #[cfg(windows)]
    let window = {
        use tao::platform::windows::{IconExtWindows, WindowBuilderExtWindows};
        let icon = tao::window::Icon::from_resource(1, None).ok();
        window
            .with_taskbar_icon(icon.clone())
            .with_window_icon(icon)
    };
    let window = window.build(&event_loop).expect("fenêtre");

    let proxy = event_loop.create_proxy();
    let storage = cfg!(windows).then(|| std::env::temp_dir().join("Clawd RPC Installer"));
    let mut context = WebContext::new(storage);
    let webview = WebViewBuilder::new_with_web_context(&mut context)
        .with_background_color(CREAM)
        .with_accept_first_mouse(true)
        .with_html(
            PAGE.replace("__LANGUAGES__", LANGUAGES)
                .replace("__FONT__", FONT)
                .replace("__VERSION__", env!("CARGO_PKG_VERSION")),
        )
        .with_ipc_handler(move |request| match request.body().as_str() {
            "open" => {
                let action = match setup.open() {
                    Ok(()) => Action::Quit,
                    Err(error) => Action::Tell(
                        json!({ "step": "installerFailed", "detail": error.to_string() }),
                    ),
                };
                let _ = proxy.send_event(action);
            }
            language => {
                let (setup, proxy) = (setup.clone(), proxy.clone());
                let language = language.to_string();
                thread::spawn(move || {
                    install(&setup, &language, |state| {
                        let _ = proxy.send_event(Action::Tell(state));
                    });
                });
            }
        })
        .with_navigation_handler(|url| {
            url == "about:blank" || (cfg!(windows) && url.starts_with("data:text/html"))
        })
        .with_new_window_req_handler(|_, _| NewWindowResponse::Deny);
    #[cfg(target_os = "linux")]
    let webview = {
        use tao::platform::unix::WindowExtUnix;
        use wry::WebViewBuilderExtUnix;
        webview
            .with_incognito(true)
            .build_gtk(window.default_vbox().expect("fenêtre"))?
    };
    #[cfg(not(target_os = "linux"))]
    let webview = webview.build(&window)?;

    event_loop.run(move |event, _, control_flow| {
        let _ = &window;
        *control_flow = ControlFlow::Wait;
        match event {
            Event::UserEvent(Action::Tell(state)) => {
                let _ = webview.evaluate_script(&format!("tell({state})"));
            }
            Event::UserEvent(Action::Quit)
            | Event::WindowEvent {
                event: WindowEvent::CloseRequested,
                ..
            } => *control_flow = ControlFlow::Exit,
            _ => {}
        }
    });
}
