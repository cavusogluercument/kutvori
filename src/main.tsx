import React,{useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Image,Files,Archive,ShieldCheck,Type,Film,FolderOpen,UploadCloud,Download,X,Check,ChevronRight,Globe,Lock,Layers,ArrowRight,Plus,Settings2} from 'lucide-react';
import {invoke,isTauri} from '@tauri-apps/api/core';
import {type Tool,convertImage,mergePDF,makeZip,hashReport,textBlob,basename,safeName} from './tools';
import './style.css';
type Lang='en'|'tr';
const tools=[{id:'image',icon:Image,en:'Image converter',tr:'Görsel dönüştürücü',desc:'PNG · JPEG · WEBP',color:'#5edcc0'},
{id:'pdf',icon:Files,en:'PDF merge',tr:'PDF birleştir',desc:'PDF',color:'#f6a6a1'},
{id:'archive',icon:Archive,en:'ZIP archive',tr:'ZIP arşivi',desc:'ZIP',color:'#e9bf77'},
{id:'hash',icon:ShieldCheck,en:'File checksum',tr:'Dosya özeti',desc:'SHA-256',color:'#a9a2f5'},
{id:'text',icon:Type,en:'Text studio',tr:'Metin stüdyosu',desc:'TXT · JSON',color:'#78c7ff'},
{id:'media',icon:Film,en:'Media converter',tr:'Medya dönüştürücü',desc:'MP4 · MP3 · WAV',color:'#f0a4df'}] as const;
type Result={name:string,blob:Blob};
const fmt=(n:number)=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB';
function App(){
 const [lang,L]=useState<Lang>('en'),[tool,T]=useState<Tool>('image'),[files,F]=useState<File[]>([]),[format,S]=useState('webp'),[quality,Q]=useState(85),[width,W]=useState(0),[value,V]=useState(''),[action,A]=useState('json'),[media,M]=useState('mp3'),[results,R]=useState<Result[]>([]),[busy,B]=useState(false),[err,E]=useState(''),[drag,D]=useState(false);
 const input=useRef<HTMLInputElement>(null);const tr=(a:string,b:string)=>lang==='en'?a:b;const current=tools.find(t=>t.id===tool)!;
 const change=(id:Tool)=>{if(busy)return;T(id);F([]);R([]);E('')};
 function add(list:FileList|File[]){if(busy)return; const incoming=Array.from(list);if([...files,...incoming].length>30||[...files,...incoming].reduce((a,f)=>a+f.size,0)>64*1024*1024){E(tr('Limit: 30 files, 64 MB total.','Sınır: 30 dosya, toplam 64 MB.'));return}F(prev=>[...prev,...incoming]);R([]);E('')}
 async function run(){B(true);E('');R([]);try{let out:Result[]=[];
 if(tool==='image'){for(const f of files)out.push({name:safeName(basename(f.name))+'.'+format,blob:await convertImage(f,format,quality,width)})}
 else if(tool==='pdf')out=[{name:'merged.pdf',blob:await mergePDF(files)}];
 else if(tool==='archive')out=[{name:'kutvori.zip',blob:await makeZip(files)}];
 else if(tool==='hash')out=[{name:'SHA256SUMS.txt',blob:await hashReport(files)}];
 else if(tool==='text')out=[{name:action==='json'?'formatted.json':'result.txt',blob:textBlob(value,action)}];
 else {if(!isTauri())throw Error('Media conversion requires the desktop application and FFmpeg.');for(const f of files){const data=await invoke<number[]>('convert_media',{data:Array.from(new Uint8Array(await f.arrayBuffer())),format:media});out.push({name:safeName(basename(f.name))+'.'+media,blob:new Blob([new Uint8Array(data)])})}}
 R(out);
 }catch(e){E(String(e instanceof Error?e.message:e))}finally{B(false)}}
 function download(r:Result){const url=URL.createObjectURL(r.blob);const a=document.createElement('a');a.href=url;a.download=r.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)}
 return <div className="shell"><aside><div className="brand"><div className="mark">K<span>↗</span></div><div><strong>kutvori<span>.</span></strong><small>FILE STUDIO</small></div></div><div className="nav-label">{tr('WORKSPACE','ÇALIŞMA ALANI')}</div><nav>{tools.map(t=><button className={tool===t.id?'active':''} key={t.id} onClick={()=>change(t.id)} disabled={busy}><t.icon size={18}/><span>{t[lang]}</span>{tool===t.id&&<ChevronRight size={15}/>}</button>)}</nav><div className="sidebar-foot"><Lock size={16}/><div><b>{tr('Local by design','Yerel çalışma')}</b><small>{tr('Files stay on your device','Dosyalar cihazınızda kalır')}</small></div></div></aside>
 <main><header><div className="breadcrumb"><Layers size={17}/> {tr('Workspace','Çalışma alanı')} <ChevronRight size={14}/> <span>{current[lang]}</span></div><button className="language" onClick={()=>L(lang==='en'?'tr':'en')}><Globe size={16}/> {lang.toUpperCase()}</button></header>
 <section className="intro"><div><div className="eyebrow">{tr('YOUR FILES, YOUR RULES','DOSYALARINIZ, KURALLARINIZ')}</div><h1>{current[lang]}<span>.</span></h1><p>{tr('Convert, organize and protect your files in one focused workspace.','Dosyalarınızı tek çalışma alanında dönüştürün, düzenleyin ve koruyun.')}</p></div><div className="status"><span/> {isTauri()?tr('Desktop mode','Masaüstü modu'):tr('Browser preview','Tarayıcı önizlemesi')}</div></section>
 <div className="workspace"><div className="panel input-panel"><div className="panel-title"><FolderOpen size={19}/><h2>{tr('Input','Girdi')}</h2><span>{files.length} {tr('files','dosya')}</span></div>
 {tool==='text'?<textarea disabled={busy} value={value} onChange={e=>{V(e.target.value);R([])}} placeholder={tr('Paste text or JSON here…','Metin veya JSON yapıştırın…')}/>:<><input type="file" ref={input} multiple hidden onChange={e=>{if(e.target.files)add(e.target.files);e.target.value=''}} accept={tool==='image'?'image/*':tool==='pdf'?'.pdf':tool==='media'?'audio/*,video/*':undefined}/><button disabled={busy} className={'drop '+(drag?'drag':'')} onClick={()=>input.current?.click()} onDragOver={e=>{e.preventDefault();D(true)}} onDragLeave={()=>D(false)} onDrop={e=>{e.preventDefault();D(false);add(e.dataTransfer.files)}}><div className="upload-icon"><UploadCloud size={27}/></div><b>{tr('Drop files here','Dosyaları buraya bırakın')}</b><small>{tr('or browse your device','veya cihazınızdan seçin')}</small><span className="browse"><Plus size={15}/> {tr('Choose files','Dosya seç')}</span></button>{files.map((f,i)=><div className="file" key={i}><Files size={18}/><div><b>{f.name}</b><small>{fmt(f.size)}</small></div><button aria-label="Remove" disabled={busy} onClick={()=>{F(files.filter((_,j)=>i!==j));R([])}}><X size={16}/></button></div>)}</>}
 </div><div className="panel options"><div className="panel-title"><Settings2 size={19}/><h2>{tr('Settings','Ayarlar')}</h2></div><div className="settings-body">
 {tool==='image'&&<><label>{tr('Output format','Çıktı formatı')}<select disabled={busy} value={format} onChange={e=>S(e.target.value)}><option value="webp">WebP</option><option value="png">PNG</option><option value="jpeg">JPEG</option></select></label><label>{tr('Quality','Kalite')} <b>{quality}%</b><input type="range" min="10" max="100" value={quality} disabled={busy||format==='png'} onChange={e=>Q(+e.target.value)}/></label><label>{tr('Maximum width (0 = original)','Maks. genişlik (0 = orijinal)')}<input type="number" min="0" max="10000" value={width} disabled={busy} onChange={e=>W(Math.max(0,+e.target.value))}/></label></>}
 {tool==='pdf'&&<p>{tr('Merge PDF documents in the order shown.','PDF belgelerini gösterilen sırada birleştirir.')}</p>}
 {tool==='archive'&&<p>{tr('Create one compressed ZIP file from your selection. Duplicate names are preserved with a prefix.','Seçiminizden tek ZIP oluşturur. Aynı dosya adları önek ile korunur.')}</p>}
 {tool==='hash'&&<p>{tr('Create a SHA-256 checksum report to verify file integrity.','Dosya bütünlüğü için SHA-256 özet raporu oluşturur.')}</p>}
 {tool==='text'&&<label>{tr('Operation','İşlem')}<select disabled={busy} value={action} onChange={e=>A(e.target.value)}><option value="json">JSON format</option><option value="uppercase">{tr('Uppercase','Büyük harf')}</option><option value="lowercase">{tr('Lowercase','Küçük harf')}</option><option value="trim">{tr('Trim lines','Boşlukları temizle')}</option></select></label>}
 {tool==='media'&&<><label>{tr('Output format','Çıktı formatı')}<select disabled={busy} value={media} onChange={e=>M(e.target.value)}>{['mp3','wav','mp4','webm'].map(m=><option key={m}>{m}</option>)}</select></label><p>{tr('Requires the native desktop app and FFmpeg installed on PATH.','Masaüstü uygulaması ve PATH üzerinde FFmpeg gerektirir.')}</p></>}
 <button className="primary" disabled={busy||(tool==='text'?!value:!files.length)||(tool==='media'&&!isTauri())} onClick={run}>{busy?tr('Processing…','İşleniyor…'):tr('Process files','İşlemi başlat')}<ArrowRight size={18}/></button>
 {err&&<div role="alert" className="error">{err}</div>}</div></div></div>
 <div className="panel results"><div className="panel-title"><Download size={19}/><h2>{tr('Output','Çıktı')}</h2><span>{results.length} {tr('ready','hazır')}</span></div>{results.length?results.map((r,i)=><div className="file" key={i}><Check size={18}/><div><b>{r.name}</b><small>{fmt(r.blob.size)}</small></div><button className="download" onClick={()=>download(r)}><Download size={16}/> {tr('Download','İndir')}</button></div>):<div className="empty">{tr('Your processed files will appear here.','İşlenen dosyalar burada görünecek.')}</div>}</div><footer>© Kutvori · v0.1.0 <span>{tr('No uploads. No accounts.','Yükleme yok. Hesap yok.')}</span></footer></main></div>
}
createRoot(document.getElementById('root')!).render(<App/>)
