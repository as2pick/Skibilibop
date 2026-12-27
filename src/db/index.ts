import type { LocationObject } from "expo-location";
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("ski.db");

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());

export function onChange(f: () => void) {
    listeners.add(f);
    return () => {
        listeners.delete(f);
    };
}
db.execSync(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY, started_at INTEGER NOT NULL, ended_at INTEGER
  );
  CREATE TABLE IF NOT EXISTS points (
    session_id INTEGER NOT NULL, t INTEGER NOT NULL,
    lat REAL NOT NULL, lon REAL NOT NULL, alt REAL,
    speed REAL, heading REAL, accuracy REAL, alt_accuracy REAL,
    PRIMARY KEY (session_id, t)
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS kv (
    key TEXT PRIMARY KEY, value TEXT NOT NULL
  );
`);

export type Point = {
    t: number;
    lat: number;
    lon: number;
    alt: number | null;
    speed: number | null;
    heading: number | null;
    accuracy: number | null;
    alt_accuracy: number | null;
};

export const openSession = () =>
    db.getFirstSync<{ id: number }>(
        "SELECT id FROM sessions WHERE ended_at IS NULL ORDER BY id DESC"
    );

export const lastSession = () =>
    db.getFirstSync<{ id: number }>("SELECT id FROM sessions ORDER BY id DESC");

export function createSession() {
    if (!openSession())
        db.runSync("INSERT INTO sessions (started_at) VALUES (?)", Date.now());
}

export function closeSession() {
    db.runSync(
        "UPDATE sessions SET ended_at = ? WHERE ended_at IS NULL",
        Date.now()
    );
    notify();
}

export function deleteSession(id: number) {
    db.withTransactionSync(() => {
        db.runSync("DELETE FROM points WHERE session_id = ?", id);
        db.runSync("DELETE FROM sessions WHERE id = ?", id);
        db.runSync("DELETE FROM kv WHERE key = ?", `km:v2:${id}`);
    });
    notify();
}

export function savePoints(locations: LocationObject[]) {
    const session = openSession();
    if (!session) return;
    db.withTransactionSync(() => {
        for (const { timestamp, coords: c } of locations) {
            db.runSync(
                "INSERT OR IGNORE INTO points VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                session.id,
                Math.round(timestamp),
                c.latitude,
                c.longitude,
                c.altitude,
                c.speed,
                c.heading,
                c.accuracy,
                c.altitudeAccuracy
            );
        }
    });
    notify();
}

export const getPoints = (sessionId: number) =>
    db.getAllSync<Point>(
        "SELECT t, lat, lon, alt, speed, heading, accuracy, alt_accuracy FROM points WHERE session_id = ? ORDER BY t",
        sessionId
    );

export function resetAll() {
    db.withTransactionSync(() => {
        db.runSync("DELETE FROM points");
        db.runSync("DELETE FROM sessions");
        db.runSync("DELETE FROM kv WHERE key LIKE 'stats:%'");
    });
    notify();
}

export function importCsv(csv: string) {
    const [header, ...lines] = csv.trim().split(/\r?\n/);
    if (header !== "t,lat,lon,alt,speed,heading,accuracy,alt_accuracy") {
        throw new Error("Format de fichier non reconnu");
    }
    const rows = lines.map((l) =>
        l.split(",").map((v) => (v === "" || v === "null" ? null : Number(v)))
    );
    if (!rows.length) throw new Error("Fichier vide");

    db.withTransactionSync(() => {
        const { lastInsertRowId } = db.runSync(
            "INSERT INTO sessions (started_at, ended_at) VALUES (?, ?)",
            rows[0][0]!,
            rows[rows.length - 1][0]!
        );
        for (const row of rows) {
            db.runSync(
                "INSERT OR IGNORE INTO points VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                lastInsertRowId,
                ...row
            );
        }
    });
    notify();
}

export const getSession = () =>
    db.getFirstSync<{ id: number; started_at: number; ended_at: number | null }>(
        "SELECT * FROM sessions ORDER BY id DESC"
    );
export const getAllSessions = () =>
    db.getAllSync<{
        id: number;
        started_at: number;
        ended_at: number | null;
    }>("SELECT * FROM sessions ORDER BY started_at DESC");

export const getValue = (key: string) =>
    db.getFirstSync<{ value: string }>("SELECT value FROM kv WHERE key = ?", key)
        ?.value;

export function setValue(key: string, value: string) {
    db.runSync("INSERT OR REPLACE INTO kv VALUES (?, ?)", key, value);
}

export const getSessionById = (id: number) =>
    db.getFirstSync<{
        id: number;
        started_at: number;
        ended_at: number | null;
    }>("SELECT * FROM sessions WHERE id = ?", id);

export const getLastPoint = (sessionId: number) =>
    db.getFirstSync<Point>(
        `SELECT t, lat, lon, alt, speed, heading, accuracy, alt_accuracy
         FROM points
         WHERE session_id = ?
         ORDER BY t DESC
         LIMIT 1`,
        sessionId
    );

