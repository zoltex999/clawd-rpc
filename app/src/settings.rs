use serde_json::{Map, Value, json};
use std::fmt::Display;
use std::fs::{self, DirBuilder, OpenOptions};
use std::io::{ErrorKind, Write};
#[cfg(unix)]
use std::os::unix::fs::{DirBuilderExt, OpenOptionsExt};
use std::path::PathBuf;

const PARTS: [&str; 5] = ["project", "sessions", "action", "model", "time"];
const ACTIVITIES: [&str; 3] = ["playing", "listening", "watching"];
const DELAYS: [u64; 4] = [0, 5, 15, 30];
const MAX_BUTTONS: usize = 2;
const MAX_SESSION: usize = 128;
const DEFAULT_GIF: &str = "campfire";
const DEFAULT_LANGUAGE: &str = "fr";

pub fn failure(text: &str, detail: impl Display) -> Value {
    json!({ "text": text, "detail": detail.to_string() })
}

fn is_button(button: &Value) -> bool {
    let text = |key: &str| button[key].as_str().unwrap_or_default();
    let fits = |text: &str, limit: usize| text.encode_utf16().count() <= limit;
    let (label, url) = (text("label"), text("url"));
    let address = url
        .strip_prefix("https://")
        .or_else(|| url.strip_prefix("http://"))
        .unwrap_or_default();
    let is_address = !address.is_empty() && !address.contains(char::is_whitespace);
    !label.trim().is_empty() && fits(label, 32) && is_address && fits(url, 512)
}

pub struct Settings {
    folder: PathBuf,
    gifs: Vec<String>,
    languages: Vec<String>,
}

impl Settings {
    pub fn new(folder: PathBuf, gallery: &str, languages: &str) -> Self {
        let gallery: Value = serde_json::from_str(gallery).expect("gifs.json");
        let gifs = gallery["gifs"]
            .as_array()
            .into_iter()
            .flatten()
            .filter_map(|id| id.as_str().map(String::from))
            .collect();
        let languages: Map<String, Value> =
            serde_json::from_str(languages).expect("languages.json");
        Self {
            folder,
            gifs,
            languages: languages.keys().cloned().collect(),
        }
    }

    fn file(&self) -> PathBuf {
        self.folder.join("config.json")
    }

    fn read(&self) -> Result<Map<String, Value>, Value> {
        let file = self.file();
        let text = match fs::read_to_string(&file) {
            Ok(text) => text,
            Err(error) if error.kind() == ErrorKind::NotFound => return Ok(Map::new()),
            Err(error) => return Err(failure("unreadable", error)),
        };
        serde_json::from_str::<Value>(&text)
            .ok()
            .filter(is_valid)
            .and_then(|config| config.as_object().cloned())
            .ok_or_else(|| failure("damaged", file.display()))
    }

    fn write(&self, config: Map<String, Value>) -> Result<(), Value> {
        let temporary = self
            .folder
            .join(format!("config.json.{}.tmp", std::process::id()));
        let text = format!("{:#}\n", Value::Object(config));
        let (mut folder, mut file) = (DirBuilder::new(), OpenOptions::new());
        folder.recursive(true);
        file.write(true).create(true).truncate(true);
        #[cfg(unix)]
        {
            folder.mode(0o700);
            file.mode(0o600);
        }
        folder
            .create(&self.folder)
            .and_then(|()| file.open(&temporary))
            .and_then(|mut file| file.write_all(text.as_bytes()))
            .and_then(|()| fs::rename(&temporary, self.file()))
            .map_err(|error| failure("unsaved", error))
    }

