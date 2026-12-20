import type {SelfieSegmentation as Segmenter} from '@mediapipe/selfie_segmentation';
const asset=(path:string)=>new URL('ai/'+path,document.baseURI).href;
async function imageCanvas(file:File,max:number){
 const bitmap=await createImageBitmap(file);try{
 if(bitmap.width*bitmap.height>max)throw Error('Image exceeds the AI input pixel limit');
 const c=document.createElement('canvas');c.width=bitmap.width;c.height=bitmap.height;
 c.getContext('2d')!.drawImage(bitmap,0,0);return c;
 }finally{bitmap.close()}
}
const png=(c:HTMLCanvasElement)=>new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG encoding failed')),'image/png'));
export async function removeBackground(file:File):Promise<Blob>{
 const source=await imageCanvas(file,8_000_000);
 // Load MediaPipe's classic browser script locally; no CDN or upload.
 let Seg=(window as unknown as {SelfieSegmentation?:typeof Segmenter}).SelfieSegmentation;
 if(!Seg){await new Promise<void>((resolve,reject)=>{const s=document.createElement('script');s.src=asset('segmentation/selfie_segmentation.js');s.onload=()=>resolve();s.onerror=()=>{s.remove();reject(Error('Local segmentation script unavailable'))};document.head.append(s)});Seg=(window as unknown as {SelfieSegmentation?:typeof Segmenter}).SelfieSegmentation}
 if(!Seg)throw Error('Segmentation runtime unavailable');
 const model=new Seg({locateFile:p=>asset('segmentation/'+p)});
 try{
 model.setOptions({modelSelection:1});
 const output=document.createElement('canvas');output.width=source.width;output.height=source.height;
 let received=false;
 model.onResults(r=>{const ctx=output.getContext('2d')!;ctx.drawImage(r.segmentationMask,0,0,output.width,output.height);ctx.globalCompositeOperation='source-in';ctx.drawImage(source,0,0);received=true});
 await model.send({image:source});if(!received)throw Error('Segmentation returned no mask');
 return await png(output);
 }finally{await model.close()}
}
export async function upscaleAI(file:File,scale:2|4):Promise<Blob>{
 if(scale!==2&&scale!==4)throw Error('Unsupported scale');
 const source=await imageCanvas(file,128*128); // bounded CPU inference
 const tf=await import('@tensorflow/tfjs');await tf.setBackend('cpu');await tf.ready();
 const model=await tf.loadLayersModel(asset('esrgan/x'+scale+'/model.json'));
 try{
 const result=tf.tidy(()=>{const input=tf.browser.fromPixels(source).toFloat().expandDims(0);const prediction=model.predict(input) as import('@tensorflow/tfjs').Tensor;return prediction.squeeze([0]).clipByValue(0,255).round().toInt() as import('@tensorflow/tfjs').Tensor3D});
 try{const output=document.createElement('canvas');await tf.browser.toPixels(result,output);if(output.width!==source.width*scale||output.height!==source.height*scale)throw Error('Unexpected model output shape');return await png(output)}finally{result.dispose()}
 }finally{model.dispose()}
}
