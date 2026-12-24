use semver::Version;
use serde::Deserialize;
use std::{io::Write, path::Path, time::Duration};

#[derive(Deserialize)]
struct Release {
    tag_name: String,
    draft: bool,
    prerelease: bool,
}

impl Release {
    fn newer_than(&self, current: &Version) -> Option<String> {
        let tag = self.tag_name.trim_start_matches('v');
        let version = Version::parse(tag).ok()?;
        if self.draft || self.prerelease || !version.pre.is_empty() || !version.cmp_precedence(current).is_gt() {
            return None;
        }
        Some(version.to_string())
    }
}

#[tauri::command]
pub async fn check_update(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let current = &app.package_info().version;
    let client = reqwest::Client::builder()
        .user_agent(format!("Discrete/{current}"))
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|error| error.to_string())?;
    let release = client
        .get("https://api.github.com/repos/duttonx/discrete/releases/latest")
        .send().await
        .and_then(reqwest::Response::error_for_status)
        .map_err(|error| error.to_string())?
        .json::<Release>().await
        .map_err(|error| error.to_string())?;
    Ok(release.newer_than(current))
}

#[tauri::command]
pub fn open_release() -> Result<(), String> {
    open::that("https://github.com/duttonx/discrete/releases/latest")
        .map_err(|error| error.to_string())
}

fn write_backup(path: &Path, json: &str) -> std::io::Result<()> {
    let mut file = tempfile::NamedTempFile::new_in(path.parent().ok_or(std::io::ErrorKind::InvalidInput)?)?;
    file.write_all(json.as_bytes())?;
    file.as_file().sync_all()?;
    file.persist(path)?;
    Ok(())
}

#[tauri::command]
pub async fn save_backup(window: tauri::WebviewWindow, json: String) -> Result<Option<String>, String> {
    let selection = rfd::AsyncFileDialog::new()
        .set_parent(&window)
        .set_title("Сохранить резервную копию Discrete")
        .add_filter("JSON", &["json"])
        .set_file_name("discrete-study.json")
        .save_file().await;
    let Some(file) = selection else { return Ok(None) };
    let path = file.path().to_owned();
    tauri::async_runtime::spawn_blocking(move || {
        write_backup(&path, &json).map_err(|error| error.to_string())?;
        Ok(Some(path.display().to_string()))
    }).await.map_err(|error| error.to_string())?
}