    pub fn view(&self) -> Result<Value, Value> {
        let config = self.read()?;
        let known = |key: &str, list: &[String], fallback: &str| {
            let value = config.get(key).and_then(Value::as_str).unwrap_or(fallback);
            let is_known = list.iter().any(|entry| entry == value);
            String::from(if is_known { value } else { fallback })
        };
        let buttons: Vec<&Value> = config
            .get("buttons")
            .and_then(Value::as_array)
            .into_iter()
            .flatten()
            .filter(|button| is_button(button))
            .take(MAX_BUTTONS)
            .collect();
        let show = config.get("show");
        let shown: Map<String, Value> = PARTS
            .iter()
            .map(|part| {
                let value = show.and_then(|show| show.get(part)).cloned();
                (part.to_string(), value.unwrap_or(json!(true)))
            })
            .collect();
        let delay = |key: &str| {
            let minutes = config.get(key).and_then(Value::as_u64);
            minutes
                .filter(|minutes| DELAYS.contains(minutes))
                .unwrap_or(0)
        };
        let mut playlist: Vec<&str> = Vec::new();
        for id in config
            .get("playlist")
            .and_then(Value::as_array)
            .into_iter()
            .flatten()
            .filter_map(Value::as_str)
        {
            if self.gifs.iter().any(|gif| gif == id) && !playlist.contains(&id) {
                playlist.push(id);
            }
        }
        Ok(json!({
            "gif": known("gif", &self.gifs, DEFAULT_GIF),
            "language": known("language", &self.languages, DEFAULT_LANGUAGE),
            "show": shown,
            "activity": known("activity", &ACTIVITIES.map(String::from), ACTIVITIES[0]),
            "buttons": buttons,
            "random": config.get("random") == Some(&json!(true)),
            "every": delay("every"),
            "playlist": playlist,
            "pause": delay("pause"),
            "session": config.get("session").filter(|session| session.is_string()),
            "compact": config.get("compact") == Some(&json!(true)),
            "connected": config.get("connected").cloned().unwrap_or(json!(true)),
            "installed": config.get("applicationId").is_some_and(Value::is_string),
        }))
    }

    fn set(&self, key: &str, value: Value) -> Result<(), Value> {
        let mut config = self.read()?;
        config.insert(key.into(), value);
        self.write(config)
    }

    pub fn update(&self, draft: &Value) -> Result<(), Value> {
        let gif = draft["gif"].as_str().unwrap_or_default();
        if !self.gifs.iter().any(|id| id == gif) {
            return Err(failure("refused", gif));
        }
        let activity = draft["activity"].as_str().unwrap_or_default();
        if !ACTIVITIES.contains(&activity) {
            return Err(failure("refused", activity));
        }
        let buttons = draft["buttons"]
            .as_array()
            .filter(|buttons| buttons.len() <= MAX_BUTTONS && buttons.iter().all(is_button))
            .ok_or_else(|| failure("refused", &draft["buttons"]))?;
        let random = draft["random"]
            .as_bool()
            .ok_or_else(|| failure("refused", "random"))?;
        let delay = |key: &str| {
            draft[key]
                .as_u64()
                .filter(|minutes| DELAYS.contains(minutes))
                .ok_or_else(|| failure("refused", &draft[key]))
        };
        let (every, pause) = (delay("every")?, delay("pause")?);
        let is_new =
            |ids: &[Value], id: &Value| self.gifs.iter().any(|gif| id == gif) && !ids.contains(id);
        let playlist = draft["playlist"]
            .as_array()
            .filter(|ids| (0..ids.len()).all(|index| is_new(&ids[..index], &ids[index])))
            .ok_or_else(|| failure("refused", &draft["playlist"]))?;
        let session = &draft["session"];
        if !session.is_null() && session.as_str().is_none_or(|id| id.len() > MAX_SESSION) {
            return Err(failure("refused", session));
        }
        let mut shown = Map::new();
        for part in PARTS {
            let value = draft["show"][part]
                .as_bool()
                .ok_or_else(|| failure("refused", part))?;
            shown.insert(part.into(), json!(value));
        }
        let mut config = self.read()?;
        config.insert("gif".into(), json!(gif));
        config.insert("show".into(), Value::Object(shown));
        config.insert("activity".into(), json!(activity));
        config.insert("buttons".into(), json!(buttons));
        config.insert("random".into(), json!(random));
        config.insert("every".into(), json!(every));
        config.insert("playlist".into(), json!(playlist));
        config.insert("pause".into(), json!(pause));
        config.insert("session".into(), session.clone());
        self.write(config)
    }

    pub fn connect(&self, connected: bool) -> Result<(), Value> {
        self.set("connected", json!(connected))
    }

