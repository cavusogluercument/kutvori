import {describe,it,expect} from 'vitest';
import {PDFDocument} from 'pdf-lib';
import {unzipSync} from 'fflate';
import {basename,safeName,sha256,transformText,makeZip,mergePDF,hashReport} from '../src/tools';
describe('Kutvori core',()=>{
it('extracts basename',()=>expect(basename('sample.test.png')).toBe('sample.test'));
it('sanitizes file names',()=>expect(safeName('../a/b.txt')).not.toContain('/'));
it('formats JSON',()=>expect(transformText('{"x":1}','json')).toBe('{\n  "x": 1\n}'));
it('rejects invalid JSON',()=>expect(()=>transformText('{','json')).toThrow());
it('converts case',()=>expect(transformText('abc','uppercase')).toBe('ABC'));
it('trims lines',()=>expect(transformText(' a \n b ','trim')).toBe('a\nb'));
it('computes known SHA-256',async()=>expect(await sha256(new TextEncoder().encode('abc').buffer)).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'));
it('archives duplicate names without data loss',async()=>{const zip=await makeZip([new File(['a'],'a.txt'),new File(['b'],'a.txt')]);const entries=unzipSync(new Uint8Array(await zip.arrayBuffer()));expect(Object.keys(entries)).toEqual(['a.txt','2-a.txt']);expect(new TextDecoder().decode(entries['2-a.txt'])).toBe('b')});
it('merges real PDF documents',async()=>{const p=await PDFDocument.create();p.addPage();const f=new File([new Uint8Array(await p.save())],'one.pdf');const b=await mergePDF([f,f]);expect((await PDFDocument.load(await b.arrayBuffer())).getPageCount()).toBe(2)});
it('writes hash report',async()=>expect(await (await hashReport([new File(['abc'],'a.txt')])).text()).toContain('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad  a.txt'));
})
