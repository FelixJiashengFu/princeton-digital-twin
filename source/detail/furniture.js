const brass=0xb68847,bronze=0x45362d,ink=0x23353b,linen=0xf4e4c9,slate=0x3e5358;
const covers=[0x792d27,0xb57c43,0x305a52,0x602e26,0x36435c,0x29383f,0x926236,0x714638,0x576151,0xc1a371];
function furniture(ctx){
  const {k,info,random:r,block,wood,dark,accent}=ctx;
  const {box,cyl,orb,ring,at,beam,plane,shadow,textured}=k;
  const tim=info.modern?0x85583c:wood,legs=info.modern?slate:dark;
  const bookColor=()=>covers[Math.floor(r()*covers.length)];
  function picture(x,y,z,w,h,seed=0,style='landscape',angle=0){
    const id=(info.seed+seed)%7;
    at(x,y,z,angle,()=>{
      box(0,0,0,w+.16,h+.16,.081,dark,'wood');
      box(0,0,.045,w+.111,h+.111,.042,style==='landscape'?brass:linen,'metal');
      box(0,0,.07,w+.039,h+.039,.024,style==='landscape'?bronze:linen);
      plane(0,0,.085,w,h,0xffffff,textured('painting'+style+id,()=>panelMap(id,style)));
      if(style==='art'){
        box(w*.5-.13,-h*.5-.21,.01,.26,.116,.024,linen);
        for(let i=0;i<3;i++)box(w*.5-.155,-h*.5-.186-i*.021,.025,.166-i*.029,.007,.007,ink);
      }
    });
  }
  function plaque(x,y,z,w,label,small='',angle=0){
    const h=w/4;
    at(x,y,z,angle,()=>{
      box(0,0,0,w+.04,h+.04,.065,brass,'metal');
      plane(0,0,.035,w,h,0xffffff,textured('sign'+label+small,()=>printMap(label,small,'#213533'),{unlit:true}));
    });
  }
  function plant(x,z,h=1.42,flower=false,y=0,solid=true){
    const radius=h*(flower?.124:.167),ph=h*.34;
    at(x,y,z,0,()=>{
      if(!y)shadow(0,0,radius*4,radius*3.6);
      cyl(0,ph*.5,0,radius,radius*.76,ph,flower?0x9baf9e:0xa45739,'solid',12);
      cyl(0,ph,0,radius*1.07,radius*1.07,ph*.14,flower?linen:0xc47b53);
      cyl(0,ph*1.08,0,radius*.88,radius*.88,.018,0x443220);
      for(let i=0;i<(flower?9:17);i++){
        const a=i*2.399,dist=(.26+r())*radius*(flower?1.5:1.33),hh=(.6+r()*.36)*h;
        const xt=Math.sin(a)*dist,zt=Math.cos(a)*dist;
        beam([0,ph,0],[xt,hh,zt],h*.0063,0x456738);
        if(flower)orb(xt,hh,zt,h*.062,h*.061,h*.065,[0xffd079,0xffefda,0xcf6048][i%3],'leaf');
        orb(xt,hh-h*.067,zt,h*(flower?.044:.065),h*.19,h*.029,[0x648343,0x37604b,0x789246,0x38633a][i%4],'leaf',a,.18+.98*r(),0);
      }
    });
    if(solid&&!y)block(x,z,radius*2.5,radius*2.5);
  }
  function candle(x,y,z){
    cyl(x,y+.014,z,.066,.076,.026,brass,'metal');
    cyl(x,y+.12,z,.035,.037,.21,linen);
    orb(x,y+.253,z,.021,.051,.021,0xffcf73,'lit');
  }
  function lamp(x,y,z,banker=true){
    cyl(x,y+.025,z,.127,.15,.047,bronze,'metal');
    cyl(x,y+.055,z,.061,.099,.035,brass,'metal');
    cyl(x,y+.267,z,.014,.025,.426,brass,'metal');
    if(banker){
      beam([x-.186,y+.445,z],[x+.186,y+.445,z],.011,brass,'metal');
      for(const s of sides)beam([x+.183*s,y+.446,z],[x+.183*s,y+.508,z+.113],.014,brass,'metal');
      cyl(x,y+.505,z+.117,.094,.094,.342,0x217255,'solid',14,0,0,HALF);
      box(x,y+.444,z+.128,.297,.044,.144,0xffecb8,'lit');
      cyl(x+.117,y+.344,z+.116,.003,.003,.168,brass,'metal',5);
      orb(x+.117,y+.256,z+.116,.013,.013,.013,brass,'metal');
    }else{
      cyl(x,y+.5,z,.13,.194,.245,0xffdda0,'lit',18);
      for(const s of sides)ring(x,y+.5+s*.123,z,s>0?.13:.195,.008,brass,'metal',0,HALF);
    }
  }
  function book(x,y,z,angle=0,open=false){
    at(x,y,z,angle,()=>{
      const c=bookColor();
      if(open){
        for(const s of sides){
          box(.121*s,.02,0,.245,.015,.315,c,'wood');
          box(.116*s,.041,0,.229,.036,.299,0xeed8b6,'solid',0,0,s*.092);
          for(let j=0;j<13;j++){
            const w=.128+.045*r();box(.116*s,.0615,.111-.0181*j,w,.0022,.0043,0x967964,'solid',0,0,s*.092);
          }
        }
        box(.013,.065,.062,.012,.004,.224,0x992f26);
        box(.32,.028,.024,.012,.012,.18,0x3c3833,'solid',.23);
      }else{
        box(0,.03,0,.235,.044,.301,0xf6e6c9);
        box(-.12,.032,0,.016,.063,.312,c);
        for(const a of [.005,.059])box(0,a,0,.253,.01,.316,c);
        box(0,.066,-.031,.133,.003,.021,brass,'metal');
      }
    });
  }
  // Bookcases face +Z. Each spine gets its own height, depth, foil and pigment.
  function shelf(x,z,w=2.6,h=2.58,yaw=0,y=0,walkable=true){
    const rows=Math.max(3,Math.floor(h/.38)),rh=h/rows,modern=info.modern;
    at(x,y,z,yaw,()=>{
      if(y===0)shadow(0,.12,w*1.5,1.16);
      box(0,h/2,-.17,w,h,.083,modern?slate:dark,'lining');
      for(const s of sides){
        box(s*(w*.5-.046),h*.5,0,.092,h,.43,legs,'wood');
        box(s*(w*.5-.055),h*.5,.218,.041,h,.024,tim,'wood');
      }
      for(let j=0;j<=rows;j++)box(0,.034+j*rh,0,w,.049,.415,tim,'wood');
      box(0,h+.09,0,w+.084,.1,.48,legs,'wood');
      if(!modern)box(0,h+.152,0,w+.05,.03,.48,brass,'metal');
      for(let j=0;j<rows;j++){
        let px=-w/2+.095,last=bookColor();
        const hole=r()<.3?r()*w-w*.5:Infinity;
        while(px<w/2-.15){
          if(Math.abs(px-hole)<.16){px+=.045;continue;}
          const bw=.045+r()*.065,bh=rh*(.58+r()*.23),bz=.106+.078*r(),by=.061+j*rh;
          if(r()<.72)last=bookColor();
          box(px+bw/2,by+bh/2,bz-.11,bw-.003,bh,.22,last,'lining');
          if(r()<.7)box(px+bw/2,by+bh*.73,bz+.002,bw*.8,.01,.006,0xd3ae71,'solid');
          if(r()<.28)box(px+bw/2,by+bh*.185,bz+.002,bw*.78,.017,.006,linen);
          px+=bw;
        }
      }
    });
    if(walkable&&y===0)block(x,z,w,.51,yaw);
  }
  function chair(x,z,angle=0,pad=accent,y=0){
    at(x,y,z,angle,()=>{
      shadow(0,0,.99,.99,.018);
      for(const s of sides)for(const v of sides)box(s*.207,.222,v*.205,.045,.444,.045,legs,'wood');
      box(0,.435,0,.512,.087,.492,tim,'wood');
      box(0,.494,0,.474,.069,.461,pad,'fabric');
      for(const s of sides)box(s*.21,.701,-.214,.048,.573,.042,tim,'wood',0,-.08);
      box(0,.812,-.233,.456,.197,.055,tim,'wood',0,-.08);
      box(0,.822,-.199,.377,.135,.034,pad,'fabric',0,-.08);
    });
  }
  function mug(x,y,z,c=0xe6d3ae){
    cyl(x,y+.062,z,.056,.047,.125,c);
    cyl(x,y+.125,z,.048,.048,.003,0x4a2e1e);
    ring(x+.058,y+.062,z,.039,.009,c,'solid',0,0,0,14);
  }
  function table(x,z,w,d,style='study',angle=0,chairs=true){
    const y=.795,n=Math.max(1,Math.floor(d/1.08));
    at(x,0,z,angle,()=>{
      shadow(0,0,w*1.85,d*1.57,.016,.55);
      for(const s of sides)for(const v of sides){
        const a=s*(w/2-.125),b=v*(d/2-.125);
        box(a,.386,b,.086,.77,.086,legs,'wood');
        box(a,.072,b,.1,.095,.1,brass,'metal');
      }
      box(0,.667,0,w-.19,.142,d-.14,legs,'wood');
      box(0,y-.044,0,w,.088,d,tim,'wood');
      box(0,y-.077,0,w+.016,.017,d+.016,info.modern?ink:brass,'metal');
      for(let i=0;i<n;i++){
        const a=-d/2+d*(i+.5)/n;
        if(style==='dining'){
          if(i%3===1)plant(0,a,.54,true,y,false);
          else candle(0,y,a);
        }else if(style==='study'&&i%2===0)lamp(0,y,a,true);
        else if(style==='coffee')plant(0,a,.39,true,y,false);
        for(const s of sides){
          if(chairs)chair((w/2+.31)*s,a,-s*HALF);
          const xx=(w/2-.26)*s;
          if(style==='dining'){
            cyl(xx,y+.015,a,.149,.117,.03,linen);
            ring(xx,y+.032,a,.12,.006,brass,'metal',0,HALF,0,18);
            for(const v of sides)box(xx,y+.01,a+.21*v,.212,.012,.018,0xc5ccca,'metal');
            mug(xx-.134*s,y,a+.246);
          }else if(style==='coffee')mug(xx,y,a+.08,linen);
          else if(style==='study'||style==='seminar'){
            if((i+s+1)%3!==0||i===n-1)book(xx,y,a,.065*(r()-.5)-s*HALF,i%2===0&&s<0||i===n-1);
            if(r()<.5)mug(xx,y,a-.38,slate);
          }
        }
      }
    });
    block(x,z,w+(chairs?1.18:0),d,angle);
  }
  function couch(x,z,w,angle=0,c=accent){
    const n=Math.max(1,Math.round(w/.87));
    at(x,0,z,angle,()=>{
      shadow(0,0,w*1.52,1.65);
      for(const s of sides)for(const v of sides)cyl(s*(w/2-.16),.09,v*.33,.048,.035,.17,dark,'wood');
      box(0,.26,0,w,.22,.94,c,'fabric');
      box(0,.612,-.351,w,.711,.248,c,'fabric',0,-.084);
      for(const s of sides)box(s*(w*.5-.11),.488,.042,.235,.57,1.02,c,'fabric');
      const cw=(w-.455)/n;
      for(let i=0;i<n;i++){
        const xx=cw*(i-(n-1)/2);
        box(xx,.43,.08,cw-.014,.185,.802,c,'fabric');
        box(xx,.709,-.178,cw-.022,.54,.19,c,'fabric',0,-.139);
        for(const s of sides)orb(xx+cw*.21*s,.747,-.081,.023,.023,.016,dark,'metal');
      }
      if(n>=2)for(const s of sides)box((w*.5-.459)*s,.734,.03,.382,.38,.153,s===1?0xc68b47:0xe1d2ac,'fabric',0,-.18,.21*s);
    });
    block(x,z,w,1.12,angle);
  }
  function carpet(x,z,w,d,color='#8e4533'){
    const pieces=Math.max(1,Math.round(d/(w*2.25)));
    const key=textured('rug'+color+pieces,()=>{
      const map=rugMap(color);map.wrapT=THREE.RepeatWrapping;map.repeat.y=pieces;return map;
    });
    plane(x,.009,z,w,d,0xffffff,key,0,-HALF);
  }
  function chalk(x,y,z,w,angle=0){
    at(x,y,z,angle,()=>{
      box(0,0,0,w+.18,w*.5+.17,.085,tim,'wood');
      plane(0,0,.05,w,w*.5,0xffffff,textured('blackboard',()=>boardMap(info.id,info.type,info.seed)));
      box(0,-w*.25-.05,.09,w+.14,.053,.152,legs,'wood');
      for(let i=0;i<4;i++)box(i*.148-w*.27,-w*.25-.007,.088,.11,.024,.026,i%2?linen:0xbdd4be);
    });
  }
  function fireplace(x,z,w=3,yaw=0){
    at(x,0,z,yaw,()=>{
      box(0,.82,0,w,1.64,.44,0xbb9676,'stone');
      box(0,.64,.239,w*.64,1.146,.055,0x261d19);
      for(const s of sides)box(w*.389*s,.765,.23,w*.112,1.53,.208,0xd1b192,'marble');
      box(0,1.64,.085,w+.32,.18,.77,tim,'wood');
      box(0,.081,.26,w+.16,.162,.97,0x765848,'stone');
      for(let i=0;i<6;i++){
        cyl(0,.234+i*.037,.53-i*.042,.066,.084,w*.42,dark,'wood',8,.16*Math.cos(i),0,HALF);
        orb(w*.38*(r()-.5),.44,.39,.071,.13+r()*.19,.067,i%2?0xf48934:0xffc26a,'lit');
      }
      for(const s of sides)candle(w*.39*s,1.73,.12);
      picture(0,2.54,.096,1.18,1.25,1,info.id==='141233380'?'coil':info.id==='141233381'?'nassau':'landscape');
    });
    block(x,z,w+.3,1.48,yaw);
  }
  return {picture,plaque,plant,lamp,book,shelf,chair,mug,table,couch,candle,carpet,chalk,fireplace};
}
