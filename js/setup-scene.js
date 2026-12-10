import * as T from '../assets/vendor/three/three.module.min.js';

export function mountSetup(host,{pick,project=()=>{}}) {
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1,1.7));
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.13;
  host.prepend(renderer.domElement);
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.025,90);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const material=(color,metalness=0,roughness=.62)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const light=(color,power=1)=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:power,roughness:.48});
  const skin=material(0xddd4bf), edge=material(0xfaf2d8), shadow=material(0x64779d), dark=material(0x18202d,.44), black=material(0x101722,.35), blue=material(0x263e65,.35);
  const caseMetal=material(0x263346,.53,.42), bevelMetal=material(0x52667d,.55,.31), vent=material(0x0d1523,.28,.7);
  const panel=material(0xe4ddc9), metal=material(0x8194ab,.55), jade=material(0x345d5f,.28);
  const cyan=light(0x45e9ee,1.15), indigo=light(0x6588ff,1.02), magenta=light(0xe767d8,.68), amber=light(0xe9a64a,.45);
  const glass=new T.MeshPhysicalMaterial({color:0x81b3d5,metalness:.25,roughness:.12,clearcoat:1,clearcoatRoughness:.2,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
  const glassLine=new T.MeshStandardMaterial({color:0x91abcc,transparent:true,opacity:.8,depthWrite:false});
  const setup=new T.Group(), room=new T.Group(), pc=new T.Group(), inside=new T.Group(), shell=new T.Group();
  scene.add(setup); setup.add(room,pc); pc.add(shell,inside);pc.position.set(2.07,0,.03);
  const things={}, markers={}, picked=new Map(), highlights={}, glazing=[];
  // Small reusable contact-shadow texture: renderer stays on demand, with no second shadow pass.
  const pixels=new Uint8Array(64*64*4);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const offset=(y*64+x)*4;
    const d=Math.hypot((x-31.5)/31.5,(y-31.5)/31.5);
    pixels[offset]=13;pixels[offset+1]=24;pixels[offset+2]=41;
    pixels[offset+3]=Math.round(255*Math.exp(-4.9*d*d)*Math.max(0,1-d*d));
  }
  const contactMap=new T.DataTexture(pixels,64,64);contactMap.needsUpdate=true;
  contactMap.magFilter=contactMap.minFilter=T.LinearFilter;
  const contactPlane=new T.PlaneGeometry(1,1);
  function contact(parent,x,z,y,w,d,opacity){
    const mesh=new T.Mesh(contactPlane,new T.MeshBasicMaterial({map:contactMap,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
    mesh.position.set(x,y,z);mesh.rotation.x=-Math.PI/2;mesh.scale.set(w,d,1);parent.add(mesh);return mesh;
  }
  const geometry=new T.BoxGeometry(1,1,1), matteBlack=material(0x151719,.05,.79), paintBlack=material(0x161b22,.23,.49);
  function printed(parent,id,label,fg,bg,w,h,pos,top=false){
    const c=document.createElement('canvas');c.width=256;c.height=64;
    const ctx=c.getContext('2d');ctx.clearRect(0,0,256,64);
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,256,64);}
    ctx.fillStyle=fg;ctx.font='700 39px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,128,33,241);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.02}));
    mesh.position.copy(pos);if(top)mesh.rotation.x=-Math.PI/2;parent.add(mesh);
    // Let graphic details use the same direct visible-surface pick as their chassis.
    if(id)picked.set(mesh,id);
    return mesh;
  }
  function box(parent,name,sx,sy,sz,x,y,z,look,id){
    const mesh=new T.Mesh(geometry,look);
    mesh.name=name;mesh.scale.set(sx,sy,sz);mesh.position.set(x,y,z);parent.add(mesh);
    if(id) picked.set(mesh,id);
    return mesh;
  }
  function round(parent,r,length,pos,look,direction='y',radial=32){
    const o=new T.Mesh(new T.CylinderGeometry(r,r,length,radial),look);o.position.copy(pos);
    if(direction==='x')o.rotation.z=Math.PI/2;
    if(direction==='z')o.rotation.x=Math.PI/2;
    parent.add(o);return o;
  }
  function ring(parent,r,p,pos,look){
    const o=new T.Mesh(new T.TorusGeometry(r,p,8,36),look);o.position.copy(pos);parent.add(o);return o;
  }
  function points(parent,id,pos,sizes,spot=pos){
    const pickMesh=box(parent,'pick '+id,...sizes,...pos,new T.MeshBasicMaterial({visible:false}));
    things[id]=pickMesh;markers[id]=[parent,v(...spot)];
    const frame=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(...sizes)),new T.LineBasicMaterial({color:0x70eaff,transparent:true,opacity:.95,depthTest:false}));
    frame.position.set(...pos);frame.renderOrder=10;frame.visible=false;parent.add(frame);highlights[id]=frame;
  }
  scene.add(new T.HemisphereLight(0xd2e1ff,0x222944,2.04));
  const key=new T.DirectionalLight(0xffe6c6,2.8);key.position.set(5,7,5);scene.add(key);
  const fill=new T.DirectionalLight(0x90adff,1.65);fill.position.set(-5,3,-4);scene.add(fill);
  const rim=new T.DirectionalLight(0x9fe5fb,.7);rim.position.set(-1,4,5);scene.add(rim);
  const buildGlow=new T.PointLight(0xaf77ff,.40,1.9,2);buildGlow.position.set(-.32,1.04,.22);inside.add(buildGlow);
  const inspectionLight=new T.SpotLight(0xe4efff,0,4,.75,.48,1.25);
  inspectionLight.position.set(-1.54,2.13,.77);inspectionLight.target.position.set(.13,1.02,-.08);
  pc.add(inspectionLight,inspectionLight.target);
  const inspectionFill=new T.PointLight(0x93d9ff,0,2.6,1.5);
  inspectionFill.position.set(-.78,.53,-.42);pc.add(inspectionFill);

  // Base, drawers, left wall panel and pegboard: no photographic assets or readable screen content.
  box(room,'table',6.3,.16,2.94,-.15,-.08,.14,edge);
  box(room,'underside',6.18,.32,2.76,-.15,-.27,.12,skin);
  for(const x of [-2.84,2.54])for(const z of [-1.04,1.31])box(room,'leg',.16,1.29,.17,x,-.92,z,skin);
  for(const x of [-1.51,1.21]){
    box(room,'drawer',2.62,.26,.055,x,-.27,1.534,edge);
    box(room,'drawer pull',.45,.026,.027,x,-.219,1.567,shadow);
  }
  box(room,'wall',6.35,3.8,.1,-.15,.85,-1.47,material(0x334674));
  const boardFrame=material(0x8795a7,.48,.41), dryErase=material(0xf4f5f2,.01,.25);
  box(room,'whiteboard aluminum frame',2.52,1.13,.055,-1.83,1.91,-1.35,boardFrame,'whiteboard');
  box(room,'whiteboard enamel',2.43,1.04,.014,-1.83,1.91,-1.314,dryErase,'whiteboard');
  for(const x of [-3.066,-.594])for(const y of [1.37,2.452])round(room,.018,.006,v(x,y,-1.312),dark,'z',12);
  box(room,'whiteboard marker tray',1.09,.035,.16,-1.81,1.356,-1.242,boardFrame,'whiteboard');
  for(const [x,m] of [[-2.15,blue],[-1.88,dark],[-1.59,material(0x685982)]]){
    round(room,.019,.19,v(x,1.395,-1.22),m,'x',12).rotation.y=.12;
    round(room,.021,.041,v(x+.084,1.395,-1.231),black,'x',12).rotation.y=.12;
  }
  for(const [x,y,m] of [[-2.92,2.30,blue],[-.76,2.28,amber],[-.81,2.14,magenta]])round(room,.032,.011,v(x,y,-1.3),m,'z',16);
  markers.whiteboard=[room,v(-1.77,2.03,-1.3)];
  const whiteboardView=new T.Mesh(
    new T.PlaneGeometry(2.27,1.0215),
    new T.MeshBasicMaterial({toneMapped:false})
  );
  whiteboardView.position.set(-1.83,1.91,-1.305);
  whiteboardView.visible=false;room.add(whiteboardView);picked.set(whiteboardView,'whiteboard');
  let drawnCanvas=null, drawingTexture=null;
  box(room,'pegboard',2.72,1.4,.07,.87,2.01,-1.34,panel);
  const holes=new T.InstancedMesh(new T.CircleGeometry(.025,9),new T.MeshBasicMaterial({color:0x5b6481}),120);
  const dummy=new T.Object3D();
  for(let i=0;i<120;i++){dummy.position.set(-.34+(i%15)*.172,1.41+Math.floor(i/15)*.169,-1.299);dummy.scale.set(.78,1.23,1);dummy.updateMatrix();holes.setMatrixAt(i,dummy.matrix);}
  room.add(holes);
  box(room,'upper shelf',1,.065,.33,1.47,2.39,-1.16,edge);
  box(room,'cards',.36,.1,.19,1.27,2.47,-1.15,blue);
  box(room,'pot',.19,.15,.18,1.81,2.51,-1.15,edge);
  for(let i=0;i<7;i++){
    const leaf=box(room,'plant',.028,.24,.028,1.81+(i-3)*.022,2.65,-1.15,jade);leaf.rotation.z=(i-3)*.25;
  }
  const ribbons=[material(0xb64c5d),material(0x3945a0),material(0xc8a547)];
  const medals=[material(0xba9d59,.62,.40),material(0xa6b1c2,.68,.39),material(0xa37353,.62,.44)];
  for(let i=0;i<3;i++){
    const x=.94+i*.238,y=1.72-i*.035;
    const ribbon=box(room,'race medal ribbon',.070,.46,.022,x,y,-1.244,ribbons[i],'medals');ribbon.rotation.z=.16;
    const medal=round(room,.078,.024,v(x+.033,y-.264,-1.219),medals[i],'z');picked.set(medal,'medals');
    ring(room,.060,.005,v(x+.033,y-.264,-1.205),bevelMetal);
  }
  markers.medals=[room,v(1.21,1.45,-1.198)];
  // Personal bib numbers supplied by the portfolio owner; graphics are stylized.
  const bibPaper=material(0xf2f1e4), paleBlue=material(0xb7d2f3);
  for(const [i,x,y,twist,number] of [[0,-.116,1.94,.09,'1261'],[1,.43,1.76,-.07,'1938'],[2,.13,1.55,.055,'997']]){
    const bib=new T.Group();room.add(bib);bib.position.set(x,y,-1.265);bib.rotation.z=twist;
    box(bib,'blank race bib',.46,.30,.015,0,0,0,bibPaper,'bibs');
    box(bib,'bib color band',.46,.062,.007,0,.108,.011,i?paleBlue:blue,'bibs');
    printed(bib,'bibs',number,'#24324c',null,.375,.145,v(0,-.015,.017));
    printed(bib,'bibs','10K','#40526e',null,.18,.033,v(0,-.108,.019));
    for(const pin of [-.194,.194])round(bib,.013,.008,v(pin,.126,.021),metal,'z',12);
  }
  markers.bibs=[room,v(.42,1.77,-1.245)];
  const basketMetal=material(0x586783,.43,.48);
  for(const [x,y,w] of [[.33,2.31,.53],[1.02,2.18,.53],[1.83,1.74,.51]]){
    box(room,'basket ledge',w,.036,.30,x,y,-1.17,basketMetal,'baskets');
    box(room,'basket rim',w,.032,.022,x,y+.205,-1.013,basketMetal,'baskets');
    for(const side of [-1,1])box(room,'wire basket side',.016,.028,.29,x+side*(w/2),y+.203,-1.16,basketMetal,'baskets');
    for(let i=0;i<7;i++)box(room,'wire basket front',.012,.194,.015,x-w*.47+i*w*.155,y+.102,-1.014,basketMetal,'baskets');
    for(const t of [.073,.144])box(room,'wire basket brace',w,.011,.014,x,y+t,-1.01,basketMetal,'baskets');
    box(room,'wire basket interaction area',w,.210,.033,x,y+.105,-1.024,new T.MeshBasicMaterial({visible:false}),'baskets');
  }
  const markerPlastic=material(0xedece4,.05,.43);
  const markerColors=[material(0xc03c54),material(0x3268b6),material(0x299e77),material(0x232e41)];
  for(let i=0;i<4;i++){
    const m=new T.Group();room.add(m);m.position.set(.20+i*.077,2.47,-1.12-(i%2)*.027);m.rotation.z=.18-i*.16;m.rotation.x=-.19+i*.04;
    const barrel=round(m,.029,.245,v(0,0,0),markerPlastic,'y',14);picked.set(barrel,'baskets');
    const tip=round(m,.031,.067,v(0,.141,0),markerColors[i],'y',14);picked.set(tip,'baskets');
    const plug=round(m,.028,.021,v(0,-.122,0),markerColors[i],'y',12);picked.set(plug,'baskets');
  }
  const pad=new T.Group();room.add(pad);pad.position.set(1.02,2.355,-1.122);pad.rotation.set(-.19,0,.10);
  const padBody=material(0x22272e,.05,.65), pads=material(0x11151d,.12,.43);
  box(pad,'DualShock bridge',.37,.17,.080,0,.011,0,padBody,'baskets');
  for(const s of [-1,1]){
    const grip=new T.Mesh(new T.SphereGeometry(1,14,9),padBody);grip.scale.set(.071,.117,.037);
    grip.position.set(s*.168,-.046,.009);grip.rotation.z=s*.28;pad.add(grip);picked.set(grip,'baskets');
    const control=round(pad,.028,.015,v(s*.064,-.037,.048),pads,'z',14);picked.set(control,'baskets');
    box(pad,'shoulder button',.082,.031,.040,s*.139,.095,-.011,pads,'baskets');
  }
  box(pad,'touchpad',.119,.057,.009,0,.044,.045,material(0x465167,.12,.73),'baskets');
  box(pad,'D-pad vertical',.015,.055,.009,-.134,.028,.050,pads,'baskets');
  box(pad,'D-pad horizontal',.055,.015,.009,-.134,.028,.050,pads,'baskets');
  const controls=[0x88afec,0xe68e8e,0x93cdb0,0xc799cb].map(c=>material(c,.07,.63));
  for(let i=0;i<4;i++){
    const phi=i*Math.PI/2;
    const b=round(pad,.008,.010,v(.134+Math.cos(phi)*.020,.028+Math.sin(phi)*.020,.051),controls[i],'z',10);picked.set(b,'baskets');
  }
  markers.baskets=[room,v(1.02,2.284,-1.005)];
  const cloth=document.createElement('canvas');cloth.width=1024;cloth.height=416;
  const fabric=cloth.getContext('2d');fabric.fillStyle='#252830';fabric.fillRect(0,0,1024,416);
  fabric.strokeStyle='#191d25';fabric.lineWidth=7;
  for(let y=-20;y<470;y+=53)for(let x=-30;x<1100;x+=65){
    fabric.beginPath();fabric.moveTo(x,y);fabric.lineTo(x+21,y+15);fabric.lineTo(x+42,y);fabric.stroke();
  }
  fabric.strokeStyle='#a48c54';fabric.lineWidth=3;
  for(let i=0;i<3;i++){fabric.beginPath();fabric.moveTo(38+i*22,363);fabric.lineTo(62+i*22,376);fabric.lineTo(37+i*22,390);fabric.stroke();}
  fabric.strokeStyle='#cbbd91';fabric.lineWidth=4;
  fabric.beginPath();fabric.moveTo(909,336);fabric.lineTo(911,305);fabric.lineTo(927,321);
  fabric.quadraticCurveTo(943,312,955,321);fabric.lineTo(972,304);fabric.lineTo(974,337);
  fabric.quadraticCurveTo(942,368,909,336);fabric.stroke();
  fabric.beginPath();fabric.moveTo(924,332);fabric.lineTo(931,329);fabric.moveTo(952,329);fabric.lineTo(960,332);
  fabric.moveTo(928,339);fabric.quadraticCurveTo(942,352,957,339);fabric.stroke();
  fabric.fillStyle='#a48c54';fabric.font='700 18px sans-serif';fabric.textAlign='center';fabric.fillText('MADKAT',942,381);
  fabric.strokeStyle='#55606a';fabric.lineWidth=2;fabric.strokeRect(4,4,1016,408);
  const clothMap=new T.CanvasTexture(cloth);clothMap.colorSpace=T.SRGBColorSpace;clothMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const clothTop=new T.Mesh(new T.PlaneGeometry(3.3,1.28),new T.MeshStandardMaterial({map:clothMap,roughness:.93,metalness:0}));
  clothTop.rotation.x=-Math.PI/2;clothTop.position.set(.2,.019,.67);room.add(clothTop);picked.set(clothTop,'mat');
  box(room,'black MADKAT mat hem',3.32,.014,1.30,.2,.008,.67,paintBlack,'mat');
  markers.mat=[room,v(1.38,.02,1.17)];
  contact(room,2.07,.03,.004,1.95,2.28,.74);
  contact(room,.95,-.22,.006,.69,.50,.54);
  contact(room,-2.05,-.08,.005,1.02,.58,.47);
  contact(room,-.42,-.34,.005,1.01,.60,.47);
  contact(room,-.13,.73,.02,1.66,.68,.48);
  const speaker=new T.Group();room.add(speaker);speaker.position.set(.95,.207,-.21);speaker.rotation.y=-.12;
  const speakerBlue=material(0x2454a8,.13,.61), speakerGrille=material(0x224687,.08,.91);
  box(speaker,'small square blue JBL speaker',.356,.372,.223,0,0,0,speakerBlue,'speaker');
  box(speaker,'speaker woven grill',.326,.337,.016,0,0,.114,speakerGrille,'speaker');
  box(speaker,'speaker button row',.177,.012,.019,0,.19,-.01,blue,'speaker');
  printed(speaker,'speaker','JBL','#fff1e0','#de632e',.100,.034,v(0,0,.126));
  markers.speaker=[speaker,v(0,0,.14)];
  const lampBase=round(room,.2,.046,v(2.91,.031,-.83),dark);
  round(room,.025,1.76,v(2.91,.9,-.83),dark);
  const lamp=box(room,'lamp',.19,.36,.19,2.88,1.83,-.82,edge);lamp.rotation.z=-.42;
  box(room,'lamp panel',.14,.28,.016,2.86,1.84,-.714,light(0xffe3ab,.72)).rotation.z=-.42;
  for(const [i,id,x,z,rotation,scale] of [[0,'monitor-left',-2.17,-.08,.22,.93],[1,'monitor-main',-.44,-.34,-.03,1.04625]]){
    const monitor=new T.Group();room.add(monitor);
    monitor.position.set(x,.77*scale,z);monitor.rotation.y=rotation;monitor.scale.setScalar(scale);
    box(monitor,'MSI bezel edge',1.522,.882,.074,0,0,0,blue,id);
    box(monitor,'MSI bezel',1.508,.866,.080,0,0,.002,black,id);
    box(monitor,'screen',1.435,.793,.013,0,.015,.047,light(0x253762,.66));
    box(monitor,'header',1.41,.054,.01,0,.38,.057,light(0x496cb7,.44));
    box(monitor,'sidebar',.24,.704,.009,-.58,-.005,.057,light(0x263955,.4));
    for(let n=0;n<10;n++){
      const len=.21+((n*13+i*5)%11)*.043;
      box(monitor,'abstract lines',len,.016,.009,-.355+len/2,.27-n*.058,.06,n%3?indigo:cyan);
    }
    box(monitor,'stand',.10,.38,.09,0,-.58,-.008,dark,id);
    box(monitor,'foot',.53,.042,.28,0,-.733,.036,dark,id);
    const picker=box(monitor,'display pick surface',1.435,.793,.004,0,.015,.065,new T.MeshBasicMaterial({visible:false}),id);
    printed(monitor,id,'MSI','#b8bec9',null,.115,.033,v(0,-.410,.049));
    markers[id]=[monitor,v(0,0,.067)];
  }
  const kb=new T.Group();room.add(kb);kb.position.set(-.13,0,.73);
  const kbFrame=material(0x716b64,.45,.57), kbRed=light(0xeb2522,1.44);
  box(kb,'MADKAT dark lower chassis',1.08,.044,.393,0,.044,0,paintBlack,'keyboard');
  box(kb,'keyboard warm-gray top frame',1.08,.016,.393,0,.070,0,kbFrame,'keyboard');
  box(kb,'red key backlight',1.02,.010,.343,0,.079,0,kbRed,'keyboard');
  const kbRows=[
    [['Esc',1.20],['1',1],['2',1],['3',1],['4',1],['5',1],['6',1],['7',1],['8',1],['9',1],['0',1],['-',1],['=',1],['⌫',1.65]],
    [['Tab',1.45],['Q',1],['W',1],['E',1],['R',1],['T',1],['Y',1],['U',1],['I',1],['O',1],['P',1],['[',1],[']',1],['Del',1.40]],
    [['Caps',1.72],['A',1],['S',1],['D',1],['F',1],['G',1],['H',1],['J',1],['K',1],['L',1],['Ñ',1],['↵',1.50],['Pg↑',1.40]],
    [['⇧',2.24],['Z',1],['X',1],['C',1],['V',1],['B',1],['N',1],['M',1],[',',1],['.',1],['/',1],['⇧',1.20],['↑',1],['Pg↓',1.20]],
    [['Ctrl',1.20],['◆',1.16],['Alt',1.16],['',5.51],['Alt',1.03],['Fn',.95],['←',1],['↓',1],['→',1],['End',1.2]]
  ];
  const numKeys=kbRows.flat().length, keyBases=new T.InstancedMesh(geometry,material(0xffffff,.07,.67),numKeys);
  const keyTops=new T.InstancedMesh(geometry,material(0xffffff,.04,.68),numKeys);
  const keyColors=[new T.Color(0x4d5054),new T.Color(0x585a5d),new T.Color(0x60615f)];
  const escColor=new T.Color(0xb7af9b), functionColor=new T.Color(0x41444a);
  const legends=document.createElement('canvas');legends.width=1024;legends.height=384;
  const letters=legends.getContext('2d');letters.fillStyle='#171b21';letters.textAlign='center';letters.textBaseline='middle';
  let keyIndex=0;
  kbRows.forEach((row,rowIndex)=>{
    const targetWidth=rowIndex===0?.955:1.04;
    const unit=targetWidth/row.reduce((sum,key)=>sum+key[1],0);
    let offset=-.52;
    row.forEach(([label,size],column)=>{
      const x=offset+unit*size/2,z=-.134+rowIndex*.068;offset+=unit*size;
      const color=label==='Esc'?escColor:!label||size>=1.30?functionColor:keyColors[(column*7+rowIndex)%3];
      dummy.position.set(x,.097,z);dummy.scale.set(unit*size-.009,.021,.059);dummy.updateMatrix();
      keyBases.setMatrixAt(keyIndex,dummy.matrix);keyBases.setColorAt(keyIndex,color);
      dummy.position.y=.110;dummy.scale.set(unit*size-.016,.008,.050);dummy.updateMatrix();
      keyTops.setMatrixAt(keyIndex,dummy.matrix);keyTops.setColorAt(keyIndex,color);
      letters.font='700 '+(label.length>=3?21:28)+'px sans-serif';
      if(label)letters.fillText(label,(x/1.08+.5)*1024,(z/.393+.5)*384,Math.max(14,(size*unit-.019)*890));
      keyIndex++;
    });
  });
  kb.add(keyBases,keyTops);
  const legendMap=new T.CanvasTexture(legends);legendMap.colorSpace=T.SRGBColorSpace;
  const legendPlane=new T.Mesh(new T.PlaneGeometry(1.08,.393),new T.MeshBasicMaterial({map:legendMap,transparent:true,alphaTest:.02,depthWrite:false}));
  legendPlane.rotation.x=-Math.PI/2;legendPlane.position.y=.115;kb.add(legendPlane);
  const knob=round(kb,.038,.045,v(.472,.103,-.136),matteBlack,'y',24);picked.set(knob,'keyboard');
  const knobTop=round(kb,.035,.008,v(.472,.128,-.136),metal,'y',24);picked.set(knobTop,'keyboard');
  box(kb,'keyboard keys pick surface',1.07,.032,.369,0,.101,0,new T.MeshBasicMaterial({visible:false}),'keyboard');
  markers.keyboard=[room,v(-.13,.108,.73)];
  const mouse=new T.Mesh(new T.SphereGeometry(1,24,16),paintBlack);
  mouse.scale.set(.113,.066,.173);mouse.position.set(.77,.054,.74);room.add(mouse);picked.set(mouse,'mouse');
  const wheel=round(room,.018,.022,v(.77,.107,.847),matteBlack,'x',14);picked.set(wheel,'mouse');
  box(room,'G305 button seam',.005,.014,.078,.77,.11,.828,black,'mouse');
  printed(room,'mouse','G','#849db9',null,.054,.036,v(.77,.119,.712),true);
  markers.mouse=[room,v(.77,.129,.745)];

  // Tower: three front fans, glass flank, motherboard and RGB internals.
  const towerW=1.13,towerH=1.83,towerD=1.46;
  box(shell,'top panel',towerW,.085,towerD,0,1.805,0,caseMetal);
  box(shell,'top bevel',1.091,.018,1.418,0,1.855,0,bevelMetal);
  box(shell,'top inset',1.045,.012,1.34,0,1.862,-.018,dark);
  for(let i=0;i<14;i++)box(shell,'top cooling slot',.072,.009,.72,-.44+i*.067,1.870,-.17,vent);
  for(let i=0;i<2;i++)box(shell,'USB port',.10,.008,.058,.30+i*.15,1.872,.48,vent);
  round(shell,.038,.016,v(-.40,1.874,.49),bevelMetal);
  round(shell,.014,.017,v(-.40,1.876,.49),cyan);
  box(shell,'bottom panel',towerW,.085,towerD,0,.077,0,caseMetal);
  for(const x of [-.40,.40])for(const z of [-.51,.51])box(shell,'rubber foot',.20,.04,.22,x,.022,z,black);
  box(shell,'back',towerW,1.68,.04,0,.94,-.715,dark);
  box(shell,'far side',.044,1.68,towerD,.548,.94,0,black);
  box(shell,'front mesh',.96,1.69,.041,0,.94,.736,caseMetal);
  for(const x of [-.482,.482])box(shell,'machined front trim',.023,1.68,.041,x,.94,.761,bevelMetal);
  const meshPattern=new T.InstancedMesh(new T.CircleGeometry(.0105,6),new T.MeshBasicMaterial({color:0x111929}),30*50);
  for(let n=0;n<30*50;n++){
    const row=Math.floor(n/30);
    dummy.position.set(-.444+(n%30)*.0304+(row%2)*.010,.136+row*.0325,.758);
    dummy.scale.set(1,1,1);dummy.updateMatrix();meshPattern.setMatrixAt(n,dummy.matrix);
  }
  shell.add(meshPattern);
  for(const x of [-.54,.54])for(const z of [-.7,.73])box(shell,'upright',.058,1.75,.065,x,.94,z,dark);
  const glassPanel=box(shell,'glass',.016,1.65,1.37,-.565,.94,-.002,glass);
  for(const [x,y,z,w,h,d] of [[-.574,.12,0,.015,.02,1.35],[-.574,1.765,0,.015,.02,1.35],[-.575,.94,-.686,.015,1.65,.016],[-.575,.94,.686,.015,1.65,.016]])box(shell,'glass trim',w,h,d,x,y,z,glassLine);
  // Perspective-dependent reflection remains faint enough to read through the glass.
  const gleam=new T.MeshBasicMaterial({color:0xbadfff,transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide});
  const reflection=new T.BufferGeometry();
  reflection.setAttribute('position',new T.Float32BufferAttribute([
    -.578,.21,-.57, -.578,1.676,.12, -.578,1.676,.23,
    -.578,.21,-.57, -.578,1.676,.23, -.578,.21,-.45,
    -.579,.21,-.40, -.579,1.676,.28, -.579,1.676,.31,
    -.579,.21,-.40, -.579,1.676,.31, -.579,.21,-.37
  ],3));
  const glassReflection=new T.Mesh(reflection,gleam);shell.add(glassReflection);glazing.push(glassReflection);
  for(const y of [.137,1.73])for(const z of [-.65,.65]){
    const cap=round(shell,.017,.007,v(-.581,y,z),bevelMetal,'x',12);glazing.push(cap);
  }
  const outerFan=new T.TorusGeometry(.181,.021,8,48);
  const ringColors=new Float32Array(outerFan.attributes.position.count*3);
  const ringColor=new T.Color(), palette=[new T.Color(0x8048ff),new T.Color(0x42c7ff),new T.Color(0x58ffe2),new T.Color(0xd966ff)];
  for(let n=0;n<outerFan.attributes.position.count;n++){
    const a=outerFan.attributes.position;
    const step=(Math.atan2(a.getY(n),a.getX(n))/Math.PI+1)*1.5;
    const off=Math.min(2,Math.floor(step));ringColor.copy(palette[off]).lerp(palette[off+1],step-off);
    ringColor.toArray(ringColors,3*n);
  }
  outerFan.setAttribute('color',new T.BufferAttribute(ringColors,3));
  const rgbSurface=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  const fanBlade=material(0x435373,.23,.54);
  for(let i=0;i<3;i++){
    const y=.42+i*.52;
    const fanGroup=new T.Group();shell.add(fanGroup);fanGroup.position.set(0,y,.765);
    round(fanGroup,.221,.023,v(0,0,.004),vent,'z');
    ring(fanGroup,.213,.008,v(0,0,.014),bevelMetal);
    ring(fanGroup,.153,.008,v(0,0,.017),metal);
    const rgb=new T.Mesh(outerFan,rgbSurface);rgb.position.z=.024;rgb.rotation.z=i*.65;fanGroup.add(rgb);
    round(fanGroup,.053,.026,v(0,0,.025),black,'z');
    round(fanGroup,.029,.010,v(0,0,.041),bevelMetal,'z');
    for(let n=0;n<7;n++){
      const phi=n*Math.PI*2/7;
      const blade=box(fanGroup,'blade',.104,.036,.009,.092*Math.cos(phi),.092*Math.sin(phi),.021,fanBlade);
      blade.rotation.z=phi+.73;
    }
  }
  box(shell,'front edge',.88,.018,.026,0,.16,.768,indigo);
  points(pc,'tower',[0,.97,.18],[1.12,1.85,1.68],[0,1.95,.49]);

  const pcb=material(0x263e42,.17,.62), brushed=material(0x899aa9,.57,.45), graphite=material(0x3c4652,.44,.47);
  const goldContact=material(0xc8a970,.56,.45), silicon=material(0x141b27,.15,.46);
  const labelOnSide=(parent,label,fg,bg,w,h,pos)=>{const s=printed(parent,null,label,fg,bg,w,h,pos);s.rotation.y=-Math.PI/2;return s;};
  box(inside,'motherboard tray',.045,1.46,1.18,.498,1.033,-.071,caseMetal);
  box(inside,'B650 motherboard black PCB',.050,1.23,1.02,.443,1.025,-.102,pcb);
  for(const [y,z] of [[.55,-.53],[.58,.33],[1.535,-.53],[1.55,.31],[1.09,.34]]){
    round(inside,.019,.011,v(.412,y,z),brushed,'x',12);round(inside,.007,.013,v(.407,y,z),silicon,'x',12);
  }
  for(let i=0;i<14;i++){
    const y=.626+i*.062,z=-.41+(i%6)*.054;
    box(inside,'PCB signal traces',.006,.006,.173-(i%3)*.033,.412,y,z,i%3?jade:goldContact);
    box(inside,'trace vias',.007,.010,.008,.407,y+.02,z+.08,brushed);
  }
  for(const y of [.51,.64,.76]){
    box(inside,'PCIe slot',.034,.030,.44,.399,y,-.185,silicon);
    box(inside,'PCIe contact strip',.009,.008,.408,.377,y,-.185,goldContact);
  }
  for(let i=0;i<7;i++){
    round(inside,.017,.024,v(.385,1.02+i*.067,-.435),brushed,'x',10);
    box(inside,'board capacitor',.022,.032,.032,.387,1.02+i*.067,-.385,silicon);
  }
  box(inside,'I/O cover',.13,.54,.145,.38,1.39,-.54,graphite);
  box(inside,'VRM top heatsink',.07,.116,.255,.368,1.52,-.30,brushed);
  for(let i=0;i<7;i++)box(inside,'VRM heatsink rib',.018,.115,.014,.323,1.519,-.413+i*.038,graphite);
  labelOnSide(inside,'B650','#c4d2e0',null,.105,.043,v(.307,1.43,-.54));
  box(inside,'CPU socket frame',.104,.263,.262,.365,1.26,-.27,brushed);
  round(inside,.164,.115,v(.302,1.26,-.265),silicon,'x');
  round(inside,.147,.020,v(.231,1.26,-.265),graphite,'x');
  const pump=ring(inside,.133,.012,v(.219,1.26,-.265),cyan);pump.rotation.y=Math.PI/2;
  const pumpInner=ring(inside,.107,.005,v(.215,1.26,-.265),indigo);pumpInner.rotation.y=Math.PI/2;
  labelOnSide(inside,'VALKYRIE','#e2f5ff',null,.178,.043,v(.208,1.26,-.265));
  for(let n=0;n<2;n++){
    const line=new T.CatmullRomCurve3([v(.255,1.35+n*.06,-.136),v(.145,1.40+n*.06,.12),v(.115,1.54+n*.047,.36),v(.1,1.70,.36+n*.12)]);
    inside.add(new T.Mesh(new T.TubeGeometry(line,22,.026,10,false),graphite));
    round(inside,.040,.066,v(.251,1.35+n*.06,-.136),brushed,'z',12);
    round(inside,.035,.067,v(.10,1.693,.36+n*.12),brushed,'y',12);
  }
  for(let i=0;i<4;i++)box(inside,'DIMM socket',.036,.466,.044,.4,1.281,.071+i*.051,silicon);
  for(let i=0;i<2;i++){
    const z=.12+i*.105;
    box(inside,'FURY DDR5 printed circuit',.166,.429,.026,.338,1.28,z,pcb);
    box(inside,'DIMM brushed heat spreader',.126,.434,.062,.316,1.285,z,graphite);
    box(inside,'DIMM silver accent',.022,.310,.064,.246,1.277,z,brushed);
    for(let n=0;n<6;n++)box(inside,'RGB diffuser segment',.027,.058,.046,.233,1.105+n*.071,z,n<2?cyan:i?magenta:indigo);
  }
  box(inside,'240 mm radiator',.615,.082,1.075,.05,1.715,-.02,dark);
  for(let i=0;i<12;i++)box(inside,'radiator fin',.610,.055,.021,.05,1.704,-.509+i*.088,graphite);
  for(const z of [-.26,.24]){
    box(inside,'radiator fan frame',.458,.038,.458,.043,1.654,z,silicon);
    round(inside,.171,.025,v(.043,1.629,z),graphite,'y',20);
    const f=ring(inside,.178,.011,v(.04,1.615,z),indigo);f.rotation.x=Math.PI/2;
    round(inside,.043,.031,v(.043,1.616,z),brushed,'y',14);
    for(let i=0;i<7;i++){
      const a=i/7*2*Math.PI;
      box(inside,'radiator fan blade',.099,.010,.043,.043+Math.cos(a)*.091,1.608,z+Math.sin(a)*.091,caseMetal).rotation.y=-a+.46;
    }
  }
  // Horizontal dual-fan graphics card: the fans belong on the underside.
  box(inside,'GPU printed circuit',.51,.018,1.06,.105,.762,-.042,pcb);
  box(inside,'GPU rear slot bracket',.54,.211,.041,.107,.721,-.584,brushed);
  box(inside,'GPU sculpted shroud',.59,.094,1.078,.115,.662,-.048,silicon);
  box(inside,'GPU backplate',.50,.028,1.050,.115,.805,-.048,graphite);
  box(inside,'GPU backplate rib',.185,.018,.58,.145,.825,-.123,brushed);
  box(inside,'GPU side trim',.023,.048,1.030,-.175,.750,-.051,caseMetal);
  box(inside,'GPU metallic side bevel',.026,.018,.99,-.181,.717,-.053,brushed);
  for(let i=0;i<23;i++){
    const z=-.489+i*.039;
    box(inside,'GPU aluminum heatsink fin',.462,.061,.012,.082,.693,z,brushed);
  }
  for(const z of [-.281,.207]){
    round(inside,.147,.018,v(.031,.607,z),silicon,'y',24);
    const f=ring(inside,.157,.012,v(.031,.599,z),graphite);f.rotation.x=Math.PI/2;
    round(inside,.041,.027,v(.031,.590,z),brushed,'y',18);
    for(let j=0;j<9;j++){
      const a=j/9*2*Math.PI;
      box(inside,'GPU fan blade',.104,.010,.032,.031+Math.cos(a)*.079,.588,z+Math.sin(a)*.079,graphite).rotation.y=-a+.55;
    }
  }
  labelOnSide(inside,'GEFORCE RTX','#d1dce8',null,.405,.057,v(-.192,.758,-.258));
  labelOnSide(inside,'DUAL','#dce9f5',null,.163,.047,v(-.193,.759,.382));
  box(inside,'GPU power socket',.083,.019,.116,.020,.820,.346,silicon);
  for(let i=0;i<4;i++){
    const z=.307+i*.025;
    const cable=new T.CatmullRomCurve3([v(-.002,.825,z),v(-.149,.836,z+.023),v(-.199,.625,z+.089),v(.016,.465,z+.167),v(.322,.454,z+.182)]);
    inside.add(new T.Mesh(new T.TubeGeometry(cable,14,.010,6,false),i%2?dark:graphite));
  }
  // Two M.2 modules visible in the cutaway; placement is schematic.
  for(const [id,y,capacity] of [['ssd',.978,'1 TB'],['ssd-secondary',.885,'2 TB']]){
    box(inside,'M.2 NVMe carrier '+capacity,.036,.068,.317,.386,y,.141,brushed);
    box(inside,'M.2 NVMe label '+capacity,.009,.054,.246,.361,y,.133,silicon);
    labelOnSide(inside,'NVMe '+capacity,'#d7e5f5',null,.185,.035,v(.354,y,.128));
    round(inside,.011,.010,v(.359,y,.288),goldContact,'x',14);
    points(inside,id,[.359,y,.141],[.073,.075,.319],[.335,y,.141]);
  }
  box(inside,'ATLAS power supply chassis',.69,.26,.67,.011,.252,-.33,silicon);
  box(inside,'PSU label plate',.019,.120,.340,-.340,.260,-.346,graphite);
  labelOnSide(inside,'ATLAS 650','#f0c482',null,.264,.063,v(-.353,.262,-.347));
  for(let i=0;i<6;i++)box(inside,'PSU inlet vent',.383,.016,.018,.020,.387,-.557+i*.087,brushed);
  box(inside,'angled PSU shroud deck',.76,.033,1.10,.04,.405,-.05,graphite);
  box(inside,'lower bay floor',.875,.028,1.20,.012,.112,-.071,dark);
  points(inside,'cpu',[.27,1.26,-.27],[.23,.33,.32],[-.28,1.42,-.47]);
  points(inside,'gpu',[.12,.73,-.03],[.63,.24,1.07],[-.31,.74,-.08]);
  points(inside,'ram',[.33,1.285,.175],[.22,.47,.23],[-.28,1.43,.30]);
  points(inside,'board',[.45,1.03,-.103],[.09,1.22,1.01],[-.12,.98,-.53]);
  points(inside,'cooler',[.05,1.686,-.02],[.64,.13,1.05],[-.28,1.79,-.08]);
  points(inside,'power',[.005,.255,-.33],[.71,.26,.67],[-.28,.285,-.13]);

  let mode='desk', active='desk', width=1,height=1,inViewport=true, raf=0, anim=null, drag=null, anchor=0;
  let orbit=0;
  const eye=v(-4.25,2.9,8.0), target=v(-.08,.91,.08);
  const camDesk = () => ({eye:v(-3.75+orbit,2.67,8),target:v(-.04,.89,.02),zoom:width/height<1.17 ? .72 : 1});
  const camInside = () => ({eye:v(-1.72+orbit*.27,1.79,1.28),target:v(2.06,.99,0),zoom:width/height<1.17 ? .89 : 1.13});
  const camTarget=()=>mode==='inside'?camInside():camDesk();
  const ray=new T.Raycaster(), cursor=new T.Vector2(), screen=new T.Vector3();
  const picksDesk=[things.tower,...picked.keys()];
  const picksIn=['cpu','ram','ssd','ssd-secondary','gpu','cooler','power','board'].map(id=>things[id]);
  function render(now=performance.now()){
    raf=0;
    if(anim){
      const t=Math.min(1,(now-anim.start)/anim.duration);
      const e=t*t*(3-2*t);
      eye.lerpVectors(anim.eye,anim.end.eye,e);target.lerpVectors(anim.target,anim.end.target,e);
      camera.zoom=T.MathUtils.lerp(anim.zoom,anim.end.zoom,e);
      anchor=T.MathUtils.lerp(anim.anchor,mode==='inside'?1:0,e);
      if(t>=1)anim=null;
    } else {
      const d=camTarget();eye.copy(d.eye);target.copy(d.target);camera.zoom=d.zoom;anchor=mode==='inside'?1:0;
    }
    room.visible=anchor<.77;
    glass.opacity=.24*(1-anchor);glassLine.opacity=.8*(1-anchor);
    glassPanel.visible=anchor<.96;glazing.forEach(item=>{item.visible=anchor<.74;});
    inspectionLight.intensity=2.1*anchor;inspectionFill.intensity=.94*anchor;
    gleam.opacity=.15*(1-anchor);
    camera.position.copy(eye);camera.lookAt(target);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    renderer.render(scene,camera);
    for(const [id,[parent,position]] of Object.entries(markers)){
      screen.copy(position);parent.localToWorld(screen);screen.project(camera);
      const x=(screen.x+1)*width/2,y=(1-screen.y)*height/2;
      const safeX=Math.max(29,Math.min(width-29,x));
      const safeY=Math.max(35,Math.min(height-35,y));
      project(id,safeX,safeY,!anim&&screen.z>-1&&screen.z<1&&x>-18&&x<width+18&&y>5&&y<height-5);
    }
    if(anim && inViewport) invalidate();
  }
  function invalidate(){if(!raf && inViewport)raf=requestAnimationFrame(render);}
  function resize(){
    width=Math.max(1,host.clientWidth);height=Math.max(1,host.clientHeight);
    camera.aspect=width/height;renderer.setSize(width,height,false);
    if(anim)anim.end=camTarget();
    invalidate();
  }
  const obs=new ResizeObserver(resize);obs.observe(host);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inViewport=entry.isIntersecting;if(inViewport)invalidate();}).observe(host);
  function pickAt(event){
    if(anim)return;
    const r=renderer.domElement.getBoundingClientRect();
    cursor.set(2*(event.clientX-r.left)/r.width-1,1-2*(event.clientY-r.top)/r.height);
    ray.setFromCamera(cursor,camera);
    const hit=ray.intersectObjects(mode==='inside'?picksIn:picksDesk,false)[0];
    return hit?picked.get(hit.object)||hit.object.name.slice(5):undefined;
  }
  const canvas=renderer.domElement;
  canvas.addEventListener('pointerdown',event=>{if(event.button!==0||!event.isPrimary)return;drag={x:event.clientX,y:event.clientY,id:event.pointerId,orbit};});
  canvas.addEventListener('pointermove',event=>{
    if(!drag||drag.id!==event.pointerId){canvas.classList.toggle('over-object',!!pickAt(event));return;}
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.moved&&(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)))return;
    if(!drag.moved){drag.moved=true;canvas.setPointerCapture(event.pointerId);}
    if(!reduced.matches){orbit=T.MathUtils.clamp(drag.orbit-dx*.013,-2,2);invalidate();}
  });
  canvas.addEventListener('pointerup',event=>{
    if(!drag||drag.id!==event.pointerId)return;
    if(!drag.moved && Math.abs(event.clientY-drag.y)<10){const id=pickAt(event);if(id)pick(id);}
    drag=null;
  });
  canvas.addEventListener('pointercancel',()=>{drag=null;});
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  reduced.addEventListener?.('change',()=>{if(reduced.matches)anim=null;invalidate();});
  resize();render();
  return {
    setWhiteboard(canvas){
      if(!canvas)return;
      if(drawnCanvas!==canvas){
        drawingTexture?.dispose();
        drawnCanvas=canvas;
        drawingTexture=new T.CanvasTexture(canvas);
        drawingTexture.colorSpace=T.SRGBColorSpace;
        drawingTexture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
        whiteboardView.material.map=drawingTexture;
        whiteboardView.material.needsUpdate=true;
        whiteboardView.visible=true;
      }
      drawingTexture.needsUpdate=true;
      invalidate();
    },
    setMode(next){
      if(mode===next)return;
      mode=next;orbit=0;
      anim=reduced.matches?null:{eye:eye.clone(),target:target.clone(),zoom:camera.zoom,anchor,start:performance.now(),duration:820,end:camTarget()};
      invalidate();
    },
    select(id){
      if(highlights[active])highlights[active].visible=false;
      active=id;
      if(highlights[id] && id!=='tower')highlights[id].visible=true;
      invalidate();
    }
  };
}
