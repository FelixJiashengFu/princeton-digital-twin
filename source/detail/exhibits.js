// Small site-specific objects and teaching illustrations. The graphics are
// original studies, not reproductions of campus paintings or actual exhibits.
function motifFor(id) {
  return ({
    '140418355':'stars','428100743':'energy','59268696':'crystal','40718016':'policy',
    '40718042':'rhetoric','40718784':'architecture','140418364':'math',
    '1086611652':'mineral','27341267':'nassau','141233380':'coil','r34660':'pyne'
  })[id];
}
function drawDiagram(g,theme,seed) {
  const topics={
    stars:['The night sky','celestial sphere','horizon   /   zenith','azimuth & altitude'],
    energy:['Energy & design','Solar irradiance','P = I V','Wind • Sun • Storage'],
    crystal:['Symmetry in space','Cubic lattice','a = b = c','α = β = γ = 90°'],
    policy:['Public policy','01    Evidence','02    Institutions','03    Outcomes'],
    rhetoric:['The precept','Read closely','Listen & respond','Compare interpretations'],
    architecture:['Architecture','Plan   /   Section','Pointed arches','Scale & proportion']
  };
  const [title,...lines]=topics[theme];
  const rand=randomFor(seed);
  g.fillStyle='#fff0c6';g.font='italic 57px Georgia';g.fillText(title,58,85);
  g.strokeStyle='#d5cfae';g.lineWidth=3;g.beginPath();g.moveTo(55,113);g.lineTo(961,113);g.stroke();
  g.fillStyle='#eff4df';g.font='italic 35px Georgia';lines.forEach((l,i)=>g.fillText(l,58,196+i*103,437));
  const line=(x,y,a,b)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();};
  g.save();g.translate(748,293);g.strokeStyle='#f2c079';g.fillStyle='#e0d698';g.lineWidth=3;
  if(theme==='stars'){
    roundPath(g,0,0,159);g.stroke();g.beginPath();g.ellipse(0,0,158,58,.36,0,TAU);g.stroke();
    for(let i=0;i<146;i++){const a=rand()*TAU,r=rand()*151;roundPath(g,r*Math.sin(a),r*Math.cos(a),rand()*3+.7);g.fill();}
    g.strokeStyle='#9fc9dc';line(-165,59,165,-59);line(-51,-152,51,152);
  }else if(theme==='energy'){
    roundPath(g,-83,-76,43);g.stroke();
    for(let j=0;j<12;j++){const a=j*TAU/12;line(-83+Math.cos(a)*53,-76+Math.sin(a)*53,-83+Math.cos(a)*77,-76+Math.sin(a)*77);}
    g.strokeStyle='#abdbdc';
    for(let i=-4;i<=4;i++)line(i*37,33,i*37-54,140);
    for(let i=0;i<=4;i++)line(-148-i*13.5,33+i*26.75,148-i*13.5,33+i*26.75);
    for(let j=0;j<4;j++)line(j*26-29,-53,j*26+49,14);
  }else if(theme==='crystal'){
    for(let i=0;i<2;i++){
      const x=-141+i*92,y=-56-i*83;g.strokeRect(x,y,201,201);
      for(const a of [0,201])for(const b of [0,201]){
        roundPath(g,x+a,y+b,12);g.fill();if(!i)line(x+a,y+b,x+a+92,y+b-83);
      }
    }
  }else if(theme==='policy'){
    g.strokeStyle='#9fd6cb';
    for(let i=0;i<3;i++){roundPath(g,Math.sin(i*TAU/3)*75,Math.cos(i*TAU/3)*75,111);g.stroke();}
    for(let i=0;i<3;i++){roundPath(g,Math.sin(i*TAU/3)*114,Math.cos(i*TAU/3)*114,11);g.fill();}
  }else if(theme==='rhetoric'){
    for(const s of sides){
      g.save();g.scale(s,1);
      g.beginPath();g.moveTo(0,-87);g.quadraticCurveTo(81,-129,185,-89);g.lineTo(185,119);g.quadraticCurveTo(82,74,0,123);g.closePath();g.stroke();
      for(let j=0;j<7;j++){g.beginPath();g.moveTo(25,-56+20*j);g.quadraticCurveTo(85,-82+j*20,158,-54+20*j);g.stroke();}
      g.restore();
    }
  }else{
    for(let j=0;j<3;j++){
      const x=(j-1)*117;g.beginPath();g.moveTo(x-54,135);g.lineTo(x-54,-40);g.quadraticCurveTo(x-49,-91,x,-137);g.quadraticCurveTo(x+49,-91,x+54,-40);g.lineTo(x+54,135);g.stroke();
    }
    g.strokeStyle='#9ecdbd';line(-201,138,201,138);line(-200,-39,200,-39);
  }
  g.restore();
}
function atlasPrint(g,w,h,seed,theme){
  const rand=randomFor(seed);
  g.fillStyle='#e8d8b1';g.fillRect(0,0,w,h);g.strokeStyle='#886d43';g.lineWidth=4;g.strokeRect(24,24,w-48,h-48);
  g.strokeStyle='#af9469';g.lineWidth=1.7;
  for(let j=0;j<19;j++){g.beginPath();g.moveTo(53,165+j*24);g.lineTo(w-53,165+j*24);g.stroke();}
  g.fillStyle='#443c32';g.textAlign='center';g.font='italic 48px Georgia';
  g.fillText(theme==='nassau'?'Nassau Hall':theme==='coil'?'Induction':'Campus Studies',w/2,106);
  g.lineWidth=4;g.strokeStyle='#563923';
  if(theme==='coil'){
    g.strokeRect(115,288,408,236);
    for(let i=0;i<18;i++){g.beginPath();g.ellipse(150+i*19,398,26,167,.088,0,TAU);g.stroke();}
    g.fillStyle='#826334';g.fillRect(87,384,462,21);
  }else{
    g.fillStyle='#c9b58e';g.fillRect(84,359,472,201);g.strokeRect(84,359,472,201);
    g.beginPath();g.moveTo(66,358);g.lineTo(113,292);g.lineTo(518,292);g.lineTo(576,358);g.closePath();g.fill();g.stroke();
    for(let i=0;i<11;i++)for(let j=0;j<3;j++){
      const x=104+i*41,y=379+j*57;
      g.fillStyle='#5a5848';g.fillRect(x,y,21,32);g.fillStyle='#cbba99';g.fillRect(x,y+14,21,3);g.fillRect(x+9,y,3,32);
    }
    g.fillStyle='#dbca9e';g.fillRect(279,244,82,84);g.strokeRect(279,244,82,84);g.beginPath();g.arc(320,244,41,PI,TAU);g.stroke();
    g.strokeRect(51,561,w-102,11);roundPath(g,320,275,20);g.stroke();
    g.beginPath();g.moveTo(320,200);g.lineTo(320,157);g.stroke();
  }
  g.font='25px Georgia';g.fillStyle='#5f492e';g.fillText('P R I N C E T O N     /     A T L A S',w/2,701);
  for(let i=0;i<18500;i++){g.fillStyle=rand()>.47?'#52382217':'#fff8d119';g.fillRect(w*rand(),h*rand(),2,3);}
}
function crystalMobile(k,y,r){
  for(const x of [-1,0,1])for(const z of [-1,0,1])for(const j of [-1,0,1]){
    const position=[x*r,y+j*r,z*r];
    for(let a=0;a<3;a++)if([x,j,z][a]!==-1){
      const to=position.slice();to[a]-=r;k.beam(position,to,.044,0x465766,'metal');
    }
    const c=(x+j+z)%2===0?0x68acaf:0xc77936;
    k.orb(...position,.204,.204,.204,c,'metal');
  }
}
function energyMobile(k,y,r){
  k.orb(0,y,0,.324,.324,.324,0xf1b23f,'metal');
  for(let i=0;i<3;i++){
    const a=i*TAU/3+.214;
    k.box(.5*r*Math.cos(a),y+.5*r*Math.sin(a),0,r,.272,.19,0x357375,'metal',0,0,a);
    for(let j=0;j<5;j++){
      const d=(.339+j*.189)*r;
      k.box(Math.cos(a)*d,y+Math.sin(a)*d,0,.293,.493,.136,0x243e55,'metal',0,0,a);
      k.box(Math.cos(a)*d,y+Math.sin(a)*d,.078,.249,.435,.025,0x6093ab,'solid',0,0,a);
      k.box(Math.cos(a)*d,y+Math.sin(a)*d,.101,.024,.438,.018,linen,'solid',0,0,a);
    }
  }
  k.ring(0,y,0,r*1.27,.057,brass,'metal');k.ring(0,y,0,r*1.34,.028,ink,'metal');
}
function globe(k,x,y,z,r){
  const {cyl,orb,ring}=k;
  cyl(x,y+.035,z,r*.605,r*.74,.078,0x67412c,'wood',16);
  cyl(x,y+.098,z,.049,.094,.161,brass,'metal');
  const cy=y+r*1.246+.144;
  ring(x,cy,z,r*1.117,.021,brass,'metal',.362);
  orb(x,cy,z,r,r,r,0x2c626b);
  for(let i=-2;i<=2;i++){
    const f=i*.332;
    ring(x,cy+f*r,z,Math.sqrt(1-f*f)*r,.005,brass,'metal',0,HALF);
    ring(x,cy,z,r+.004,.005,brass,'metal',i*PI/5);
  }
  for(let j=0;j<18;j++){
    const t=j*2.399,v=Math.sin(j*.722)*.812;
    const rc=Math.sqrt(1-v*v)*r;
    orb(x+Math.sin(t)*rc,cy+v*r,z+Math.cos(t)*rc,r*.261,r*.157,r*.067,j%2?0xbc9759:0x9f854a,'leaf',t,.26*j,.26*j);
  }
}
function dormStudy(ctx,x,z,yaw){
  const {k,f,block,wood,dark}=ctx;
  k.at(x,0,z,yaw,()=>{
    k.box(0,.769,0,2.236,.088,.884,wood,'wood');
    for(const s of sides)k.box(s*.931,.391,0,.116,.75,.782,dark,'wood');
    f.lamp(-.756,.813,.049);f.mug(.702,.813,.151);
    k.box(0,.837,.08,.578,.035,.38,0x909c9c,'metal');
    k.box(0,.838,-.129,.585,.351,.038,ink,'metal',0,-.136);
    k.box(0,1.019,-.154,.595,.389,.031,ink,'metal',0,-.136);
    k.box(0,1.019,-.128,.552,.34,.022,0x3e6166,'lit',0,-.136);
    for(let j=0;j<8;j++)k.box(-.087,1.155-j*.033,-.129+j*.005,.294-.049*(j%3),.009,.009,0xecce98,'lit',0,-.136);
    for(let j=0;j<4;j++)k.box(0,.859,.023+.041*j,.449,.003,.021,slate);
    f.chair(0,.747,PI);
  });
  block(x,z,2.322,1.973,yaw);
}
function trophy(k,x,y,z,r){
  k.cyl(x,y+.063,z,r*.714,r*.831,.126,ink,'wood');
  k.cyl(x,y+.219,z,.039,.083,.203,brass,'metal');
  k.cyl(x,y+.423,z,r,r*.277,.275,0xe1b56e,'metal',18);
  for(const s of sides)k.ring(x+s*r*.931,y+.455,z,r*.481,.02,brass,'metal');
}
