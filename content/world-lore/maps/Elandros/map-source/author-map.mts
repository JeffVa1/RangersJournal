import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

// Reuse the verified Ebonmere native workflow. No application code is changed.
const pf=process.env.PIXEL_FOUNDRY_DIR||'C:/Users/crook/Repos/GameDevTools/PixelFoundry';
const {_electron:electron}=await import(pathToFileURL(path.join(pf,'node_modules/playwright/index.mjs')).href);
const {newProject,serialize,deserialize,checkSize,uid}=await import(pathToFileURL(path.join(pf,'src/engine.ts')).href);
const source=path.dirname(fileURLToPath(import.meta.url)),out=path.dirname(source);
const work=path.join(pf,'output','elandros-map');await mkdir(work,{recursive:true});
const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
const app=await electron.launch({args:[pf,`--user-data-dir=${path.join(work,'editor-profile')}`],cwd:pf,env});
try {
  const page=await app.firstWindow();page.setDefaultTimeout(120000);
  const errors:string[]=[];page.on('pageerror',(e:Error)=>errors.push(e.message));
  await page.locator('#art-canvas').waitFor();
  console.log('Pixel Foundry desktop renderer ready');
  const stats=await page.evaluate((code:string)=>(0,eval)(code),await readFile(path.join(source,'render-map.js'),'utf8'));
  console.log('ARTWORK',JSON.stringify(stats));
  const png=await page.evaluate(()=>(window as any).__elandros.composite.toDataURL('image/png'));
  await writeFile(path.join(work,'preview.png'),Buffer.from(png.split(',')[1],'base64'));
  const metadata=await page.evaluate(()=>{const m=(window as any).__elandros;return {title:'Elandros · The Shattered Crown',revision:m.revision,width:m.width,height:m.height,north:'up',sourceCoordinateSize:m.sourceCoordinateSize,scale:m.scale,sites:m.sites,lakes:m.lakes,metrics:m.metrics,farmCounts:m.farmCounts,docks:m.dockRecords,geographyChecks:m.geographyChecks,geographyAuthority:'User corrections for revision 2 supersede the supplied Map_of_Elandros.png where they differ',distanceNote:'Cities and landmarks enlarged. Building footprints and minor routes are illustrative, not surveyed. No measured distance scale.'};});
  if(process.argv.includes('--preview')){
    await writeFile(path.join(work,'preview-metadata.json'),JSON.stringify(metadata,null,2)+'\n');
    console.log('PREVIEW',path.join(work,'preview.png'));
  } else {
    const {width,height}=metadata,p=newProject('Elandros · The Shattered Crown',width,height);
    const names=await page.evaluate(()=>(window as any).__elandros.layers.map((l:any)=>l.name));
    checkSize(width,height,names.length,1);
    p.layers=names.map((name:string)=>({id:uid(),name,visible:true,opacity:1,locked:false}));p.frames[0].cels=[];
    const layerHashes:string[]=[];
    for(let i=0;i<names.length;i++){
      const raw=await page.evaluate((i:number)=>{const c=(window as any).__elandros.layers[i].canvas;const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s='';for(let k=0;k<data.length;k+=16384)s+=String.fromCharCode(...data.subarray(k,k+16384));return btoa(s);},i);
      const bytes=Buffer.from(raw,'base64');p.frames[0].cels.push(new Uint32Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)));layerHashes.push(createHash('sha256').update(bytes).digest('hex'));console.log('LAYER',i+1,names[i]);
    }
    p.activeLayer=4;p.palette=await page.evaluate(()=>(window as any).__elandros.palette);
    const projectFile=path.join(out,'Elandros-atlas.pxf'),serialized=serialize(p),checked=deserialize(serialized);
    if(checked.width!==width||checked.height!==height||checked.layers.length!==6||checked.frames.length!==1)throw new Error('Native project roundtrip failed');
    for(let i=0;i<6;i++){const hash=createHash('sha256').update(Buffer.from(checked.frames[0].cels[i].buffer)).digest('hex');if(hash!==layerHashes[i])throw new Error(`Roundtrip changed layer ${i}`);}
    await writeFile(projectFile,serialized);
    await app.evaluate(({dialog}:any,file:string)=>{(globalThis as any).__elandrosOpen=dialog.showOpenDialog;dialog.showOpenDialog=async()=>({canceled:false,filePaths:[file]});},projectFile);
    await page.locator('[data-action="open"]').first().click();
    await page.waitForFunction(({width,height}:any)=>document.querySelector('#canvas-size-label')?.textContent===`${width} × ${height}`,{width,height});
    await page.waitForFunction(()=>document.querySelectorAll('.layer').length===6);
    await app.evaluate(({dialog}:any)=>{dialog.showOpenDialog=(globalThis as any).__elandrosOpen;});
    await page.locator('[data-action="fit"]').first().click();await page.locator('[data-action="save"]').first().click();
    await page.waitForFunction(()=>document.querySelector('#save-status')?.textContent==='Project saved');
    const exports=[];
    for(const scale of [1,2,3]){
      const dest=path.join(out,scale===1?'Elandros-atlas.png':`Elandros-atlas-${width*scale}.png`);
      await app.evaluate(({dialog}:any,file:string)=>{(globalThis as any).__elandrosSave??=dialog.showSaveDialog;dialog.showSaveDialog=async()=>({canceled:false,filePath:file});},dest);
      await page.locator('[data-action="export"]').first().click();await page.locator('#export-scale').selectOption(String(scale));
      await page.locator('[data-action="confirm-export"]').click();await page.locator('#modal').waitFor({state:'hidden'});
      const bytes=await readFile(dest);if(bytes.readUInt32BE(16)!==width*scale||bytes.readUInt32BE(20)!==height*scale)throw new Error('Unexpected export dimensions');
      exports.push({path:dest,width:width*scale,height:height*scale,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')});console.log('EXPORTED',dest,bytes.length);
    }
    await app.evaluate(({dialog}:any)=>{dialog.showSaveDialog=(globalThis as any).__elandrosSave;});
    // Decode the native PNG and compare it to the original desktop-rendered composition.
    const originalExport=await readFile(exports[0].path);
    const pixelCheck=await page.evaluate(async(data:string)=>{const m=(window as any).__elandros;const img=new Image();img.src=data;await img.decode();const c=document.createElement('canvas');c.width=m.width;c.height=m.height;const x=c.getContext('2d')!;x.drawImage(img,0,0);const a=x.getImageData(0,0,c.width,c.height).data,b=m.composite.getContext('2d').getImageData(0,0,c.width,c.height).data;let maxDelta=0,changed=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d)changed++;maxDelta=Math.max(maxDelta,d);}return{maxChannelDelta:maxDelta,changedChannels:changed,totalChannels:a.length};},'data:image/png;base64,'+originalExport.toString('base64'));
    // Pixel Foundry's integer alpha compositor may round channels differently by one level.
    if(pixelCheck.maxChannelDelta>3)throw new Error('Export pixels differ materially: '+JSON.stringify(pixelCheck));
    const nativeSaved=deserialize(await readFile(projectFile,'utf8'));
    for(let i=0;i<6;i++)if(createHash('sha256').update(Buffer.from(nativeSaved.frames[0].cels[i].buffer)).digest('hex')!==layerHashes[i])throw new Error('Native save changed layer pixels');
    await page.screenshot({path:path.join(out,'PixelFoundry-Elandros.png')});
    if(errors.length)throw new Error(errors.join('\n'));
    await writeFile(path.join(out,'Elandros-locations.json'),JSON.stringify(metadata,null,2)+'\n');
    const verification={createdAt:new Date().toISOString(),projectFile,projectBytes:(await stat(projectFile)).size,rendererErrors:errors,nativeRoundtrip:true,layerPixelHashes:layerHashes,openedSavedAndExportedInPixelFoundry:true,pixelCheck,exports,...stats};
    await writeFile(path.join(out,'verification.json'),JSON.stringify(verification,null,2)+'\n');
    console.log('VERIFIED',JSON.stringify({nativeSave:true,layers:6,pixelCheck,exports:exports.map(e=>[e.width,e.height])}));
  }
}finally{await app.close();}
