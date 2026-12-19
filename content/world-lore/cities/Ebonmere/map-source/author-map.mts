import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Run with Pixel Foundry's bundled tsx; no dependencies are added to RangersJournal.
const pf=process.env.PIXEL_FOUNDRY_DIR||'C:/Users/crook/Repos/GameDevTools/PixelFoundry';
const {_electron:electron}=await import(pathToFileURL(path.join(pf,'node_modules/playwright/index.mjs')).href);
const {newProject,serialize,deserialize,checkSize,uid}=await import(pathToFileURL(path.join(pf,'src/engine.ts')).href);
const source=path.dirname(fileURLToPath(import.meta.url)),out=path.dirname(source);
const work=path.join(pf,'output','ebonmere-map');await mkdir(work,{recursive:true});
const env={...process.env};delete env.ELECTRON_RUN_AS_NODE;
const app=await electron.launch({args:[pf,`--user-data-dir=${path.join(work,'editor-profile')}`],cwd:pf,env});
try {
  const page=await app.firstWindow();page.setDefaultTimeout(120000);
  const errors:string[]=[];page.on('pageerror',(e:Error)=>errors.push(e.message));
  await page.locator('#art-canvas').waitFor();
  console.log('Pixel Foundry renderer ready');
  const draw=await readFile(path.join(source,'render-map.js'),'utf8');
  const stats=await page.evaluate((code:string)=>(0,eval)(code),draw);console.log('ARTWORK',JSON.stringify(stats));
  const png=await page.evaluate(()=>(window as any).__ebonmere.composite.toDataURL('image/png'));
  await writeFile(path.join(work,'preview.png'),Buffer.from(png.split(',')[1],'base64'));
  const metadata=await page.evaluate(()=>{const m=(window as any).__ebonmere;return {title:'Ebonmere · City & Gods Wood',width:m.width,height:m.height,north:'up',distanceNote:'Illustrative city plan. Witch cave distance compressed; only the woodland fringe shown.',geography:m.geography,landmarks:m.sites,roofCount:m.roofCount,legendBottom:m.legendBottom};});
  await writeFile(path.join(out,'Ebonmere-landmarks.json'),JSON.stringify(metadata,null,2)+'\n');
  if(process.argv.includes('--preview')){console.log('Preview written to',path.join(work,'preview.png'));await app.close();process.exit(0);}
  const p=newProject('Ebonmere · City & Gods Wood',2048,2048);
  const names=await page.evaluate(()=>(window as any).__ebonmere.layers.map((l:any)=>l.name));
  checkSize(2048,2048,names.length,1);p.layers=names.map((name:string)=>({id:uid(),name,visible:true,opacity:1,locked:false}));p.frames[0].cels=[];
  for(let i=0;i<names.length;i++){
    const raw=await page.evaluate((i:number)=>{const c=(window as any).__ebonmere.layers[i].canvas;const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s='';for(let k=0;k<data.length;k+=16384)s+=String.fromCharCode(...data.subarray(k,k+16384));return btoa(s);},i);
    const bytes=Buffer.from(raw,'base64');p.frames[0].cels.push(new Uint32Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)));console.log('LAYER',i+1,names[i]);
  }
  p.activeLayer=2;p.palette=await page.evaluate(()=>(window as any).__ebonmere.palette);
  const projectFile=path.join(out,'Ebonmere-atlas.pxf'),serialized=serialize(p),checked=deserialize(serialized);
  if(checked.width!==2048||checked.height!==2048||checked.layers.length!==4||checked.frames.length!==1)throw new Error('Native project roundtrip failed');
  await writeFile(projectFile,serialized);
  // Open and re-save the project in the real app before using its PNG export controls.
  await app.evaluate(({dialog}:any,file:string)=>{(globalThis as any).__ebonOpen=dialog.showOpenDialog;dialog.showOpenDialog=async()=>({canceled:false,filePaths:[file]});},projectFile);
  await page.locator('[data-action="open"]').first().click();
  await page.waitForFunction(()=>document.querySelector('#canvas-size-label')?.textContent==='2048 × 2048');
  await page.waitForFunction(()=>document.querySelectorAll('.layer').length===4);
  await app.evaluate(({dialog}:any)=>{dialog.showOpenDialog=(globalThis as any).__ebonOpen;});
  await page.locator('[data-action="fit"]').first().click();await page.locator('[data-action="save"]').first().click();
  await page.waitForFunction(()=>document.querySelector('#save-status')?.textContent==='Project saved');
  for(const scale of [1,2]){
    const dest=path.join(out,scale===1?'Ebonmere · City & Gods Wood-001.png':'Ebonmere-atlas-4096.png');
    await app.evaluate(({dialog}:any,file:string)=>{(globalThis as any).__ebonSave??=dialog.showSaveDialog;dialog.showSaveDialog=async()=>({canceled:false,filePath:file});},dest);
    await page.locator('[data-action="export"]').first().click();await page.locator('#export-scale').selectOption(String(scale));
    await page.locator('[data-action="confirm-export"]').click();await page.locator('#modal').waitFor({state:'hidden'});
    const bytes=await readFile(dest);if(bytes.readUInt32BE(16)!==2048*scale||bytes.readUInt32BE(20)!==2048*scale)throw new Error('Unexpected export dimensions');console.log('EXPORTED',dest,bytes.length);
  }
  await app.evaluate(({dialog}:any)=>{dialog.showSaveDialog=(globalThis as any).__ebonSave;});
  await page.screenshot({path:path.join(work,'PixelFoundry-Ebonmere.png')});
  if(errors.length)throw new Error(errors.join('\n'));
  await writeFile(path.join(work,'verification.json'),JSON.stringify({projectFile,projectBytes:(await stat(projectFile)).size,rendererErrors:errors,nativeRoundtrip:true,openedSavedAndExportedInPixelFoundry:true,exports:[2048,4096],...stats},null,2));
  console.log('Verified native save, 4 layers, and both Pixel Foundry exports.');
}finally{await app.close();}
