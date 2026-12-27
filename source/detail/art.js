// Original two-dimensional details applied to the surfaces of physical objects.
function panelMap(seed,style){
  return canvasMap(640,800,(g,w,h)=>{
    const rnd=randomFor(seed);
    if(['nassau','coil','pyne'].includes(style)){
      atlasPrint(g,w,h,seed,style);return;
    }
    if(style==='landscape'){
      const scheme=seed%4;
      const grad=g.createLinearGradient(0,0,0,h);
      grad.addColorStop(0,['#63859a','#49647d','#c2846a','#486160'][scheme]);
      grad.addColorStop(.48,['#e7c795','#c5d8cb','#ffc37c','#bbac83'][scheme]);grad.addColorStop(1,'#483f2c');
      g.fillStyle=grad;g.fillRect(0,0,w,h);
      roundPath(g,110+((seed*139)%426),161+rnd()*154,48+11*scheme);g.fillStyle='#f6ddb1';g.fill();
      for(let j=0;j<5;j++){
        g.fillStyle=['#9a9790','#747970','#5c7063','#394f45','#253b35'][j];g.beginPath();g.moveTo(0,h);
        const phase=rnd()*7;
        for(let x=0;x<=w;x+=2)g.lineTo(x,390+72*j+55*Math.sin(phase+x*.006)+23*Math.sin(x*.013+phase*3)+10*rnd());
        g.lineTo(w,h);g.fill();
      }
      for(let i=0;i<38;i++){
        const x=rnd()*w,y=550+rnd()*260,r=24+rnd()*141;
        g.fillStyle=i%2?'#2a3a33':'#364632';g.beginPath();g.moveTo(x,y-r);g.lineTo(x-r*.23,y);g.lineTo(x+r*.23,y);g.fill();
      }
    }else{
      const palettes=[['#ebe3d1','#2a444b','#c4653e','#dfaa52','#587571'],['#204156','#7eafb0','#d7d7bd','#d17a59','#1b2932'],['#ead3b5','#533744','#bb5545','#143c42','#e79b54']];
      const colors=palettes[seed%palettes.length];g.fillStyle=colors[0];g.fillRect(0,0,w,h);
      g.save();g.beginPath();g.rect(34,34,w-68,h-68);g.clip();
      for(let i=0;i<14;i++){
        g.fillStyle=colors[1+Math.floor(rnd()*4)];
        const x=rnd()*w,y=rnd()*h;
        if(i%3){roundPath(g,x,y,40+rnd()*211);g.fill();}
        else{g.save();g.translate(x,y);g.rotate(rnd()*3);g.fillRect(-30,-240,rnd()*185,430);g.restore();}
      }
      g.strokeStyle=colors[0];g.lineWidth=3;
      for(let i=0;i<9;i++){roundPath(g,200,490,80+22*i);g.stroke();}
      g.restore();
    }
    for(let i=0;i<36000;i++){
      g.fillStyle=rnd()<.5?'#1c10100e':'#ffffe515';g.fillRect(rnd()*w,rnd()*h,2+rnd()*8,3);
    }
  });
}
function printMap(label,small,bg,fg='#ffe3a6') {
  return canvasMap(1024,256,(g,w,h)=>{
    g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(15,15,w-30,h-30);
    g.textAlign='center';g.fillStyle=fg;g.font='bold 70px Georgia,serif';
    g.fillText(label,w/2,small?125:153,w-91);
    if(small){g.font='35px Georgia,serif';g.fillText(small,w/2,193,w-70);}
  });
}
function boardMap(id,type,seed) {
  return canvasMap(1024,512,(g,w,h)=>{
    const rnd=randomFor(seed),math=id==='140418364',chem=type==='chemistry',coffee=['cafe','shop'].includes(type);
    g.fillStyle=coffee?'#282b29':'#1a3936';g.fillRect(0,0,w,h);
    const theme=motifFor(id);
    if(['stars','policy','rhetoric','architecture','crystal','energy'].includes(theme)){
      drawDiagram(g,theme,seed);return;
    }
    const title=coffee?'The Coffee Bar':math?'Fourier series':chem?'Molecular geometry':'Waves & oscillations';
    g.fillStyle='#fff1c9';g.font='italic 54px Georgia';g.fillText(title,48,87);
    g.strokeStyle='#ded9b3';g.lineWidth=3;g.beginPath();g.moveTo(46,108);g.lineTo(978,108);g.stroke();
    if(coffee){
      g.font='italic 39px Georgia';g.fillStyle='#f8e9d2';
      for(const [i,item] of ['Espresso','Cappuccino','Flat white','Iced latte','Tea & chocolate'].entries())g.fillText(item,54,183+63*i);
      g.strokeStyle='#e3c996';g.lineWidth=7;g.beginPath();g.moveTo(610,267);g.bezierCurveTo(612,452,853,456,860,267);g.closePath();g.stroke();
      g.beginPath();g.arc(862,310,46,-HALF,HALF);g.stroke();g.fillRect(572,422,340,4);
      for(let i=0;i<3;i++){g.beginPath();g.moveTo(682+53*i,238);g.bezierCurveTo(710+53*i,200,650+53*i,170,681+53*i,142);g.stroke();}
    }else if(chem){
      g.fillStyle='#eff6e7';g.font='italic 42px Georgia';g.fillText('C₆₀   ·   Buckminsterfullerene',42,184);
      g.font='32px Georgia';g.fillText('60 vertices    /    90 edges',46,289);g.fillText('12 pentagons    +    20 hexagons',46,355);
      for(let i=0;i<2;i++){g.strokeStyle=i?'#f2c072':'#99d4bd';g.beginPath();for(let j=0;j<=5+i;j++){const a=TAU*j/(5+i)-HALF;g.lineTo(655+i*214+102*Math.cos(a),325+102*Math.sin(a));}g.stroke();}
    }else{
      g.strokeStyle='#bed7ca';g.strokeRect(554,145,416,293);g.lineWidth=2;
      g.beginPath();g.moveTo(554,295);g.lineTo(970,295);g.moveTo(762,145);g.lineTo(762,438);g.stroke();
      for(let j=0;j<3;j++){
        g.lineWidth=3;g.beginPath();g.strokeStyle=['#ffeec2','#eba660','#94c6cf'][j];
        for(let x=0;x<=414;x+=2){const t=(x-207)/33;g.lineTo(554+x,295-99*(j===2?Math.sin(t)+Math.sin(3*t)/3:Math.sin((1+2*j)*t)/(1+2*j)));}g.stroke();
      }
      g.font='italic 38px Georgia';g.fillStyle='#eef2d8';
      for(const [i,t] of ['f (x) = sin x + ⅓ sin 3x','T = 2π / ω','f (−x) = −f (x)','∫ sin x  dx = −cos x + C'].entries())g.fillText(t,45,186+i*83);
    }
    for(let i=0;i<32000;i++){g.fillStyle=rnd()<.5?'#ffffff0a':'#1016130d';g.fillRect(rnd()*w,rnd()*h,rnd()*11,2);}
  });
}
function rugMap(color){
  return canvasMap(512,1024,(g,w,h)=>{
    g.fillStyle=color;g.fillRect(0,0,w,h);
    for(let i=0;i<7;i++){g.strokeStyle=['#512d20','#d7ae71','#8b4331','#efce9a','#b58556','#4b2b20','#d2aa71'][i];g.lineWidth=i===2?14:3;g.strokeRect(5+i*6,5+i*6,w-10-i*12,h-10-i*12);}
    for(let x=0;x<7;x++)for(let y=0;y<15;y++){
      g.save();g.translate(76+60*x,76+62*y);g.rotate(PI*.25);g.strokeStyle='#edc987';g.lineWidth=1.6;
      const a=(x+y)%2?14:6;g.strokeRect(-a,-a,a*2,a*2);g.fillStyle='#d5844b';g.fillRect(-3,-3,6,6);g.restore();
    }
    for(const y of [h*.25,h*.5,h*.75])rosette(g,w/2,y,87,8,['#993a25','#d9b26f','#485757','#873121','#e4c792'],13);
    for(let i=0;i<h;i+=3){g.fillStyle='#180a071c';g.fillRect(0,i,w,1);}
  });
}
