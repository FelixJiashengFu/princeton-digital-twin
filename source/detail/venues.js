function grandPiano(k,x,y,z,angle){
  const {box,cyl,orb,beam}=k;
  k.at(x,y,z,angle,()=>{
    box(0,.819,0,1.661,.367,1.217,0x19191c,'metal');
    cyl(0,.821,-.622,.801,.801,.366,0x19191c,'metal',32);
    for(const [x,z]of [[-.696,.404],[.696,.404],[0,-1.212]]){
      cyl(x,.373,z,.081,.044,.747,0x19191b,'metal');
      orb(x,.05,z,.082,.072,.081,brass,'metal');
    }
    box(0,.742,.718,1.663,.167,.336,0x19191b,'metal');
    box(0,.589,.628,.198,.574,.207,0x241c19,'wood');
    for(let j=-1;j<=1;j++){
      box(j*.089,.19,.744,.055,.027,.211,brass,'metal');
      box(j*.089,.355,.685,.016,.352,.016,brass,'metal');
    }
    for(let j=0;j<52;j++){
      const x=(j-25.5)*.029;
      box(x,.843,.734,.027,.042,.256,linen);
      if(j!==51&&![1,4].includes(j%7))box(x+.014,.878,.692,.018,.066,.171,ink);
    }
    for(let j=0;j<22;j++)box((j-10.5)*.06,1.014,-.102,.012,.016,1.379,brass,'metal');
    box(0,1.413,-.32,1.844,.068,1.99,0x17191c,'metal',0,0,-.452);
    beam([-.587,1.001,.347],[-.765,1.729,.347],.018,brass,'metal');
    box(0,.548,1.249,.834,.145,.431,0x28222a,'fabric');
    for(const s of sides)box(.336*s,.253,1.249,.087,.506,.355,0x1a1919);
  });
}
function performanceHall(ctx){
  const {k,f,info,arch,wood,dark,block}=ctx,{w,d,h,type}=info;
  const {box,cyl,orb,beam,shadow}=k;
  const end=-d/2,length=d*.278,concert=type==='concert',curtain=concert?0x732e28:info.id==='40719586'?0x304e58:0x872330;
  const stage=end+length;
  box(0,.338,end+length*.5,w-.48,.676,length,wood,'wood');
  box(0,.671,stage,w-.44,.107,.241,brass,'metal');
  block(0,end+length/2,w,length+.214);
  box(0,h*.474,end+.442,w*.886,h*.946,.357,concert?0x693e2f:0x23191b);
  if(concert){
    for(let j=-16;j<=16;j++) {
      const y=h*(.43+.17*Math.abs(j/16));
      cyl(j*.304,.98+y/2,end+.741,.122,.122,y,j%3?0x9a6245:0xc4965c,'metal');
      cyl(j*.304,y+.924,end+.741,.143,.143,.156,brass,'metal');
    }
    box(0,1.052,end+.87,10.281,.69,.242,dark,'wood');
  }
  if(!concert) {
    f.picture(0,h*.382,end+.733,w*.383,h*.525,3,info.id==='40719586'?'nassau':'landscape');
    for(const s of sides){
      const x=s*w*.135;
      box(x,1.104,stage-2.428,1.294,.87,.638,dark,'wood');
      box(x,1.543,stage-2.428,1.414,.096,.763,wood,'wood');
      f.candle(x,1.592,stage-2.218);
    }
  }
  for(const s of sides){
    box(s*w*.371,h*.409,stage-.751,w*.121,h*.789,.614,dark,'wood');
    for(let i=0;i<14;i++){
      const x=s*(w*.26+i*w*.0114);
      cyl(x,h*.429+.297,stage-1.302+.182*(i%2),w*.012,w*.014,h*.856,curtain,'fabric',10);
      orb(x,h*.758,stage-1.215,.279,.53,.223,0xa45333,'fabric');
    }
    for(let j=0;j<3;j++)box(s*(w*.412+j*.021),h*.422,stage-.635,w*.011,h*.841,.961,brass,'metal');
    for(let j=0;j<4;j++){
      const z=stage+1.48+j*d*.156;
      f.picture(s*(w*.5-.258),h*.453,z,1.644,2.456,j+s+3,'art',-s*HALF);
      k.at(s*(w*.5-.334),2.182,z,-s*HALF,()=>arch.sconce(0,0,0));
    }
  }
  box(0,h*.833,stage-.684,w*.906,h*.159,.631,dark,'wood');
  box(0,h*.766,stage-.33,w*.838,.212,.181,brass,'metal');
  for(let j=0;j<21;j++){
    const x=w*.297*(j-10)/10;
    orb(x,h*.762,stage-.712,w*.024,.384,.293,curtain,'fabric');
    if(j%3===0){
      beam([x,h*.671,stage+.512],[x,h*.628,stage+.298],.13,ink,'metal');
      orb(x,h*.618,stage+.237,.103,.093,.103,0xffffd8,'lit');
    }
  }
  if(concert)grandPiano(k,.053,.688,stage-2.617,-.28);
  const rows=Math.round(d*.423),count=Math.max(4,Math.floor(w*.283/.876));
  for(let j=0;j<rows;j++){
    const zz=stage+1.934+j*1.101,yy=j*.065;
    for(const s of sides){
      const ww=count*.865;
      box(s*(1.173+ww*.5),yy*.5+.019,zz,ww,.038+yy,1.093,dark,'wood');
      block(s*(1.173+ww*.5),zz,ww,1.115);
      for(let i=0;i<count;i++){
        const x=s*(1.61+i*.86);
        box(x,.249+yy,zz,.141,.473,.265,ink);
        box(x,.456+yy,zz,.67,.147,.55,curtain,'fabric');
        box(x,.808+yy,zz+.282,.721,.683,.148,curtain,'fabric',0,.114);
        box(x,.634+yy,zz+.383,.633,.319,.07,dark,'wood');
        for(const v of sides)box(x+.36*v,.552+yy,zz,.071,.184,.583,wood,'wood');
      }
    }
  }
  f.carpet(0,stage+(d-length)*.5,2.1,d-length-.4);
  for(const s of sides)arch.chandelier(s*w*.221,d*.157,h*.705,1.064,h,12);
}
function sportsHall(ctx){
  const {k,f,info,arch,block}=ctx,{w,d,h,type,bays}=info;
  const {box,ring,cyl,beam}=k,ice=type==='rink';
  const blue=0x264f86,red=0xa93326,paint=ice?red:linen,ww=w*.744,ll=d*.805;
  const line=(x,z,a,b,c=paint)=>box(x,.013,z,a,.014,b,c);
  for(const s of sides){
    line(s*ww/2,0,.092,ll);
    line(0,s*ll/2,ww,.088);
    const z=s*ll*.397;
    if(ice){
      line(0,s*ll*.176,ww,.267,blue);
      for(const v of sides){
        ring(v*ww*.275,.024,z*.843,3.183,.051,paint,'solid',0,HALF);
        cyl(v*ww*.275,.014,z*.843,.252,.252,.018,paint);
      }
      for(const v of sides){
        beam([v*1.052,.014,z],[v*1.052,1.294,z],.043,red);
        beam([v*1.052,1.293,z],[v*1.052,.044,z+1.075*s],.041,red);
        beam([v*1.052,.048,z],[v*1.052,.048,z+1.075*s],.041,red);
      }
      for(let j=-10;j<=10;j++)beam([j*.1,1.289,z],[j*.1,.056,z+s*1.061],.009,linen);
      for(let j=0;j<=14;j++)beam([-1.05,1.292-j*.088,z+s*j*.076],[1.05,1.292-j*.088,z+s*j*.076],.012,j===0?red:linen);
      block(0,z+s*.53,2.172,1.196);
      box(s*(ww/2+.164),.55,0,.213,1.1,ll,0xf2ebe3);
      box(s*(ww/2+.164),1.865,0,.122,1.53,ll,0x89b9ce,'glass');
      box(s*(ww/2+.164),1.116,0,.264,.082,ll,red);
      block(s*(ww/2+.164),0,.33,ll);
    }else{
      const zz=s*(ll/2-1.298);
      line(0,zz-s*1.375,4.144,5.365,0x9c522d);
      for(const a of sides)box(2.074*a,.025,zz-s*1.375,.08,.012,5.363,paint);
      ring(0,.033,zz-4.011*s,1.821,.042,paint,'solid',0,HALF);
      const arc=[];
      for(let i=0;i<=34;i++){
        const a=PI*i/34;
        arc.push([5.668*Math.cos(a),.034,s*(ll/2-.515-5.668*Math.sin(a))]);
      }
      k.curve(arc,.036,paint);
      cyl(0,1.867,zz+s*1.969,.123,.143,3.72,slate,'metal');
      beam([0,3.701,zz+1.966*s],[0,3.613,zz],.142,slate,'metal');
      box(0,3.598,zz,1.984,1.274,.099,0xf1f1dc);
      for(const a of sides){
        box(.334*a,3.431,zz-s*.064,.035,.493,.019,ink);
        box(0,3.431+.241*a,zz-s*.064,.696,.032,.018,ink);
      }
      ring(0,3.148,zz-.339*s,.255,.027,0xd04922,'solid',0,HALF);
      for(let j=0;j<14;j++){
        const a=j*TAU/14;
        beam([.242*Math.sin(a),3.14,zz-.339*s+.242*Math.cos(a)],[.164*Math.sin(a+.453),2.726,zz-.339*s+.164*Math.cos(a+.453)],.009,linen);
      }
      block(0,zz+s*1.968,.489,.489);
    }
    for(let j=0;j<4;j++){
      const x=(ww/2+.729+j*.533)*s;
      box(x,.218+j*.189,0,.563,.436+j*.378,ll*.763,j%2?ink:0xaf522a);
      box(x,.448+j*.378,0,.566,.084,ll*.763,0xd18043);
    }
    block((ww/2+1.532)*s,0,2.197,ll*.772);
    if(!info.study)for(let j=0;j<bays;j++)arch.chandelier(w*.284*s,d*((j+.5)/bays-.5),h-.75,1.462);
  }
  line(0,0,ww,.123);
  ring(0,.031,0,ice?3.158:1.913,.045,blue,'solid',0,HALF);
  f.plaque(0,h*.616,-d/2+.38,w*.334,'PRINCETON','H O M E   00       /       00   G U E S T');
  for(const s of sides)for(let j=0;j<3;j++){
    const x=s*w*(.23+j*.069);
    box(x,h*.642,-d/2+.338,w*.056,h*.347,.06,j%2?ink:0xaf522a,'fabric');
    box(x,h*.512,-d/2+.378,w*.056,.131,.054,linen);
  }
}
