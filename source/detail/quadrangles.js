// Selected exterior details use the same measured footprint edges as the
// window layer. Only the already modelled arcade paths determine openings.
function outerFinishes(mat,key){
  const scan={
    limestone:['chalk',3.02,1.52,.031],rubble:['ashlar',2.82,1.621,.054],
    granite:['sandstone',3.1,1.94,.037],wood:['walnut',1.85,.61,.004],
    roofSlate:['chalk',1.87,1.117,.017],render:['plaster',1.9,1.08,.007],
    brownstone:['sandstone',2.741,1.75,.037]
  }[key];
  if(!scan)return;
  mat.userData.scan=scan;
  localShader(mat,'detail trim '+key,`
    float contact=mix(.63,1.,smoothstep(.1,1.31,wp.y));
    diffuseColor.rgb*=contact*(.91+.181*atlasNoise(surf*12.));`);
}
function facadeLight(k,x,y,z,width,height,trim,panes=3,pointed=true){
  const {box,curve}=k;
  const module=width/panes,cap=pointed?module*.706:.12;
  box(x,y+height/2,z,width+.143,height+.193,.112,trim,'limestone');
  box(x,y+height/2,z+.065,width-.041,height-.043,.035,0x2b383e);
  for(let i=0;i<panes;i++){
    const u=x+width*((i+.5)/panes-.5);
    box(u,y+height*.453,z+.107,module-.077,height*.846,.038,0x526269);
    if(pointed)curve(archPoints(u,y+height-cap,z+.171,module*.49,cap,true,10),.048,trim,'limestone');
    for(let j=1;j<=3;j++)box(u,y+height*j*.217,z+.133,module,.04,.048,0x3b4443);
    box(u,y+height*.431,z+.132,.038,height*.808,.041,0x344042);
  }
  for(let j=0;j<=panes;j++)box(x+width*(j/panes-.5),y+height*.5,z+.162,.098,height,.182,trim,'limestone');
  for(const v of [y-.096,y+height+.096])box(x,v,z+.132,width+.421,.162,.339,trim,'limestone');
}
function centralClock(k,x,y,z,r,light){
  const id=k.textured('Blair clock',()=>canvasMap(512,512,g=>{
    g.fillStyle='#4c4840';g.fillRect(0,0,512,512);g.translate(256,256);
    g.fillStyle='#d5ccb2';roundPath(g,0,0,237);g.fill();
    g.fillStyle='#302b25';
    for(let j=0;j<60;j++){
      g.fillRect(-3,-226,6,j%5?13:26);
      if(j%5===0){
        g.font='bold 42px Georgia';g.textAlign='center';g.textBaseline='middle';
        g.fillText(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][(j/5)%12|0],0,-166);
      }
      g.rotate(TAU/60);
    }
    g.rotate(-1.035);g.fillRect(-10,-128,20,164);g.rotate(1.923);g.fillRect(-6,-186,12,214);
  }));
  k.cyl(x,y,z,r*1.278,r*1.278,.281,light,'limestone',32,0,HALF);
  k.raw(new THREE.CircleGeometry(r,48),k.finish(id),x,y,z+.157);
  k.ring(x,y,z+.183,r*1.049,.097,0x6c6455,'metal');
  k.orb(x,y,z+.277,.087,.087,.078,0x423e31,'metal');
}
function campusGateheads(k){
  const {at,box,cyl,curve,beam}=k;
  for(const [i,g]of ARCADES.entries()){
    const blair=i===0,pyne=i===2||i===3,holder=i===4;
    const {x,z,r,wall,rise,len,angle}=g;
    const half=blair?5.145:pyne?4.277:3.727,profile=blair?23.75:pyne?22.35:holder?16.04:15.77;
    const c=pyne?0x986553:blair?0x8c8271:0x998875,t=pyne?0xb57962:0xdbcdb1,m=pyne?'brownstone':'rubble';
    const crown=wall+rise+.606,D=len*.5+.811;
    at(x,0,z,angle,()=>{
      if(blair||pyne)box(0,(profile+crown)/2,0,half*2,profile-crown,len+.888,c,m);
      for(const face of sides)at(0,0,face*D,face<0?PI:0,()=>{
        const high=blair||pyne;
        if(high)box(0,(profile+crown)/2,-.303,half*2+.379,profile-crown,.729,c,m);
        else box(0,crown+2.957,-.123,half*2+.07,5.921,.504,c,m);
        for(const s of sides){
          const u=(half+r+.26)*.5*s;
          box(u,crown*.5,-.016,half-r-.097,crown,.639,c,m);
          box(s*(r+.499),wall*.487,.344,.272,wall-.135,.527,t,'limestone');
          for(let j=0;j<3;j++){
            const cx=s*(r+.339+.213*j);
            cyl(cx,wall/2,.524,.085,.09,wall,t,'limestone',8);
            box(cx,.465,.471,.261,.342,.279,t,'limestone');
          }
          box(s*(r+.473),wall-.082,.454,1.132,.244,.453,t,'limestone');
        }
        for(let j=0;j<3;j++)curve(archPoints(0,wall-.057,.379+j*.081,r+.185+j*.207,rise+.135+j*.218,true,24),.117,j===1?c:t,'limestone');
        for(let j=-2;j<=2;j++){
          const yy=crown+1.177;
          box(j*1.241,yy,.211,1.043,1.219,.173,t,'limestone');
          box(j*1.241,yy,.316,.827,1.007,.101,c,m);
          k.ring(j*1.241,yy,.409,.316,.063,t,'limestone',0,0,0,12);
          for(let q=0;q<4;q++)k.ring(j*1.241+.164*Math.sin(q*HALF),yy+.164*Math.cos(q*HALF),.443,.127,.041,t,'limestone',0,0,0,10);
        }
        for(const yy of [crown+.473,crown+1.873])box(0,yy,.261,half*2+.539,.24,.687,t,'limestone');
        if(blair){
          for(const s of sides){
            const ux=s*half;
            // Paired octagonal stair turrets, slit windows and banded parapets.
            cyl(ux,12.611,.172,1.463,1.544,25.221,c,m,8,PI/8);
            for(const yy of [.573,4.549,9.441,14.291,19.581,24.012,25.146]){
              cyl(ux,yy,.175,1.559,1.632,.257,t,'limestone',8,PI/8);
            }
            for(let j=0;j<8;j++)at(ux,0,.175,j*PI/4,()=>{
              box(.529,12.773,1.377,.123,24.257,.161,t,'limestone');
              box(0,25.67,1.244,.628,1.136,.411,c,m);
              box(0,26.267,1.254,.687,.164,.511,t,'limestone');
              if(j%2===0)for(const y of [2.423,6.577,11.677,16.731,21.422]){
                box(0,y,1.439,.343,1.494,.124,0x25282a);
                box(0,y-.808,1.502,.599,.093,.242,t,'limestone');
              }
            });
            for(const y of [10.074,16.128])facadeLight(k,s*2.536,y,.19,1.704,2.938,t);
          }
          for(let j=-1;j<=1;j++){
            box(j*.604,11.597,.278,.447,3.076,.39,t,'limestone');
            curve(archPoints(j*.604,12.848,.488,.281,.696,true,8),.071,t,'limestone');
            cyl(j*.604,13.797,.393,.028,.254,.771,t,'limestone',5);
          }
          centralClock(k,0,17.596,.327,1.013,t);
          for(let j=-4;j<=4;j++)facadeLight(k,j*.814,20.612,.194,.456,.682,t,1);
        }else{
          const y=crown+2.311;
          facadeLight(k,0,y,.14,Math.min(4.299,half*1.21),2.831,t,5);
          if(pyne){
            box(0,12.572,.292,2*half+.396,.244,.732,t,m);
            for(const yy of [13.192,16.873])facadeLight(k,0,yy,.154,5.971,3.236,t,6);
            for(const s of sides)box(s*(half-.13),14.339,.19,.417,15.187,.439,t,m);
          }
        }
        if(high){
          for(const y of [profile-1.34,profile-.898,profile-.127])box(0,y,.197,2*half+.594,.221,.754,t,'limestone');
          for(let j=-4;j<=4;j++){
            const u=j*half/4.44;
            box(u,profile+.462,.105,.573,1.027,.693,c,m);
            box(u,profile+.988,.126,.682,.132,.776,t,'limestone');
          }
        }
      });
    });
  }
}
function chapelWest(k){
  const {at,box,ring,cyl,beam,curve}=k;
  const light=0xd4c7ae,dark=0x887f72,base=12.994,w=7.546;
  // The high front is a single pointed opening. Stone bars stand proud
  // of a dark leaded screen so the daylight facade does not glow like a lamp.
  const h=11.962,rise=5.109,throat=base+h-rise,shift=.553;
  const sh=new THREE.Shape();sh.moveTo(-w/2,base);
  for(const [x,y]of archPoints(0,throat,0,w/2,rise,true,36))sh.lineTo(x,y);
  sh.lineTo(w/2,base);sh.closePath();
  const geo=new THREE.ShapeGeometry(sh),uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,(uv.getX(j)+w*.5)/w,(uv.getY(j)-base)/h);
  const pane=k.define('west tracery',new THREE.MeshStandardMaterial({map:lancetGlass(118,'blue'),color:0x807f7d,roughness:.266,metalness:.163}));
  k.raw(geo,pane,0,0,shift);
  for(let j=0;j<4;j++){
    const offset=.151*j,s=shift+.049*j;
    curve(archPoints(0,throat,s,w*.5+offset,rise+offset,true,28),j%2?.081:.096,j%2?dark:light,'limestone');
    for(const t of sides)box(t*(w*.5+offset),(throat+base)*.5,s,.157,throat-base,.164,j%2?dark:light,'limestone');
  }
  for(let j=-3;j<=3;j++){
    const u=w*j/7,cap=throat+.658+1.747*(1-Math.abs(j/3));
    curve(archPoints(u,cap-1.125,shift+.149,w/14,1.131,true,14),.061,light,'limestone');
    for(const s of sides){
      const x=u+s*w/14;
      box(x,(cap+base-1.125)*.5,shift+.144,.101,cap-base-1.125,.137,light,'limestone');
      beam([x,cap-1.129,shift+.146],[u*.912+s*.16,cap+.395,shift+.178],.06,light,'limestone');
    }
    for(let i=0;i<6;i++)box(u,base+.845+i*.921,shift+.097,w/7,.033,.066,0x837866,'metal');
  }
  for(let j=-1;j<=1;j++){
    const x=j*1.817,y=j?21.567:23.238,r=j?.778:.984;
    ring(x,y,.719,r,.117,light,'limestone');
    for(let t=0;t<4;t++)ring(x+r*.439*Math.cos(t*HALF),y+r*.439*Math.sin(t*HALF),.736,r*.439,.056,light,'limestone',0,0,0,16);
  }
  box(0,base-.112,.523,w+.723,.229,.674,light,'limestone');
  for(let j=-4;j<=4;j++){
    const x=1.073*j;
    box(x,26.929,.527,1.12,.338,.592,light,'limestone');
    for(const s of sides)cyl(x+s*.446,27.492,.574,.071,.079,1.242,light,'limestone',7);
    curve(archPoints(x,27.519,.569,.448,.678,true,10),.081,light,'limestone');
    cyl(x,28.433,.585,.037,.179,.691,light,'limestone',5);
  }
  box(0,28.147,.526,10.529,.194,.722,light,'limestone');
  // Stone-capped portals and narrow iron-strapped wooden leaves.
  for(const s of sides){
    box(.774*s,2.163,.53,1.514,3.481,.196,0x463126,'wood');
    for(let q=0;q<6;q++)box(.774*s+.242*(q-2.5),2.186,.648,.216,3.283,.07,q%2?0x61402d:0x573b2c,'wood');
    for(const y of [1.161,2.627,3.612]){
      box(.8*s,y,.721,1.223,.059,.047,0x2a2928,'metal');
      ring(.406*s,y,.739,.111,.021,0x3c3934,'metal');
    }
    ring(.258*s,1.719,.737,.129,.026,0xb09963,'metal');
    for(let q=0;q<4;q++)cyl(s*(1.759+.414*q),2.532,.621-.054*q,.121,.119,4.376,light,'limestone',10);
  }
  // Faceted stone mouldings over the door.
  for(let j=0;j<4;j++)curve(archPoints(0,4.653,.633-.046*j,1.753+.419*j,1.617+.786*j,true,22),.103,j%2?light:dark,'limestone');
}
