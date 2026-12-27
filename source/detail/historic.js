function vaultedNave(ctx) {
  const {k,info,arch,f,block,wood,dark,glazing}=ctx;
  const {box,orb,ring,beam,cyl,curve,plane,shadow,textured}=k;
  const {w,d,h,bays}=info,step=d/bays,r=w*.29,base=h*.632,rise=h-base-.18,end=-d/2;
  const stone=0xc6b79f,edge=0xe0cfac;
  const profile=t=>Math.sqrt(Math.max(0,1-((1+Math.abs(t))*.5)**2))*1.15470054;
  // Cross two pointed barrel vaults in each bay. The diagonal stone ribs
  // follow their intersections all the way to the keystone.
  const data=[],position=(x,z,center)=>[x*r,base+rise*profile(Math.min(Math.abs(x),Math.abs(z))),center+z*step*.5];
  for(let i=0;i<bays;i++){
    const a=end+i*step,center=a+step*.5;
    const n=12;
    for(let j=-n;j<n;j++)for(let q=-n;q<n;q++){
      const A=position(j/n,q/n,center),B=position((j+1)/n,q/n,center),C=position((j+1)/n,(q+1)/n,center),D=position(j/n,(q+1)/n,center);
      data.push(...A,...B,...C,...A,...C,...D);
    }
    for(const s of sides){
      const path=[];
      for(let u=-n;u<=n;u++)path.push(position(u/n,s*u/n,center));
      curve(path,.113,edge,'stone');
      const x=r*s;
      // Close the lunette on the outside of the two intersecting vaults.
      box(x+s*.111,(h+base)/2,center,.265,h-base+.088,step+.02,stone,'stone');
      k.at(x-s*.074,base,center,-s*HALF,()=>{
        curve(archPoints(0,0,.018,step*.5,rise),.095,edge,'stone');
        arch.windowPanel(0,.29,.037,step*.465,rise*.646,true,i,true);
      });
      k.at(x,0,center,HALF,()=>{
        const y=h*.329,dy=step*.58;
        spandrel(k,0,y,0,step*.5,dy,base+.25,stone,true,.36);
        for(const v of sides){
          curve(archPoints(0,y,.191*v,step*.5,dy),.152,edge,'stone');
          curve(archPoints(0,y,.231*v,step*.467,dy*.951),.083,0x8f826c,'stone');
        }
        if(s<0)arch.windowPanel(0,base-1.96,.192,step*.544,1.739,true,i,true);
        else k.at(0,0,0,PI,()=>arch.windowPanel(0,base-1.96,.192,step*.544,1.739,true,i,true));
      });
      box((w/2+r)*.5*s,base+.073,center,w/2-r+.132,.237,step+.043,stone,'roof');
      box(x,base-.207,center,.69,.23,step,edge,'stone');
      box(x,base-2.23,center,.54,.173,step,edge,'stone');
      if(i<bays-1)arch.column(x,a+step,base,.355);
      if(i%2===1)arch.chandelier(x*.66,center,base*.563,.55,base+.1,8);
    }
    curve(archPoints(0,base,a+.097,r,rise),.144,edge,'stone');
    orb(0,h-.245,center,.268,.261,.268,brass,'metal');
    if(i>0&&i%2===0)arch.chandelier(0,center,base*.807,.831,h-.2);
  }
  curve(archPoints(0,base,d/2-.13,r,rise),.15,edge,'stone');
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(data,3));geo.computeVertexNormals();
  box(0,h+.12,0,w,.12,d+.04,stone,'roof');
  k.raw(geo,new THREE.MeshStandardMaterial({color:0xc9b799,roughness:.89,side:THREE.DoubleSide}));
  // East wall: three lancets, a rose light with radial tracery, flanking pipe ranks.
  const rose=textured('rose',()=>glassMap(info.seed,true),{unlit:true});
  glazing.add(k.finish(rose));
  const R=r*.443,Y=h*.681;
  k.raw(new THREE.CircleGeometry(R,80),k.finish(rose),0,Y,end+.377);
  for(const [a,t]of [[1.117,.145],[1.043,.059],[1,.071],[.399,.038]])ring(0,Y,end+.384,R*a,t,edge,'stone');
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    beam([.405*R*Math.sin(a),Y+.405*R*Math.cos(a),end+.421],[R*Math.sin(a),Y+R*Math.cos(a),end+.421],.035,edge,'stone');
  }
  for(let i=-1;i<=1;i++)arch.windowPanel(i*r*.396,2.11,end+.316,r*.349,5.671-Math.abs(i)*.633,true,1+i,true);
  for(const s of sides){
    const x=(r-.92)*s;
    box(x,4.4,end+.362,1.64,8.8,.62,dark,'wood');
    for(let j=0;j<10;j++){
      const px=x+s*(j-4.5)*.154,hh=2.5+j*.387;
      cyl(px,2.331+hh/2,end+.722,.067,.067,hh,0xc3a367,'metal');
      cyl(px,2.59,end+.722,.078,.078,.115,bronze,'metal');
      cyl(px,2.29+hh,end+.722,.078,.078,.107,brass,'metal');
    }
    for(const y of [2.06,4.483,8.599])box(x,y,end+.696,1.806,.147,.274,wood,'wood');
  }
  const rows=Math.max(8,Math.round((d-13)/1.27));
  const start=end+8.6;
  for(const s of sides)for(let i=0;i<rows;i++){
    const z=start+i*1.27,xx=r*.528*s,ww=r*.618;
    shadow(xx,z,ww*1.55,1.38);
    box(xx,.433,z,ww,.094,.476,wood,'wood');
    box(xx,.623,z+.226,ww,.598,.076,dark,'wood',0,.094);
    box(xx,.915,z+.252,ww+.094,.086,.138,wood,'wood');
    box(xx,.684,z+.31,ww-.11,.058,.139,wood,'wood');
    if(i%3!==0)f.book(xx+s*.6,.716,z+.318,.046);
    for(const v of sides){
      box(xx+ww*v*.5,.49,z,.13,.944,.574,wood,'wood');
      orb(xx+ww*v*.5,1.003,z+.2,.103,.153,.109,wood,'wood');
    }
    block(xx,z,ww+.179,.786);
  }
  f.carpet(0,-.176,1.942,d-2.47,'#722c29');
  box(0,.071,end+3.276,6.8,.142,4.41,0xc6b79e,'marble');
  box(0,.691,end+3.12,2.94,1.13,1.02,0xe1d6c4,'marble');
  box(0,1.292,end+3.12,3.247,.12,1.245,linen,'marble');
  for(const s of sides){f.candle(s*1.26,1.353,end+3.073);f.plant(s*2.56,end+3.116,1.46,true,.144,false);}
  box(0,2.08,end+2.11,.074,1.42,.068,brass,'metal');
  box(0,2.344,end+2.11,.759,.078,.068,brass,'metal');
  block(0,end+3.302,6.824,4.431);
}
function rotunda(ctx){
  const {k,info,f,arch,glazing}=ctx,{box,beam,ring}=k,{w,h,d}=info;
  const r=w*.494,side=2*r*Math.tan(PI/8);
  const dome=k.textured('dome',()=>glassMap(info.seed,true),{unlit:true});
  glazing.add(k.finish(dome));
  k.raw(new THREE.CircleGeometry(r*.77,8,PI/8),k.finish(dome),0,h+.162,0,0,HALF);
  for(const s of [.33,.52,.771,1]) ring(0,h+.03,0,r*s,.089,brass,'metal',0,HALF,0,8);
  for(let i=0;i<8;i++){
    const a=i*PI/4,x=Math.sin(a)*r,z=Math.cos(a)*r;
    k.at(x,0,z,PI+a,()=>{
      if(i%2===1){
        box(0,h*.5,-.041,side+.185,h,.178,0xd3b992,'wall');
        arch.windowPanel(0,4.64,.093,side*.587,3.56,true,i,true);
        for(const s of sides)f.shelf(s*side*.229,.352,side*.439,2.773,0,0,false);
      }
      box(0,3.626,.733,side,.294,1.533,0x583523,'wood');
      box(0,4.484,1.414,side*.856,.092,.142,brass,'metal');
      for(let j=-11;j<=11;j++)box(j*side*.037,4.063,1.417,.038,.784,.037,0x483323,'metal');
      beam([0,h,0],[0,h,r],.112,0x69412c,'wood');
      box(0,h-.05,r*.105,side+.2,.31,r*.451,0x80583b,'wood');
      for(const s of sides)beam([s*side*.5,h,0],[0,h,r],.065,brass,'metal');
    });
    if(i%2===1)ctx.block(x,z,side+.06,1.34,PI+a);
    const b=a+PI/8;
    arch.column(Math.sin(b)*r*.861,Math.cos(b)*r*.861,3.54,.155,false);
  }
  // Hidden corner walls and the roof close the cuts behind the octagon.
  box(0,h+.4,0,w+.1,.29,d+.1,0x654533,'roof');
  arch.windowPanel(0,4.78,-d*.5+.271,4.324,3.399,true,2,true);
  f.plaque(0,2.74,-d*.5+.261,2.543,'CHANCELLOR GREEN','1873');
  arch.chandelier(0,0,5.71,1.296,h+.14,12);
  f.carpet(0,0,5.648,6.02,'#29504a');
  for(const s of sides){
    f.table(s*3.355,0,1.32,3.533);
    f.couch(s*2.333,-4.516,2.497,0,0x525d56);
    f.plant(s*4.3,4.65,1.65);
  }
}
function readingHall(ctx) {
  const {info,k,f,arch,block,dark,wood}=ctx,{box,beam}=k;
  const {w,h,d,bays,modern}=info,step=d/bays;
  for(const s of sides){
    // Bookshelves alternating with deep window seats and a gallery balustrade.
    for(let i=0;i<bays;i++){
      const z=-d*.5+step*(i+.5);
      const bw=step*.798;
      if(i%2===0)f.shelf(s*(w/2-.481),z,bw,modern?2.665:3.094,-s*HALF);
      else f.couch(s*(w/2-.882),z,bw*.748,-s*HALF);
      if(!modern){
        box(s*(w/2-.896),3.693,z,1.902,.242,step+.02,dark,'wood');
        box(s*(w/2-1.811),3.731,z,.134,.088,step,brass,'metal');
        const cut=i===bays-1?2:0;
        box(s*(w/2-1.742),4.814,z-cut/2,.13,.111,step-cut,wood,'wood');
        for(let j=0;j<19;j++)box(s*(w/2-1.742),4.297,z-cut/2+(step-cut)*((j+.5)/19-.5),.054,.968,.051,dark,'wood');
        if(i<bays-1)arch.column(s*(w/2-1.68),z+step/2,3.564,.142,false);
      }
      if(i===bays-1){
        const xx=s*(w/2-.872),zz=z-.36;
        for(const b of sides)beam([xx-s*.794,.028,zz+b*.31],[xx,2.829,zz+b*.31],.042,wood,'wood');
        for(let j=1;j<=9;j++)box(xx-s*(.794-j*.078),.282*j,zz,.116,.063,.71,wood,'wood');
        block(xx-s*.416,zz,.962,.748);
      }
    }
    for(let j=0;j<2;j++)f.table(s*w*.181,d*(j-.5)*.33,1.414,d*.266,'study');
    const tw=w*.293;
    f.shelf(s*(w*.312),-d/2+.486,tw,modern?2.591:3.231);
    f.plant(s*w*.152,-d/2+1.133,1.772);
    if(!modern)f.picture(s*w*.298,5.611,-d/2+.291,2.274,2.775,s+2);
    for(let j=0;j<3;j++)arch.chandelier(s*w*.181,(j-1)*d*.301,modern?3.971:4.814,.886,h,8);
  }
  f.carpet(0,.423,Math.min(w*.153,2.232),d*.825,modern?'#2a4e4a':'#774233');
  arch.windowPanel(0,1.638,-d/2+.287,w*.21,h-2.534,false,3,!modern);
  f.plaque(0,1.203,-d/2+.38,1.837,'READING ROOM','PRINCETON');
}
function councilRoom(ctx) {
  const {info,k,f,arch,block,wood,dark,accent}=ctx,{box,orb,shadow}=k;
  const {w,d,h,bays}=info;
  const x0=w*.112,end=-d/2,debate=info.type==='debate';
  for(const s of sides){
    const rows=debate?2:3;
    for(let j=0;j<rows;j++){
      const x=(x0+j*.959+.539)*s,hh=j*.151;
      const n=debate?2:3,len=d*.629/n;
      for(let i=0;i<n;i++){
        const z=(i-(n-1)/2)*len+.467;
        if(j)box(x,hh/2,z,.96,hh,len,dark,'wood');
        shadow(x,z,1.627,len*1.51);
        box(x,.272+hh,z,.529,.531,len-.276,dark,'wood');
        box(x,.532+hh,z,.56,.102,len-.246,accent,'fabric');
        box(x+.277*s,.73+hh,z,.1,.514,len-.202,wood,'wood');
        box(x+.196*s,.793+hh,z,.098,.356,len-.29,accent,'fabric');
        box(x+.279*s,1.024+hh,z,.182,.082,len-.167,wood,'wood');
        for(const v of sides)box(x,.533+hh,z+v*(len-.248)/2,.684,.797,.115,wood,'wood');
      }
    }
    for(let j=0;j<bays;j++){
      const z=d*((j+.5)/bays-.5);
      if((s>0?j:bays-1-j)%2===1)f.picture(s*(w*.5-.23),2.91,z,1.533,2.436,3+j+s,'landscape',-s*HALF);
    }
    block((x0+rows*.5+.05)*s,.467,rows+.099,d*.63);
    f.picture(w*.281*s,3.65,end+.241,1.931,2.774,s+1);
    f.plant(s*w*.397,end+1.582,1.93);
    {
      const x=s*(w*.5-.347);
      box(x,h*.366,end+.183,.235,h*.732,.255,wood,'wood');
      for(let j=1;j<4;j++)box(x-s*j*.26,h*.622,end+.172,.193,1.77,.184,dark,'wood');
    }
  }
  f.picture(0,h*.611,end+.272,2.893,3.014,3,debate?'art':'nassau');
  f.plaque(0,2.356,end+.29,2.458,debate?'DEBATE HALL':'FACULTY ROOM',ctx.signName);
  box(0,.58,end+2.496,.892,1.156,.632,dark,'wood');
  box(0,.676,end+2.827,.712,.865,.045,wood,'wood');
  box(0,1.217,end+2.496,1.123,.104,.819,wood,'wood',0,.123);
  orb(0,.752,end+2.883,.147,.147,.026,brass,'metal');
  block(0,end+2.482,1.162,.872);
  f.carpet(0,.22,2.496,d*.838);
  for(let i=-1;i<=1;i++)arch.chandelier(0,d*.287*i,h*.62,.934,h,10);
}
