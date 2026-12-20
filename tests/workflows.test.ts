import {describe,it,expect} from 'vitest';
import {unzipSync} from 'fflate';
import {PDFDocument} from 'pdf-lib';
import {encryptBytes,decryptBytes,renamePlan,renameArchive,runPipeline,type RenameOptions} from '../src/workflow-tools';
const pass='test phrase only 123';
const options:RenameOptions={prefix:'new-',suffix:'-final',find:'old',replace:'fresh',number:true,start:7};
describe('authenticated file encryption',()=>{
 it('round trips arbitrary binary',async()=>{const original=new Uint8Array([0,255,16,30,200]);const encrypted=await encryptBytes(original.buffer,pass);expect(Array.from(new Uint8Array(await decryptBytes(encrypted.buffer,pass)))).toEqual(Array.from(original));expect(encrypted.length).toBe(original.length+48)});
 it('uses fresh salt and nonce',async()=>{const b=new Uint8Array([1]).buffer;expect(await encryptBytes(b,pass)).not.toEqual(await encryptBytes(b,pass))});
 it('rejects a wrong password',async()=>{const encrypted=await encryptBytes(new Uint8Array([1,2]).buffer,pass);await expect(decryptBytes(encrypted.buffer,'wrong password 123')).rejects.toThrow('Incorrect password')});
 it('rejects modified ciphertext',async()=>{const encrypted=await encryptBytes(new Uint8Array([1,2]).buffer,pass);encrypted[encrypted.length-1]^=1;await expect(decryptBytes(encrypted.buffer,pass)).rejects.toThrow('corrupted')});
 it('rejects modified header',async()=>{const encrypted=await encryptBytes(new Uint8Array([1,2]).buffer,pass);encrypted[7]^=1;await expect(decryptBytes(encrypted.buffer,pass)).rejects.toThrow('corrupted')});
 it('rejects non-Kutvori data',async()=>expect(decryptBytes(new Uint8Array(48).buffer,pass)).rejects.toThrow('Invalid'));
 it('rejects short password',async()=>expect(encryptBytes(new Uint8Array(1).buffer,'a')).rejects.toThrow('12'));
});
describe('batch rename',()=>{
 it('replaces and numbers names while preserving extension',()=>expect(renamePlan(['old.pdf','old.txt'],options)).toEqual(['new-007-fresh-final.pdf','new-008-fresh-final.txt']));
 it('handles duplicate names case-insensitively',()=>expect(renamePlan(['a.txt','A.txt'],{...options,prefix:'',suffix:'',number:false,find:''})).toEqual(['a.txt','2-A.txt']));
 it('retains extension when truncating long names',()=>{const n=renamePlan(['a'.repeat(250)+'.pdf'],{...options,prefix:'',suffix:'',number:false,find:''})[0];expect(n.endsWith('.pdf')).toBe(true);expect(n.length).toBeLessThanOrEqual(180)});
 it('avoids Windows reserved names',()=>expect(renamePlan(['CON.txt'],{...options,prefix:'',suffix:'',number:false,find:''})).toEqual(['_CON.txt']));
 it('archives renamed files without changing content',async()=>{const zip=unzipSync(new Uint8Array(await(await renameArchive([new File(['hello'],'old.txt')],options)).arrayBuffer()));expect(new TextDecoder().decode(zip['new-007-fresh-final.txt'])).toBe('hello')})
});
describe('pipeline',()=>{
 it('merges a PDF and includes verified checksum',async()=>{const pdf=await PDFDocument.create();pdf.addPage();const bytes=new Uint8Array(await pdf.save());const file=new File([bytes],'a.pdf');const stages:number[]=[];const zip=unzipSync(new Uint8Array(await(await runPipeline([file,file],'pdf-merge',n=>stages.push(n))).arrayBuffer()));expect(stages).toEqual([1,2,3]);expect((await PDFDocument.load(zip['merged.pdf'])).getPageCount()).toBe(2);expect(new TextDecoder().decode(zip['KUTVORI-SHA256SUMS.txt'])).toMatch(/^[a-f0-9]{64}  merged\.pdf/)});
 it('handles checksum manifest collision',async()=>{const file=new File(['input'],'KUTVORI-SHA256SUMS.txt');const zip=unzipSync(new Uint8Array(await(await runPipeline([file],'archive-verify')).arrayBuffer()));expect(Object.keys(zip)).toEqual(['KUTVORI-SHA256SUMS.txt','KUTVORI-SHA256SUMS-2.txt'])});
});
