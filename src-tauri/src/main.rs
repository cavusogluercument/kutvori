#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use std::{fs, io::Read, process::{Command, Stdio}, thread, time::{Duration, Instant}};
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
fn validate_options(start: f64, duration: f64, bitrate: u32) -> Result<(), String> {
    if !start.is_finite() || !duration.is_finite() || !(0.0..=86400.0).contains(&start) || !(0.0..=86400.0).contains(&duration) {
        return Err("Invalid media timing".into());
    }
    if ![64,96,128,192,256,320].contains(&bitrate) { return Err("Invalid audio bitrate".into()); }
    Ok(())
}
#[tauri::command]
async fn convert_media(data: Vec<u8>, format: String, start: f64, duration: f64, bitrate: u32) -> Result<Vec<u8>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let args = codec(&format)?;
        validate_options(start,duration,bitrate)?;
        if data.is_empty() || data.len() > LIMIT { return Err("Input exceeds 64 MB or is empty".into()); }
        let dir = tempfile::tempdir().map_err(|e| e.to_string())?;
        let input = dir.path().join("input");
        let output = dir.path().join(format!("output.{format}"));
        let log_path = dir.path().join("ffmpeg.log");
        fs::write(&input, data).map_err(|e| e.to_string())?;
        let log = fs::File::create(&log_path).map_err(|e|e.to_string())?;
        let mut command=Command::new("ffmpeg");
        command.args(["-nostdin", "-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file", "-format_whitelist", "mov,matroska,webm,mp3,wav,ogg,flac,aac"]);
        if start>0.0 { command.arg("-ss").arg(start.to_string()); }
        command.arg("-i").arg(&input).args(args);
        if duration>0.0 { command.arg("-t").arg(duration.to_string()); }
        if format!="wav" { command.arg("-b:a").arg(format!("{bitrate}k")); }
        command.args(["-threads", "2", "-fs", "67108864"]).arg(&output);
        let mut child=command.stdin(Stdio::null()).stdout(Stdio::null()).stderr(Stdio::from(log)).spawn()
            .map_err(|e| format!("FFmpeg unavailable: {e}"))?;
        let started=Instant::now();
        let status=loop {
            match child.try_wait(){
                Ok(Some(status))=>break status,
                Ok(None) if started.elapsed() < Duration::from_secs(120)=>thread::sleep(Duration::from_millis(100)),
                Ok(None)=>{let _=child.kill();let _=child.wait();return Err("Media conversion exceeded 120 seconds".into())},
                Err(e)=>{let _=child.kill();let _=child.wait();return Err(e.to_string())}
            }
        };
        if !status.success() {
            let mut stderr=String::new();
            if let Ok(file)=fs::File::open(&log_path){let _=file.take(8192).read_to_string(&mut stderr);}
            return Err(format!("FFmpeg failed: {stderr}"));
        }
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
    #[test] fn options_are_validated() { assert!(validate_options(0.5,1.0,128).is_ok());assert!(validate_options(-1.0,0.0,128).is_err());assert!(validate_options(f64::NAN,0.0,128).is_err());assert!(validate_options(0.0,1.0,999).is_err()); }
}
