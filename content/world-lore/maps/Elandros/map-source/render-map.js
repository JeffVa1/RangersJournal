/* Elandros — a companion to the Ebonmere / Nine Colleges atlases.
 * Drawn inside the Pixel Foundry desktop renderer; six editable raster layers.
 * Geography traces the supplied map. Architecture is intentionally enlarged.
 * Source coordinates use the reference image's 1536 x 1024 frame.
 */
(() => {
  const W=2040,H=1360,S=W/1536,layers=[];
  function layer(name){const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');c.scale(S,S);if(!name.startsWith('01')&&!name.startsWith('06')){c.beginPath();c.rect(35,34,1466,956);c.clip();}layers.push({name,canvas});return c;}
  const paper=layer('01 · Parchment'),water=layer('02 · Coast, lakes & rivers'),terrain=layer('03 · Mountains, woodland & desert'),routes=layer('04 · Roads & rural land'),towns=layer('05 · Cities, towns & landmarks'),lettering=layer('06 · Lettering, compass & border');
  let ctx=paper,seed=9222026;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const R=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)];
  const C={ink:'#493f34',faint:'#9b8768',paper:'#e6d7b5',light:'#fbefd2',stone:'#d5c9ac',shadow:'#766953',road:'#f2e4c4',purple:'#76647e',green:'#73805b',blue:'#5c7b92',red:'#a1514e',wood:'#ac926b',water:'#769c9b',deep:'#587e85'};
  const metrics={roofs:0,trees:0,peaks:0,cityRings:7,colleges:9,mallowfenHouses:0,reedbankHouses:0,farmPlots:0,swampPools:0};
  const farmCounts={},dockRecords=[];
  function path(pts,fill,stroke=C.ink,lw=1,close=true){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
  const line=(pts,color=C.ink,w=1)=>path(pts,null,color,w,false);
  function ellipse(x,y,rx,ry,fill,stroke=null,lw=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
  function rect(x,y,w,h,fill,stroke=null,lw=1){if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.strokeRect(x,y,w,h);}}
  function oval(x,y,rx,ry,n=90,j=.02){return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,k=1+Math.sin(a*5)*j+Math.sin(a*11)*j*.35;return[x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k];});}
  function inside(x,y,p){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
  function smooth(pts,fill,stroke,w=1,closed=true){ctx.beginPath();if(closed){ctx.moveTo((pts[0][0]+pts.at(-1)[0])/2,(pts[0][1]+pts.at(-1)[1])/2);for(let i=0;i<pts.length;i++){const p=pts[i],n=pts[(i+1)%pts.length];ctx.quadraticCurveTo(...p,(p[0]+n[0])/2,(p[1]+n[1])/2);}ctx.closePath();}else{ctx.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++)ctx.quadraticCurveTo(...pts[i],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);ctx.lineTo(...pts.at(-1));}if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}}
  // Exact quadratic shoreline samples, shared by waterfront streets and pier geometry.
  function shoreAt(pts,t){const n=pts.length,i=Math.floor(t)%n,u=t-Math.floor(t),a=pts[(i+n-1)%n],b=pts[i],c=pts[(i+1)%n];const start=[(a[0]+b[0])/2,(a[1]+b[1])/2],end=[(b[0]+c[0])/2,(b[1]+c[1])/2];const p=[(1-u)**2*start[0]+2*(1-u)*u*b[0]+u*u*end[0],(1-u)**2*start[1]+2*(1-u)*u*b[1]+u*u*end[1]];const dx=2*(1-u)*(b[0]-start[0])+2*u*(end[0]-b[0]),dy=2*(1-u)*(b[1]-start[1])+2*u*(end[1]-b[1]),len=Math.hypot(dx,dy);return{p,normal:[dy/len,-dx/len],tangent:[dx/len,dy/len]};}
  function text(t,x,y,size=18,color=C.ink,align='left',weight='normal',halo=false){ctx.save();ctx.font=`${weight} ${size}px Georgia`;ctx.textAlign=align;ctx.fillStyle=color;if(halo){ctx.lineJoin='round';ctx.lineWidth=3.8;ctx.strokeStyle='#ecdfbf';ctx.strokeText(t,x,y);}ctx.fillText(t,x,y);ctx.restore();}
  function title(t,x,y,size=23,sub='',color=C.ink){text(t,x,y,size,color,'center','bold',true);if(sub)text(sub,x,y+15,10,color,'center','normal',true);}
  function roof(x,y,w,h,color=C.wood,angle=0){metrics.roofs++;ctx.save();ctx.translate(x,y);ctx.rotate(angle);rect(-w/2+1.5,-h/2+2,w,h,'#4c443642');rect(-w/2,-h/2,w,h,color,C.ink,.5);rect(-w/2,-h/2,w/2,h,'#fff0cc38');line([[0,-h/2],[0,h/2]],'#443d3e',.45);for(let yy=-h/2+2;yy<h/2;yy+=2)line([[-w/2+.6,yy],[-.6,yy]],'#493c3830',.35);if(w>6&&rand()>.5)rect(w*.2,0,1.2,2,'#50453b');ctx.restore();}
  function tree(x,y,r=6,conifer=false,snow=false){metrics.trees++;ellipse(x+1.8,y+2.5,r*.92,r*.62,'#665c412b');if(conifer){const col=pick(snow?['#899784','#a4aa92','#708976']:['#647754','#71805a','#819064']);path([[x,y-r*1.5],[x-r*.63,y-r*.4],[x-r*.35,y-r*.4],[x-r*.9,y+r*.3],[x-r*.4,y+r*.3],[x-r,y+r],[x+r,y+r],[x+r*.4,y+r*.3],[x+r*.9,y+r*.3],[x+r*.35,y-r*.4],[x+r*.63,y-r*.4]],col,'#5c674c',.45);line([[x,y+r*.9],[x,y+r*1.45]],'#796750',.65);line([[x,y-r*1.3],[x-r*.6,y+r*.75]],snow?'#f2ead080':'#d7d0a050',.8);}else{path(oval(x,y,r,r*.83,15,.16),pick(['#76835b','#899064','#9a996b','#687c54','#899b6f']),'#63714c',.45);ellipse(x-r*.2,y-r*.24,r*.6,r*.43,'#dacf9965');}}
  function dome(x,y,r=6,color=C.stone){ellipse(x+1.5,y+2,r+1,r+1,'#55493638');const g=ctx.createRadialGradient(x-r*.35,y-r*.35,0,x,y,r);g.addColorStop(0,C.light);g.addColorStop(1,color);ellipse(x,y,r,r,g,C.ink,.55);for(let a=0;a<Math.PI*2;a+=Math.PI/2)line([[x,y],[x+Math.cos(a)*r,y+Math.sin(a)*r]],'#796c5360',.4);ellipse(x,y,1,1,C.light,C.ink,.25);}
  function spire(x,y,r=6,color=C.purple){ellipse(x+1.5,y+2,r+1,r+1,'#51413545');ellipse(x,y,r+1,r+1,C.stone,C.ink,.6);const p=Array.from({length:8},(_,i)=>[x+Math.cos(i*Math.PI/4)*r,y+Math.sin(i*Math.PI/4)*r]);path(p,color,C.ink,.5);for(let i=0;i<8;i++)line([[x,y],p[i]],i%2?'#dbc8a5':'#534657',.45);ellipse(x,y,1,1,C.light);}
  function fountain(x,y,r=4){ellipse(x,y,r+1.5,r+1.5,C.stone,C.ink,.5);ellipse(x,y,r,r,C.water,'#627b76',.5);ellipse(x,y,.9,.9,C.light);}
  function road(p,w=3){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';smooth(p,null,'#a38c683f',w+2,false);smooth(p,null,C.road,w,false);smooth(p,null,'#9e815d',.55,false);ctx.restore();}
  function wall(x,y,rx,ry,color=C.stone,n=14){ellipse(x+1.4,y+2,rx,ry,'#51453325');ellipse(x,y,rx,ry,'#e5d7b1',C.ink,1);ellipse(x,y,rx-3,ry-3,null,'#8b7b60',.65);for(let i=0;i<n;i++){let a=i/n*Math.PI*2;ellipse(x+Math.cos(a)*rx,y+Math.sin(a)*ry,2.6,2.6,color,C.ink,.5);}}
  function palace(x,y,w,h,color=C.purple){rect(x-w/2-2,y-h/2-2,w+4,h+4,C.stone,C.ink,.6);rect(x-w/2,y-h/2,w,h,'#dcd2ac',C.ink,.5);roof(x,y-h/2+4,w-4,7,color);roof(x-w/2+4,y,7,h-3,color);roof(x+w/2-4,y,7,h-3,color);roof(x,y+h/2-3,w-4,6,color);for(const dx of [-1,1])for(const dy of [-1,1])spire(x+dx*w/2,y+dy*h/2,3.8,color);fountain(x,y,3.4);}
  function housesRing(x,y,rx,ry,start,end,count,color,size=6){for(let i=0;i<count;i++){const a=start+(end-start)*(i+.4)/count;roof(x+Math.cos(a)*rx,y+Math.sin(a)*ry,R(size*.65,size),R(size,size*1.5),pick(color),a+Math.PI/2);}}
  function chimney(x,y,h=11){rect(x-1.5,y-h,3,h,'#726556',C.ink,.5);rect(x-2.5,y-h-1,5,2,'#514a3f');for(let j=0;j<4;j++)ellipse(x+j*2,y-h-4-j*3,3+j*1.2,2+j,'#665d4d15');}
  function mine(x,y,r=8){path([[x-r,y+3],[x-r*.85,y-r*.3],[x-r*.25,y-r],[x+r*.45,y-r*.8],[x+r,y+3]],'#b1a180','#807054',.65);ctx.beginPath();ctx.ellipse(x,y+1,r*.43,r*.62,0,Math.PI,0);ctx.lineTo(x+r*.43,y+3);ctx.lineTo(x-r*.43,y+3);ctx.closePath();ctx.fillStyle='#514b3e';ctx.fill();line([[x-r*.5,y+3],[x-r*.5,y-r*.55],[x+r*.5,y-r*.55],[x+r*.5,y+3]],'#d1bd94',1);}
  // Parchment is shared with the city atlases; the reference is not used as a bitmap layer.
  rect(0,0,1536,1024,C.paper);const wash=ctx.createRadialGradient(740,470,40,740,470,970);wash.addColorStop(0,'#fff4d77d');wash.addColorStop(1,'#9b793d38');rect(0,0,1536,1024,wash);
  for(let i=0;i<135000;i++){ctx.fillStyle=rand()>.5?'#503a2709':'#ffffff1c';ctx.fillRect(R(0,1536),R(0,1024),R(.3,1.2),R(.3,1));}
  for(let i=0;i<15000;i++)ellipse(R(40,1496),R(40,984),R(.4,3),R(.3,1.1),pick(['#ab916118','#fff6d33b','#81734d0b']));
  // The western and southern coastline follows the supplied Elandros reference.
  const coast=[[83,53],[78,95],[83,130],[92,157],[90,188],[70,211],[78,238],[121,248],[139,270],[159,285],[190,299],[204,321],[221,338],[232,368],[236,410],[245,439],[225,462],[185,470],[156,469],[124,482],[102,506],[101,538],[111,565],[132,590],[154,607],[187,618],[220,626],[248,641],[269,655],[299,664],[319,674],[336,696],[361,714],[376,744],[396,763],[393,785],[419,803],[453,806],[480,827],[511,839],[554,844],[576,866],[608,873],[635,899],[676,905],[711,910],[752,908],[782,900],[810,915],[837,918],[863,911],[899,918],[916,933],[946,950],[975,961],[1009,978]];
  const seaPoly=[[35,35],[83,35],...coast,[1030,987],[35,987]];
  ctx=water;ctx.save();ctx.beginPath();ctx.moveTo(-30,-30);ctx.lineTo(83,-30);ctx.lineTo(...coast[0]);for(let i=1;i<coast.length-1;i++)ctx.quadraticCurveTo(...coast[i],(coast[i][0]+coast[i+1][0])/2,(coast[i][1]+coast[i+1][1])/2);ctx.lineTo(...coast.at(-1));ctx.lineTo(1080,1060);ctx.lineTo(-30,1060);ctx.closePath();ctx.fillStyle=C.water;ctx.fill();ctx.clip();const seaGradient=ctx.createLinearGradient(40,450,740,800);seaGradient.addColorStop(0,'#53798488');seaGradient.addColorStop(1,'#a8b9a440');rect(30,30,1050,990,seaGradient);
  for(let i=0;i<6000;i++){const x=R(40,980),y=R(45,985);line([[x,y],[x+R(2,11),y]],rand()>.6?'#e4e7c53b':'#4367761c',.5);}
  for(let j=1;j<=7;j++){const p=coast.map(([x,y])=>[x-j*4,y+j*1.8]);smooth(p,null,j%2?'#e4dec581':'#446c7045',.65,false);}ctx.restore();smooth(coast,null,'#776d52',1.5,false);smooth(coast.map(([x,y])=>[x+2,y-1]),null,'#f6e6bd',2,false);
  const lakes=[{name:'Western lake',x:385,y:309,p:[[346,253],[375,258],[394,281],[409,296],[430,315],[436,344],[424,360],[393,350],[377,333],[353,318],[339,289]]},{name:'Ravenshade lake',x:1335,y:208,p:[[1281,151],[1320,163],[1382,158],[1421,167],[1436,198],[1419,222],[1410,257],[1375,278],[1328,275],[1292,254],[1260,244],[1243,220],[1261,190]]},{name:'Lake Lethren',x:949,y:688,p:[[889,664],[923,654],[959,664],[991,653],[1029,664],[1045,683],[1031,701],[1013,715],[984,732],[947,728],[916,740],[875,733],[858,719],[863,693]]},{name:'Gods Wood pool',x:948,y:599,p:[[918,586],[940,590],[957,589],[979,596],[966,610],[942,615],[924,606]]}];
  lakes[1].x-=20;lakes[1].p=lakes[1].p.map(([x,y])=>[x-20,y]);
  for(const l of lakes){smooth(l.p,C.water,'#817555',1.1);for(let k=1;k<=4;k++)smooth(l.p.map(([x,y])=>[l.x+(x-l.x)*(1-k*.037),l.y+(y-l.y)*(1-k*.045)]),null,'#d9dbc082',.65);ctx.save();smooth(l.p,null,null);ctx.clip();for(let i=0;i<120;i++){let x=R(l.x-100,l.x+100),y=R(l.y-70,l.y+70);line([[x,y],[x+R(3,13),y]],'#f6eed349',.4);}ctx.restore();}
  for(const [x,y] of [[934,691],[972,690]]){path(oval(x,y,7,4.8,25,.08),C.paper,'#827655',.7);tree(x-1,y,2.6);}
  const rivers=[[[707,496],[733,535],[741,574],[775,590],[805,608],[855,624],[896,637],[920,657]],[[923,610],[915,626],[926,640],[916,655]],[[1147,157],[1194,174],[1225,197],[1249,219]]];
  for(const p of rivers){smooth(p,null,'#aa9778',3.8,false);smooth(p,null,'#e9dfbc',2.8,false);smooth(p,null,'#789d99',1.4,false);}
  // Terrain masks leave cities readable. Small urban footprints are illustrative.
  const sites=[
    {name:'Brightmarch',x:132,y:170,rx:73,ry:61,kind:'great-city',house:'Solmyre'},
    {name:'Crypt of Irillis',x:307,y:188,rx:23,ry:21,kind:'cave'},
    {name:'Drakensport',x:584,y:249,rx:99,ry:88,kind:'capital',rings:7,setting:'Terraces cut into a mountain massif; farmland to the south'},
    {name:'Silverhold',x:951,y:152,rx:58,ry:42,kind:'great-city',house:'Drakov',setting:'A narrow basin enclosed by mountains'},
    {name:'Ravenshade',x:1448,y:229,rx:49,ry:43,kind:'great-city',house:'Caelthorne',setting:'Woodland on the eastern shore of the northeastern lake'},
    {name:'Mallowfen',x:279,y:337,rx:33,ry:31,kind:'small-town'},
    {name:'Ruins of Irillis',x:177,y:507,rx:74,ry:47,kind:'ruins'},
    {name:'Ironwell',x:472,y:557,rx:84,ry:62,kind:'great-city',house:'Gravenforge'},
    {name:'The Pit',x:597,y:654,rx:28,ry:24,kind:'prison-mine'},
    {name:'Ebonmere',x:1155,y:488,rx:103,ry:92,kind:'great-city',house:'Veynar'},
    {name:'Thalmyre',x:990,y:790,rx:84,ry:69,kind:'great-city',house:'Ardyne',colleges:9},
    {name:'Reedbank',x:1024,y:690,rx:64,ry:63,kind:'lakeshore-town',setting:'Continuous from Thalmyre around the eastern and northern shore'},
    {name:'Cinderwash',x:1090,y:896,rx:34,ry:24,kind:'small-town'}
  ];
  const reserved=(x,y,margin=1)=>sites.some(p=>((x-p.x)/(p.rx*margin))**2+((y-p.y)/(p.ry*margin))**2<1);
  const isWater=(x,y)=>inside(x,y,seaPoly)||lakes.some(l=>inside(x,y,l.p));
  const forests=[
    [[239,139],[286,130],[344,148],[376,202],[387,248],[352,255],[330,275],[324,311],[310,321],[288,291],[256,260],[242,221],[225,184]],
    [[426,252],[467,260],[491,297],[469,333],[450,364],[462,387],[442,409],[404,412],[363,391],[341,365],[331,339],[345,321],[362,347],[395,370],[423,367],[448,336],[442,302]],
    [[851,192],[916,185],[999,193],[1037,226],[1048,271],[1092,307],[1139,325],[1172,360],[1131,400],[1133,445],[1089,466],[1072,504],[1106,550],[1063,584],[1006,577],[981,589],[927,579],[911,608],[865,610],[828,577],[771,565],[750,512],[766,472],[820,471],[850,430],[842,387],[870,348],[865,305],[836,273]],
    [[1011,128],[1082,122],[1136,135],[1170,121],[1210,134],[1235,117],[1284,130],[1318,133],[1383,133],[1384,158],[1323,151],[1261,146],[1231,189],[1190,177],[1139,168],[1094,182],[1036,166]],
    [[1398,137],[1466,127],[1500,146],[1500,301],[1480,327],[1440,325],[1408,304],[1377,286],[1396,262],[1406,226],[1400,191]],
    [[199,276],[224,274],[256,289],[275,313],[249,333],[219,320]],
    [[1120,255],[1162,279],[1173,312],[1137,333],[1099,308]]
  ];
  const swamp=[[708,696],[750,668],[799,678],[833,711],[853,742],[901,747],[921,781],[909,814],[878,830],[839,808],[795,789],[750,770],[707,745]];
  const farms=[
    {name:'Drakensport',p:[[491,335],[532,340],[581,338],[625,340],[668,322],[693,350],[671,393],[637,431],[584,449],[538,419],[487,417],[469,385]],step:21},
    {name:'Brightmarch',p:[[190,131],[215,135],[233,158],[242,204],[261,241],[251,266],[224,249],[201,222],[185,213]],step:16},
    {name:'Brightmarch',p:[[146,218],[183,213],[204,230],[219,251],[204,270],[171,259],[149,244]],step:15},
    {name:'Ebonmere',p:[[1215,396],[1240,405],[1273,457],[1288,505],[1298,550],[1272,584],[1245,574],[1258,540],[1258,487],[1239,454]],step:18},
    {name:'Ebonmere',p:[[1110,579],[1150,582],[1219,579],[1250,600],[1253,623],[1221,637],[1157,632],[1086,618]],step:18},
    {name:'Ebonmere',p:[[1254,463],[1286,459],[1322,484],[1330,535],[1315,576],[1288,593],[1282,554]],step:17},
    {name:'Ebonmere',p:[[1180,633],[1217,637],[1256,627],[1273,652],[1252,672],[1207,672],[1170,658]],step:17},
    {name:'Reedbank',p:[[1066,642],[1109,647],[1151,675],[1137,711],[1139,758],[1105,797],[1080,776],[1087,725],[1085,685]],step:17},
    {name:'Reedbank',p:[[965,623],[1004,613],[1045,624],[1064,642],[1034,649],[1003,640],[978,641]],step:14},
    {name:'Ravenshade',p:[[1380,316],[1417,305],[1451,304],[1480,316],[1484,359],[1452,384],[1402,376],[1372,353]],step:16}
  ];
  const inFarm=(x,y)=>farms.some(f=>inside(x,y,f.p));
  ctx=terrain;
  for(const f of forests)smooth(f,'#7b86572a',null);
  // Ash-colored dunes occupy the same eastern margin as the original map.
  const waste=[[1510,319],[1510,984],[1131,984],[1138,925],[1177,855],[1206,766],[1251,697],[1272,604],[1306,551],[1325,462],[1373,397],[1440,371]];
  smooth(waste,'#c4ad8240',null);ctx.save();path(waste,null,null);ctx.clip();for(let i=0;i<360;i++){const x=R(1170,1530),y=R(340,990),w=R(14,53),h=R(4,15);if(reserved(x,y,1.3))continue;smooth([[x-w,y+5],[x-w*.25,y-h],[x+w*.15,y-h*.7],[x+w,y+5]],null,'#ad967257',.7,false);smooth([[x-w*.3,y+5],[x+w*.05,y-h*.1],[x+w*.72,y+5]],null,'#f8e7c066',1.2,false);}ctx.restore();
  // Overlapping, individually hatched relief rather than flat triangle stamps.
  function mountain(x,y,w,h,snow=false){
    metrics.peaks++;const px=x+R(-w*.16,w*.16),py=y-h;
    const silhouette=[[x-w*.61,y],[x-w*.48,y-h*.15],[x-w*.34,y-h*.3],[x-w*.33,y-h*.42],[x-w*.2,y-h*.48],[px-w*.07,py+h*.18],[px,py],[px+w*.09,py+h*.19],[x+w*.23,y-h*.5],[x+w*.22,y-h*.36],[x+w*.43,y-h*.18],[x+w*.61,y]];
    ellipse(x+2,y+1,w*.65,h*.09,'#695f4730');
    for(let j=0;j<3;j++)smooth([[x-w*.66-j*2,y+j*2],[x-w*.34,y+6+j*2],[x+w*.2,y+5+j*2],[x+w*.67+j*2,y+j*2]],null,'#9a8a6540',.4,false);
    const g=ctx.createLinearGradient(x-w*.5,y-h*.8,x+w*.5,y);g.addColorStop(0,'#e2d4b3');g.addColorStop(.46,'#c5b591');g.addColorStop(1,'#a89b7d');path(silhouette,g,'#827358',.6);
    const ridge=[[px,py],[px-w*.03,py+h*.26],[x+w*.06,y-h*.54],[x-w*.025,y-h*.34],[x+w*.12,y-h*.15],[x+w*.28,y]];
    path([...ridge,...silhouette.slice(7).reverse()],'#70644e35',null);line(ridge,'#6f624d',.6);
    for(let i=0;i<3;i++){let t=.28+i*.23,ax=px+(x+w*.28-px)*t+R(-2,2),ay=py+h*t;
      const branch=[[ax,ay],[ax-w*.08,ay+h*.13],[x-w*(.13+.19*t),Math.min(y-1,ay+h*.38)],[x-w*(.3+.2*t),y]];
      line(branch,'#96825f',.5);line(branch.map(([xx,yy])=>[xx-1,yy]),'#efe1b8a0',.65);
      for(let k=0;k<7;k++){let xx=ax+2+k*w*.027,yy=ay+k*h*.022;line([[xx,yy],[xx+w*.075,Math.min(y,yy+h*.18)]],'#6d634b70',.4);}
    }
    for(let i=0;i<25;i++){let xx=R(x-w*.5,x+w*.5),yy=R(y-h*.3,y+3);if(inside(xx,yy,silhouette))line([[xx,yy],[xx+R(1,2.5),yy-.5]],'#796b4f65',.35);}
    if(snow)path([[px,py],[px+w*.1,py+h*.23],[px+w*.025,py+h*.19],[px-w*.012,py+h*.28],[px-w*.065,py+h*.19],[px-w*.13,py+h*.3]],'#f2e9d2','#b8ac8c',.35);
  }
  const ranges=[
    {p:[[94,109],[177,99],[260,109],[348,103],[426,121],[510,133],[599,110],[704,118],[790,106],[878,110],[974,96],[1075,103],[1179,111],[1280,104],[1382,119],[1470,117],[1560,113]],spread:21,step:16,h:[26,53],snow:true},
    {p:[[681,164],[779,154],[814,202],[826,271],[797,330],[746,389],[708,438],[748,502],[824,534]],spread:39,step:19,h:[32,69],snow:true},
    {p:[[463,206],[418,217],[379,229]],spread:15,step:19,h:[20,33]},
    {p:[[265,358],[279,402],[298,455],[322,470]],spread:16,step:18,h:[22,38]},
    {p:[[218,567],[256,599],[312,607],[375,647],[394,684],[437,727],[505,747],[587,796],[661,813],[741,837],[812,864]],spread:31,step:18,h:[24,53]},
    {p:[[1229,946],[1291,915],[1341,857],[1395,792],[1475,722]],spread:23,step:20,h:[28,58]}
  ];
  let peaks=[];for(const rg of ranges)for(let i=1;i<rg.p.length;i++){const a=rg.p[i-1],b=rg.p[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<len;d+=rg.step){const t=d/len;for(let row=0;row<2;row++){const x=a[0]+(b[0]-a[0])*t+R(-rg.spread,rg.spread),y=a[1]+(b[1]-a[1])*t+R(-rg.spread*.5,rg.spread*.5);if(!reserved(x,y,.98)&&!isWater(x,y))peaks.push({x,y,w:R(31,53),h:R(...rg.h),snow:rg.snow&&y<220});}}}
  peaks.sort((a,b)=>a.y-b.y);for(const m of peaks)mountain(m.x,m.y,m.w,m.h,m.snow);
  // Rock shoulders touch the settlements, so the mountain cities inhabit the relief.
  for(const p of [[487,209,70,75],[515,206,74,88],[552,194,77,87],[601,184,71,68],[642,214,73,102],[673,248,60,79],[484,277,48,65],[885,148,54,63],[914,116,43,42],[991,118,44,52],[1017,151,49,67],[889,188,43,47],[1020,194,48,57],[251,332,30,34],[272,311,32,31],[306,323,34,39]])mountain(...p,p[0]>850&&p[1]<200);
  // The western Thalmyre woodland becomes a visibly flooded swamp.
  const marshWash=ctx.createRadialGradient(814,747,25,814,747,151);marshWash.addColorStop(0,'#83967265');marshWash.addColorStop(.64,'#8396723b');marshWash.addColorStop(1,'#83967200');smooth(swamp,marshWash,null);ctx.save();smooth(swamp,null,null);ctx.clip();
  for(let i=0;i<35;i++){const x=R(710,920),y=R(684,820),rx=R(8,23),ry=R(3,8);if(!inside(x,y,swamp))continue;metrics.swampPools++;path(oval(x,y,rx,ry,35,.12),'#779c968f','#698879a0',.65);path(oval(x,y,rx*.8,ry*.72,35,.12),null,'#cbd1acb0',.5);}
  const marshChannels=[[[733,689],[756,718],[792,733],[811,761],[868,780],[907,802]],[[841,712],[817,742],[845,772],[830,801]],[[720,732],[763,747],[787,776]]];
  for(const p of marshChannels){smooth(p,null,'#9ca686',8,false);smooth(p,null,'#729690',5,false);smooth(p,null,'#c3c7a3',.7,false);}
  for(let i=0;i<220;i++){const x=R(708,920),y=R(680,825);if(!inside(x,y,swamp))continue;for(let j=0;j<3;j++)line([[x+j,y],[x+j+R(-1.8,1.2),y-R(2.5,5.5)]],pick(['#667c55','#8a8c5e','#9b9b6e']),.55);if(i%4===0)ellipse(x,y+1,3,.7,'#bdd0b170');}
  const swampTrees=[];for(let i=0;i<120;i++){const x=R(719,917),y=R(684,821);if(inside(x,y,swamp))swampTrees.push({x,y});}swampTrees.sort((a,b)=>a.y-b.y);
  for(const {x,y} of swampTrees){ellipse(x,y+3,6.3,2.2,'#89977888');line([[x,y+2],[x-1,y-4]],'#655f46',1.1);line([[x,y],[x-4,y-3]],'#655f46',.55);tree(x,y-6,R(3.8,5.6),rand()>.6);for(let j=-1;j<=1;j++)line([[x+j*2.5,y-6],[x+j*2.5+1,y-1]],'#7b8a62',.55);}
  ctx.restore();
  let trees=[];for(const f of forests){const xs=f.map(p=>p[0]),ys=f.map(p=>p[1]),minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);for(let y=miny;y<maxy;y+=7.6)for(let x=minx;x<maxx;x+=7.4){let xx=x+R(-4.8,4.8),yy=y+R(-4,4);if(inside(xx,yy,f)&&!isWater(xx,yy)&&!reserved(xx,yy,1.03)&&!inFarm(xx,yy)&&rand()>.09)trees.push({x:xx,y:yy,r:R(3,5.7),conifer:yy<205||xx<855&&yy<550,snow:yy<148});}}
  trees.sort((a,b)=>a.y-b.y);for(const t of trees)tree(t.x,t.y,t.r,t.conifer,t.snow);
  for(let i=0;i<390;i++){let x=R(120,1490),y=R(170,905);if(!reserved(x,y,1.25)&&!isWater(x,y)&&!inside(x,y,waste)&&!inside(x,y,swamp)&&!inFarm(x,y)&&!peaks.some(p=>Math.hypot(p.x-x,p.y-y)<25)&&rand()>.6)tree(x,y,R(2,3.5));}
  ctx=routes;
  const roads=[[[178,185],[213,211],[232,254],[249,280],[259,305],[292,372],[336,397],[381,416],[446,427],[478,481],[477,505]],[[476,507],[526,470],[585,432],[612,390],[590,360],[584,332]],[[356,400],[338,449],[303,481],[248,508]],[[511,597],[550,626],[570,651]],[[622,659],[674,656],[732,655],[793,633],[860,633],[917,644],[992,613],[1054,614],[1107,574],[1150,568]],[[1067,718],[1085,659],[1127,604],[1166,572]],[[989,853],[1008,872],[1045,891],[1071,898]],[[1223,457],[1273,413],[1318,381],[1360,353],[1404,311],[1448,272]],[[951,181],[961,209],[1001,251],[1066,279],[1135,269],[1194,285],[1277,306],[1364,311],[1404,311]]];
  // Mallowfen is a small forest settlement off the main road; the crypt has only a faint trail.
  road([[252,301],[276,317]],2);ctx.save();ctx.setLineDash([2,3]);smooth([[307,201],[299,226],[289,247]],null,'#8e79598a',.7,false);ctx.restore();
  function fields(x,y,n=5){for(let i=0;i<n;i++){const xx=x+R(-23,23),yy=y+R(-13,13),w=R(8,17),h=R(6,10);if(isWater(xx,yy))continue;rect(xx,yy,w,h,pick(['#a8a56c44','#bdab773f','#afaa6f4f']),'#a598704a',.45);for(let d=2;d<w;d+=2.5)line([[xx+d,yy+1],[xx+d,yy+h-1]],'#8d916b55',.4);}}
  function farmParcel(x,y,w,h,type=0){
    const corners=[[x+R(-1,1),y],[x+w,y+R(-1,1)],[x+w-1,y+h],[x+1,y+h+R(-1,1)]];
    path(corners,pick(['#b3ac74b0','#c4ae78aa','#9fa56ba0','#bfa775a0','#b6b38499']),'#8d8d616a',.55);
    ctx.save();path(corners,null,null);ctx.clip();
    if(type===0){for(let yy=y+2;yy<y+h-1;yy+=2.2)for(let xx=x+2;xx<x+w-1;xx+=3.2){line([[xx,yy+1],[xx,yy-1.6]],'#e4d5a1',.6);line([[xx,yy-.4],[xx-1,yy-1.3]],'#8f895850',.45);}}
    else if(type===1){for(let xx=x+2;xx<x+w;xx+=2.5)line([[xx,y+1],[xx-1,y+h-1]],'#76855191',.9);}
    else if(type===2){for(let yy=y+3;yy<y+h;yy+=4)for(let xx=x+3;xx<x+w;xx+=4){ellipse(xx+.5,yy+.7,1.4,1,'#626c4450');ellipse(xx,yy,1.2,1.2,'#7c8958');ellipse(xx-.3,yy-.3,.65,.6,'#bfbc7d');}}
    else{for(let yy=y+1;yy<y+h;yy+=1.7)line([[x+1,yy],[x+w-1,yy-1]],'#a28a5f8a',.5);}
    ctx.restore();line([corners[0],corners[1]],'#f1e3bc',.85);if(rand()>.48)line([corners[2],corners[3]],'#7b83545c',1.1);
  }
  for(const f of farms){
    farmCounts[f.name]??=0;const xs=f.p.map(p=>p[0]),ys=f.p.map(p=>p[1]);smooth(f.p,'#b7b07d20',null);
    for(let y=Math.min(...ys);y<Math.max(...ys);y+=f.step*.7)for(let x=Math.min(...xs);x<Math.max(...xs);x+=f.step){const xx=x+R(-1,1),yy=y+R(-1,1),w=f.step-R(2.5,4),h=f.step*.7-2.5;
      if(![[xx,yy],[xx+w,yy],[xx+w,yy+h],[xx,yy+h]].every(([px,py])=>inside(px,py,f.p)&&!isWater(px,py)))continue;
      farmParcel(xx,yy,w,h,Math.floor(rand()*4));metrics.farmPlots++;farmCounts[f.name]++;
    }
  }
  for(const r of roads)road(r,3.1);
  for(const p of [[[205,179],[222,184],[230,214],[247,244]],[[487,386],[522,376],[565,375],[589,365]],[[531,420],[553,397],[592,397],[637,414]],[[1087,672],[1102,684],[1100,735],[1115,764]],[[1236,455],[1257,485],[1267,532],[1264,555]],[[1396,308],[1430,316],[1466,325]]])road(p,1.2);
  // Farmsteads, threshing yards, windmills and field gates give the rural land a human scale.
  for(const [x,y] of [[214,224],[239,251],[512,364],[545,412],[641,366],[667,369],[1229,601],[1275,536],[1117,696],[1110,764],[1021,631],[1453,339],[1401,367]]){roof(x,y,5,7,'#a99068');roof(x+6,y+4,7,4,'#b19e75');ellipse(x-4,y+5,2.2,1.7,'#c8b07a','#9d895e',.4);}
  for(const [x,y] of [[524,397],[234,208],[1115,746],[1445,365]]){path([[x-2.5,y+3],[x-1.6,y-7],[x+1.5,y-7],[x+2.5,y+3]],C.stone,C.ink,.45);path([[x-2.5,y-7],[x,y-10],[x+2.5,y-7]],'#8f7962',C.ink,.4);for(let a=.2;a<Math.PI*2;a+=Math.PI/2){line([[x,y-6],[x+Math.cos(a)*7,y-6+Math.sin(a)*7]],'#73664b',.7);line([[x+Math.cos(a)*4,y-6+Math.sin(a)*4],[x+Math.cos(a)*7,y-6+Math.sin(a)*7]],'#e4d8b0',1.9);}}
  fields(384,451,6);fields(324,342,3);
  // Major settlements are small, detailed plans in the same style as the city atlases.
  ctx=towns;
  // BRIGHTMARCH: canals, pale temples, gold roofs, coast-facing naval wharves.
  wall(133,170,57,40,'#d3bd7b',15);
  for(const dx of [-23,0,23]){line([[133+dx,137],[133+dx,204]],'#637e78',5);line([[133+dx,137],[133+dx,204]],'#89aaa0',3.5);}line([[86,173],[179,173]],'#68918e',4);
  const gold=['#bca164','#c8ae72','#b9975f','#c3aa78'];
  for(let yy=145;yy<205;yy+=13)for(let xx=88;xx<183;xx+=11)if(((xx-133)/53)**2+((yy-170)/36)**2<1&&Math.abs(xx-133)>10&&Math.abs(xx-110)>4&&Math.abs(xx-156)>4&&Math.abs(yy-173)>5)roof(xx,yy,6,9,pick(gold),.06);
  rect(117,149,32,24,'#dfd4b1',C.ink,.6);roof(133,152,26,6,'#c4ac74');dome(133,160,8,'#b9a363');for(const x of [119,147])dome(x,160,3,'#c4ad74');line([[89,181],[179,181]],C.light,3);line([[100,137],[100,204]],C.light,2);for(const xx of [111,133,156])rect(xx-4,179,8,4,C.stone,C.ink,.45);
  for(const [x,y] of [[88,161],[86,180],[88,194]]){line([[x,y],[x-20,y+3]],'#856f4e',3);line([[x,y-1],[x-20,y+2]],'#d3bf92',1);for(let k=0;k<4;k++)line([[x-k*5,y-2],[x-k*5,y+5]],'#806a48',.65);}
  function ship(x,y,s=1,a=0){ctx.save();ctx.translate(x,y);ctx.rotate(a);path([[-8*s,0],[-3*s,-3*s],[7*s,-3*s],[11*s,0],[5*s,4*s],[-4*s,4*s]],'#b6a27a','#655a44',.55);line([[0,-10*s],[0,4*s]],C.ink,.65);path([[0,-9*s],[0,0],[8*s,-1*s]],'#eee0b9','#877759',.5);ctx.restore();}
  ship(66,157,.8,-.2);ship(62,190,.85,.1);ship(100,254,1.1,.4);
  for(const [x,y] of [[92,150],[102,195],[167,161],[176,187]]){roof(x,y,5,8,pick(gold));dome(x,y-4,1.8,'#c6b17d');}
  for(const x of [116,123,144,151]){rect(x,187,4,3,'#dacba8',C.ink,.35);rect(x,187,1.5,3,'#aa995f');}fountain(165,179,2.6);
  // DRAKENSPORT: seven nested terraces with the obsidian/gold citadel at the summit.
  const capital=['#86796b','#8f826f','#9c8f79','#a2967c','#746b64','#6a6561','#555457'];
  path([[482,266],[484,226],[514,195],[550,185],[620,184],[653,211],[680,259],[689,299],[664,323],[619,341],[550,341],[506,320]],'#aa997977','#827051',.65);
  for(let i=0;i<7;i++){const rx=95-i*12.5,ry=70-i*8.5,cy=263-i*9.5,depth=4.5;
    const front=Array.from({length:55},(_,j)=>{const a=j/54*Math.PI;return[584+Math.cos(a)*rx,cy+Math.sin(a)*ry];});
    path([...front,...front.slice().reverse().map(([x,y])=>[x,y+depth])],'#9a8b6c',C.ink,.45);
    for(let j=2;j<54;j+=3)line([front[j],[front[j][0],front[j][1]+depth]],'#6e624b',.55);
    wall(584,cy,rx,ry,i<4?'#c6b798':'#c7b783',Math.max(6,18-i*2));
    if(i<6)housesRing(584,cy,rx-7,ry-6,0,Math.PI*2,44-i*5,[capital[i],'#a19782','#b2a180'],5.6-i*.15);
    if(i<5){const arc=Array.from({length:30},(_,j)=>{const a=.13+j/29*(Math.PI-.26);return[584+Math.cos(a)*(rx-13),cy+Math.sin(a)*(ry-10)];});line(arc,'#f3e4bf',1.3);}
  }
  road([[584,332],[579,317],[587,302],[577,284],[585,269],[578,253],[584,236]],2.2);
  palace(584,207,29,23,'#514e54');spire(584,202,8,'#4c4c50');for(const [x,y] of [[568,202],[600,202],[578,213],[591,213]])spire(x,y,4,'#686058');
  for(let i=0;i<6;i++){const x=517+i*22,y=326+R(-1,9);roof(x,y,7,8,'#9b8665',R(-.1,.1));}
  // Exposed rock spurs meet the outer retaining walls, while the south gate opens onto farms.
  for(const p of [[487,271,27,43],[677,277,30,47]])mountain(...p,false);
  rect(579,329,10,7,C.stone,C.ink,.6);roof(584,330,10,4,'#756d62');for(let j=0;j<8;j++)line([[580-j*.13,336+j*.8],[588+j*.13,336+j*.8]],'#a08b64',.55);
  // SILVERHOLD: angular mountain fortress, silver roofs, mine mouths and furnace yards.
  path([[898,127],[925,112],[976,114],[1006,135],[1005,169],[979,187],[925,188],[898,167]],'#9e978056',null);
  path([[903,128],[927,118],[975,120],[999,137],[996,164],[977,181],[926,181],[903,164]],'#ddd3b8',C.ink,1.1);
  path([[907,131],[929,122],[973,124],[995,138],[992,162],[975,177],[928,177],[907,161]],null,'#8c8069',.65);
  for(const [x,y] of [[903,128],[927,118],[975,120],[999,137],[996,164],[977,181],[926,181],[903,164]])rect(x-3,y-3,6,6,'#b8b7a5',C.ink,.5);
  for(let y=135;y<178;y+=11)for(let x=915;x<989;x+=12)if(!(x>933&&x<969&&y<160))roof(x,y,8,7,pick(['#a7afa6','#b5baaa','#99a69d']),0);
  palace(951,143,32,29,'#98a8a2');dome(951,141,6,'#bac3ae');road([[950,181],[950,165]],3);mine(903,109,9);mine(980,109,8);for(const x of [925,982])chimney(x,167,10);
  for(const [x,y] of [[893,164],[1006,166]]){mine(x,y,5.5);road([[x,y+3],[x<950?907:991,172]],1.1);}
  for(let j=0;j<7;j++)line([[945,186+j*2],[956,185+j*2]],'#9f8f6b',.55);line([[944,184],[946,200]],'#706850',.65);line([[957,183],[958,200]],'#706850',.65);
  // RAVENSHADE: green roofs, close lanes, dense border woods and discreet manor courts.
  ctx.save();ctx.translate(1448,229);ctx.scale(.64,1.03);ctx.translate(-1319,-315);
  wall(1319,315,67,36,'#93a080',12);housesRing(1319,315,58,28,0,Math.PI*2,39,['#697e69','#75866c','#87957a'],6);
  housesRing(1319,315,40,20,0,Math.PI*2,23,['#6d806b','#8b9878'],5.5);palace(1316,309,28,22,'#657b67');road([[1252,316],[1280,320],[1288,304],[1317,299],[1348,314],[1387,317]],2.2);road([[1319,347],[1336,327],[1327,320]],2);for(const [x,y] of [[1287,307],[1341,298],[1352,327]])spire(x,y,4,'#5c7460');for(let i=0;i<14;i++){let a=R(0,Math.PI*2);tree(1319+Math.cos(a)*R(71,78),315+Math.sin(a)*R(38,45),R(3,4.8));}
  ctx.restore();
  for(const [x,y] of [[1422,190],[1445,183],[1470,189],[1493,209],[1494,246],[1478,270],[1451,277],[1423,267]])tree(x,y,R(3.5,5));
  // MALLOWFEN: a dozen humble homes and the village well, no wall or grand keep.
  const mallowHomes=[[-18,-8],[-9,-14],[3,-15],[16,-9],[20,3],[10,15],[-2,16],[-14,12],[-22,3],[-7,5],[9,3],[2,-6]];
  ellipse(279,337,27,20,'#d7cba052');road([[260,326],[272,335],[281,343],[300,345]],1.5);
  for(const [dx,dy] of mallowHomes){roof(279+dx,337+dy,4.4,6.2,pick(['#a99067','#b8a276','#8e8162']),R(-.25,.25));metrics.mallowfenHouses++;}fountain(279,337,2.3);
  for(const [x,y] of [[250,328],[252,345],[264,359],[297,319],[309,340]])tree(x,y,4);
  // CRYPT: the surface is just a cave opening in a rocky wooded slope.
  mine(307,188,11);tree(288,184,4);tree(324,185,4.5);path([[298,195],[304,197],[312,196]],null,'#ab936e',.8,false);
  // IRILLIS: empty, roofless elven courts and broken seawalls; no inhabited reconstruction.
  ellipse(181,509,63,33,'#a79b7b26');
  for(let a=.2;a<Math.PI*2;a+=.38){if(rand()<.2)continue;const p=[[181+Math.cos(a)*60,509+Math.sin(a)*33],[181+Math.cos(a+.24)*60,509+Math.sin(a+.24)*33]];line(p,'#786e59',2.6);line(p,'#c4baa0',1.4);}
  for(let i=0;i<48;i++){const x=R(126,236),y=R(482,535);if(((x-181)/57)**2+((y-509)/30)**2>1)continue;const w=R(4,11),h=R(4,8);rect(x,y,w,h,'#b9b29545');line([[x,y+h],[x,y],[x+w,y]],'#8a7f65',.9);line([[x+w,y+h*.5],[x+w,y+h],[x+w*.6,y+h]],'#8a7f65',.75);for(let j=0;j<3;j++)ellipse(x+R(0,w),y+R(0,h),.8,.55,'#9d9477');}
  for(const [x,y] of [[163,501],[186,496],[204,507]]){ellipse(x,y,7,5,null,'#928970',1);line([[x-5,y+3],[x-5,y-6]],'#857a64',2);ellipse(x-5,y-6,1.8,1.2,'#d0c5a6',C.ink,.4);line([[x+5,y+1],[x+5,y-4]],'#857a64',1.8);}
  for(let i=0;i<14;i++)ellipse(R(134,230),R(496,534),R(1,3),R(.6,1.7),'#78835a4a');
  // IRONWELL: bronze industrial roofs, gridded works, furnaces and guarded labor yards.
  path([[404,522],[437,510],[506,514],[539,537],[536,581],[503,604],[437,600],[407,579]],C.stone,C.ink,1.1);
  for(const [x,y] of [[404,522],[437,510],[506,514],[539,537],[536,581],[503,604],[437,600],[407,579]])rect(x-3,y-3,6,6,'#9e8b69',C.ink,.6);
  for(let y=527;y<592;y+=15)for(let x=419;x<528;x+=18){roof(x,y,12,9,pick(['#99866c','#a38a68','#b2956e','#a08c73']));if(y<574&&(x<440||x>498))chimney(x+4,y,9);}
  for(const y of [539,568,591])road([[412,y],[530,y]],2.7);road([[475,516],[476,598]],3.5);
  palace(475,531,34,25,'#887962');for(const [x,y] of [[450,555],[493,555],[454,580]]){rect(x-7,y-5,14,10,'#ae9e79',C.ink,.6);ellipse(x,y,4,4,'#b97851','#75553e',.5);ellipse(x,y,2,2,'#deaf6a');chimney(x+8,y+3,12);}
  rect(485,574,34,18,null,'#776b55',.8);for(let i=0;i<4;i++)roof(490+i*7,583,4,10,'#9b8a6b');mine(407,501,9);mine(529,509,9);
  // THE PIT: an excavation/prison mouth with a descending circular mine.
  ellipse(597,655,23,15,'#82715b38');for(let i=0;i<6;i++)ellipse(597,653+i*.65,21-i*2.8,13-i*1.5,pick(['#b3a07e','#a08c70','#968168','#8a775f','#736451']),C.ink,.55);ellipse(597,657,6,4,'#494539');for(const a of [0,Math.PI*.5,Math.PI,Math.PI*1.5])rect(597+Math.cos(a)*21-2,653+Math.sin(a)*13-2,4,4,C.stone,C.ink,.5);line([[585,644],[605,662]],'#bdb08f',1.3);rect(612,639,10,7,'#958366',C.ink,.6);
  // EBONMERE echoes the approved violet-ring city and east-side Victory Pits.
  const purple=['#776781','#8b7a94','#796d88','#96849b','#6e6279'];
  for(let i=0;i<140;i++){let a=R(-Math.PI*.7,Math.PI*.7),x=1150+Math.cos(a)*R(68,94),y=490+Math.sin(a)*R(60,77);if(Math.abs(x-1229)<17&&Math.abs(y-505)<22)continue;roof(x,y,R(3,5),R(5,7),pick(['#9e8765','#b19a72','#ab9571']),R(-.3,.3));}
  for(let i=0;i<45;i++){const x=R(1111,1201),y=rand()>.5?R(559,573):R(410,423);roof(x,y,4,6,C.wood,R(-.3,.3));}
  wall(1150,490,68,63,'#b7a99a',16);wall(1150,486,34,32,'#bbb09b',10);
  housesRing(1150,490,58,54,0,Math.PI*2,49,purple,5.9);housesRing(1150,490,45,43,0,Math.PI*2,36,purple,5);palace(1150,480,31,28,C.purple);roof(1132,506,13,10,'#a8a389');roof(1170,501,12,10,C.purple);roof(1167,473,9,15,C.purple);spire(1167,463,4,C.purple);road([[1150,427],[1150,453]],3);road([[1217,490],[1184,490]],3);road([[1150,522],[1150,553]],3);roof(1108,526,4.5,5.5,C.purple);
  for(let i=0;i<5;i++)ellipse(1230,504,20-i*2,26-i*2.4,i===4?'#c8ac78':C.stone,C.ink,.55);
  for(const [x,y] of [[1220,538],[1233,539],[1240,553]]){rect(x-4,y-3,8,6,'#e9d9b4',C.ink,.5);for(let k=0;k<4;k++)rect(x-4+k*2,y-3,1,6,'#9c8588');}
  roof(1141,417,20,9,'#a79778');chimney(1135,416,9);chimney(1146,416,11);tree(1075,466,5);tree(1080,490,5);
  // THALMYRE: nine distinct college courts within an enlarged academic inner ring.
  const cx=990,cy=790;wall(cx,cy,70,58,'#b1beb1',18);wall(cx,cy,53,44,'#b9bfaa',14);housesRing(cx,cy,62,51,0,Math.PI*2,47,['#c3b58c','#b9af8f','#94a4a0'],4.8);
  road([[cx,cy-58],[cx,cy+58]],3);road([[cx-69,cy],[cx+69,cy]],3);
  const collegeCoords=[[-28,-25],[0,-25],[28,-25],[-28,0],[0,0],[28,0],[-28,25],[0,25],[28,25]];
  for(let i=0;i<collegeCoords.length;i++){const [dx,dy]=collegeCoords[i],x=cx+dx,y=cy+dy;rect(x-10,y-9,20,18,'#eee1bd',C.ink,.6);roof(x,y-7,18,4,'#a8b6ab');roof(x-8,y,4,15,'#c9c0a0');roof(x+8,y,4,15,'#b5b79e');roof(x,y+7,18,4,'#bcb797');if([2,4].includes(i))dome(x,y,5,'#aaac8a');else if(i===6){for(let j=0;j<3;j++)ellipse(x,y,6-j*1.7,4-j*.8,null,'#8d8366',.5);}else if(i===1||i===7)fountain(x,y,3);else if(i===8){rect(x-4,y-3,8,6,'#a4af82');for(let d=-2;d<=2;d+=2)line([[x+d,y-2],[x+d,y+2]],'#e6dab2',.5);}else{rect(x-4,y-3,8,6,'#a3aa7b');}}
  dome(cx,cy-8,4,'#bfb899');
  // Reedbank grows continuously from Thalmyre around the lake's east and north banks.
  const lethren=lakes[2].p,bankRoad=[],quay=[];
  for(let t=1.92;t<=8.16;t+=.075){const {p,normal}=shoreAt(lethren,t);bankRoad.push([p[0]+normal[0]*11,p[1]+normal[1]*11]);quay.push([p[0]+normal[0]*2.8,p[1]+normal[1]*2.8]);}
  road(bankRoad,2.6);line(quay,'#9c886581',1.2);road([[1018,737],[1032,741],[1040,753]],2.8);
  for(let t=1.96;t<8.12;t+=.16){const {p,normal,tangent}=shoreAt(lethren,t);
    for(const offset of [18,27,35]){if(rand()<.13)continue;const shift=R(-2.3,2.3),x=p[0]+normal[0]*offset+tangent[0]*shift,y=p[1]+normal[1]*offset+tangent[1]*shift;
      if(((x-cx)/77)**2+((y-cy)/65)**2<1||isWater(x,y))continue;
      roof(x,y,R(3.7,5),R(5,7.1),pick(['#9d8c69','#b4a37a','#bbaa82','#a19372']),Math.atan2(tangent[1],tangent[0]));metrics.reedbankHouses++;
      if(rand()>.67)rect(x+3,y+3,2.6,2,'#c4b58c','#8c805e',.3);
    }
  }
  for(const [x,y] of [[1046,729],[1049,737],[1041,740],[1033,744],[1025,737],[1060,722]]){roof(x,y,4.3,6.5,'#a49470',.3);metrics.reedbankHouses++;}
  // Every dock crosses the exact rendered bank and projects 15-20 map units into water.
  for(const t of [2.42,3.38,4.22,5.05,5.93,6.8,7.52]){
    const {p,normal,tangent}=shoreAt(lethren,t),length=R(15,20),start=[p[0]+normal[0]*7,p[1]+normal[1]*7],end=[p[0]-normal[0]*length,p[1]-normal[1]*length];
    const side=(pt,d)=>[pt[0]+tangent[0]*d,pt[1]+tangent[1]*d];path([side(start,-1.8),side(end,-1.8),side(end,1.8),side(start,1.8)],'#b09b72','#746546',.6);
    for(let d=-length;d<7;d+=2){let a=[p[0]+normal[0]*d,p[1]+normal[1]*d];line([side(a,-1.7),side(a,1.7)],'#77654d',.45);}
    for(const tip of [start,end])for(const d of [-2.2,2.2]){const q=side(tip,d);ellipse(q[0],q[1],.7,.7,'#e0cf9f',C.ink,.35);}
    const boat=[end[0]+tangent[0]*6,end[1]+tangent[1]*6];ship(boat[0],boat[1],.4,Math.atan2(normal[1],normal[0]));
    const saveCtx=ctx;ctx=water;smooth(lethren,null,null);const tipInWater=water.isPointInPath(end[0]*S,end[1]*S),baseOnLand=!water.isPointInPath(start[0]*S,start[1]*S);ctx=saveCtx;
    dockRecords.push({shore:p,base:start,tip:end,tipInWater,baseOnLand});
    roof(start[0]+normal[0]*7,start[1]+normal[1]*7,7,4,'#b6a47b',Math.atan2(tangent[1],tangent[0]));
  }
  const market=shoreAt(lethren,4.6);for(let i=0;i<5;i++){const x=market.p[0]+market.normal[0]*41+i*3,y=market.p[1]+market.normal[1]*41;rect(x,y,2.4,4,i%2?'#ac9e6d':'#e1d4ab',C.ink,.3);}
  // Cinderwash stays a separate settlement at the southern mountain/desert margin.
  ellipse(1090,897,27,18,'#d4c5a34d');for(let i=0;i<23;i++){let a=R(0,Math.PI*2),r=R(9,23);roof(1090+Math.cos(a)*r,897+Math.sin(a)*r*.65,4,5.5,pick(['#baad8c','#c4b496','#a6977a']),R(-.2,.2));}fountain(1090,897,3);rect(1105,891,9,5,'#e4d7b2',C.ink,.4);
  // Typography and frame: the same serif family, fine border and reserved color accents.
  ctx=lettering;
  title('BRIGHTMARCH',162,89,23,'THE SUNLIT COAST');
  title('DRAKENSPORT',582,113,32,'THE SEVEN RINGS · IMPERIAL CAPITAL');
  title('SILVERHOLD',951,75,25,'THE MOUNTAIN FORGE');
  title('RAVENSHADE',1375,301,22,'THE SHROUDED CITY');
  title('CRYPT OF IRILLIS',310,141,13);line([[309,148],[308,166]],'#907f60',.65);
  title('MALLOWFEN',285,386,17,'A TOWN IN THE FOOTHILLS');
  title('RUINS OF IRILLIS',162,445,21,'THE FALLEN ELVEN CITY');
  title('IRONWELL',472,479,25,'THE CITY OF CHAINS');
  title('THE PIT',596,702,16,'PRISON & MINE');
  title('EBONMERE',1183,606,29,'THE RIVER OF OBSIDIAN');
  title('THALMYRE',976,880,28,'THE NINE COLLEGES');
  title('REEDBANK',992,613,15);line([[1009,619],[1018,633]],'#8a7c62',.6);
  title('CINDERWASH',1128,938,13);line([[1107,925],[1098,916]],'#8a7c62',.6);
  text('LAKE LETHREN',948,708,13,'#365d63','center','bold',true);
  ctx.save();ctx.translate(1030,356);ctx.rotate(-.51);text('THE GODS WOOD',0,0,19,'#596b45','center','bold',true);ctx.restore();
  ctx.save();ctx.translate(767,239);ctx.rotate(1.02);text('SKYFANG MOUNTAINS',0,0,14,'#7a6d55','center','normal',true);ctx.restore();
  text('GREAT WASTE',1370,654,29,'#7e7056','center','normal',true);text('ASH, SAND & BROKEN STONE',1370,675,9.8,'#8e7f62','center','normal',true);
  text('SERAPHIC SEA',220,735,31,'#345b64','center','normal');line([[108,748],[332,748]],'#45697488',.65);
  // Compass, subordinate to the geography.
  const nx=114,ny=820;for(const r of [28,33])ellipse(nx,ny,r,r,null,'#42646a',.65);for(let i=0;i<16;i++){let a=i*Math.PI/8-Math.PI/2,r=i%4===0?39:i%2===0?29:19;path([[nx,ny],[nx+Math.cos(a-.12)*9,ny+Math.sin(a-.12)*9],[nx+Math.cos(a)*r,ny+Math.sin(a)*r]],i%2?'#d7d5b5':'#42646a','#42646a',.5);line([[nx+Math.cos(a)*29,ny+Math.sin(a)*29],[nx+Math.cos(a)*33,ny+Math.sin(a)*33]],'#42646a',.5);}ellipse(nx,ny,3,3,C.light,'#42646a',.7);for(const [s,x,y] of [['N',nx,ny-46],['S',nx,ny+53],['W',nx-48,ny+4],['E',nx+48,ny+4]])text(s,x,y,11,'#365e65','center','bold');
  text('ELANDROS',220,930,48,'#304d50','center','bold');text('THE SHATTERED CROWN',220,951,13,'#45656a','center','normal');
  line([[69,964],[372,964]],'#42646a70',.65);
  text('Cities enlarged to show character · North is up',776,972,11,'#77694f','center');
  // Double rule with the diamond ornament of the approved city maps.
  rect(21,20,1494,984,null,C.ink,1.8);rect(28,27,1480,970,null,C.faint,.65);rect(35,34,1466,956,null,C.ink,.65);
  for(let x=48;x<1490;x+=24){path([[x,25],[x+6,20],[x+12,25],[x+6,30]],null,C.faint,.5);path([[x,999],[x+6,994],[x+12,999],[x+6,1004]],null,C.faint,.5);}for(let y=49;y<983;y+=24){path([[26,y],[21,y+6],[26,y+12],[31,y+6]],null,C.faint,.5);path([[1510,y],[1505,y+6],[1510,y+12],[1515,y+6]],null,C.faint,.5);}
  const composite=document.createElement('canvas');composite.width=W;composite.height=H;const cc=composite.getContext('2d');for(const l of layers)cc.drawImage(l.canvas,0,0);
  const geographyChecks={reedbankDocksReachWater:dockRecords.every(d=>d.tipInWater&&d.baseOnLand),ravenshadeEastOfLake:sites.find(s=>s.name==='Ravenshade').x>Math.max(...lakes[1].p.map(p=>p[0])),farmlandInAllFiveRegions:['Drakensport','Brightmarch','Ebonmere','Reedbank','Ravenshade'].every(n=>farmCounts[n]>0)};
  if(Object.values(geographyChecks).some(v=>!v))throw new Error('Geography validation failed: '+JSON.stringify(geographyChecks));
  window.__elandros={revision:2,width:W,height:H,layers,composite,sites,lakes:lakes.map(({name,x,y})=>({name,x,y})),metrics,farmCounts,dockRecords,geographyChecks,palette:Object.values(C),sourceCoordinateSize:[1536,1024],scale:S};
  return {revision:2,width:W,height:H,layers:layers.map(l=>l.name),sites:sites.length,...metrics,farmCounts,geographyChecks};
})();
