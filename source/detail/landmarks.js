function entryTiger(k,x,z,side) {
  const {at,box,orb,cyl,curve,beam}=k,patina=0x46564b;
  at(x,.203,z,side*.194,()=>{
    box(0,.419,0,1.113,.846,2.137,0xb4a48d);
    box(0,.854,0,1.225,.105,2.275,0xdecdb2);
    orb(0,1.202,-.183,.374,.336,.793,patina);
    orb(0,1.385,.29,.386,.482,.392,patina);
    orb(0,1.827,.512,.332,.304,.32,patina);
    orb(0,1.747,.744,.206,.145,.163,0x5d6857);
    orb(0,1.822,.881,.074,.045,.039,0x273c36);
    for(const s of sides){
      orb(s*.212,2.032,.456,.093,.116,.079,patina);
      orb(s*.145,1.897,.773,.034,.027,.025,brass);
      orb(s*.228,1.051,.544,.132,.114,.481,patina);
      orb(s*.234,1.04,.937,.139,.114,.137,0x566458);
      orb(s*.223,1.175,-.623,.216,.264,.283,patina);
      for(let i=0;i<5;i++){
        const u=i*.208-.693;
        beam([s*.183,1.465,u],[s*.355,1.205,u+.093],.026,0x344039);
      }
    }
    curve([[0,1.231,-.847],[.36,1.103,-.953],[.49,.99,-.641],[.473,.965,-.213],[.379,.968,-.121]],.057,patina);
  });
}
function entrance(k,spec,e,quality) {
  const {b,h,house,chapel,gothic,modern,landmark,shop}=spec;
  const {box,orb,cyl,curve,beam,ring}=k;
  const ornate=!!landmark&&e.len>6.4,old=b.id==='27341267',wide=ornate&&!house;
  const w=Math.min(e.len*.568,old?2.679:wide?2.381:house?1.217:1.852),base=old?.856:.369,top=Math.min(h-.515,base+(old?2.827:wide?2.811:2.394));
  const trim=modern?0x465d65:0xe0ceb1,leaf=modern?0x48606b:house?0x34524e:0x553526;
  const ph=top-base;
  for(let j=0;j<(old?5:2);j++){
    const y=base-j*(old?.151:.128),dd=(old?1.25:.486)+j*(old?.347:.297);
    box(0,y/2,dd/2,w+(wide?1.581:.774)+j*.073,y,dd,j%2?0xb7aa94:0xcdbfa6);
    box(0,y-.036,dd,w+(wide?1.63:.823)+j*.073,.067,.091,trim);
  }
  box(0,base+ph*.5,.113,w+.371,ph+.163,.224,0x272828);
  for(const s of sides){
    const x=s*w*.25;
    box(x,base+ph*.5,.245,w*.476,ph-.08,.108,leaf);
    if(modern||shop){
      box(x,base+ph*.565,.314,w*.412,ph*.716,.042,0x7e9ea8);
      box(x,base+ph*.357,.34,w*.454,.063,.067,0x334a51);
    }else for(const hh of [.238,.697]){
      box(x,base+ph*hh,.314,w*.372,ph*.384,.056,0x32251f);
      box(x,base+ph*hh,.353,w*.306,ph*.331,.056,leaf);
    }
    box(s*.093,base+1.137,.415,.04,.384,.058,brass,'metal');
    box(s*(w*.5+.208),base+ph*.5,.206,.314,ph+.135,.419,trim);
    for(const y of [base+.113,top-.104])box(s*(w*.5+.203),y,.229,.418,.201,.479,trim);
    if(ornate){
      const u=s*(w*.5+.809),y=base+ph*.662;
      box(u,y,.314,.078,.467,.574,ink);
      box(u,y,.568,.235,.427,.215,0xffdfab,'lit');
      for(const t of sides)box(u+.113*t,y,.686,.032,.457,.029,ink);
      cyl(u,y+.283,.573,.055,.234,.171,ink,'solid',4,PI/4);
      cyl(u,y-.244,.573,.205,.052,.125,ink,'solid',4,PI/4);
    }
    if(old)entryTiger(k,3.179*s,1.653,-s);
  }
  if((gothic||chapel)&&ornate){
    const r=w*.5+.258;
    for(const a of [-1,1])curve(archPoints(0,top,.258,r+a*.105,1.315+a*.106),.119,trim);
    ring(0,top+.422,.361,.25,.062,brass,'metal');
  }else if(ornate&&!modern){
    const r=w*.5+.539;
    for(const s of sides)beam([s*r,top+.158,.445],[0,top+.852,.445],.117,trim,'solid',.362);
  }
  box(0,top+.094,.284,w+.912,.198,.628,trim);
  if(modern||shop){
    box(0,top+.26,.844,w+.946,.146,1.726,0x51646c);
    for(const s of sides)beam([s*w*.5,top+.301,1.471],[s*w*.5,top+.958,.136],.022,slate);
  }
  if(wide&&quality!=='saver'&&!old)for(const s of sides){
    const x=s*(w/2+1.318);
    if(Math.abs(x)+.438>e.len*.5)continue;
    cyl(x,.469,.634,.311,.241,.623,0x856047);
    cyl(x,.799,.634,.329,.329,.111,0xae8460);
    orb(x,1.11,.634,.417,.495,.424,0x41683d,'leaf');
    orb(x,1.465,.634,.265,.462,.266,0x63834d,'leaf');
  }
}
function clockTower(x,z,angle,hands){
  const group=new THREE.Group();group.name='Nassau • four clocks and weather vane';
  group.position.set(x,0,z);group.rotation.y=angle;
  const k=makeKit(group,{decorate:outerFinishes}),{box,cyl,at,orb,beam,ring}=k;
  const cream=0xf2e0c1,bronze=0x987150,gold=0xe2b265;
  for(const [y,r,t,c] of [[22.49,3.956,.354,cream],[22.831,3.782,.204,0xb6ae97],[25.272,3.672,.215,cream],[27.611,3.815,.32,cream],[27.909,3.943,.199,0x756854],[28.146,3.707,.264,bronze]]){
    cyl(0,y,0,r,r,t,c,'solid',8,PI/8);
  }
  const dial=canvasMap(384,384,(g,w,h)=>{
    g.fillStyle='#161817';g.fillRect(0,0,w,h);g.translate(w/2,h/2);
    g.textAlign='center';g.textBaseline='middle';g.font='bold 38px Georgia';g.fillStyle='#ffdb87';
    const hours=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    for(let i=0;i<60;i++){
      const a=i*TAU/60;g.save();g.rotate(a);g.fillRect(-2,-182,4,i%5?9:17);g.restore();
      if(i%5===0)g.fillText(hours[i/5],132*Math.sin(a),-132*Math.cos(a));
    }
  });
  const face=k.define('dial',new THREE.MeshBasicMaterial({map:dial,toneMapped:false}));
  for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
    box(0,24.034,3.361,2.465,2.267,.38,0x524333);
    for(let i=0;i<9;i++)box(0,23.166+i*.213,3.616,2.221,.103,.205,0x82715b,'wood',0,.25);
    for(const s of sides)cyl(1.297*s,25.141,3.239,.146,.187,4.701,cream,'solid',8);
    box(0,26.419,3.251,2.772,2.164,.37,cream);
    if(j%2===0){
      ring(0,26.453,3.494,1.062,.127,cream,'limestone');
      ring(0,26.453,3.523,1.012,.035,gold,'metal');
      k.raw(new THREE.CircleGeometry(1.008,48),face,0,26.453,3.512);
      orb(0,26.453,3.624,.091,.091,.082,gold);
    }else{
      box(0,26.414,3.481,1.872,1.419,.177,0xccbb9c);
      box(0,26.417,3.599,1.596,1.171,.11,cream);
    }
    const arc=[];for(let i=0;i<=12;i++){
      const a=i*PI/24;
      arc.push([0,28+3.629*Math.sin(a),3.636*Math.cos(a)]);
    }
    k.curve(arc,.047,0x674d37,'metal');
  });
  for(let j=0;j<4;j++)for(const hour of [false,true]){
    const pivot=new THREE.Group(),len=hour?.541:.834,ang=j*HALF;
    pivot.position.set(Math.sin(ang)*3.568,26.453,Math.cos(ang)*3.568);pivot.rotation.y=ang;
    const hand=new THREE.Mesh(new THREE.BoxGeometry(hour?.081:.05,len,.043).translate(0,len/2,hour?.032:0),new THREE.MeshBasicMaterial({color:0xffd387,toneMapped:false}));
    hand.userData.hour=hour;pivot.add(hand);group.add(pivot);hands.push(hand);
  }
  // Open copper lantern and paired colonnettes above the broad lower dome.
  const patina=0x80523e;
  for(const [y,r,t]of [[31.277,1.434,.264],[31.572,1.345,.129],[31.796,1.247,.224],
    [33.933,1.289,.242],[34.173,1.398,.232],[34.326,1.211,.109]])
    cyl(0,y,0,r,r,t,patina,'metal',8,PI/8);
  for(let j=0;j<8;j++)at(0,0,0,j*PI/4,()=>{
    for(const s of sides){
      cyl(.369*s,32.84,1.014,.079,.082,1.961,patina,'metal',10);
      for(const y of [31.982,33.573])cyl(.372*s,y,1.015,.113,.122,.114,bronze,'metal',9);
    }
    k.curve(archPoints(0,33.464,1.02,.371,.391,false,12),.078,patina,'metal');
  });
  cyl(0,34.811,0,.797,1.226,.945,patina,'metal',8,PI/8);
  cyl(0,35.556,0,.219,.805,.577,patina,'metal',8,PI/8);
  cyl(0,36.923,0,.039,.082,2.657,0x4b3830,'metal');
  orb(0,36.066,0,.268,.296,.273,patina,'metal');
  orb(0,31.663,0,.349,.383,.348,bronze,'metal');
  orb(0,38.175,0,.127,.137,.119,gold,'metal');
  beam([-1.336,37.439,0],[1.392,37.439,0],.043,bronze,'metal');
  for(const v of sides)beam([1.337,37.439,0],[.894,37.439+v*.263,0],.055,bronze,'metal');
  box(-1.054,37.439,0,.643,.521,.079,bronze,'metal');
  k.flush();return group;
}
function gothicTower(k,x,z,y,base,w,angle,large=false){
  k.at(x,0,z,angle,()=>{
    const {box,cyl,at}=k,stone=0xa59985,light=0xe0ceb0;
    box(0,(base+y)/2,0,w,y-base,w,stone,'rubble');
    if(large||y>35){
      const height=large?7.471:5.656;
      for(const dx of sides)for(const dz of sides){
        const px=dx*w*.475,pz=dz*w*.475;
        cyl(px,(base+y)/2,pz,.735,.906,y-base+1.416,stone,'limestone',8,PI/8);
        for(let j=0;j<6;j++)cyl(px,base+1.218+(y-base-1.838)*j/5,pz,.95,.951,.316,light,'limestone',8,PI/8);
        cyl(px,y+height*.309,pz,.32,.713,height*.755,light,'limestone',8,PI/8);
        cyl(px,y+height*.771,pz,.018,.377,height*.441,light,'limestone',8,PI/8);
        for(const t of sides)cyl(px+t*.541,y+1.317,pz,.018,.259,4.423,light,'limestone',5);
      }
    }
    for(const yy of [base+1.165,y-6.133,y-1.275,y-.743])box(0,yy,0,w+.621,.356,w+.621,light);
    for(let j=0;j<4;j++)at(0,0,0,j*HALF,()=>{
      for(const s of sides){
        const xx=w*.441*s;
        box(xx,(base+y)*.5+.341,w*.5,.86,y-base+1.172,.689,light);
        box(xx,y+.877,w*.5,1.056,.301,.894,light);
        cyl(xx,y+1.811,w*.5,.089,.52,1.779,0x786d5e,'solid',4,PI/4);
      }
      for(let i=-2;i<=2;i++)box(i*w*.166,y+.398,w/2-.174,w*.079,1.145,.577,stone);
      for(const a of [-.204,0,.204]){
        const xx=a*w;
        box(xx,y-3.893,w*.5+.049,w*.116,3.334,.171,ink);
        for(const s of sides)box(xx+s*w*.066,y-3.89,w*.5+.168,.11,3.67,.187,light);
        k.curve(archPoints(xx,y-2.221,w*.5+.179,w*.066,.67,true,8),.088,light);
        for(let i=0;i<8;i++)box(xx,y-5.417+i*.405,w*.5+.139,w*.107,.11,.068,0x706756);
        if(large)for(let i=0;i<3;i++){
          const yy=base+4.1+i*6.207;
          box(xx,yy,w*.5+.029,.683,2.694,.167,0x344345);
          box(xx,yy-.117,w*.5+.164,.081,2.67,.104,light);
        }
      }
    });
  });
}
function landmarkForm(k,roofs,spec){
  const {id}=spec.b,{h,allSides,entry}=spec;
  const stone=0xb4a693,light=0xdeccad,copper=0x72877b;
  modernRoof(roofs,spec);
  entranceSurrounds(k,spec);
  porch(k,spec);
  modernFronts(k,spec);
  collegeGables(k,roofs,spec);
  if(id==='27341267'){
    for(const e of allSides)if(e.outer&&e.len>18){
      roofs.at(e.x,h,e.z,e.angle,()=>{
        for(const s of [-1,0,1]){
          const x=e.len*.271*s;
          roofs.box(x,1.297,-2.101,1.983,2.659,2.847,0xe0d5b9);
          roofs.box(x,1.536,-.628,1.183,1.611,.126,0x3f5662);
          roofs.box(x,1.541,-.527,.09,1.612,.108,light);
          for(const v of sides)roofs.box(x+.548*v,2.824,-2.015,1.448,.141,3.238,0x3e5062,'solid',0,0,-.53*v);
        }
      });
    }
    if(entry)k.at(entry.x,0,entry.z,entry.angle,()=>{
      for(const s of sides){
        k.box(s*6.224,7.979,.177,.706,15.843,.46,light);
        k.box(s*6.226,15.876,.226,1.073,.329,.791,light);
      }
      k.box(0,16.132,.151,13.564,.437,.848,light);
      const sh=new THREE.Shape();sh.moveTo(-6.758,0);sh.lineTo(6.758,0);sh.lineTo(0,3.316);sh.closePath();
      k.raw(new THREE.ExtrudeGeometry(sh,{depth:1.928,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0xaf9273}),0,16.127,-1.893,0,0,0,true);
      for(const s of sides)k.box(3.379*s,17.853,.144,7.851,.348,.767,light,'solid',0,0,-.457*s);
      k.ring(0,17.516,.139,.661,.161,light);
      k.cyl(0,17.516,.129,.598,.598,.153,0x3b4340,'solid',24,0,HALF);
    });
  }else if(id==='27341319'){
    for(const e of allSides)if(e.len>12){
      if(e===entry)continue;
      for(let j=0,n=Math.max(2,Math.floor(e.len/5.387));j<=n;j++){
        const a=e.len*(j/n-.5),x=e.x+e.nz*a,z=e.z-e.nx*a;
        k.at(x,0,z,e.angle,()=>{
          k.box(0,h*.548,.51,.71,h*.902,1.084,stone);
          k.box(0,h-.201,.551,1.015,.43,1.435,light);
          k.cyl(0,h+1.233,.511,.039,.641,2.622,light,'solid',4,PI/4);
        });
      }
    }
    if(entry)k.at(entry.x,0,entry.z,entry.angle,()=>{
      for(const s of sides){
        k.box(s*5.816,15.123,.479,2.456,30.067,2.213,0x988e7e);
        k.cyl(s*5.816,31.861,.431,.124,1.709,4.776,0x716e65,'solid',4,PI/4);
      }
      chapelWest(k);
      k.curve(archPoints(0,5.283,.351,4.048,6.122),.391,light);
      for(const s of sides)k.box(4.048*s,2.715,.368,.786,5.39,.737,light);
    });
  }else if(id==='141230075'){
    roofs.cyl(-186.219,16.507,-242.153,7.893,8.716,5.338,0x916954,'rubble',8,.311);
    roofs.cyl(-186.219,19.783,-242.153,7.204,7.894,3.404,0x9c8263,'granite',8,.311);
    for(let j=0;j<8;j++)roofs.at(-186.219,0,-242.153,.311+PI/8+j*PI/4,()=>{
      facadeLight(roofs,0,16.034,7.574,3.44,2.827,0xcba688,3);
      roofs.box(0,19.222,7.421,6.22,.299,.643,0x915c40,'limestone');
    });
    roofs.cyl(-186.219,22.892,-242.153,2.179,8.447,3.38,copper,'solid',8,.311);
    roofs.cyl(-186.219,24.919,-242.153,1.686,2.39,1.233,0xc5ab7a,'solid',8,.311);
  }else if(id==='40719692'){
    for(const [x,z,w] of [[-371.23,-169.33,2.864],[-348.55,-178.17,2.83],[-335.61,-157.45,3.22],[-372.17,-146.849,3.42]]){
      roofs.cyl(x,8.184,z,w,w,15.983,0xa86f53,'solid',12);
      roofs.cyl(x,16.174,z,w*1.071,w*1.071,.459,light,'solid',12);
      roofs.cyl(x,19.162,z,.096,w*1.221,5.961,0x495866,'solid',12);
    }
  }else if(id==='141297741')gothicTower(k,-424.347,-227.427,36.236,h-.971,9.96,.371);
  else if(id==='r34377')gothicTower(k,-767.881,664.151,52.724,9.736,11.226,.264,true);
  else if(id==='27341305')gothicTower(k,-75.762,-255.375,34.431,h-.964,10.545,.35);
  else if(id==='140418355'){
    roofs.cyl(403,h+1.474,43.91,5.827,5.827,3.133,0x858883,'solid',24);
    roofs.orb(403,h+3.213,43.91,5.91,5.593,5.913,0x9faeaf,'metal');
    roofs.ring(403,h+3.198,43.91,5.968,.162,slate,'metal');
  }else if(['27364709','27364736'].includes(id)&&entry){
    k.at(entry.x,0,entry.z,entry.angle,()=>{
      const ww=Math.min(11.8,entry.len);
      for(let i=0;i<6;i++){
        const x=(i/5-.5)*ww*.913;
        k.cyl(x,h*.498,1.073,.392,.495,h-.476,light,'solid',12);
        for(const y of [.642,h-1.093])k.box(x,y,1.073,1.116,.486,1.086,0xdccfbb);
      }
      k.box(0,h-.413,.691,ww+.76,.887,2.682,light);
      for(const s of sides)k.box(ww*.261*s,h+1.115,.791,ww*.593,.451,2.767,light,'solid',0,0,-.386*s);
    });
  }
}
