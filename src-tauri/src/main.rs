#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod study;

use std::fs;
use tauri::Manager;

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let directory = app.path().app_local_data_dir()?;
            fs::create_dir_all(&directory)?;
            app.manage(study::Database::open(&directory.join("study.sqlite3"))?);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![study::read_study, study::update_study])
        .run(tauri::generate_context!())
        .expect("failed to run Discrete");
}
