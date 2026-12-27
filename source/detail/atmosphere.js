// Soft cumulus cutouts at landscape distance. Local particles stay in the
// sky hemisphere behind the main campus. Each bank has a different outline.
function cloudBank(seed){
  const r=randomFor(seed);
  return canvasMap(768,256,g=>{
    const puffs=[];
    for(let i=0;i<19;i++){
      const x=91+i*32+18*r(),u=1-Math.abs(x-355)/312;
      puffs.push([x,168-r()*34-u*44,25+r()*29+u*28]);
    }
    function puff(x,y,w,h,alpha,c){
      g.save();g.translate(x,y);g.scale(w,h);
      const haze=g.createRadialGradient(0,0,0,0,0,1);
      haze.addColorStop(0,'rgba('+c+','+alpha+')');
      haze.addColorStop(.49,'rgba('+c+','+alpha*.686+')');
      haze.addColorStop(1,'rgba('+c+',0)');
      g.fillStyle=haze;g.fillRect(-1,-1,2,2);g.restore();
    }
    for(const [x,y,R]of puffs){
      puff(x,(y+177)/2,R*1.53,188-y*.794,.48,'182,194,209');
      puff(x,y,R,R*.927,.78,'246,248,247');
      for(let j=0;j<41;j++){
        const a=TAU*r(),t=Math.sqrt(r())*R*.85,rad=6+17*r(),v=Math.sin(a);
        const light=v<.157?'255,254,248':'213,219,228';
        puff(x+t*Math.cos(a),y+v*t*.725,rad*1.47,rad,.146+.318*r(),light);
      }
    }
    for(let j=0;j<30;j++)puff(86+r()*590,167+r()*18,r()*103+16,r()*6+3,.276,'196,207,218');
  });
}
function summerSky(scene){
  const group=new THREE.Group(),r=randomFor(1746),shape=new THREE.PlaneGeometry(1,1);
  const tint=atlasColor(0xffffff);
  const variants=[1,2,3,4].map(i=>{
    const m=new THREE.MeshBasicMaterial({map:cloudBank(123+i*213),transparent:true,fog:false,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
    m.color=tint;return m;
  });
  for(let i=0;i<34;i++){
    const m=new THREE.Mesh(shape,variants[i%4]);
    const angle=TAU*(i+r()*.715)/34,dist=1640+r()*1140,w=310+r()*586;
    m.userData.x0=98+Math.cos(angle)*dist;
    m.position.set(m.userData.x0,551+286*r(),195+Math.sin(angle)*dist);
    m.scale.set(w,w*(.189+r()*.136),1);
    m.lookAt(98,0,195);m.renderOrder=-.5;group.add(m);
  }
  group.material=variants[0];scene.add(group);return group;
}
// The outer crowns fade to branching twigs and individual leaf clusters
// only when the street cell that supplies them is loaded.
const walkingTrees={value:0};
function leafClusterMap(){
  const rand=randomFor(7091);
  return canvasMap(384,384,(g,w,h)=>{
    g.lineCap='round';
    function sprig(x,y,a,l,level){
      const u=x+l*Math.cos(a),v=y+l*Math.sin(a);
      g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
      g.lineWidth=.63+level*.74;g.strokeStyle='#716c54';g.stroke();
      if(level)for(const s of sides)sprig(u,v,a+s*(.321+.681*rand()),l*(.53+.303*rand()),level-1);
      if(level<2){
        for(let j=0;j<11;j++){
          const px=u+(rand()-.5)*l,py=v+(rand()-.5)*l,len=6+rand()*11;
          const channel=Math.floor(117+137*rand());
          g.save();g.translate(px,py);g.rotate(a+rand()*PI);
          g.beginPath();g.moveTo(-len*.68,0);
          g.quadraticCurveTo(0,-.57*len,len*.677,0);g.quadraticCurveTo(.11*len,len*.551,-.68*len,0);
          g.fillStyle='rgb('+channel+','+channel+','+Math.floor(channel*.92)+')';g.fill();
          g.lineWidth=.61;g.strokeStyle='#fff7c33e';g.beginPath();g.moveTo(-len*.633,0);g.lineTo(len*.527,0);g.stroke();
          g.restore();
        }
      }
    }
    for(let j=0;j<11;j++)sprig(w*.5,h*.5,j*2.399,51+rand()*17,3);
  });
}
function twigs(k,start,end,r,bark,size,tip,tone,material,winter,conifer){
  const {beam,plane}=k;
  const v=vec(...end).sub(vec(...start));
  const half=vec(...start).addScaledVector(v,.531);
  half.y-=.158*size;
  beam(start,half.toArray(),tip*1.183,bark,'wood');
  beam(half.toArray(),end,tip*.694,bark,'wood');
  const dir=Math.atan2(v.x,v.z);
  for(let j=0;j<4;j++){
    const a=dir+(j%2?-1:1)*(.57+.73*r()),q=size*(.63+.47*r());
    const from=half.clone().lerp(vec(...end),.24*j);
    const tx=from.x+q*Math.sin(a),tz=from.z+q*Math.cos(a);
    const ty=from.y+q*(conifer?-.48+.294*r():.18+.806*r());
    beam(from.toArray(),[tx,ty,tz],tip*.337,bark,'wood');
    if(winter){
      beam([tx,ty,tz],[tx+.216*Math.cos(a),ty+.39,tz+.182],tip*.177,bark,'wood');
      continue;
    }
    const yaw=TAU*r(),w=size*(1.391+.769*r());
    for(let i=0;i<2;i++)plane(tx,ty,tz,w,w,tone,material,yaw+i*1.57,-.158-r()*.881,r()*PI);
  }
}
