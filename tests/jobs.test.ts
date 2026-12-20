import {describe,it,expect} from 'vitest';
import {JobQueue,customWorkflow,validateSteps} from '../src/job-tools';
import {unzipSync} from 'fflate';
describe('custom workflow',()=>{
 it('rejects empty, invalid terminal and misplaced checksum',()=>{expect(()=>validateSteps([])).toThrow();expect(()=>validateSteps(['zip','png'])).toThrow();expect(()=>validateSteps(['checksum','webp'])).toThrow()});
 it('packages unique names and SHA-256 manifest',async()=>{const result=await customWorkflow([new File(['abc'],'a.txt'),new File(['xyz'],'a.txt')],['checksum','zip']);const data=unzipSync(new Uint8Array(await result[0].blob.arrayBuffer()));expect(Object.keys(data)).toEqual(['a.txt','2-a.txt','KUTVORI-SHA256SUMS.txt']);expect(new TextDecoder().decode(data['KUTVORI-SHA256SUMS.txt'])).toContain('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad  a.txt')});
 it('honors cancellation before starting',async()=>{const c=new AbortController();c.abort();await expect(customWorkflow([new File(['x'],'a')],['zip'],()=>{},c.signal)).rejects.toThrow('Cancelled')});
});
describe('queue',()=>{
 it('runs serially and continues after failure',async()=>{const q=new JobQueue(),order:number[]=[];q.enqueue('fail',async()=>{order.push(1);throw Error('bad')});q.enqueue('ok',async p=>{order.push(2);p(50);return []});await q.start();expect(order).toEqual([1,2]);expect(q.getSnapshot().map(j=>j.status)).toEqual(['failed','completed']);q.clearCompleted();expect(q.getSnapshot()).toEqual([])});
 it('cancels queued and running jobs',async()=>{const q=new JobQueue();const a=q.enqueue('active',async(_,signal)=>{await new Promise<void>(r=>signal.addEventListener('abort',()=>r(),{once:true}));return []});const b=q.enqueue('waiting',async()=>{throw Error('unexpected')});q.cancel(b);const running=q.start();q.cancel(a);await running;expect(q.getSnapshot().map(j=>j.status)).toEqual(['cancelled','cancelled'])});
});
