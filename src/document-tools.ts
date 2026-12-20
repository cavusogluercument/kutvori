import {PDFDocument} from 'pdf-lib';
import {unzipSync} from 'fflate';
const MB=1024*1024;
export async function optimizePDF(file:File){
 const original=new Uint8Array(await file.arrayBuffer());
 const pdf=await PDFDocument.load(original,{updateMetadata:false});
 const optimized=new Uint8Array(await pdf.save({useObjectStreams:true,addDefaultPage:false,updateFieldAppearances:false}));
 // Do not rewrite a smaller original, or claim a size reduction when none is possible.
 const result=optimized.length<original.length?optimized:original;
 return {blob:new Blob([result],{type:'application/pdf'}),before:original.length,after:result.length,changed:result===optimized};
}
export interface ArchiveEntry{name:string;size:number;compressed:number}
export function inspectArchive(data:Uint8Array):ArchiveEntry[]{
 const entries:ArchiveEntry[]=[];let total=0;
 unzipSync(data,{filter:f=>{total+=f.originalSize;if(entries.length>=5000||total>128*MB)throw Error('Archive exceeds 5000 entries or 128 MB uncompressed');entries.push({name:f.name,size:f.originalSize,compressed:f.size});return false}});
 return entries;
}
export function assertOfficeArchive(bytes:Uint8Array,kind:'docx'|'xlsx'){
 const entries=inspectArchive(bytes);
 const required=kind==='docx'?'word/document.xml':'xl/workbook.xml';
 if(!entries.some(e=>e.name===required)||!entries.some(e=>e.name==='[Content_Types].xml'))throw Error('Invalid '+kind.toUpperCase()+' package');
}
export async function extractDocx(file:File){
 const buffer=await file.arrayBuffer();assertOfficeArchive(new Uint8Array(buffer),'docx');
 const mammoth=await import('mammoth');const result=await mammoth.extractRawText({arrayBuffer:buffer});
 return new Blob([result.value],{type:'text/plain;charset=utf-8'})
}
export function csvCell(value:unknown):string{
 if(value===null||value===undefined)return '';
 let text=String(value);
 if(typeof value==='string'&&/^[\s]*[=+\-@\t\r]/.test(text))text="'"+text;
 return /[",\r\n]/.test(text)?'"'+text.replace(/"/g,'""')+'"':text;
}
export async function spreadsheetCsv(file:File,sheetIndex:number){
 const buffer=await file.arrayBuffer();assertOfficeArchive(new Uint8Array(buffer),'xlsx');
 const {Workbook}=await import('exceljs');const book=new Workbook();await book.xlsx.load(buffer);
 if(!Number.isInteger(sheetIndex)||sheetIndex<1||sheetIndex>book.worksheets.length)throw Error('Worksheet number not found');
 const sheet=book.worksheets[sheetIndex-1];
 if(sheet.rowCount>10000||sheet.columnCount>100||sheet.rowCount*sheet.columnCount>500000)throw Error('Worksheet exceeds export limit');
 const rows:string[]=[];for(let i=1;i<=sheet.rowCount;i++){const row=sheet.getRow(i);const cells:string[]=[];for(let j=1;j<=sheet.columnCount;j++){const cell=row.getCell(j);const value=cell.value;let v:unknown=value;if(value instanceof Date)v=value.toISOString();else if(value&&typeof value==='object'){if('result' in value)v=value.result??'';else v=cell.text}cells.push(csvCell(v))}rows.push(cells.join(','))}
 return new Blob(['\uFEFF'+rows.join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'})
}
export async function recognizeImage(file:File,language:'eng'|'tur',onProgress:(n:number)=>void){
 const bitmap=await createImageBitmap(file);try{if(bitmap.width*bitmap.height>16_000_000)throw Error('OCR image exceeds 16 megapixels')}finally{bitmap.close()}
 const {createWorker}=await import('tesseract.js');
 const base=new URL('ocr/',document.baseURI).href;
 const worker=await createWorker(language,1,{workerPath:base+'worker.min.js',corePath:base+'core/',langPath:base+'lang/',workerBlobURL:false,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text')onProgress(Math.round(m.progress*100))}});
 try{const result=await worker.recognize(file);return result.data.text}finally{await worker.terminate()}
}
