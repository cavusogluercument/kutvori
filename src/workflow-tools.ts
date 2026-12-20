import {convertImage,mergePDF,makeZip,safeName,basename,hashReport} from './tools';
const HEADER=32, AUTH_TAG=16, MAX=64*1024*1024, ROUNDS=600_000;
const magic=new TextEncoder().encode('KTV1');
const bytes=(x:string)=>new TextEncoder().encode(x);
async function key(password:string,salt:Uint8Array<ArrayBuffer>,mode:KeyUsage){
 const material=await crypto.subtle.importKey('raw',bytes(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:ROUNDS},material,{name:'AES-GCM',length:256},false,[mode]);
}
function passwordValid(password:string,encrypt:boolean){const length=bytes(password).length;if(length>1024||length<(encrypt?12:1))throw Error(encrypt?'Password must contain at least 12 UTF-8 bytes (maximum 1024)':'Enter a valid password')}
export async function encryptBytes(input:ArrayBuffer,password:string):Promise<Uint8Array<ArrayBuffer>>{
 passwordValid(password,true);if(input.byteLength>MAX)throw Error('Input exceeds 64 MB');
 const header=new Uint8Array(HEADER);header.set(magic);header.set(crypto.getRandomValues(new Uint8Array(16)),4);header.set(crypto.getRandomValues(new Uint8Array(12)),20);
 const k=await key(password,header.slice(4,20),'encrypt');
 const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:header.slice(20),additionalData:header,tagLength:128},k,input));
 const result=new Uint8Array(header.length+encrypted.length);result.set(header);result.set(encrypted,HEADER);return result;
}
export async function decryptBytes(input:ArrayBuffer,password:string):Promise<ArrayBuffer>{
 passwordValid(password,false);const data=new Uint8Array(input);
 if(data.length<HEADER+AUTH_TAG||data.length>MAX+HEADER+AUTH_TAG||!magic.every((v,i)=>data[i]===v))throw Error('Invalid Kutvori encrypted file');
 const header=data.slice(0,HEADER);
 const k=await key(password,header.slice(4,20),'decrypt');
 try{return await crypto.subtle.decrypt({name:'AES-GCM',iv:header.slice(20),additionalData:header,tagLength:128},k,data.slice(HEADER))}catch{throw Error('Incorrect password or corrupted encrypted file')}
}
export type RenameOptions={prefix:string;suffix:string;find:string;replace:string;number:boolean;start:number};
function boundedName(value:string){const normalized=safeName(value).replace(/[. ]+$/,'').slice(0,180)||'file';return /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(normalized)?'_'+normalized:normalized}
export function renamePlan(names:string[],options:RenameOptions):string[]{
 if(!Number.isInteger(options.start)||options.start<0||options.start>999999)throw Error('Invalid numbering start');
 const used=new Set<string>();
 return names.map((original,index)=>{
 const dot=original.lastIndexOf('.');const ext=dot>0?original.slice(dot):'';let name=dot>0?original.slice(0,dot):original;
 if(options.find)name=name.split(options.find).join(options.replace);
 const stem=boundedName(options.prefix+(options.number?String(options.start+index).padStart(3,'0')+'-':'')+name+options.suffix);
 const extension=ext?safeName(ext.slice(1)).slice(0,32):'';
 const ending=extension?'.'+extension:'';
 const build=(prefix:string)=>boundedName((prefix+stem).slice(0,179-ending.length)+ending);
 let candidate=build(''),n=2;
 while(used.has(candidate.toLowerCase()))candidate=build(String(n++)+'-');
 used.add(candidate.toLowerCase());return candidate
 })
}
export async function renameArchive(files:File[],options:RenameOptions){const plan=renamePlan(files.map(f=>f.name),options);return makeZip(files.map((f,i)=>new File([f],plan[i],{type:f.type})))}
export type Pipeline='images-webp'|'pdf-merge'|'archive-verify';
export async function runPipeline(files:File[],pipeline:Pipeline,onStep:(stage:number)=>void=()=>{}){
 if(!files.length)throw Error('Select files');
 let outputs:File[]=[];
 if(pipeline==='images-webp'){for(const f of files)outputs.push(new File([await convertImage(f,'webp',85,0)],safeName(basename(f.name))+'.webp',{type:'image/webp'}))}
 else if(pipeline==='pdf-merge')outputs=[new File([await mergePDF(files)],'merged.pdf',{type:'application/pdf'})];
 else if(pipeline==='archive-verify')outputs=files;
 else throw Error('Unknown pipeline');
 onStep(1);
 const unique=renamePlan(outputs.map(f=>f.name),{prefix:'',suffix:'',find:'',replace:'',number:false,start:1});
 outputs=outputs.map((f,i)=>new File([f],unique[i],{type:f.type}));
 // Avoid a user supplied file name colliding with the manifest.
 const used=new Set(unique.map(n=>n.toLowerCase()));let manifest='KUTVORI-SHA256SUMS.txt',i=2;while(used.has(manifest.toLowerCase()))manifest='KUTVORI-SHA256SUMS-'+i+++'.txt';
 const report=new File([await hashReport(outputs)],manifest,{type:'text/plain'});
 onStep(2);
 const result=await makeZip([...outputs,report]);onStep(3);return result
}