    pub fn shrink(&self, compact: bool) -> Result<(), Value> {
        self.set("compact", json!(compact))
    }

    pub fn speak(&self, language: &str) -> Result<(), Value> {
        if !self.languages.iter().any(|code| code == language) {
            return Err(failure("refused", language));
        }
        self.set("language", json!(language))
    }
}

fn is_valid(config: &Value) -> bool {
    let is_hidden_valid = config.get("hidden").is_none_or(|hidden| {
        hidden
            .as_array()
            .is_some_and(|entries| entries.iter().all(Value::is_string))
    });
    let is_show_valid = config.get("show").is_none_or(|show| {
        show.as_object()
            .is_some_and(|parts| parts.values().all(Value::is_boolean))
    });
    let is_connected_valid = config.get("connected").is_none_or(Value::is_boolean);
    config.is_object() && is_hidden_valid && is_show_valid && is_connected_valid
}

#[cfg(test)]
mod tests {
    use super::*;

    const GALLERY: &str = include_str!("../../shared/gifs.json");
    const LANGUAGES: &str = include_str!("../../shared/languages.json");

    fn sandbox(name: &str, config: Option<&str>) -> Settings {
        let folder = std::env::temp_dir().join(format!("clawd-app-{}-{name}", std::process::id()));
        let _ = fs::remove_dir_all(&folder);
        if let Some(text) = config {
            fs::create_dir_all(&folder).unwrap();
            fs::write(folder.join("config.json"), text).unwrap();
        }
        Settings::new(folder, GALLERY, LANGUAGES)
    }

    fn saved(settings: &Settings) -> Value {
        serde_json::from_str(&fs::read_to_string(settings.file()).unwrap()).unwrap()
    }

    fn show(time: bool) -> Value {
        json!({ "project": true, "sessions": true, "action": true, "model": true, "time": time })
    }

    fn draft(gif: &str, show: Value) -> Value {
        let buttons = json!([{ "label": "Mon site", "url": "https://zoltex.dev/" }]);
        json!({ "gif": gif, "show": show, "activity": "watching", "buttons": buttons, "random": true, "every": 15, "playlist": ["jade", "cave"], "pause": 30, "session": "s1" })
    }

    #[test]
    fn missing_file_gives_defaults() {
        let expected = json!({
            "gif": "campfire",
            "language": "fr",
            "show": show(true),
            "activity": "playing",
            "buttons": [],
            "random": false,
            "every": 0,
            "playlist": [],
            "pause": 0,
            "session": null,
            "compact": false,
            "connected": true,
            "installed": false,
        });
        assert_eq!(sandbox("missing", None).view().unwrap(), expected);
    }

    #[test]
    fn changes_keep_everything_else() {
        let start = r#"{"applicationId":"123456789012345678","gif":"campfire","hidden":["/a/é"],"show":{"time":true}}"#;
        let settings = sandbox("keep", Some(start));
        settings.update(&draft("moonwalk", show(false))).unwrap();
        settings.connect(false).unwrap();
        settings.speak("ja").unwrap();
        settings.shrink(true).unwrap();
        let expected = json!({
            "applicationId": "123456789012345678",
            "gif": "moonwalk",
            "hidden": ["/a/é"],
            "show": show(false),
            "activity": "watching",
            "buttons": [{ "label": "Mon site", "url": "https://zoltex.dev/" }],
            "random": true,
            "every": 15,
            "playlist": ["jade", "cave"],
            "pause": 30,
            "session": "s1",
            "compact": true,
            "connected": false,
            "language": "ja",
        });
        assert_eq!(saved(&settings), expected);
        let view = settings.view().unwrap();
        assert_eq!(view["installed"], json!(true));
        assert_eq!(view["connected"], json!(false));
        assert_eq!(view["language"], json!("ja"));
        assert_eq!(view["compact"], json!(true));
        assert_eq!(fs::read_dir(&settings.folder).unwrap().count(), 1);
    }

