#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::{fs, process::{Command, Stdio}};
const LIMIT: usize = 64 * 1024 * 1024;
fn codec(format: &str) -> Result<&'static [&'static str], String> {
    match format {
        "mp3" => Ok(&["-vn", "-c:a", "libmp3lame"]),
        "wav" => Ok(&["-vn", "-c:a", "pcm_s16le"]),
        "mp4" => Ok(&["-c:v", "libx264", "-c:a", "aac", "-movflags", "+faststart"]),
        "webm" => Ok(&["-c:v", "libvpx-vp9", "-c:a", "libopus"]),
        _ => Err("Unsupported format".into())
    }
}
#[tauri::command]
async fn convert_media(data: Vec<u8>, format: String) -> Result<Vec<u8>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let args = codec(&format)?;
        if data.is_empty() || data.len() > LIMIT { return Err("Input exceeds 64 MB or is empty".into()); }
        let dir = tempfile::tempdir().map_err(|e| e.to_string())?;
        let input = dir.path().join("input");
        let output = dir.path().join(format!("output.{format}"));
        fs::write(&input, data).map_err(|e| e.to_string())?;
        let result = Command::new("ffmpeg")
            .args(["-nostdin", "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file", "-format_whitelist", "mov,matroska,webm,mp3,wav,ogg,flac,aac", "-i"])
            .arg(&input).args(args).args(["-fs", "67108864"]).arg(&output)
            .stdin(Stdio::null()).stdout(Stdio::null()).output()
            .map_err(|e| format!("FFmpeg unavailable: {e}"))?;
        if !result.status.success() { return Err(format!("FFmpeg failed: {}", String::from_utf8_lossy(&result.stderr))); }
        let size = fs::metadata(&output).map_err(|e|e.to_string())?.len();
        if size == 0 || size >= LIMIT as u64 { return Err("Output is empty or exceeds 64 MB".into()); }
        fs::read(output).map_err(|e| e.to_string())
    }).await.map_err(|e|e.to_string())?
}
fn main() {
    tauri::Builder::default().invoke_handler(tauri::generate_handler![convert_media])
        .run(tauri::generate_context!()).expect("failed to start Kutvori");
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn allowed_codecs() { for f in ["mp3","wav","mp4","webm"] { assert!(codec(f).is_ok()); } }
    #[test] fn rejects_path_or_options() { for f in ["../mp3","-i","exe","MP4"] { assert!(codec(f).is_err()); } }
}
