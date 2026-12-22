#![forbid(unsafe_code)]

use serde::{Deserialize, Serialize};
use tauri::{
    menu::{Menu, MenuItem, PredefinedMenuItem},
    tray::TrayIconBuilder,
    Manager,
};
use tauri_plugin_notification::NotificationExt;

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct NotificationPayload {
    title: String,
    body: String,
}

#[derive(Debug, Serialize)]
#[serde(tag = "kind", content = "message", rename_all = "snake_case")]
enum NotificationError {
    EmptyTitle,
    EmptyBody,
    DispatchFailed(String),
}

fn show_notification(
    app: &tauri::AppHandle,
    title: &str,
    body: &str,
) -> Result<(), tauri_plugin_notification::Error> {
    app.notification().builder().title(title).body(body).show()
}

#[tauri::command]
// Tauri's `#[tauri::command]` macro requires `AppHandle` and deserialized payloads by value.
#[allow(clippy::needless_pass_by_value)]
fn send_native_notification(
    app: tauri::AppHandle,
    payload: NotificationPayload,
) -> Result<(), NotificationError> {
    let title = payload.title.trim();
    if title.is_empty() {
        return Err(NotificationError::EmptyTitle);
    }
    let body = payload.body.trim();
    if body.is_empty() {
        return Err(NotificationError::EmptyBody);
    }
    show_notification(&app, title, body)
        .map_err(|e| NotificationError::DispatchFailed(e.to_string()))
}

/// Starts the Praydo Tauri desktop application.
///
/// # Panics
///
/// Panics if the Tauri runtime fails to initialize or run.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(
            tauri_plugin_autostart::Builder::new()
                .app_name("Praydo")
                .build(),
        )
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let quit_i = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let hide_i = MenuItem::with_id(app, "hide", "Hide", true, None::<&str>)?;
            let open_i = MenuItem::with_id(app, "open", "Open", true, None::<&str>)?;
            let separator_i = PredefinedMenuItem::separator(app)?;

            let menu = Menu::with_items(app, &[&open_i, &hide_i, &separator_i, &quit_i])?;

            let tray_builder = TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(true)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "quit" => {
                        app.exit(0);
                    }
                    "hide" => {
                        if let Some(window) = app.get_webview_window("main") {
                            if let Err(err) = window.hide() {
                                eprintln!("Failed to hide main window: {err}");
                            }
                        }
                    }
                    "open" => {
                        if let Some(window) = app.get_webview_window("main") {
                            if let Err(err) = window.show() {
                                eprintln!("Failed to show main window: {err}");
                            }
                        }
                    }
                    other => {
                        eprintln!("Menu item {other:?} not handled");
                    }
                });

            let tray_builder = if let Some(icon) = app.default_window_icon() {
                tray_builder.icon(icon.clone())
            } else {
                tray_builder
            };

            tray_builder.build(app)?;
            Ok(())
        })
        .plugin(tauri_plugin_svelte::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_http::init())
        .invoke_handler(tauri::generate_handler![send_native_notification])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                if let Err(err) = window.hide() {
                    eprintln!("Failed to hide window on close: {err}");
                }
                if let Err(err) = show_notification(
                    window.app_handle(),
                    "Praydo Running in the Background",
                    "Click the tray icon to restore.",
                ) {
                    eprintln!("Failed to send background notification: {err}");
                }
            }
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
