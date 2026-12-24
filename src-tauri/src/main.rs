#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod study;
mod desktop;

use std::fs;
use tauri::Manager;

#[cfg(windows)]
fn use_app_shortcuts(window: &tauri::WebviewWindow) -> tauri::Result<()> {
    use webview2_com::Microsoft::Web::WebView2::Win32::ICoreWebView2Settings3;
    use windows_core::Interface;

    window.with_webview(|webview| {
        let result = unsafe {
            webview.controller().CoreWebView2()
                .and_then(|view| view.Settings())
                .and_then(|settings| settings.cast::<ICoreWebView2Settings3>())
                .and_then(|settings| settings.SetAreBrowserAcceleratorKeysEnabled(false))
        };
        if let Err(error) = result {
            eprintln!("Failed to configure WebView2 shortcuts: {error}");
        }
    })
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let directory = app.path().app_local_data_dir()?;
            fs::create_dir_all(&directory)?;
            app.manage(study::Database::open(&directory.join("study.sqlite3"))?);
            #[cfg(windows)]
            if let Some(window) = app.get_webview_window("main") {
                use_app_shortcuts(&window)?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            study::read_study,
            study::update_study,
            desktop::check_update,
            desktop::open_release,
            desktop::save_backup,
        ])
        .run(tauri::generate_context!())
        .expect("failed to run Discrete");
}
