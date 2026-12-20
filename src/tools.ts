import { PDFDocument } from 'pdf-lib';
import {zipSync,strToU8} from 'fflate';
export type Tool = 'image'|'pdf'|'archive'|'hash'|'text'|'media';
export const formats = ['png','jpeg','webp'] as const;
export function basename(name:string){return name.replace(/\.[^.]+$/,'')||'file'}
export function safeName(name:string){return name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^\.+/,'')||'file'}
export async function convertImage(file:File,format:string,quality:number,width:number){
 if(!formats.includes(format as typeof formats[number])) throw Error('Unsupported image format');
 const bitmap=await createImageBitmap(file);
 try{
 const w=width>0?Math.min(width,bitmap.width):bitmap.width; const h=Math.max(1,Math.round(bitmap.height*w/bitmap.width));
 if(w*h>40_000_000) throw Error('Image exceeds 40 megapixels');
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'); if(!ctx) throw Error('Canvas unavailable');
 if(format==='jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h)}
 ctx.drawImage(bitmap,0,0,w,h);
 return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/'+format?resolve(b):reject(Error('Encoding failed')),'image/'+format,quality/100));
 }finally{bitmap.close()}
}
export async function mergePDF(files:File[]){const doc=await PDFDocument.create();for(const f of files){const src=await PDFDocument.load(await f.arrayBuffer()); const pages=await doc.copyPages(src,src.getPageIndices());pages.forEach(p=>doc.addPage(p))}return new Blob([new Uint8Array(await doc.save())],{type:'application/pdf'})}
export async function makeZip(files:File[]){const entries:Record<string,Uint8Array>=Object.create(null);for(const f of files){let n=safeName(f.name),i=2;while(Object.hasOwn(entries,n))n=i+++'-'+safeName(f.name);entries[n]=new Uint8Array(await f.arrayBuffer())}return new Blob([new Uint8Array(zipSync(entries,{level:6}))],{type:'application/zip'})}
export async function sha256(bytes:ArrayBuffer){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')}
export async function hashReport(files:File[]){return new Blob([files.length? (await Promise.all(files.map(async f=>(await sha256(await f.arrayBuffer()))+'  '+safeName(f.name)))).join('\n')+'\n':''],{type:'text/plain'})}
export function transformText(value:string,action:string){if(action==='uppercase')return value.toUpperCase();if(action==='lowercase')return value.toLowerCase();if(action==='trim')return value.split(/\r?\n/).map(s=>s.trim()).join('\n').trim();if(action==='json')return JSON.stringify(JSON.parse(value),null,2);throw Error('Unknown text operation')}
export function textBlob(value:string,action:string){return new Blob([strToU8(transformText(value,action))],{type:'text/plain;charset=utf-8'})}
