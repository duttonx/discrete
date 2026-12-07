CREATE TABLE topics (
    topic_id TEXT PRIMARY KEY NOT NULL,
    status INTEGER NOT NULL DEFAULT 0 CHECK (status BETWEEN 0 AND 3),
    note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE bookmarks (
    topic_id TEXT NOT NULL,
    section_id TEXT NOT NULL,
    PRIMARY KEY (topic_id, section_id)
);
CREATE TABLE preferences (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
);
PRAGMA user_version = 1;
