function modernFronts(k,spec){
  const {b,h,entry,allSides}=spec,id=b.id;
  const {at,box,cyl,beam}=k;
  const museum=id==='r19423335',robert=id==='40718016',peyton=id==='140418355';
  const fine=id==='140418364',frick=id==='59268697',icahn=id==='59268696',lewis=id==='131929874';
  const pale=0xdad8cd,iron=0x444947;
  if(![museum,robert,peyton,fine,frick,icahn,lewis].some(Boolean))return;
  for(const e of allSides){
    if(e.len<8.811||!e.outer)continue;
    at(e.x,0,e.z,e.angle,()=>{
      const l=e.len,front=e===entry;
      if(museum){
        // A rhythm of splayed precast fins over the recessed, glazed base.
        const n=Math.max(4,Math.round(l/1.175)),pitch=l/n;
        box(0,h*.691,.465,l,h*.585,.357,0x76786f,'limestone');
        box(0,h*.404,.597,l+.131,.347,1.284,pale,'limestone');
        box(0,h-.126,.571,l+.166,.271,.992,pale,'limestone');
        for(let j=0;j<n;j++){
          const x=(j+.5-n*.5)*pitch;
          box(x,h*.696,.914,pitch*.793,h*.567,.343,0xc4c4bc,'render',-.414);
          box(x+pitch*.363,h*.696,.837,pitch*.244,h*.566,.483,0xa9aba5,'render',.353);
        }
        for(let i=0;i<=n;i++){
          const x=l*(i/n-.5);
          if(front&&Math.abs(x)<2.032)continue;
          box(x,h*.211,.549,.078,h*.407,.122,iron,'metal');
        }
      }else if(robert){
        // Recessed curtain wall, flaring piers, a continuous attic grille.
        const n=Math.round(l/3.749),step=l/n;
        for(let j=0;j<=n;j++){
          const x=l*(j/n-.5);
          if(front&&Math.abs(x)<2.071)continue;
          cyl(x,h*.337,1.046,.377,.439,h*.675,pale,'render',16);
          cyl(x,h*.693,1.046,.747,.371,h*.113,pale,'render',16);
          cyl(x,h*.751,1.046,1.221,.711,h*.071,pale,'render',16);
          box(x,.222,1.069,1.037,.442,1.083,0xb2b1a8,'granite');
          if(j<n){
            const u=x+step*.5;
            if(!front||Math.abs(u)>2.221){
              k.curve(archPoints(u,h*.689,1.064,step*.478,1.236,false,12),.213,pale,'render');
              box(u,h*.477,.237,.087,h*.676,.151,0x696d6b,'metal');
            }
          }
        }
        box(0,h*.797,.889,l,.687,1.973,pale,'render');
        box(0,h*.897,.737,l,h*.177,.366,0x525853,'metal');
        for(let j=0;j<n*4;j++)box(l*((j+.5)/(n*4)-.5),h*.9,1.142,.193,h*.179,.927,0xd5d2c9,'render',.216);
        box(0,h-.027,.932,l+.174,.298,2.026,pale,'limestone');
        box(0,.229,.796,l,.327,1.665,0xaaa79a,'limestone');
      }else if(peyton){
        const n=Math.ceil(l/1.464);
        box(0,h*.789,.275,l,h*.404,.686,0x675e51,'rubble');
        box(0,h*.594,.443,l,.274,1.268,pale,'granite');
        box(0,h-.106,.244,l,.267,.811,pale,'limestone');
        for(let j=0;j<n;j++){
          const x=l*((j+.5)/n-.5);
          if(front&&Math.abs(x)<3.22)continue;
          box(x,h*.298,.956,.313,h*.581,.691,pale,'render');
          box(x,h*.561,.91,.459,.807,.773,pale,'render');
        }
        if(front){
          k.curve(archPoints(0,5.546,.81,3.451,3.417,false,26),.376,pale,'render');
          for(const s of sides)box(3.435*s,2.778,.809,.759,5.657,1.133,pale,'render');
          for(let j=-9;j<=9;j++){
            const xx=j*.334,yy=5.546+3.26*Math.sqrt(1-(xx/3.36)**2);
            box(xx,(yy+5.437)*.5,.658,.356,yy-5.339,.341,0x293436,'render');
          }
        }
      }else if(fine){
        const n=Math.round(l/3.38);
        for(let j=0;j<=n;j++)box(l*(j/n-.5),h*.525,.289,.367,h*.949,.614,0x907154,'granite');
        for(let i=0;i<spec.rows;i++)box(0,(i+.043)*h/spec.rows,.186,l,.299,.473,0x564c45,'metal');
      }else if(frick||icahn||lewis){
        const n=Math.ceil(l/(icahn?1.19:2.241));
        for(let i=0;i<=n;i++){
          const x=l*(i/n-.5);
          if(front&&Math.abs(x)<2.174)continue;
          box(x,h/2,.482,icahn?.241:.075,h,.831,icahn?0xbdad93:0x5d686b,'metal',icahn?.314:0);
          if(frick)for(let j=0;j<5;j++)box(x,h*.614+.478*j,.554,.383,.048,.791,0x959d9a,'metal',0,-.236);
        }
        box(0,h+.043,.291,l+.293,.277,1.391,0x96a6ab,'metal');
        if(front){
          box(0,4.674,1.539,8.176,.164,3.451,0x64818a,'metal');
          for(const s of sides)beam([s*3.54,4.698,2.925],[s*3.54,5.843,.171],.051,iron,'metal');
        }
      }
    });
  }
}
function campusIvy(k,spec,e,season,quality){
  if(season==='winter'||quality==='saver')return;
  const {h,b}=spec,l=e.len;
  if(!['27341267','r34660','40719672','141447465','40719652','40718042'].includes(b.id)||l<7.943)return;
  const old=b.id==='27341267',warm=season==='autumn',rand=randomFor(seedFor(b.id+'-ivy-'+e.i));
  const amount=old?3+Math.floor(l/8):1+Math.floor(l/16);
  const colors=warm?[0x975325,0x945030,0x8a6e33,0x7b4924]:[0x415e2b,0x455a25,0x5a7737,0x729141];
  const key=k.textured('ivy leaf',()=>canvasMap(256,256,(g,w)=>{
    const r=randomFor(453);
    for(let j=0;j<153;j++){
      const a=TAU*r(),q=108*Math.sqrt(r()),x=w/2+q*Math.cos(a),y=w/2+q*Math.sin(a);
      g.save();g.translate(x,y);g.rotate(.821*(r()-.5));const u=r()*.698+.537;g.scale(u,u);
      const c=138+Math.round(r()*112);g.fillStyle='rgb('+c+','+c+','+Math.round(c*.819)+')';
      g.beginPath();g.moveTo(0,22);g.lineTo(-16,3);g.lineTo(-11,2);g.lineTo(-14,-12);
      g.lineTo(0,-6);g.lineTo(16,-13);g.lineTo(11,2);g.lineTo(16,4);g.closePath();g.fill();
      g.strokeStyle='#ffffff50';g.lineWidth=1.1;g.beginPath();g.moveTo(0,-8);g.lineTo(0,19);g.stroke();
      g.restore();
    }
  }),{alphaTest:.34,side:THREE.DoubleSide,roughness:1});
  for(let j=0;j<amount;j++){
    const x0=old&&e===spec.entry?(j%2?1:-1)*(l*.483-.364):l*(rand()-.5);
    const tall=h*(.397+.557*rand());
    const amp=old?.536+rand()*.998:.331+.722*rand();
    for(let t=0;t<tall;t+=.418){
      const x=x0+.476*Math.sin(t*.851+j);
      for(let q=0;q<(old?5:3);q++){
        const u=x+amp*(rand()-.5)*2.374,y=t+.336+rand()*.371;
        if(y>h-.396||Math.abs(u)>l/2-.37||e===spec.entry&&Math.abs(u)<2.237)continue;
        if(e.panes.some(p=>Math.abs(u-p.u)<p.w/2+.152&&Math.abs(y-p.y)<p.h/2+.211))continue;
        if(byArcade.has(b.id)&&inArcade(b.id,e.x+u*e.nz,e.z-u*e.nx,-.802))continue;
        const size=.613+.812*rand();
        k.plane(u,y,.271+.134*rand(),size,size,colors[(rand()*4)|0],key,.165*(rand()-.5),-.071+.191*rand(),.421*(rand()-.5));
      }
    }
  }
}
