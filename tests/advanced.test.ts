import {expect,it,describe} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {unzipSync} from 'fflate';
import {parsePages,editPDF,splitPDF,readHistory,saveHistory,type HistoryEntry} from '../src/tools';
const fixture=async()=>{const d=await PDFDocument.create();d.addPage([100,150]);d.addPage([200,250]);d.addPage([300,350]);return new File([new Uint8Array(await d.save())],'three.pdf')};
describe('PDF pages',()=>{
 it('preserves requested ordering and repeats',()=>expect(parsePages('3,1-2,3',3)).toEqual([2,0,1,2]));
 it('supports descending ranges',()=>expect(parsePages('3-1',3)).toEqual([2,1,0]));
 it.each(['','0','4','1.5','x','1,,2','1-9','1e2'])('rejects invalid range %s',s=>expect(()=>parsePages(s,3)).toThrow());
 it('extracts, reorders, rotates actual PDF',async()=>{const doc=await PDFDocument.load(await(await editPDF(await fixture(),'3,1',90)).arrayBuffer());expect(doc.getPages().map(p=>p.getWidth())).toEqual([300,100]);expect(doc.getPage(0).getRotation().angle).toBe(90)});
 it('splits actual PDFs into ZIP',async()=>{const z=unzipSync(new Uint8Array(await(await splitPDF(await fixture())).arrayBuffer()));expect(Object.keys(z)).toEqual(['page-001.pdf','page-002.pdf','page-003.pdf']);for(const v of Object.values(z))expect((await PDFDocument.load(v)).getPageCount()).toBe(1)})
});
describe('history',()=>{
 const entry:HistoryEntry={tool:'image',at:'2026-12-20T08:00:00Z',count:1,size:100};
 const storage=()=>{const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>m.set(k,v)} as unknown as Storage};
 it('keeps only 50 records',()=>{const s=storage();saveHistory(s,Array(60).fill(entry));expect(readHistory(s)).toHaveLength(50)});
 it('ignores corrupt storage',()=>{const s=storage();s.setItem('kutvori:history:v1','broken');expect(readHistory(s)).toEqual([])});
 it('ignores malformed entries',()=>{const s=storage();s.setItem('kutvori:history:v1',JSON.stringify([entry,{...entry,at:'bad'},null,{...entry,count:0}]));expect(readHistory(s)).toEqual([entry])})
})
