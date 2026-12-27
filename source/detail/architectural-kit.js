// Shared architectural details. Local +Z points into the room. The registered
// studies choose their wall rhythm, structure, furniture and camera positions.
function architecturalKit(ctx){
  const {k,info,block,glazing,season,lamps}=ctx;
  const {w,d,h,door,bays,ad}=info,W=w/2,Z=d/2,B=d/bays;
  const {at,box,cyl,orb,ring,beam,curve,plane,textured,rounded,shadow}=k;
  const ivory=0xeee9da,iron=0x333433,gold=0xb78d53;
  function slab(floor=0xc2b394,key='floor',ceil=0xece9dd,wall=ivory,back=wall){
    box(0,-.127,0,w+.28,.254,d+.08,floor,key);
    if(ceil)box(0,h+.147,0,w+.23,.294,d+.28,ceil,'roof');
    if(wall){
      box(0,h/2,-Z-.11,w+.38,h+.16,.22,wall,'wall');
      for(const s of sides)box(s*(W+.11),h/2,0,.22,h+.16,d+.36,wall,'wall');
    }
    if(back){
      if(h>3.48)box(0,(h+3.48)/2,Z-.192,w,h-3.48,.112,back,'wall');
      for(const s of sides)box(s*(W+door/2+.19)/2,1.74,Z-.192,W-door/2-.19,3.48,.112,back,'wall');
    }
  }
  function sidesAt(action){
    for(const s of sides)at(s*W,0,0,-s*HALF,()=>action(s));
  }
  function ends(action){
    at(0,0,-Z,0,()=>action(-1));at(0,0,Z-.276,PI,()=>action(1));
  }
  function baysAt(n,span,action){for(let j=0;j<n;j++)action(span*((j+.5)/n-.5),span/n,j);}
  function cornice(x,y,z,len,depth,c=ivory,key='roof',s=1){
    for(const [off,a,b] of [[0,1,.066],[.067,.83,.057],[.131,.7,.083],[.198,.54,.064],[.258,.66,.056]])
      box(x,y-off*s,z+a*depth/2,len,b*s,a*depth,c,key);
  }
  function frames(x,y,z,width,height,c,thick=.051,key='wood'){
    for(const t of sides){
      box(x+t*(width-thick)*.5,y,z,thick,height,thick,c,key);
      box(x,y+t*(height-thick)*.5,z,width-1.99*thick,thick,thick,c,key);
    }
  }
  function panels(len,y,ht,n,timber,trim=timber,z=0,key='wood'){
    box(0,y+ht/2,z+.044,len,ht,.088,timber,key);
    const p=len/n;
    for(const yy of [y+.075,y+ht-.088])box(0,yy,z+.129,len,.154,.129,trim,key);
    for(let i=0;i<n;i++){
      const x=-len/2+(i+.5)*p;
      box(x,y+ht/2,z+.09,p-.144,ht-.244,.032,trim,key);
      frames(x,y+ht/2,z+.114,p-.166,ht-.265,timber,.045,key);
      frames(x,y+ht/2,z+.125,p-.235,ht-.34,trim,.038,key);
    }
    box(0,y+ht,z+.141,len,.071,.179,trim,key);
  }
  function lightCard(x,y,z,width,height,c=0xffce83,rx=0,ry=0,opacity=.21){
    const key='glow'+opacity;
    textured(key,()=>softMap(),{unlit:true,transparent:true,depthWrite:false,opacity,blending:THREE.AdditiveBlending});
    if(opacity===.21)lamps.add(k.finish(key));
    plane(x,y,z,width,height,c,key,ry,rx);
  }
  function yard(variant=0){
    const id='vista'+variant;
    textured(id,()=>treeline(info.seed,season,variant),{unlit:true});
    glazing.add(k.finish(id));return id;
  }
  function windowGrid(x,y,z,width,ht,cols,rows,frame=iron,variant=0,m=.047,day=0xffffff){
    const shade=variant==='sky'?'sky':yard(variant%3);
    plane(x,y+ht/2,z,width,ht,day,shade);
    for(let j=0;j<=cols;j++){
      const main=j===0||j===cols||j%5===0;
      box(x+width*(j/cols-.5),y+ht/2,z+.045,main?m*2:m,ht+.09,main?m*3:m*1.6,frame,'metal');
    }
    for(let j=0;j<=rows;j++)box(x,y+ht*j/rows,z+.055,width,m*(j===0||j===rows?2:1),m*1.47,frame,'metal');
    box(x,y-.041,z+.068,width+.156,.104,m*5.2,frame,'solid');
  }
  function glass(key,theme){
    const id='leaded'+theme+key;
    textured(id,()=>lancetGlass(info.seed+key,theme),{unlit:true});
    glazing.add(k.finish(id));return id;
  }
  function archPane(x,y,z,width,ht,rise,material,tint=0xffffff,pointed=true){
    const r=width/2,cut=ht-rise;
    const path=archPoints(0,cut,0,r,rise,pointed,30);
    const sh=new THREE.Shape();sh.moveTo(-r,0);
    for(const [a,b]of path)sh.lineTo(a,b);
    sh.lineTo(r,0);sh.closePath();
    const geo=new THREE.ShapeGeometry(sh),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+r)/width,uv.getY(i)/ht);
    const base=k.finish(material);
    const mat=tint===0xffffff?base:base.clone();
    if(mat!==base)mat.color.setHex(tint);
    k.raw(geo,mat,x,y,z).name=material;
  }
  function archFrame(x,y,z,width,height,rise,t,c,key='stone',pointed=true){
    for(const s of sides)box(x+s*width/2,y+(height-rise)*.5,z,2*t,height-rise,2*t,c,key);
    curve(archPoints(x,y+height-rise,z,width*.5,rise,pointed,22),t,c,key);
    box(x,y,z,width+4*t,t*1.77,2*t,c,key);
  }
  // Continuous pointed head with stone rolls, individual lights and a
  // branching tracery screen. All opening dimensions refer to clear spans.
  function greatWindow(x,y,z,width,height,n,tone='blue',stone=0xcfc3a8){
    const rise=Math.min(height*.427,width*.69),pitch=width/n;
    const border=clamp(width*.026,.068,.29);
    const m=tone==='clear'?yard(2):glass(0,tone);
    archPane(x,y,z,width,height,rise,m);
    for(let a=0;a<3;a++)archFrame(x,y,z+.063+a*.038,width+a*border*1.346,height+a*border*.81,
      rise+a*border*.81,border*(a===1?.51:.39),a===1?stone:0x938777);
    box(x,y-.065,z+.154,width+.47,.147,.371,stone,'stone');
    for(let j=0;j<n;j++){
      const dx=pitch*(j-(n-1)/2);
      const edge=Math.min(1,2*(Math.abs(dx)+pitch*.44)/width);
      const peak=height-rise+rise*Math.sqrt(Math.max(0,1-((1+edge)/2)**2))*1.1547;
      const top=n===1?height:height-rise+Math.min(rise*.45,(peak-height+rise)*.596);
      const cap=Math.min(top*.31,pitch*.92);
      if(n>1){
        archPane(x+dx,y+.009,z+.019,pitch*.952,top-.015,cap,tone==='clear'?yard(j%2):glass((j%3),tone));
        archFrame(x+dx,y,z+.095,pitch,top,cap,Math.min(.098,pitch*.066),stone);
      }
      if(tone==='clear'){
        for(let i=1;i<Math.ceil((top-cap)/.58);i++)
          box(x+dx,y+i*(top-cap)/Math.ceil((top-cap)/.58),z+.044,pitch,.026,.034,0x675f52,'metal');
      }
      for(const t of sides){
        const z1=z+.091;
        if(n>1&&peak-top>border){
          const x0=x+dx+t*pitch*.5;
          curve([[x0,y+top-cap,z1],[x0,y+top-cap*.42,z1],[x+dx+t*pitch*.39,y+top+.066,z1],
            [x+dx*.83,y+peak,z1]],border*.203,stone,'stone');
        }
      }
    }
    if(n>=3){
      const q=n>=6?3:1;
      for(let i=0;i<q;i++){
        const v=i-(q-1)/2,r=Math.min(pitch*.614,rise*.226*(v?.74:1));
        const cy=y+height-rise*(v?.602:.362),cx=x+v*width*.216;
        ring(cx,cy,z+.118,r,r*.1,stone,'stone');
        for(let j=0;j<4;j++){
          const a=j*HALF+PI/4;
          ring(cx+Math.cos(a)*r*.48,cy+Math.sin(a)*r*.48,z+.123,r*.416,r*.061,stone,'stone',0,0,0,16);
        }
      }
    }
  }
  function lantern(x,z,base,top,r=.238,length=.824,frame=iron,yaw=0){
    at(x,base,z,yaw,()=>{
      cyl(0,(top-base+length)*.5,0,.016,.016,Math.max(.02,top-base-length),frame,'metal',8);
      cyl(0,length*.5,0,r*.94,r*.94,length,0xffe1a0,'lit',8);
      for(const v of [0,.13,.895,1])cyl(0,v*length,0,r*1.106,r*1.106,r*.132,frame,'metal',8);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        cyl(r*Math.sin(a),length*.5,r*Math.cos(a),r*.057,r*.057,length,frame,'metal',6);
      }
      cyl(0,length+r*.35,0,r*.246,r*1.04,r*.615,frame,'metal',8);
      cyl(0,-r*.325,0,r*.99,r*.19,r*.618,frame,'metal',8);
      orb(0,-r*.75,0,r*.173,r*.22,r*.173,gold,'metal');
      lightCard(0,length*.43,r*1.21,6*r,2.68*length);
      lightCard(0,length*.43,-r*1.21,6*r,2.68*length,0xffbf68,0,PI);
    });
  }
  function railing(len,y,z,c=iron,glassWall=false,thin=false){
    const n=Math.ceil(len/(thin?1.8:1.25));
    box(0,y+1.081,z,len,.058,.065,c,'metal');
    if(glassWall)box(0,y+.524,z,len,1.041,.036,0xbcd7dd,'glass');
    for(let i=0;i<=n;i++)box(len*(i/n-.5),y+.541,z,.047,1.08,.047,c,'metal');
    for(const v of glassWall?[.096]:thin?[.268,.55,.823]:[.15,.31,.47,.63,.79,.94])
      box(0,y+v,z,len,.024,.036,c,'metal');
  }
  function wing(x,z,yaw=0,c=0x24555d,scale=1){
    const s=scale;
    at(x,0,z,yaw,()=>{
      shadow(0,0,1.62*s,1.45*s);
      for(const l of sides)for(const i of sides)box(l*.34*s,.124,i*.297*s,.074,.228,.074,0x463228,'wood');
      rounded(0,.26,0,.92*s,.285,.84*s,c);
      rounded(0,.422,.069*s,.67*s,.176,.735*s,c);
      rounded(0,.654,-.321*s,.872*s,.86,.195,c,'fabric',.18,0,-.126);
      for(const a of sides){
        rounded(a*.386*s,.48,.017*s,.157*s,.406,.814*s,c);
        rounded(a*.383*s,.74,-.271*s,.135*s,.539,.39*s,c,'fabric',.21,-a*.187,-.102);
        box(a*.38*s,.427,.416*s,.024,.175,.031,0xac8c54,'metal');
      }
      for(const a of [-1,0,1])for(const y of [.675,.852])orb(.208*a*s,y,-.215*s-(y-.69)*.145,.023,.023,.023,c,'fabric');
    });
    block(x,z,.927*s,.89*s,yaw);
  }
  function simpleDeck(name,y,zones,targets){
    const free=(x,z,p=.288)=>zones.some(([a,b,bw,bd])=>Math.abs(x-a)<=bw/2-p&&Math.abs(z-b)<=bd/2-p);
    const stops=targets.map(([label,x,z,tx,ty,tz])=>({label,x,z,yaw:Math.atan2(tx-x,z-tz),
      pitch:Math.atan2(ty-y-1.61,Math.max(.1,Math.hypot(tx-x,tz-z)))}));
    if(stops.some(p=>!free(p.x,p.z)))throw Error('Check walking deck '+name);
    (ctx.upper??=[]).push({name,y,zones,stops,free});
  }
  function views(a,b,c,e,f){
    ctx.views=[a,b,c,e||[info.annex,0,Z+ad-.99,0,1.91,Z-.73],f||['回望',0,-Z*.59,0,Math.min(3.25,h*.4),Z]];
  }
  return {W,Z,B,slab,baysAt,sidesAt,ends,panels,frames,cornice,lightCard,yard,windowGrid,glass,
    archFrame,archPane,greatWindow,lantern,railing,wing,simpleDeck,views};
}
