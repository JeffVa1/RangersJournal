/* Ebonmere atlas. Canvas artwork authored in Pixel Foundry's renderer.
 * Reuses the four-layer cartographic approach of the Thalmyre atlas.
 * All coordinates are an illustrated planning layout, not surveyed distances.
 */
(() => {
  const W=2048,H=2048,layers=[];
  function layer(name){const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;layers.push({name,canvas});return canvas.getContext('2d');}
  const ground=layer('01 · Parchment & Gods Wood fringe'),urban=layer('02 · City, slums & landmark architecture'),labels=layer('03 · Place names & numbered annotations'),legend=layer('04 · Separate location key');
  let ctx=ground,seed=9162026;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const R=(a,b)=>a+rand()*(b-a),pick=a=>a[Math.floor(rand()*a.length)];
  const C={ink:'#493f34',faint:'#9b8768',paper:'#e6d7b5',light:'#fbefd2',stone:'#d5c9ac',shadow:'#766953',road:'#f2e4c4',purple:'#76647e',green:'#73805b',blue:'#5c7b92',red:'#a1514e',wood:'#ac926b'};
  function path(pts,fill,stroke=C.ink,lw=1,close=true){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
  function ellipse(x,y,rx,ry,fill,stroke=null,lw=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
  function rect(x,y,w,h,fill,stroke=null,lw=1){if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.strokeRect(x,y,w,h);}}
  const line=(pts,color,width)=>path(pts,null,color,width,false);
  function text(t,x,y,size=18,color=C.ink,align='left',weight='normal'){ctx.save();ctx.fillStyle=color;ctx.font=`${weight} ${size}px Georgia`;ctx.textAlign=align;ctx.fillText(t,x,y);ctx.restore();}
  function halo(t,x,y,size=18,color=C.ink,angle=0){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.font=`bold ${size}px Georgia`;ctx.textAlign='center';ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle='#ebdfbf';ctx.strokeText(t,0,0);ctx.fillStyle=color;ctx.fillText(t,0,0);ctx.restore();}
  function oval(x,y,rx,ry,n=160,j=.008){return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,k=1+Math.sin(a*5)*j+Math.sin(a*11)*j*.4;return[x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k];});}
  function tree(x,y,r=8){ellipse(x+3,y+4,r,r*.81,'#665c4140');path(oval(x,y,r,r*.86,18,.12),pick(['#6b7652','#82865c','#929065','#7a8055','#a19968']),'#606548',.7);ellipse(x-r*.2,y-r*.23,r*.58,r*.45,'#ceca9570');line([[x,y],[x+1,y+5]],'#52604670',.6);}
  function cypress(x,y,r=4){ellipse(x+2,y+3,r*.7,r*1.4,'#4e52313b');ellipse(x,y,r*.65,r*1.4,'#5e704b','#435239',.6);line([[x-1,y-r],[x-1,y+r*.5]],'#b9b780',.7);}
  let roofCount=0;
  function roof(x,y,w,h,angle=0,type='tile'){
    roofCount++;ctx.save();ctx.translate(x,y);ctx.rotate(angle);rect(-w/2+2,-h/2+3,w,h,'#4c443645');
    const colors=type==='slum'?['#a18a65','#b09a76','#8e7b60','#bba480','#958268']:type==='stone'?['#cfc4a8','#bdb9a0','#e0d2b3']:type==='blue'?['#6f8596','#7d91a1']:['#776781','#8b7a94','#796d88','#96849b','#6e6279'];
    rect(-w/2,-h/2,w,h,pick(colors),C.ink,.8);path([[-w/2,-h/2],[0,-h/2],[0,h/2],[-w/2,h/2]],'#fff0cc35',null);line([[0,-h/2],[0,h/2]],'#443d3e',.7);
    for(let yy=-h/2+3;yy<h/2;yy+=3)line([[-w/2+1,yy],[-1,yy]],'#49403b30',.5);
    if(w>11&&rand()>.48)rect(w*.19,-h*.1,2.2,3.8,'#55483f');ctx.restore();
  }
  function spire(x,y,r=12){ellipse(x+3,y+4,r+2,r+1,'#51413545');ellipse(x,y,r+2,r+2,C.stone,C.ink,.8);const pts=Array.from({length:8},(_,i)=>[x+Math.cos(i*Math.PI/4)*r,y+Math.sin(i*Math.PI/4)*r]);path(pts,C.purple,C.ink,.8);for(let i=0;i<8;i++){line([[x,y],pts[i]],i%2?'#bca4ba':'#54485d',.65);}ellipse(x,y,1.9,1.9,C.light,C.ink,.5);}
  function fountain(x,y,r=9){ellipse(x,y,r+3,r+3,'#dbcfad',C.ink,.8);ellipse(x,y,r,r,'#789490','#657b72',.7);ellipse(x,y,r*.24,r*.24,C.light,C.ink,.5);}
  function road(pts,w=16){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';line(pts,'#af9b79',w+3);line(pts,C.road,w);line(pts,'#fff4d530',w*.35);ctx.restore();}
  function distance(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);}
  const city={x:685,y:1085,rx:470,ry:460};
  const central={x:685,y:1065,rx:255,ry:258};
  const sites=[
    {n:1,name:'House Veynar Estate / Keep',x:680,y:1024,w:162,h:152,kind:'palace',marker:[680,1118],area:'central',source:'general-info.md; guilds.md; recaps 17–25'},
    {n:2,name:'Marshal’s Office & Keep',x:552,y:1160,w:101,h:93,kind:'marshal',marker:[553,1220],area:'central',source:'general-info.md; recaps 13, 16, 21'},
    {n:3,name:'The Ebon Bank',x:828,y:1148,w:106,h:79,kind:'bank',marker:[830,1198],area:'central',source:'general-info.md; shops.md; recap 12'},
    {n:4,name:'Merchants Guild · Trade Hall',x:729,y:1254,w:133,h:49,kind:'hall',marker:[729,1293],area:'central',source:'guilds.md; recaps 17, 21'},
    {n:5,name:'Mages Guild · Vacant',x:535,y:947,w:94,h:87,kind:'mage',marker:[535,1003],area:'central',source:'guilds.md; user central placement'},
    {n:6,name:'Church of the God-King',x:817,y:929,w:79,h:105,kind:'church',marker:[817,994],area:'central',source:'general-info.md; guilds.md'},
    {n:7,name:'Chronozar Home · Kaelthar',x:397,y:1328,w:28,h:32,kind:'house',marker:[397,1358],area:'inner-southwest',color:C.red,source:'user correction: ordinary house in southwest inner ring; recaps 12–13'},
    {n:8,name:'Whimsical Willow · Otto',x:1060,y:1088,w:49,h:43,kind:'magic',marker:[1060,1123],area:'inner-east',source:'user eastern placement; shops.md; recap 12'},
    {n:9,name:'Quiet Current · Couriers',x:761,y:1470,w:43,h:33,kind:'shop',marker:[761,1501],area:'inner',source:'shops.md; recap 13: near gates'},
    {n:10,name:'Obsidian Flame · Smithy',x:883,y:1430,w:55,h:36,kind:'smith',marker:[882,1461],area:'inner',source:'shops.md; recaps 18, 22'},
    {n:11,name:'Simple Tonic · Potions',x:969,y:957,w:43,h:35,kind:'shop',marker:[969,988],area:'inner',source:'shops.md; recap 13'},
    {n:12,name:'The Ivory Reserve',x:931,y:816,w:74,h:51,kind:'inn',marker:[931,855],area:'inner',source:'general-info.md; recaps 17–22'},
    {n:13,name:'The Emerald Goblet',x:346,y:1199,w:49,h:37,kind:'inn',marker:[346,1233],area:'inner',source:'general-info.md'},
    {n:14,name:'Seraphic Meadery',x:407,y:838,w:54,h:35,kind:'inn',marker:[407,870],area:'inner',source:'general-info.md'},
    {n:15,name:'Silver Thread · Tailor',x:1058,y:1209,w:44,h:33,kind:'shop',marker:[1058,1239],area:'inner',source:'recaps 17–18; inner commercial placement inferred'},
    {n:16,name:'Jeweler / Gem Appraiser',x:839,y:1376,w:41,h:33,kind:'shop',marker:[839,1406],area:'inner',source:'recaps 16, 22; inner commercial placement inferred'},
    {n:17,name:'Drunken Gnoll · Basement ring',x:473,y:1641,w:58,h:43,kind:'tavern',marker:[473,1680],area:'south-slums',source:'guilds.md; recap 12; user southern shops'},
    {n:18,name:'The Haggard Stump',x:324,y:1559,w:51,h:41,kind:'tavern',marker:[324,1596],area:'south-slums',source:'general-info.md; southern placement inferred'},
    {n:19,name:'Stix / “Sticks” · Herbalist',x:657,y:1725,w:45,h:36,kind:'herbalist',marker:[657,1758],area:'south-slums',source:'shops.md; recap 17; user southern shops'},
    {n:20,name:'Stilks Supplies · General goods',x:770,y:1625,w:51,h:39,kind:'shop',marker:[770,1660],area:'south-slums',source:'shops.md; NPC list variant Wilks; user southern shops'},
    {n:21,name:'Southern Orphanage',x:913,y:1710,w:66,h:43,kind:'orphanage',marker:[913,1748],area:'south-slums',source:'general-info.md; exact parcel inferred'},
    {n:22,name:'La Panada · Sylvara meeting',x:1125,y:669,w:61,h:41,kind:'tavern',marker:[1125,707],area:'northeast-slums',source:'user northeast placement; recap 22'},
    {n:23,name:'Ebonmere Foundry & Factories',x:612,y:523,w:119,h:64,kind:'foundry',marker:[612,571],area:'north-slums',source:'general-info.md; Ace profile; exact parcel inferred'},
    {n:24,name:'Victory Pits · Great fighting pit',x:1320,y:1052,w:226,h:265,kind:'arena',marker:[1320,1061],area:'east-slums',source:'user eastern placement; recaps 19, 21'},
    {n:25,name:'Harvest Festival Grounds',x:1320,y:1220,w:0,h:0,kind:'place',marker:[1320,1220],area:'east-slums',source:'general-info.md; user eastern placement'},
    {n:26,name:'Wobblewink’s Wonders',x:1245,y:1295,w:47,h:37,kind:'tent',marker:[1245,1333],area:'festival',source:'recap 18; internal stall position inferred'},
    {n:27,name:'Silks and Shadows',x:1350,y:1295,w:48,h:37,kind:'tent',marker:[1350,1333],area:'festival',source:'recap 18; internal stall position inferred'},
    {n:28,name:'Fortunes and Fates',x:1432,y:1380,w:39,h:43,kind:'tent',marker:[1432,1422],area:'festival',source:'recap 18; internal stall position inferred'},
    {n:29,name:'Festival games & Knife Toss',x:1257,y:1430,w:68,h:53,kind:'games',marker:[1257,1483],area:'festival',source:'recaps 18–19; internal placement inferred'},
    {n:30,name:'Aethon Ardyne’s Villa',x:1136,y:326,w:137,h:96,kind:'villa',marker:[1136,397],area:'northeast-wood',color:C.blue,source:'user northeast Gods Wood placement; recap 24'},
    {n:31,name:'Witch’s Cave · Woodland locator',x:274,y:323,w:78,h:61,kind:'cave',marker:[274,377],area:'northwest-wood',color:'#5d8555',source:'user green dot; recaps 13–15; distance compressed'},
    {n:32,name:'Northern Gate',x:685,y:625,w:0,h:0,kind:'gate',marker:[685,650],area:'gate',source:'general-info.md'},
    {n:33,name:'Eastern Gate',x:1155,y:1085,w:0,h:0,kind:'gate',marker:[1169,1125],area:'gate',source:'general-info.md'},
    {n:34,name:'Southern Gate',x:685,y:1545,w:0,h:0,kind:'gate',marker:[685,1572],area:'gate',source:'general-info.md'}
  ];
  const innerRoads=[
    [[685,625],[685,720],[702,802],[704,899]],
    [[685,1545],[682,1450],[657,1345],[648,1268]],
    [[1155,1085],[1035,1054],[946,1060],[795,1065]],
    [[230,1065],[343,1082],[428,1067],[570,1076]],
    [[436,764],[478,818],[556,850],[704,835],[866,851],[948,940]],
    [[335,886],[388,961],[403,1197],[503,1338],[680,1362],[840,1328],[986,1238],[998,1064],[1019,890]],
    [[414,1355],[568,1434],[682,1450],[814,1480]],
    [[942,1460],[940,1408],[902,1341],[924,1261]],
    [[877,714],[885,789],[920,895],[986,908]],
    [[466,1077],[468,1124],[638,1126],[780,1105],[913,1094]],
    [[638,1126],[638,1268],[760,1320]],
    [[743,875],[750,931],[799,1045]]
  ];
  const outerRoads=[
    [[685,625],[704,591],[719,498],[897,460],[1098,454],[1136,405]],
    [[498,635],[545,583],[721,579],[913,610],[1119,713],[1240,796],[1320,903]],
    [[1155,1085],[1186,1085],[1210,1215],[1320,1220],[1468,1244]],
    [[1209,1215],[1162,1405],[1042,1591],[916,1637],[769,1604],[685,1594],[548,1589],[397,1517],[283,1408]],
    [[685,1545],[685,1594],[697,1680],[732,1771],[768,1889]],
    [[398,1517],[372,1634],[497,1710],[697,1680],[934,1789],[1109,1833]],
    [[1075,1580],[1169,1637],[1351,1716],[1484,1773]],
    [[1120,713],[1282,692],[1452,736]],
    [[1320,1220],[1310,1261],[1296,1379],[1335,1473],[1395,1558]]
  ];
  const allRoads=[...innerRoads,...outerRoads];
  function roadDistance(x,y,roads=allRoads){let d=9999;for(const r of roads)for(let i=1;i<r.length;i++)d=Math.min(d,distance(x,y,r[i-1],r[i]));return d;}
  function reserved(x,y,pad=16){return sites.some(p=>p.w&&Math.abs(x-p.x)<p.w/2+pad&&Math.abs(y-p.y)<p.h/2+pad+10)||(x>1185&&x<1488&&y>882&&y<1545);}
  function cityValue(x,y){return ((x-city.x)/city.rx)**2+((y-city.y)/city.ry)**2;}
  // A quiet parchment ground, preserving the look of the Nine Colleges atlas.
  rect(0,0,W,H,C.paper);const wash=ctx.createRadialGradient(860,910,90,860,910,1470);wash.addColorStop(0,'#fff6dbaa');wash.addColorStop(1,'#90733b49');rect(0,0,W,H,wash);
  for(let i=0;i<100000;i++){ctx.fillStyle=rand()>.5?'#5a432c0b':'#ffffff18';ctx.fillRect(R(0,W),R(0,H),R(.5,1.8),R(.5,1.6));}
  rect(27,27,1994,1994,null,C.ink,2.6);rect(35,35,1978,1978,null,C.faint,.8);rect(44,44,1960,1960,null,C.ink,.8);
  for(let i=60;i<1990;i+=28){path([[i,31],[i+7,25],[i+14,31],[i+7,37]],null,C.faint,.65);path([[i,2017],[i+7,2011],[i+14,2017],[i+7,2023]],null,C.faint,.65);path([[31,i],[25,i+7],[31,i+14],[37,i+7]],null,C.faint,.65);path([[2017,i],[2011,i+7],[2017,i+14],[2023,i+7]],null,C.faint,.65);}
  ctx.save();ctx.beginPath();ctx.rect(61,184,1451,1717);ctx.clip();
  for(let i=0;i<10000;i++){let x=R(62,1510),y=R(190,1900);ellipse(x,y,R(1,6),R(.4,2.2),pick(['#6e79481a','#816e4515','#fff2d451']));}
  // Woodland is only the northern and western fringe; the rest continues off-sheet.
  path([[61,184],[1435,184],[1419,229],[1320,249],[1320,390],[1250,457],[1040,435],[860,458],[760,421],[553,441],[418,428],[341,518],[233,670],[173,881],[180,1130],[143,1360],[61,1430]],'#89906830',null);
  for(let i=0;i<7;i++){line([[66+i*10,230],[125+i*11,439],[151+i*7,664],[124+i*5,906],[97+i*6,1175],[100+i*8,1370]],'#8d785a3c',.7);}
  const forest=[];
  for(let i=0;i<3400;i++){
    const x=R(66,1476),y=R(188,1400),top=y<410+25*Math.sin(x/60)&&x<1350,west=x<178+25*Math.sin(y/75);
    if(!top&&!west)continue;
    if(((x-1136)/154)**2+((y-326)/121)**2<1||((x-274)/72)**2+((y-333)/70)**2<1)continue;
    if(y<248&&x>431&&x<867)continue;
    if(forest.some(t=>Math.hypot(x-t.x,y-t.y)<8))continue;forest.push({x,y,r:R(6,13)});
  }
  forest.sort((a,b)=>a.y-b.y).forEach(t=>tree(t.x,t.y,t.r));
  for(let i=0;i<230;i++){const x=R(69,1510),y=R(410,1880);if(cityValue(x,y)>1.95&&!reserved(x,y,22)&&roadDistance(x,y)>22&&y>1570)tree(x,y,R(3,7));}
  // The villa's immediate gardens are all that is shown of its woodland grounds.
  ellipse(1136,326,151,116,'#c2c095','#88906a',1.2);
  for(let i=0;i<100;i++){const a=R(0,Math.PI*2),r=R(1.04,1.18);tree(1136+Math.cos(a)*154*r,326+Math.sin(a)*119*r,R(6,10));}
  // Southern kitchen plots and logging yards; no settlement to the west.
  for(let k=0;k<11;k++){const x=1001+(k%4)*48,y=1794+Math.floor(k/4)*35;rect(x,y,39,26,'#92905c2b','#9a8f61',.6);for(let a=4;a<38;a+=5)line([[x+a,y+2],[x+a,y+24]],'#85804e66',.7);}
  for(let k=0;k<10;k++){const x=260+(k%3)*15,y=1765+Math.floor(k/3)*10;line([[x,y],[x+12,y]],'#716145',5);line([[x,y-1],[x+12,y-1]],'#c0a578',2);}
  ctx.restore();
  // Roads and urban fabric.
  ctx=urban;
  const outer=oval(city.x,city.y,city.rx,city.ry),inner=oval(central.x,central.y,central.rx,central.ry);
  path(outer,'#c7b695','#938167',1);path(inner,'#e4d6b6',null);
  outerRoads.forEach(r=>road(r,13));
  path(oval(city.x,city.y,city.rx-47,city.ry-47),null,'#ac997a',17);path(oval(city.x,city.y,city.rx-47,city.ry-47),null,C.road,14);
  path(oval(central.x,central.y,central.rx+26,central.ry+23),null,'#af9b7b',17);path(oval(central.x,central.y,central.rx+26,central.ry+23),null,C.road,14);
  innerRoads.forEach((r,i)=>road(r,i<4?19:12));
  // Cave trail fades into an explicitly compressed woodland locator.
  ctx.save();ctx.setLineDash([6,6]);line([[531,589],[441,532],[382,463],[337,417]],'#8a7759',2);line([[313,397],[295,366]],'#8a7759',2);ctx.restore();
  line([[321,396],[339,404]],C.light,8);line([[320,396],[337,398]],C.ink,1);line([[321,403],[338,405]],C.ink,1);
  const roofs=[];
  for(let i=0;i<22000;i++){
    const x=R(228,1143),y=R(640,1530),e=cityValue(x,y),cc=((x-central.x)/central.rx)**2+((y-central.y)/central.ry)**2;
    if(e>.94||Math.abs(Math.sqrt(e)-.90)<.027||Math.abs(Math.sqrt(cc)-1.10)<.055||Math.abs(cc-1)<.07||roadDistance(x,y,innerRoads)<20||reserved(x,y,19))continue;
    const w=R(10,20),h=R(12,25);if(roofs.some(p=>Math.abs(p.x-x)<(p.w+w)/2+3&&Math.abs(p.y-y)<(p.h+h)/2+3))continue;
    if(cc<.79&&rand()>.27)continue;
    roofs.push({x,y,w,h,a:R(-.23,.23)});
  }
  roofs.sort((a,b)=>a.y-b.y).forEach(p=>roof(p.x,p.y,p.w,p.h,p.a));
  const shacks=[];
  for(let i=0;i<20000;i++){
    const x=R(215,1490),y=R(475,1860),e=cityValue(x,y);
    if(e<1.10||e>2.95||y<485||x<city.x-300&&y<1370||x<260&&y<1460||x>1180&&y<620||x<410&&y<630)continue;
    if(x>1370&&y>1600||x>1180&&y>1780)continue;
    if(reserved(x,y,15)||roadDistance(x,y,outerRoads)<16)continue;
    const w=R(8,16),h=R(10,20);if(shacks.some(p=>Math.abs(p.x-x)<(p.w+w)/2+2&&Math.abs(p.y-y)<(p.h+h)/2+2))continue;
    shacks.push({x,y,w,h,a:R(-.48,.48)});
  }
  shacks.sort((a,b)=>a.y-b.y).forEach(p=>{roof(p.x,p.y,p.w,p.h,p.a,'slum');if(rand()>.9)rect(p.x+9,p.y+1,4,4,'#8c7e54',C.faint,.5);});
  // Occasional inner-ring gardens emphasize wealth without erasing density.
  for(let i=0;i<800;i++){const x=R(268,1100),y=R(685,1480);if(cityValue(x,y)<.87&&!reserved(x,y,18)&&roadDistance(x,y)>22&&!roofs.some(p=>Math.abs(p.x-x)<p.w/2+8&&Math.abs(p.y-y)<p.h/2+8))cypress(x,y,R(2.7,4.5));}
  // Masonry walls, battlements and watchtowers, then the three documented gates.
  function wall(pts,width=10){path(pts,null,'#655e52',width+3);path(pts,null,'#e0d2b1',width);path(pts,null,'#897c68',.9);for(let i=0;i<pts.length;i+=2){const[x,y]=pts[i];rect(x-2,y-2,4,4,'#efe3c8','#81735b',.5);}}
  wall(outer,10);wall(inner,6);
  for(let i=0;i<160;i+=8){const [x,y]=outer[i];ellipse(x+3,y+4,11,11,'#554b344a');rect(x-9,y-9,18,18,C.stone,C.ink,1);rect(x-5,y-5,10,10,'#928e81',C.ink,.6);}
  function gate(x,y,rot=0,small=false){ctx.save();ctx.translate(x,y);ctx.rotate(rot);rect(-14,-13,28,27,C.road);roof(-21,0,18,29,0,'stone');roof(21,0,18,29,0,'stone');line([[-12,-8],[12,-8]],'#584e40',2);line([[-12,8],[12,8]],'#584e40',1.1);if(!small){spire(-21,0,7);spire(21,0,7);}ctx.restore();}
  gate(685,625);gate(1155,1085,Math.PI/2);gate(685,1545);gate(704,808,0,true);gate(648,1320,0,true);gate(940,1065,Math.PI/2,true);
  // Site-specific architecture is drawn after the anonymous urban blocks.
  function yard(p,pad=7,fill='#e8dcbf'){rect(p.x-p.w/2-pad+3,p.y-p.h/2-pad+4,p.w+pad*2,p.h+pad*2,'#76644635');rect(p.x-p.w/2-pad,p.y-p.h/2-pad,p.w+pad*2,p.h+pad*2,fill,'#87775f',1);}
  function garden(x,y,w,h){rect(x-w/2,y-h/2,w,h,'#8c986b','#596e48',.8);line([[x-w/2+3,y],[x+w/2-3,y]],'#d4c7a0',3);cypress(x-w*.25,y,3);cypress(x+w*.25,y,3);}
  function columns(x,y,w){for(let a=x-w/2+5;a<x+w/2;a+=10)ellipse(a,y,2,2,'#f9efd4','#968469',.6);}
  function tent(x,y,w,h,color){rect(x-w/2+2,y-h/2+4,w,h,'#66503930');path([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],'#eee0b9','#79654b',.8);for(let a=-w/2;a<w/2;a+=10)path([[x+a,y-h/2],[x+a+5,y-h/2],[x+a+5,y+h/2],[x+a,y+h/2]],color,null);line([[x,y-h/2-2],[x,y+h/2+2]],'#725a46',1);path([[x,y-h/2-4],[x+13,y-h/2-8],[x,y-h/2-13]],color,C.ink,.6);}
  function building(p){const{x,y,w,h,kind}=p;
    if(kind==='place'||kind==='gate')return;
    if(kind==='palace'){
      yard(p,9,'#d8cfad');rect(x-w/2,y-h/2,w,h,'#e6d8b9',C.ink,1.4);
      roof(x,y-29,w-21,47);roof(x-58,y+9,28,101);roof(x+58,y+9,28,101);roof(x,y+57,78,23);
      roof(x,y-2,65,67);spire(x,y-13,23);[-1,1].forEach(a=>[-1,1].forEach(b=>spire(x+a*(w/2-9),y+b*(h/2-9),13)));
      garden(x-24,y+41,24,23);garden(x+24,y+41,24,23);fountain(x,y+43,6);columns(x,y-2,w-58);
      for(let i=0;i<6;i++)line([[x-18,y+h/2+4+i*2],[x+18,y+h/2+4+i*2]],'#88765b',.8);
    }else if(kind==='marshal'){
      yard(p);roof(x,y-h/2+12,w,24,0,'stone');roof(x-w/2+10,y,20,h,0,'stone');roof(x+w/2-10,y,20,h,0,'stone');roof(x,y+h/2-9,w,18,0,'stone');
      for(let a of [-1,1])for(let b of [-1,1]){rect(x+a*(w/2-6)-8,y+b*(h/2-6)-8,16,16,'#b8b19a',C.ink,1);rect(x+a*(w/2-6)-4,y+b*(h/2-6)-4,8,8,'#756f63');}
      rect(x-14,y-20,28,33,'#c6b797','#8b7d65',.6);for(let a=-12;a<17;a+=9)line([[x+a,y-18],[x+a,y+11]],'#8d7c61',.7);rect(x+8,y+h/2+2,20,8,'#a08b69',C.ink,.7);
    }else if(kind==='bank'){
      yard(p);roof(x,y-5,w,h-13,0,'stone');roof(x,y-6,w-23,h-34);columns(x,y+h/2-2,w-13);path([[x-w/2-2,y+h/2-8],[x,y+h/2-26],[x+w/2+2,y+h/2-8]],'#d8cba9',C.ink,.8);ellipse(x,y+h/2-15,4,4,'#ac9462',C.ink,.6);
    }else if(kind==='hall'){
      yard(p);roof(x,y,w,h);columns(x,y+h/2,w-7);for(let a=-49;a<=50;a+=20)rect(x+a-5,y-5,10,10,'#ad9870','#574b3c',.6);roof(x,y,25,h+12,Math.PI/2,'stone');
    }else if(kind==='mage'){
      yard(p,6,'#c8c6a5');roof(x,y,w-12,h-10);spire(x-29,y-27,15);spire(x+29,y-27,11);rect(x-21,y+12,42,18,'#b7b491','#6d7157',.8);path([[x+9,y-34],[x+2,y-20],[x+18,y-9],[x+12,y+4]],null,'#51474d',1.3,false);for(let i=0;i<16;i++)ellipse(x+R(-48,47),y+R(34,46),R(2,4),R(2,3),'#7d885b');
    }else if(kind==='church'){
      yard(p,7);roof(x,y+8,32,h-18);roof(x,y-7,w-8,31);spire(x,y-h/2+10,16);roof(x,y+h/2-4,42,18,0,'stone');for(let a of [-1,1])for(let yy=-29;yy<36;yy+=16)rect(x+a*21-3,y+yy,6,9,C.stone,C.ink,.6);
    }else if(kind==='house'){
      roof(x,y,w,h);rect(x-5,y+h/2,10,4,'#d6c6a5',C.ink,.6);
    }else if(kind==='estate'||kind==='villa'){
      yard(p,10,kind==='villa'?'#d3d0aa':'#ddd1b1');roof(x,y-14,w-14,h*.48,0,kind==='villa'?'blue':'tile');roof(x-w/2+13,y+10,23,h*.68,0,kind==='villa'?'blue':'tile');roof(x+w/2-13,y+10,23,h*.68,0,kind==='villa'?'blue':'tile');
      spire(x-w/2+12,y-h/2+13,10);spire(x+w/2-12,y-h/2+13,10);fountain(x,y+23,8);garden(x-29,y+22,20,25);garden(x+29,y+22,20,25);columns(x,y+5,w-40);
      if(kind==='villa'){for(let a of [-1,1]){garden(x+a*108,y,31,62);for(let b=-1;b<=1;b++)cypress(x+a*126,y+b*31,5);}road([[x,y+h/2+11],[x,y+h/2+27]],10);}
    }else if(kind==='foundry'){
      yard(p,9,'#a99d82');roof(x-23,y,w*.53,h-8,0,'stone');roof(x+39,y+9,34,h*.66,0,'slum');
      for(let a=0;a<3;a++){rect(x-42+a*25,y-36,10,14,'#5c5347',C.ink,.8);rect(x-40+a*25,y-34,6,5,'#332e29');for(let k=0;k<5;k++)ellipse(x-38+a*25+k*4,y-42-k*7,5+k*1.5,4+k,'#746b5620');}
      for(let a=0;a<6;a++)rect(x+24+(a%3)*10,y-28+Math.floor(a/3)*10,7,7,'#635c4c','#443d32',.5);
    }else if(kind==='arena'){
      ellipse(x+5,y+8,w/2+9,h/2+9,'#6b583941');ellipse(x,y,w/2+8,h/2+8,'#c6b797',C.ink,2);ellipse(x,y,w/2,h/2,'#ddd0ab',C.ink,1.1);
      for(let j=0;j<7;j++)ellipse(x,y,w/2-8-j*5,h/2-8-j*5,null,j%2?'#9b8865':'#75694f',1.2);
      ellipse(x,y,67,86,'#bb9a69','#715b3b',1.5);ellipse(x,y,61,80,'#cfb181','#9d7a4f',.8);
      for(let a=0;a<24;a++){const t=a*Math.PI/12;line([[x+Math.cos(t)*79,y+Math.sin(t)*100],[x+Math.cos(t)*107,y+Math.sin(t)*127]],'#7e7056',1);ellipse(x+Math.cos(t)*112,y+Math.sin(t)*133,3,3,'#e9dcb6',C.ink,.7);}
      rect(x-14,y+h/2-21,28,41,C.road,'#776348',1);roof(x,y-h/2+12,61,21,0,'tile');for(let a of [-1,1])rect(x+a*(w/2+5)-7,y-9,14,18,C.stone,C.ink,1);
      for(let i=0;i<140;i++){const xx=R(-58,58),yy=R(-76,76);if((xx/61)**2+(yy/80)**2<1)ellipse(x+xx,y+yy,R(.3,1.4),.5,'#74522e30');}
    }else if(kind==='cave'){
      path([[x-43,y+26],[x-38,y-14],[x-15,y-33],[x+16,y-25],[x+39,y-6],[x+44,y+29]],'#ada182','#78674b',1.1);for(let i=0;i<8;i++)line([[x-36+i*10,y+19],[x-31+i*9,y-R(4,23)]],'#766c5366',.8);ellipse(x,y+13,18,23,'#534d3e','#e3d3ac',2);rect(x-19,y+24,38,9,'#9f9172');for(let a of [-1,1])tree(x+a*52,y+24,9);
    }else if(kind==='tent'){tent(x,y,w,h,p.n===26?'#83759a':p.n===27?'#97775c':'#626e8d');
    }else if(kind==='games'){
      rect(x-w/2,y-h/2,w,h,'#d6bf91','#aa9065',.7);for(let i=0;i<3;i++){ellipse(x-19+i*18,y-11,7,7,'#c8af77',C.ink,.7);ellipse(x-19+i*18,y-11,3,3,'#9e5750');}line([[x-22,y+16],[x+26,y+16]],'#756044',3);ellipse(x+22,y+14,6,6,'#9b9784',C.ink,.8);
    }else{
      const slum=p.area.includes('slums');yard(p,4,slum?'#c5b18b':'#dacaaa');roof(x,y,w,h,0,slum?'slum':'tile');
      const awning=p.kind==='magic'?'#708e8c':slum?'#b58e59':'#809076';rect(x-w*.36,y+h/2,w*.72,7,awning,C.ink,.7);
      if(p.kind==='smith'){rect(x+w/2-11,y-h/2-7,11,15,'#66574b',C.ink,.8);ellipse(x+w/2-6,y-h/2-3,3,3,'#3b312b');}
      if(p.kind==='magic')spire(x+12,y-6,10);
      if(p.kind==='herbalist')for(let a=-1;a<=1;a++)tree(x+a*14,y-h/2-7,4);
      if(p.kind==='orphanage'){rect(x-w/2+3,y+h/2+10,w-6,11,'#bcb887','#8b8060',.6);tree(x+w/2+11,y,6);}
    }
  }
  sites.forEach(building);
  // Additional temporary festival stalls, ropes, lamps and an open gathering square.
  for(const p of [[1428,1222,32,24],[1445,1280,33,25],[1218,1372,31,23],[1359,1447,33,24],[1450,1490,30,22]])tent(...p,pick(['#ab825b','#8d7690','#7e916d']));
  for(const r of [[[1192,1240],[1210,1290],[1214,1340]],[[1375,1208],[1419,1254],[1475,1310]],[[1280,1381],[1354,1400],[1385,1440]]]){line(r,'#796244',1);for(let i=0;i<r.length-1;i++)for(let f=.2;f<1;f+=.22){let x=r[i][0]*(1-f)+r[i+1][0]*f,y=r[i][1]*(1-f)+r[i+1][1]*f;path([[x-3,y],[x+4,y],[x,y+8]],pick(['#977288','#a98d52','#708b70']),null);}}
  for(let i=0;i<18;i++){const a=i*Math.PI/9;ellipse(1320+Math.cos(a)*37,1220+Math.sin(a)*18,1.5,2,pick(['#71614a','#987856','#88705f']));}
  // Clear labels prioritize the user's directional anchors over invented street names.
  ctx=labels;
  text('EBONMERE',76,117,69,'#493b39','left','bold');text('THE RIVER OF OBSIDIAN',80,150,18,'#776548');text('HOUSE VEYNAR  /  CITY & OUTSKIRTS',1493,121,16,C.ink,'right');line([[79,166],[1508,166]],C.faint,1);
  halo('THE GODS WOOD',648,213,27,'#566447');text('Northern fringe · woodland continues beyond the map',651,239,14,'#637052','center');
  halo('WITCH’S CAVE',274,274,20,'#506342');text('Woodland locator · distance compressed',276,421,13,'#6e694b','center');
  halo('AETHON’S VILLA',1136,217,22,'#445e72');text('in the northeast Gods Wood',1136,243,15,'#5d7080','center');
  rect(668,491,347,60,'#e7d8b7cf');halo('NORTHERN SLUMS',841,519,24);text('foundry & factory workers',844,543,15,'#756247','center');
  halo('LA PANADA',1127,617,18);text('northeast slums',1127,638,14,'#776548','center');
  halo('INNER RING',682,754,25,'#665369');text('residences · merchants · craftsmen',682,776,15,'#796580','center');
  halo('CENTRAL QUARTERS',681,866,20);halo('KEEP VEYNAR',680,934,16,'#554352');
  halo('CHRONOZAR HOME',411,1391,17,'#89504b');halo('OTTO’S SHOP',1058,1038,15,'#596c74');
  rect(1162,779,315,63,'#e7d8b7d4');halo('EASTERN SLUMS',1318,806,24);text('inns, taverns & festival streets',1319,833,15,'#756247','center');
  halo('VICTORY PITS',1320,903,20);halo('HARVEST FESTIVAL',1316,1549,20);text('festival stalls & games',1316,1573,15,'#796548','center');
  halo('SOUTHERN SLUMS',553,1868,26);text('shops · homes · orphanage · logging yards',563,1894,16,'#796548','center');
  halo('GODS WOOD EDGE',128,1000,18,'#5e6b4b',-Math.PI/2);
  // Compass occupies unused northeastern field rather than hiding woodland landmarks.
  const cx=1404,cy=509;for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%4===0?47:i%2===0?30:20;path([[cx+Math.cos(a-.15)*8,cy+Math.sin(a-.15)*8],[cx+Math.cos(a)*r,cy+Math.sin(a)*r],[cx+Math.cos(a+.15)*8,cy+Math.sin(a+.15)*8]],i%2?C.paper:C.ink,C.ink,.7);}ellipse(cx,cy,18,18,null,C.ink,.6);ellipse(cx,cy,5,5,'#b5a06b',C.ink,.6);text('N',cx,cy-60,24,C.ink,'center','bold');text('E',cx+60,cy+5,13,C.ink,'center');text('W',cx-60,cy+5,13,C.ink,'center');text('S',cx,cy+65,13,C.ink,'center');
  function marker(p){const[x,y]=p.marker;if(Math.hypot(x-p.x,y-p.y)>22){line([[x,y-13],[p.x,p.y+p.h/2+3]],p.color||'#6e5841',1.3);}ellipse(x+1,y+2,14,14,'#4d392d30');ellipse(x,y,14,14,'#fcf0d4',p.color||'#68533d',p.color?2.5:1.2);text(String(p.n),x,y+5.5,16,p.color||C.ink,'center','bold');}
  sites.forEach(marker);
  line([[81,1920],[1500,1920]],C.faint,1);text('North is up. Streets, parcels and building footprints are illustrative; locations follow the campaign record and DM placement.',84,1950,14,'#79664a');text('Only the Gods Wood fringe is shown. The witch’s cave is a compressed locator; woodland travel is not to city scale.',84,1974,14,'#79664a');
  // Separate legend, independently editable from map and annotation layers.
  ctx=legend;rect(1546,59,447,1934,'#ecdfc0',C.ink,1.6);rect(1553,66,433,1920,null,C.faint,.7);
  text('A GUIDE TO',1770,107,17,'#7d6b4f','center');text('EBONMERE',1770,148,38,C.ink,'center','bold');text('The inner ring & the city beyond',1770,177,17,'#74654b','center');line([[1581,196],[1960,196]],C.faint,1);
  let yy=236,maxTextX=0;
  function section(title,ids){text(title,1576,yy,15,'#657463','left','bold');yy+=29;for(const id of ids){const p=sites[id-1];ellipse(1590,yy-5,11.5,11.5,'#f9edd0',p.color||'#806b4d',p.color?1.7:.9);text(String(id),1590,yy,14,p.color||C.ink,'center','bold');text(p.name,1614,yy,16.5,C.ink);ctx.font='16.5px Georgia';maxTextX=Math.max(maxTextX,1614+ctx.measureText(p.name).width);yy+=31;}yy+=21;}
  section('I  ·  THE CENTRAL QUARTERS',[1,2,3,4,5,6]);
  section('II  ·  INNER-RING ESTABLISHMENTS',[7,8,9,10,11,12,13,14,15,16]);
  section('III  ·  THE OUTER NEIGHBORHOODS',[17,18,19,20,21,22,23]);
  section('IV  ·  THE EASTERN FESTIVAL',[24,25,26,27,28,29]);
  section('V  ·  AT THE WOODLAND EDGE',[30,31]);
  section('VI  ·  GUARDED CITY GATES',[32,33,34]);
  line([[1577,yy],[1963,yy]],C.faint,1);yy+=29;
  text('Muted violet roofs · walled city',1577,yy,15,'#726349');yy+=24;text('Timber & thatch · outer slums',1577,yy,15,'#726349');yy+=24;text('Pale stone · civic halls & fortifications',1577,yy,15,'#726349');yy+=35;
  text('Colored rings echo your reference markers:',1577,yy,14,'#7a664b');yy+=24;
  for(const [label,color,x] of [['Cave','#5d8555',1585],['Kaelthar',C.red,1693],['Aethon',C.blue,1827]]){ellipse(x,yy-5,5,5,color);text(label,x+12,yy,14,'#726349');}yy+=33;
  text('The Victory Pits and the Drunken Gnoll’s',1577,yy,13.5,'#7a664b');yy+=20;text('basement ring are separate fighting venues.',1577,yy,13.5,'#7a664b');
  if(yy>1960||maxTextX>1972)throw new Error(`Legend overflow: y=${yy}, x=${maxTextX}`);
  const composite=document.createElement('canvas');composite.width=W;composite.height=H;const cc=composite.getContext('2d');layers.forEach(l=>cc.drawImage(l.canvas,0,0));
  window.__ebonmere={layers,composite,sites,width:W,height:H,roofCount,legendBottom:yy,maxTextX,palette:Object.values(C),geography:city};
  return {width:W,height:H,layers:layers.length,landmarks:sites.length,roofCount,legendBottom:yy,maxTextX};
})()
