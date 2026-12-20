"""CLI-only smoke check of the same FFmpeg trim/codec options; not a Tauri IPC test."""
import json, pathlib, subprocess, tempfile
def run(*args):
    return subprocess.run(args,check=True,capture_output=True,text=True,timeout=30)
with tempfile.TemporaryDirectory() as d:
    root=pathlib.Path(d); source=root/'input.wav'
    run('ffmpeg','-nostdin','-hide_banner','-loglevel','error','-f','lavfi','-i','sine=frequency=440:duration=2','-c:a','pcm_s16le',str(source))
    for fmt,codec in [('mp3','libmp3lame'),('wav','pcm_s16le')]:
        out=root/f'output.{fmt}'
        args=['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm,mp3,wav,ogg,flac,aac','-ss','0.5','-i',str(source),'-vn','-c:a',codec,'-t','0.75']
        if fmt!='wav':args+=['-b:a','128k']
        run(*args,'-threads','2','-fs','67108864',str(out))
        info=json.loads(run('ffprobe','-v','error','-show_entries','format=duration','-of','json',str(out)).stdout)
        duration=float(info['format']['duration']);assert 0.65<=duration<=0.9,(fmt,duration)
        print(f'PASS {fmt}: {duration:.3f}s, {out.stat().st_size} bytes')
    video=root/'input.mkv'
    run('ffmpeg','-nostdin','-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=teal:s=160x120:r=15:d=2','-f','lavfi','-i','sine=frequency=550:duration=2','-c:v','libx264','-c:a','aac','-shortest',str(video))
    for fmt,codecs in [('mp4',['-c:v','libx264','-c:a','aac','-movflags','+faststart']),('webm',['-c:v','libvpx-vp9','-c:a','libopus'])]:
        out=root/f'output.{fmt}'
        run('ffmpeg','-nostdin','-hide_banner','-loglevel','error','-protocol_whitelist','file','-format_whitelist','mov,matroska,webm,mp3,wav,ogg,flac,aac','-ss','0.5','-i',str(video),*codecs,'-t','0.75','-b:a','128k','-threads','2','-fs','67108864',str(out))
        info=json.loads(run('ffprobe','-v','error','-show_entries','format=duration','-of','json',str(out)).stdout)
        duration=float(info['format']['duration']);assert 0.65<=duration<=0.9,(fmt,duration)
        print(f'PASS {fmt}: {duration:.3f}s, {out.stat().st_size} bytes')
