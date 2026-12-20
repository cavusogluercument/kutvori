import {expect,it,describe} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {zipSync,strToU8} from 'fflate';
import {optimizePDF,inspectArchive,assertOfficeArchive,csvCell} from '../src/document-tools';
describe('PDF structural optimization',()=>{
 it('never returns larger file and preserves pages',async()=>{const pdf=await PDFDocument.create();pdf.addPage();pdf.addPage();const original=await pdf.save({useObjectStreams:false});const r=await optimizePDF(new File([new Uint8Array(original)],'doc.pdf'));expect(r.after).toBeLessThanOrEqual(r.before);expect((await PDFDocument.load(await r.blob.arrayBuffer())).getPageCount()).toBe(2)});
 it('rejects invalid PDF',async()=>expect(optimizePDF(new File(['bad'],'bad.pdf'))).rejects.toThrow());
});
describe('archive manifest',()=>{
 it('lists real entries without extraction',()=>{const result=inspectArchive(zipSync({'one.txt':strToU8('abc'),'two.txt':strToU8('hello')}));expect(result.map(x=>[x.name,x.size])).toEqual([['one.txt',3],['two.txt',5]])});
 it('rejects invalid archive',()=>expect(()=>inspectArchive(strToU8('bad'))).toThrow());
 it('rejects incorrect Office package',()=>expect(()=>assertOfficeArchive(zipSync({'test':strToU8('abc')}),'docx')).toThrow());
});
describe('CSV encoding',()=>{
 it.each([[null,''],[42,'42'],['a,b','"a,b"'],['a"b','"a""b"'],['=1+1',"'=1+1"],['+123',"'+123"],['normal','normal']])('escapes %s', (input,expected)=>expect(csvCell(input)).toBe(expected));
});
