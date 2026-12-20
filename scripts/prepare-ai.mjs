import {mkdir,copyFile,readdir,cp} from 'node:fs/promises';
await mkdir('public/ai/segmentation',{recursive:true});
for(const name of await readdir('node_modules/@mediapipe/selfie_segmentation'))
 if(/\.(js|wasm|data|tflite|binarypb)$/.test(name))await copyFile('node_modules/@mediapipe/selfie_segmentation/'+name,'public/ai/segmentation/'+name);
for(const scale of [2,4])await cp('node_modules/@upscalerjs/esrgan-slim/models/x'+scale,'public/ai/esrgan/x'+scale,{recursive:true});
