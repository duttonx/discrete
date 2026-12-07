use rusqlite::{params, Connection, OptionalExtension, TransactionBehavior};
use serde::{Deserialize, Serialize};
use std::{path::Path, sync::Mutex, time::Duration};
use tauri::State;

pub struct Database(Mutex<Connection>);

impl Database {
    pub fn open(path: &Path) -> rusqlite::Result<Self> {
        let mut connection = Connection::open(path)?;
        connection.busy_timeout(Duration::from_secs(3))?;
        let transaction = connection.transaction_with_behavior(TransactionBehavior::Immediate)?;
        let version: u32 = transaction.pragma_query_value(None, "user_version", |row| row.get(0))?;
        match version {
            0 => transaction.execute_batch(include_str!("schema.sql"))?,
            1 => (),
            _ => return Err(rusqlite::Error::InvalidQuery),
        }
        transaction.commit()?;
        Ok(Self(Mutex::new(connection)))
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct StudyData {
    topics: Vec<TopicState>,
    bookmarks: Vec<Bookmark>,
    last_path: Option<String>,
    preferences: Option<String>,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TopicState {
    topic_id: String,
    status: u8,
    note: String,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Bookmark {
    topic_id: String,
    section_id: String,
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", rename_all_fields = "camelCase")]
pub enum Change {
    Status { topic_id: String, status: u8 },
    Note { topic_id: String, note: String },
    Bookmark { topic_id: String, section_id: String, saved: bool },
    LastPath { path: String },
    Preferences { value: String },
    ImportBackup { topics: Vec<TopicState>, bookmarks: Vec<Bookmark> },
}

fn snapshot(connection: &Connection) -> rusqlite::Result<StudyData> {
    let mut topic_query = connection.prepare("SELECT topic_id, status, note FROM topics ORDER BY topic_id")?;
    let topics = topic_query.query_map([], |row| {
        Ok(TopicState { topic_id: row.get(0)?, status: row.get(1)?, note: row.get(2)? })
    })?.collect::<rusqlite::Result<_>>()?;

    let mut bookmark_query = connection.prepare("SELECT topic_id, section_id FROM bookmarks ORDER BY rowid DESC")?;
    let bookmarks = bookmark_query.query_map([], |row| {
        Ok(Bookmark { topic_id: row.get(0)?, section_id: row.get(1)? })
    })?.collect::<rusqlite::Result<_>>()?;

    let last_path = connection.query_row(
        "SELECT value FROM preferences WHERE key = 'last_path'", [], |row| row.get(0),
    ).optional()?;
    let preferences = connection.query_row(
        "SELECT value FROM preferences WHERE key = 'settings'", [], |row| row.get(0),
    ).optional()?;
    Ok(StudyData { topics, bookmarks, last_path, preferences })
}

fn import_backup(connection: &Connection, topics: Vec<TopicState>, bookmarks: Vec<Bookmark>) -> rusqlite::Result<usize> {
    let mut write_topic = connection.prepare(
        "INSERT INTO topics VALUES (?1, ?2, ?3)
         ON CONFLICT(topic_id) DO UPDATE SET status = excluded.status, note = excluded.note",
    )?;
    let mut write_bookmark = connection.prepare("INSERT INTO bookmarks VALUES (?1, ?2) ON CONFLICT DO NOTHING")?;
    let mut changes = 0;
    for topic in topics {
        changes += write_topic.execute(params![topic.topic_id, topic.status, topic.note])?;
    }
    for bookmark in bookmarks {
        changes += write_bookmark.execute(params![bookmark.topic_id, bookmark.section_id])?;
    }
    Ok(changes)
}

#[tauri::command]
pub fn read_study(database: State<'_, Database>) -> Result<StudyData, String> {
    let mut connection = database.inner().0.lock().map_err(|error| error.to_string())?;
    let transaction = connection.transaction().map_err(|error| error.to_string())?;
    snapshot(&transaction).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn update_study(database: State<'_, Database>, change: Change) -> Result<StudyData, String> {
    let mut connection = database.inner().0.lock().map_err(|error| error.to_string())?;
    let transaction = connection.transaction_with_behavior(TransactionBehavior::Immediate)
        .map_err(|error| error.to_string())?;

    match change {
        Change::Status { topic_id, status } => transaction.execute(
            "INSERT INTO topics (topic_id, status) VALUES (?1, ?2)
             ON CONFLICT(topic_id) DO UPDATE SET status = excluded.status",
            params![topic_id, status],
        ),
        Change::Note { topic_id, note } => transaction.execute(
            "INSERT INTO topics (topic_id, note) VALUES (?1, ?2)
             ON CONFLICT(topic_id) DO UPDATE SET note = excluded.note",
            params![topic_id, note],
        ),
        Change::Bookmark { topic_id, section_id, saved: true } => transaction.execute(
            "INSERT INTO bookmarks VALUES (?1, ?2) ON CONFLICT DO NOTHING",
            params![topic_id, section_id],
        ),
        Change::Bookmark { topic_id, section_id, saved: false } => transaction.execute(
            "DELETE FROM bookmarks WHERE topic_id = ?1 AND section_id = ?2",
            params![topic_id, section_id],
        ),
        Change::LastPath { path } => transaction.execute(
            "INSERT INTO preferences VALUES ('last_path', ?1)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            params![path],
        ),
        Change::Preferences { value } => transaction.execute(
            "INSERT INTO preferences VALUES ('settings', ?1)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            params![value],
        ),
        Change::ImportBackup { topics, bookmarks } => import_backup(&transaction, topics, bookmarks),
    }.map_err(|error| error.to_string())?;

    let data = snapshot(&transaction).map_err(|error| error.to_string())?;
    transaction.commit().map_err(|error| error.to_string())?;
    Ok(data)
}
