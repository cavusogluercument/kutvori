import {mkdir,copyFile,readdir} from 'node:fs/promises';
import {join} from 'node:path';
const root='public/ocr';
await Promise.all(['core','lang'].map(p=>mkdir(join(root,p),{recursive:true})));
await copyFile('node_modules/tesseract.js/dist/worker.min.js',join(root,'worker.min.js'));
await copyFile('node_modules/tesseract.js/dist/worker.min.js.LICENSE.txt',join(root,'worker.min.js.LICENSE.txt'));
for(const file of await readdir('node_modules/tesseract.js-core')){
 if(/lstm\.(wasm\.js|wasm)$/.test(file)||file==='LICENSE')await copyFile(join('node_modules/tesseract.js-core',file),join(root,'core',file));
}
for(const lang of ['eng','tur']){
 await copyFile('node_modules/@tesseract.js-data/'+lang+'/4.0.0_best_int/'+lang+'.traineddata.gz',join(root,'lang',lang+'.traineddata.gz'));
}
