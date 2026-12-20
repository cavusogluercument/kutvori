import {convertImage,makeZip,hashReport,safeName,basename} from './tools';
export type Step='png'|'webp'|'grayscale'|'checksum'|'zip';
export const steps:Step[]=['png','webp','grayscale','checksum','zip'];
export function validateSteps(sequence:Step[]){
 if(!sequence.length||sequence.length>8||sequence.some(x=>!steps.includes(x)))throw Error('Choose 1–8 supported steps');
 let terminal=false;
 for(const s of sequence){if(terminal)throw Error('ZIP must be the final step');if(s==='zip')terminal=true}
 const manifest=sequence.indexOf('checksum');if(manifest>=0&&sequence.slice(manifest+1).some(s=>s!=='zip'))throw Error('Checksum must be last or followed by ZIP');
}
export type Output={name:string,blob:Blob};
export async function customWorkflow(input:File[],sequence:Step[],progress:(n:number)=>void=()=>{},signal?:AbortSignal):Promise<Output[]>{
 validateSteps(sequence);if(!input.length)throw Error('Select files');
 let files=input.slice();
 const check=()=>{if(signal?.aborted)throw new DOMException('Cancelled','AbortError')};
 for(let i=0;i<sequence.length;i++){
  check();const s=sequence[i];
  if(s==='png'||s==='webp'||s==='grayscale'){
   const converted:File[]=[];for(const f of files){check();const fmt=s==='webp'?'webp':'png';const b=await convertImage(f,fmt,85,0,0,s==='grayscale');converted.push(new File([b],safeName(basename(f.name))+'.'+fmt,{type:b.type}))}files=converted
  }else if(s==='checksum'){
   // Normalize duplicate filenames before hashing so ZIP names and manifest agree.
   const used=new Set<string>();files=files.map(f=>{let n=safeName(f.name),j=2;while(used.has(n.toLowerCase()))n=j+++'-'+safeName(f.name);used.add(n.toLowerCase());return new File([f],n,{type:f.type})});
   let n='KUTVORI-SHA256SUMS.txt',j=2;while(used.has(n.toLowerCase()))n='KUTVORI-SHA256SUMS-'+j+++'.txt';files.push(new File([await hashReport(files)],n,{type:'text/plain'}))
  }else if(s==='zip'){files=[new File([await makeZip(files)],'kutvori-custom.zip',{type:'application/zip'})]}
  check();progress(Math.round((i+1)/sequence.length*100))
 }
 return files.map(f=>({name:f.name,blob:f}))
}
export type JobStatus='queued'|'running'|'completed'|'failed'|'cancelled';
export type Job={id:number;label:string;status:JobStatus;progress:number;results:Output[];error?:string};
type Task=(progress:(n:number)=>void,signal:AbortSignal)=>Promise<Output[]>;
export class JobQueue {
 private jobs:Job[]=[];private tasks=new Map<number,Task>();private active?:AbortController;private activeId?:number;private running=false;private serial=0;private listeners=new Set<()=>void>();
 getSnapshot=()=>this.jobs;
 subscribe=(f:()=>void)=>{this.listeners.add(f);return ()=>{this.listeners.delete(f)}};
 private update(id:number,patch:Partial<Job>){this.jobs=this.jobs.map(j=>j.id===id?{...j,...patch}:j);this.emit()}
 private emit(){this.listeners.forEach(f=>f())}
 enqueue(label:string,task:Task){if(this.jobs.length>=20)throw Error('Queue limit: 20 jobs; clear completed jobs');const id=++this.serial;this.tasks.set(id,task);this.jobs=[...this.jobs,{id,label,status:'queued',progress:0,results:[]}];this.emit();return id}
 cancel(id:number){const job=this.jobs.find(j=>j.id===id);if(job?.status==='queued'){this.tasks.delete(id);this.update(id,{status:'cancelled'})}else if(job?.status==='running'&&this.activeId===id){this.active?.abort()}}
 clearCompleted(){this.jobs=this.jobs.filter(j=>j.status==='queued'||j.status==='running');this.emit()}
 async start(){if(this.running)return;this.running=true;try{for(;;){const j=this.jobs.find(j=>j.status==='queued');if(!j)break;const task=this.tasks.get(j.id);if(!task){this.update(j.id,{status:'failed',error:'Missing task'});continue}this.active=new AbortController();this.activeId=j.id;const signal=this.active.signal;this.update(j.id,{status:'running'});try{const results=await task(n=>this.update(j.id,{progress:Math.max(0,Math.min(100,n))}),signal);if(signal.aborted)this.update(j.id,{status:'cancelled',results:[]});else this.update(j.id,{status:'completed',progress:100,results})}catch(e){this.update(j.id,{status:signal.aborted?'cancelled':'failed',error:signal.aborted?undefined:String(e instanceof Error?e.message:e)})}finally{this.tasks.delete(j.id);this.active=undefined;this.activeId=undefined}}}finally{this.running=false}}
}