    #[cfg(unix)]
    #[test]
    fn written_files_are_private() {
        use std::os::unix::fs::PermissionsExt;
        let settings = sandbox("private", None);
        settings.connect(false).unwrap();
        let mode = |path: PathBuf| fs::metadata(path).unwrap().permissions().mode() & 0o777;
        assert_eq!(mode(settings.folder.clone()), 0o700);
        assert_eq!(mode(settings.file()), 0o600);
    }

    #[test]
    fn damaged_file_is_never_overwritten() {
        let damaged = [
            "{ cassé",
            "null",
            r#"{"hidden":"x"}"#,
            r#"{"show":{"project":"false"}}"#,
            r#"{"connected":"false"}"#,
        ];
        for (index, text) in damaged.iter().enumerate() {
            let settings = sandbox(&format!("damaged-{index}"), Some(text));
            assert_eq!(settings.view().unwrap_err()["text"], "damaged", "{text}");
            assert!(
                settings.update(&draft("cave", show(true))).is_err(),
                "{text}"
            );
            assert!(settings.connect(true).is_err(), "{text}");
            assert!(settings.speak("en").is_err(), "{text}");
            assert_eq!(&fs::read_to_string(settings.file()).unwrap(), text);
        }
    }

    #[test]
    fn unknown_values_are_refused() {
        let settings = sandbox(
            "unknown",
            Some(
                r#"{"gif":"nope","language":"xx","activity":"xx","buttons":"xx","random":"xx","every":7,"playlist":["nope","jade",3,"jade"],"pause":7,"session":7}"#,
            ),
        );
        let view = settings.view().unwrap();
        assert_eq!(view["gif"], json!("campfire"));
        assert_eq!(view["language"], json!("fr"));
        assert_eq!(view["activity"], json!("playing"));
        assert_eq!(view["buttons"], json!([]));
        assert_eq!(view["random"], json!(false));
        assert_eq!(view["every"], json!(0));
        assert_eq!(view["playlist"], json!(["jade"]));
        assert_eq!(view["pause"], json!(0));
        assert_eq!(view["session"], json!(null));
        assert!(settings.update(&draft("nope", show(true))).is_err());
        let part = draft("cave", json!({ "time": true }));
        assert!(settings.update(&part).is_err());
        let mut streaming = draft("cave", show(true));
        streaming["activity"] = json!("streaming");
        assert!(settings.update(&streaming).is_err());
        for (key, value) in [
            ("pause", json!(7)),
            ("pause", json!("5")),
            ("random", json!(1)),
            ("session", json!(1)),
            ("session", json!("x".repeat(129))),
            ("every", json!(7)),
            ("playlist", json!("jade")),
            ("playlist", json!(["jade", "nope"])),
            ("playlist", json!(["jade", "jade"])),
        ] {
            let mut wrong = draft("cave", show(true));
            wrong[key] = value;
            assert!(settings.update(&wrong).is_err(), "{key}");
        }
        assert!(settings.speak("xx").is_err());
        assert_eq!(saved(&settings)["gif"], json!("nope"));
    }

    #[test]
    fn only_buttons_discord_accepts_are_saved() {
        let settings = sandbox("buttons", None);
        let good = json!({ "label": "é".repeat(32), "url": "https://zoltex.dev/" });
        let save = |buttons: Value| {
            let mut draft = draft("cave", show(true));
            draft["buttons"] = buttons;
            settings.update(&draft)
        };
        save(json!([good, good])).unwrap();
        assert_eq!(settings.view().unwrap()["buttons"], json!([good, good]));
        for bad in [
            json!([good, good, good]),
            json!("xx"),
            json!([{ "label": " ", "url": "https://zoltex.dev/" }]),
            json!([{ "label": "x".repeat(33), "url": "https://zoltex.dev/" }]),
            json!([{ "label": "x", "url": "file:///etc/passwd" }]),
            json!([{ "label": "x", "url": "https://zoltex.dev/a b" }]),
            json!([{ "label": "x", "url": format!("https://zoltex.dev/{}", "x".repeat(500)) }]),
        ] {
            assert!(save(bad.clone()).is_err(), "{bad}");
        }
        assert_eq!(saved(&settings)["buttons"], json!([good, good]));
        save(json!([])).unwrap();
        assert_eq!(saved(&settings)["buttons"], json!([]));
    }
}
