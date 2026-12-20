import { PDFDocument, degrees } from 'pdf-lib';
import {zipSync,strToU8} from 'fflate';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
export type Tool = 'image'|'pdf'|'pdf-pages'|'archive'|'hash'|'text'|'media'|'qr'|'history'|'ocr'|'documents'|'metadata'|'pdf-optimize'|'vault'|'rename'|'pipeline'|'background'|'upscale'|'builder'|'queue'|'settings';
export const formats = ['png','jpeg','webp'] as const;
export function basename(name:string){return name.replace(/\.[^.]+$/,'')||'file'}
export function safeName(name:string){return name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^\.+/,'')||'file'}
export async function convertImage(file:File,format:string,quality:number,width:number,rotation=0,grayscale=false,flip=false){
 if(!formats.includes(format as typeof formats[number])) throw Error('Unsupported image format');
 const bitmap=await createImageBitmap(file);
 try{
 if(![0,90,180,270].includes(rotation)) throw Error('Invalid rotation');
 const w=width>0?Math.min(width,bitmap.width):bitmap.width; const h=Math.max(1,Math.round(bitmap.height*w/bitmap.width));
 if(w*h>40_000_000) throw Error('Image exceeds 40 megapixels');
 const canvas=document.createElement('canvas');canvas.width=rotation%180?h:w;canvas.height=rotation%180?w:h;
 const ctx=canvas.getContext('2d'); if(!ctx) throw Error('Canvas unavailable');
 if(format==='jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)}
 ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(rotation*Math.PI/180);
 if(flip)ctx.scale(-1,1);if(grayscale)ctx.filter='grayscale(1)';
 ctx.drawImage(bitmap,-w/2,-h/2,w,h);
 return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/'+format?resolve(b):reject(Error('Encoding failed')),'image/'+format,quality/100));
 }finally{bitmap.close()}
}
export async function mergePDF(files:File[]){const doc=await PDFDocument.create();for(const f of files){const src=await PDFDocument.load(await f.arrayBuffer()); const pages=await doc.copyPages(src,src.getPageIndices());pages.forEach(p=>doc.addPage(p))}return new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'})}
export async function makeZip(files:File[],level:0|1|2|3|4|5|6|7|8|9=6){const entries:Record<string,Uint8Array>=Object.create(null);for(const f of files){let n=safeName(f.name),i=2;while(Object.hasOwn(entries,n))n=i+++'-'+safeName(f.name);entries[n]=new Uint8Array(await f.arrayBuffer())}return new Blob([new Uint8Array(zipSync(entries,{level}))],{type:'application/zip'})}
export async function sha256(bytes:ArrayBuffer){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')}
export async function hashReport(files:File[]){return new Blob([files.length? (await Promise.all(files.map(async f=>(await sha256(await f.arrayBuffer()))+'  '+safeName(f.name)))).join('\n')+'\n':''],{type:'text/plain'})}
export function transformText(value:string,action:string){if(action==='uppercase')return value.toUpperCase();if(action==='lowercase')return value.toLowerCase();if(action==='trim')return value.split(/\r?\n/).map(s=>s.trim()).join('\n').trim();if(action==='json')return JSON.stringify(JSON.parse(value),null,2);throw Error('Unknown text operation')}
export function textBlob(value:string,action:string){return new Blob([strToU8(transformText(value,action))],{type:'text/plain;charset=utf-8'})}

export function parsePages(value:string,count:number):number[]{
 if(!Number.isSafeInteger(count)||count<1||count>10000)throw Error('Unsupported page count');
 if(!value.trim())throw Error('Enter pages or ranges (e.g. 1,3-5)');
 const result:number[]=[];
 for(const item of value.split(',')){
  const m=item.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if(!m)throw Error('Invalid page selection: '+item);
  const start=Number(m[1]),end=m[2]?Number(m[2]):start;
  if(start<1||end<1||start>count||end>count)throw Error('Page number outside document');
  const step=start<=end?1:-1;
  for(let i=start;;i+=step){result.push(i-1);if(result.length>1000)throw Error('Maximum 1000 selected pages');if(i===end)break}
 }
 return result;
}
export async function editPDF(file:File,range:string,rotation=0){if(![0,90,180,270].includes(rotation))throw Error('Invalid rotation');const src=await PDFDocument.load(await file.arrayBuffer());const doc=await PDFDocument.create();const selected=parsePages(range,src.getPageCount());for(const page of await doc.copyPages(src,selected)){page.setRotation(degrees((page.getRotation().angle+rotation)%360));doc.addPage(page)}return new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'})}
export async function splitPDF(file:File){const src=await PDFDocument.load(await file.arrayBuffer());if(src.getPageCount()>200)throw Error('Maximum 200 pages for split');
 const entries:Record<string,Uint8Array>={};for(const i of src.getPageIndices()){const d=await PDFDocument.create();const [page]=await d.copyPages(src,[i]);d.addPage(page);entries['page-'+String(i+1).padStart(3,'0')+'.pdf']=await d.save()}
 return new Blob([new Uint8Array(zipSync(entries,{level:6}))],{type:'application/zip'})
}
export async function encodeQR(text:string){if(!text.trim()||new TextEncoder().encode(text).length>1000)throw Error('QR text must be 1–1000 UTF-8 bytes');const canvas=document.createElement('canvas');await QRCode.toCanvas(canvas,text,{width:512,margin:4,errorCorrectionLevel:'M'});return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('QR encoding failed')),'image/png'))}
export async function decodeQR(file:File){const bitmap=await createImageBitmap(file);try{if(bitmap.width*bitmap.height>16_000_000)throw Error('QR image exceeds 16 megapixels');const c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas unavailable');ctx.drawImage(bitmap,0,0);const data=ctx.getImageData(0,0,c.width,c.height);const result=jsQR(data.data,c.width,c.height);if(!result)throw Error('No QR code detected');return result.data}finally{bitmap.close()}}
export type HistoryEntry={tool:Exclude<Tool,'history'>,at:string,count:number,size:number};
const historyKey='kutvori:history:v1';
export function readHistory(storage:Storage):HistoryEntry[]{try{const value:unknown=JSON.parse(storage.getItem(historyKey)||'[]');if(!Array.isArray(value))return [];return value.filter((x):x is HistoryEntry=>!!x&&typeof x==='object'&&['image','pdf','pdf-pages','archive','hash','text','media','qr','ocr','documents','metadata','pdf-optimize','vault','rename','pipeline','background','upscale','builder'].includes(x.tool)&&typeof x.at==='string'&&Number.isFinite(Date.parse(x.at))&&Number.isSafeInteger(x.count)&&x.count>0&&Number.isSafeInteger(x.size)&&x.size>=0).slice(0,50)}catch{return []}}
export function saveHistory(storage:Storage,entries:HistoryEntry[]){try{storage.setItem(historyKey,JSON.stringify(entries.slice(0,50)))}catch{/* session fallback */}}
