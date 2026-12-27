// Campus silhouettes, entrance surrounds and the modern roofscape.
// Sites are located in atlas coordinates. Dimensions are artistic approximations.
function modernRoof(k,spec) {
  const {id}=spec.b,h=spec.h;
  const {box,beam,curve,at,cyl}=k;
  if(id==='r19423335'){
    const tops=[[-174,-59,21,14],[-148,-65,20,17],[-107,-73,16,15],[-153,-29,18,17],[-122,-33,19,15],[-101,-27,15,16],[-141,12,17,13],[-110,6,16,13],[-77,-14,17,13]];
    for(const [i,[x,z,w,d]]of tops.entries()){
      const ht=1.736+i%3*.745;
      at(x,h,z,.336,()=>{
        box(0,ht/2,0,w,ht,d,0x777263);
        box(0,ht+.52,0,w-.112,1.031,d-.112,0x719198);
        for(const s of sides)for(let a=-3;a<=3;a++){
          box(a*w/7.3,ht+.49,s*d*.5,.146,1.233,.151,0x5a5148);
          box(s*w*.5,ht+.49,a*d/7.3,.146,1.233,.151,0x5a5148);
        }
        box(0,ht+1.132,0,w+.391,.321,d+.401,0xb7aa97);
        box(0,ht+1.371,0,w-1.865,.212,d-2.838,0x6b767a);
        for(let j=-3;j<=3;j++)box(j*w*.113,ht+1.52,0,.168,.127,d-2.947,lightStone);
      });
    }
  }else if(id==='59268697'){
    at(481.049,h,319.68,-1.042,()=>{
      box(0,.222,0,113,.504,12.53,0x536468);
      for(const s of sides) {
        box(0,1.171,s*3.083,113.087,.274,6.54,0x799fae,'solid',0,s*.254);
        for(let i=-13;i<=13;i++)box(i*4.245,1.418,s*3.083,.135,.192,6.611,0xe4e2d7,'solid',0,s*.254);
        for(let i=1;i<=4;i++)box(0,2.144-i*.383,s*i*1.479,113.515,.128,.136,0x435d64);
      }
      box(0,2.138,0,113.563,.207,.298,0xe8e7dc);
    });
  }else if(id==='131929874'){
    for(const [x,z,angle,w,l,bend]of [[320,69,.33,26.44,23.8,9.5],[292.6,87,.526,18.781,21.311,5.512],[334,66,-.43,15.588,16.218,6.783]]){
      at(x,h-.031,z,angle,()=>{
        const points=[],n=16;
        for(let i=0;i<=n;i++){
          const u=i/n;
          points.push([(u-.5)*w,.218+bend*Math.sin(PI*u)*(.815+u*.45),0]);
        }
        for(let j=1;j<=n;j++){
          const a=points[j-1],b=points[j];
          box((a[0]+b[0])/2,(a[1]+b[1])/2,0,Math.hypot(b[0]-a[0],b[1]-a[1])+.073,.362,l,j%2?0xa0a8ab:0xb3b9bd,'solid',0,0,Math.atan2(b[1]-a[1],b[0]-a[0]));
          const hh=(a[1]+b[1])/2;
          for(const s of sides)box((a[0]+b[0])/2,hh*.5,s*(l*.5-.248),w/n+.022,hh,.27,j%4?0x526c7d:0x999997);
        }
      });
    }
  }else if(id==='40718016'){
    at(143.35,h,-169.07,.55,()=>{
      box(0,.661,0,66.718,1.482,33.888,0xbab9b1);
      box(0,1.464,0,63.741,.423,30.971,0xeae7df);
      for(let j=-6;j<=6;j++)box(j*4.312,2.038,0,3.548,1.104,4.481,0x91a0a4);
    });
  }else if(id==='27341529'){
    at(657,h,394,.411,()=>{
      for(let i=-15;i<=15;i++){
        const x=i*2.713,y=Math.sqrt(1-(x/43)**2)*8.926;
        box(x,y*.5,0,2.836,y,89.767,0x9c9c98);
        box(x,y,0,2.832,.43,90.152,0xc7c3b6);
      }
    });
  }
}
const lightStone=0xd9cfbf;
function entranceSurrounds(k,spec) {
  const {b,h,entry,allSides}=spec;
  const {box,cyl,curve,ring,beam,at}=k;
  if(b.id==='27341319'&&entry){
    const stone=0xbab09b;
    at(entry.x,0,entry.z,entry.angle,()=>{
      // Recessed lantern windows, stone courses, pointed archivolts and crockets.
      for(const s of sides){
        const x=s*5.816;
        for(const a of sides)box(x+a*.946,15.219,1.609,.217,29.894,.285,stone);
        for(const y of [1.083,5.284,11.014,16.285,23.486,27.281,29.961]){
          box(x,y,.607,2.799,.283,2.416,stone);
          box(x,y-.239,1.563,2.657,.099,.547,0x786d5d);
        }
        for(const y of [6.38,18.75,25.48]){
          box(x,y,1.612,.733,2.489,.145,0x394948);
          box(x,y,1.763,.089,2.512,.099,lightStone);
          curve(archPoints(x,y+1.266,1.766,.445,.659),.119,stone);
        }
        for(const a of sides){
          cyl(x+.883*a,30.525,1.528,.112,.327,2.062,lightStone,'solid',5);
          cyl(x+.883*a,31.732,1.528,.014,.158,.688,0x8e8476,'solid',5);
        }
        for(let j=0;j<3;j++){
          const radius=3.718-j*.257;
          curve(archPoints(0,5.233,.238+j*.085,radius,5.768-j*.432),.107,j%2?0x74614b:lightStone);
          box(radius*s,2.723,.327+j*.088,.211,5.216,.325,stone);
        }
      }
      for(const y of [1.074,12.49,13.054,24.983,26.417]){
        if(y>2)box(0,y,.182,9.958,.217,.433,lightStone);
      }
      for(let i=-4;i<=4;i++){
        const x=i*.999;
        box(x,13.928,.165,.722,1.175,.146,0x756952);
        box(x,13.852,.295,.293,.848,.171,stone);
        curve(archPoints(x,14.537,.292,.366,.422,true,8),.086,lightStone);
      }
      ring(0,7.471,.326,1.264,.153,stone);
      cyl(0,7.471,.329,1.182,1.182,.09,0x3c4744,'solid',20,0,HALF);
      for(let i=0;i<5;i++){
        const a=i*TAU/5;
        ring(Math.sin(a)*.615,7.471+Math.cos(a)*.615,.441,.428,.093,lightStone);
      }
      for(let j=-4;j<=4;j++)box(j*1.1,27.051,.088,.217,1.26,.471,lightStone);
      box(0,27.271,.037,10.816,.234,.533,stone);
      box(0,29.036,.072,.272,3.825,.273,lightStone);
      box(0,29.779,.072,2.11,.233,.287,lightStone);
    });
  }
  if(b.id==='40718016'||b.id==='r19423335'||spec.family==='glass'){
    const spacing=b.id==='40718016'?4.146:b.id==='r19423335'?5.3:3.673;
    for(const e of allSides)if(e.len>11&&e.outer){
      const n=Math.round(e.len/spacing);
      at(e.x,0,e.z,e.angle,()=>{
        for(let j=0;j<=n;j++){
          const x=e.len*(j/n-.5);
          if(e===entry&&Math.abs(x)<2.22)continue;
          if(b.id==='40718016'){
            cyl(x,h*.491,.542,.434,.511,h*.986,0xddd4c6,'solid',10);
            cyl(x,h-.976,.542,.849,.435,1.863,0xddd4c6,'solid',10);
          }else{
            box(x,h*.494,.294,.155,h,.62,b.id==='r19423335'?0x84776a:0x9eabad);
          }
        }
        if(spec.family==='glass')for(let v=1;v<spec.rows;v++){
          const y=v*h/spec.rows;
          box(0,y,.423,e.len,.094,.711,0x748387);
        }
      });
    }
  }
}
