import {test,expect} from '@playwright/test';
import {PDFDocument} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {unzipSync} from 'fflate';
test('PDF pages, image rotation, QR round trip and history',async({page})=>{
 await page.goto('/');
 const snap=async(n:string)=>{await page.evaluate(()=>window.scrollTo(0,0));return page.screenshot({path:'docs/screenshots/'+n+'.png',fullPage:true})};
 const nav=async(n:string)=>page.getByRole('button',{name:n,exact:true}).click();
 const process=async()=>{await page.getByRole('button',{name:'Process files'}).click();await expect(page.getByRole('button',{name:'Download',exact:true})).toBeVisible()};
 const download=async()=>{const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);return readFile((await d.path())!)};
 const img=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=160;c.height=100;const ctx=c.getContext('2d')!;ctx.fillStyle='#50cc89';ctx.fillRect(0,0,160,100);return c.toDataURL('image/png').split(',')[1]});
 await page.locator('input[type=file]').setInputFiles({name:'image.png',mimeType:'image/png',buffer:Buffer.from(img,'base64')});await page.getByLabel('Output format').selectOption('png');await page.getByLabel('Rotate clockwise').selectOption('90');await page.getByLabel('Grayscale').check();await process();const rotated=await download();expect(rotated.readUInt32BE(16)).toBe(100);expect(rotated.readUInt32BE(20)).toBe(160);await snap('08-image-rotate');
 await nav('PDF pages');const src=await PDFDocument.create();src.addPage([100,150]);src.addPage([200,250]);src.addPage([300,350]);await page.locator('input[type=file]').setInputFiles({name:'report.pdf',mimeType:'application/pdf',buffer:Buffer.from(await src.save())});
 await page.getByLabel('Pages / ranges').fill('3,1');await page.getByLabel('Rotate clockwise').selectOption('90');await process();const edited=await PDFDocument.load(await download());expect(edited.getPages().map(p=>p.getWidth())).toEqual([300,100]);expect(edited.getPage(0).getRotation().angle).toBe(90);await snap('09-pdf-extract');
 await page.getByLabel('PDF operation').selectOption('split');await process();expect(Object.keys(unzipSync(await download())).length).toBe(3);await snap('10-pdf-split');
 await nav('QR studio');await page.locator('textarea').fill('Kutvori offline QR test');await process();const qr=await download();expect(qr.subarray(1,4).toString()).toBe('PNG');await snap('11-qr-generate');
 await page.getByLabel('QR operation').selectOption('read');await page.locator('input[type=file]').setInputFiles({name:'qr.png',mimeType:'image/png',buffer:qr});await process();expect((await download()).toString()).toBe('Kutvori offline QR test');await expect(page.locator('.decoded pre')).toHaveText('Kutvori offline QR test');await snap('12-qr-read');
 await nav('History');await expect(page.locator('.history-panel .file')).toHaveCount(5);await snap('13-history');await page.reload();await nav('History');await expect(page.locator('.history-panel .file')).toHaveCount(5);await page.getByRole('button',{name:'Clear',exact:true}).click();await expect(page.locator('.history-panel .file')).toHaveCount(0);
});
