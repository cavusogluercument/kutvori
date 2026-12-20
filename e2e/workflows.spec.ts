import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {unzipSync} from 'fflate';
test('encryption roundtrip, rename, presets and light mode',async({page})=>{
 await page.goto('/');
 const nav=async(n:string)=>page.getByRole('button',{name:n,exact:true}).click();
 const snap=async(n:string)=>{await page.evaluate(()=>window.scrollTo(0,0));return page.screenshot({path:'docs/screenshots/'+n+'.png',fullPage:true})};
 const input=async(name:string,mimeType:string,buf:Buffer)=>page.locator('input[type=file]').setInputFiles({name,mimeType,buffer:buf});
 const process=async()=>{await page.getByRole('button',{name:'Process files'}).click();await expect(page.getByRole('button',{name:'Download',exact:true})).toBeVisible({timeout:30000})};
 const download=async()=>{const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Download',exact:true}).click()]);return readFile((await d.path())!)};
 const password='test passphrase 1234';const original=Buffer.from('Local encrypted example.');
 await nav('File encryption');await input('notes.txt','text/plain',original);await page.getByLabel('Password',{exact:true}).fill(password);await page.getByLabel('Confirm password').fill(password);await process();const encrypted=await download();expect(encrypted.subarray(0,4).toString()).toBe('KTV1');expect(encrypted.includes(original)).toBe(false);await snap('21-encrypt');
 await page.getByLabel('Encryption operation').selectOption('decrypt');await input('notes.txt.kvenc','application/octet-stream',encrypted);await page.getByLabel('Password',{exact:true}).fill('incorrect password');await page.getByRole('button',{name:'Process files'}).click();await expect(page.getByRole('alert')).toContainText('Incorrect password');await page.getByLabel('Password',{exact:true}).fill(password);await process();expect(await download()).toEqual(original);await snap('22-decrypt');
 await nav('Batch rename');await input('draft.txt','text/plain',original);await page.getByLabel('Prefix',{exact:true}).fill('report-');await page.getByLabel('Find text').fill('draft');await page.getByLabel('Replace with').fill('final');await process();expect(Object.keys(unzipSync(await download()))).toEqual(['report-001-final.txt']);await snap('23-rename');
 await nav('Workflows');await page.getByLabel('Workflow preset').selectOption('archive-verify');await input('report.txt','text/plain',original);await process();const zip=unzipSync(await download());expect(Object.keys(zip)).toEqual(['report.txt','KUTVORI-SHA256SUMS.txt']);expect(new TextDecoder().decode(zip['report.txt'])).toEqual(original.toString());await snap('24-workflow');
 await page.getByRole('button',{name:'Light theme'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await snap('25-light');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await page.getByRole('button',{name:'Dark theme'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.getByRole('textbox',{name:'Find tool'}).fill('QR');await expect(page.getByRole('button',{name:'QR studio',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'PDF merge',exact:true})).toHaveCount(0);
});
