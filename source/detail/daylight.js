// Continuous tree canopy beyond a row of windows. The seed controls the
// street silhouette, while the glass tint follows season and hour.
function treeline(seed,season,variant){
  const rand=randomFor(seed+variant*471);
  const leaves={
    winter:['#819496','#e1ebed','#b5c6cb','#f6fbfa'],
    autumn:['#9c4226','#dd6529','#fece55','#995425'],
    spring:['#7c984d','#e9edaf','#c5da73','#ffe5df'],
    summer:['#435e32','#91ab51','#bec671','#657b39']
  }[season]||['#506744','#93a957','#c9d77d','#b5c95e'];
  return canvasMap(1536,1024,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#93b6d9');grad.addColorStop(.44,'#e6eef5');
    grad.addColorStop(.75,'#fff8e4');grad.addColorStop(1,'#9baf70');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let j=0;j<40;j++){
      const x=rand()*w,y=rand()*h*.37;
      g.globalAlpha=.09+rand()*.26;g.fillStyle='#fff';
      g.beginPath();g.ellipse(x,y,100+rand()*240,rand()*30,0,0,TAU);g.fill();
    }
    g.globalAlpha=1;
    for(let i=0;i<4;i++){
      const x=i*475-100,y=h*.58+150*rand();
      g.fillStyle='#b2a38f';g.fillRect(x,y,484,417);
      g.fillStyle='#716b67';g.beginPath();g.moveTo(x-19,y);g.lineTo(x+68,y-114);g.lineTo(x+422,y-114);g.lineTo(x+491,y);g.fill();
      for(let j=0;j<6;j++)for(let a=0;a<4;a++){
        g.fillStyle='#ded3c1';g.fillRect(x+24+74*j,y+22+95*a,43,71);
        for(let u=0;u<2;u++)for(let v=0;v<3;v++){
          g.fillStyle=rand()<.51?'#869199':'#7c8a92';g.fillRect(x+29+74*j+u*18,y+26+95*a+v*21,15,19);
        }
      }
    }
    g.fillStyle='#e8f1e578';g.fillRect(0,0,w,h);
    function branch(x,y,angle,len,n,sh){
      const ex=x+Math.sin(angle)*len,ey=y-Math.cos(angle)*len;
      g.globalAlpha=.73;g.strokeStyle=sh?'#4b483a':'#70796b';g.lineWidth=Math.max(1,len*.049);
      g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke();
      if(n>0)for(const s of sides)branch(ex,ey,angle+s*(.12+.74*rand()),len*(.57+rand()*.24),n-1,sh);
      if(n<=2){
        const radius=len*.83+15;
        for(let i=0;i<(season==='winter'?12:86);i++){
          const a=rand()*TAU,r=radius*Math.sqrt(rand()),size=rand()*9+3;
          g.globalAlpha=.41+.47*rand();
          g.fillStyle=leaves[(i+(ey<538?1:0)+Math.floor(rand()*2))%4];
          g.fillRect(ex+Math.cos(a)*r,ey+Math.sin(a)*r,size*1.53,size);
        }
      }
    }
    for(let i=0;i<9;i++)branch(w*rand(),h+40,rand()*.6-.3,165+rand()*211,5,i>4);
    g.globalAlpha=1;g.fillStyle='#fffdf151';g.fillRect(0,0,w,h);
  });
}
// Coloured leadwork is original ornament, not a copy of any historical artwork.
function lancetGlass(seed,tone='blue'){
  const colors=tone==='gold'?['#e0ad53','#feeeae','#d37855','#b5454e','#83b0a3','#e3e5d2','#dcebf6']:
    ['#173468','#286dd2','#2c76d7','#a33447','#e35230','#f4c46e','#e1f5fe','#76b3d6','#6d7bab'];
  const r=randomFor(seed),pick=()=>colors[Math.floor(r()*colors.length)];
  return canvasMap(768,2048,(g,w,h)=>{
    g.fillStyle='#213043';g.fillRect(0,0,w,h);
    g.lineJoin='round';g.strokeStyle='#192435';
    function poly(points,fill,line=3){
      g.lineWidth=line;g.fillStyle=fill;g.beginPath();g.moveTo(...points[0]);
      for(let i=1;i<points.length;i++)g.lineTo(...points[i]);g.closePath();g.fill();g.stroke();
    }
    for(let j=-1;j<=54;j++)for(let i=-1;i<=14;i++){
      const x=i*62+31*(j%2),y=j*41;
      poly([[x-31,y],[x,y-41],[x+31,y],[x,y+41]],pick(),4);
    }
    for(const side of sides){
      const x=384+side*300;
      for(const dx of [-31,0,31]){
        g.fillStyle=dx?'#c8b783':'#362e42';g.fillRect(x+dx-4,0,9,h);
      }
      for(let j=0;j<36;j++){
        g.fillStyle=pick();roundPath(g,x,24+57*j,21);g.fill();g.stroke();
      }
    }
    for(let col=0;col<4;col++){
      const x=384,y=308+col*465;
      g.save();g.translate(x,y);
      for(let i=0;i<8;i++){
        g.rotate(PI/4);
        poly([[-81,181],[0,271],[81,181],[0,158]],i%2?'#e8b85c':pick(),7);
      }
      g.restore();
      rosette(g,x,y,187,6,colors,seed+col);
      g.strokeStyle='#efe4b7';g.lineWidth=6;roundPath(g,x,y,201);g.stroke();g.strokeStyle='#17243d';
      for(const s of sides)for(const t of sides)rosette(g,x+s*189,y+t*175,52,5,colors,seed+col+1);
    }
    g.globalAlpha=.54;
    for(let i=0;i<20000;i++){g.fillStyle=pick();g.fillRect(r()*w,r()*h,2+r()*8,1+r()*12);}
    g.globalAlpha=1;g.fillStyle='#182022';
    for(let j=0;j<8;j++)g.fillRect(0,277*j,768,9);
    g.fillRect(374,0,9,h);
  });
}
