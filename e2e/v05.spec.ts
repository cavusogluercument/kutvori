import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {unzipSync} from 'fflate';
test('custom workflow, queue and persistent preferences',async({page})=>{
 await page.goto('/');const nav=(n:string)=>page.getByRole('button',{name:n,exact:true}).click();
 const snap=(n:string)=>page.screenshot({path:'docs/screenshots/'+n+'.png',fullPage:true});
 await nav('Custom workflows');await page.getByRole('button',{name:'Remove step'}).first().click();
 await page.locator('input[type=file]').setInputFiles({name:'sample.txt',mimeType:'text/plain',buffer:Buffer.from('Kutvori local')});
 await snap('28-custom-workflow');await nav('Add to queue');await expect(page.getByText('Queued',{exact:true})).toBeVisible();await nav('Start queue');await expect(page.getByText('Completed',{exact:true})).toBeVisible();
 const [d]=await Promise.all([page.waitForEvent('download'),nav('Download')]);expect(Object.keys(unzipSync(await readFile((await d.path())!)))).toEqual(['sample.txt','KUTVORI-SHA256SUMS.txt']);await snap('29-queue');
 await nav('Preferences');await page.getByLabel('Record operation history').uncheck();await page.getByLabel('Appearance').selectOption('light');await snap('30-preferences');await page.reload();await nav('Preferences');await expect(page.getByLabel('Record operation history')).not.toBeChecked();await expect(page.getByLabel('Appearance')).toHaveValue('light');
});
test('local AI model inference and PNG output',async({page})=>{
 test.setTimeout(150000);await page.goto('/');const nav=(n:string)=>page.getByRole('button',{name:n,exact:true}).click();
 const data=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=16;c.height=16;const x=c.getContext('2d')!;x.fillStyle='#118877';x.fillRect(0,0,16,16);x.fillStyle='#eebbaa';x.fillRect(4,4,8,8);return c.toDataURL().split(',')[1]});
 const file={name:'sample.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')};
 await nav('AI upscaling');await page.locator('input[type=file]').setInputFiles(file);await nav('Process files');await expect(page.getByRole('button',{name:'Download',exact:true})).toBeVisible({timeout:90000});const [d]=await Promise.all([page.waitForEvent('download'),nav('Download')]);const png=await readFile((await d.path())!);expect(png.readUInt32BE(16)).toBe(32);expect(png.readUInt32BE(20)).toBe(32);await page.screenshot({path:'docs/screenshots/27-ai-upscale.png',fullPage:true});
 await page.getByLabel('Scale factor').selectOption('4');await nav('Process files');await expect(page.getByRole('button',{name:'Download',exact:true})).toBeVisible({timeout:90000});const [d4]=await Promise.all([page.waitForEvent('download'),nav('Download')]);expect((await readFile((await d4.path())!)).readUInt32BE(16)).toBe(64);
});
test('local person segmentation inference',async({page})=>{
 test.setTimeout(120000);await page.goto('/');await page.getByRole('button',{name:'AI background removal',exact:true}).click();
 const data=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=96;c.height=96;const x=c.getContext('2d')!;x.fillStyle='#416a8c';x.fillRect(0,0,96,96);x.fillStyle='#eac09c';x.beginPath();x.arc(48,26,15,0,Math.PI*2);x.fill();x.fillStyle='#263d4d';x.fillRect(23,43,50,53);return c.toDataURL().split(',')[1]});
 await page.locator('input[type=file]').setInputFiles({name:'portrait-test.png',mimeType:'image/png',buffer:Buffer.from(data,'base64')});await page.getByRole('button',{name:'Process files'}).click();
 await expect(page.getByRole('button',{name:'Download',exact:true})).toBeVisible({timeout:90000});
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);const png=await readFile((await d.path())!);expect(png.readUInt32BE(16)).toBe(96);expect(png[25]).toBe(6);await page.screenshot({path:'docs/screenshots/26-ai-background.png',fullPage:true});
});
