(() => {
'use strict';
const D=window.CAMPUS_DATA,L=window.LANDMARKS,H=window.HISTORY_DATA||{years:{},milestones:[],eras:[]},$ =s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const MODELS=window.CAMPUS_MODELS||null,ADDONS=window.THREE_ADDONS||null;
const byId=new Map(D.buildings.map(b=>[b.id,b])),lm=new Map(L.map(l=>[l.id,l]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const state={selected:null,filter:'all',query:'',mode:'orbit',time:14,tour:-1,playing:false,ready:false,year:2026,timing:false};
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('#buildingCount').textContent=D.buildings.length.toLocaleString();
$('#landmarkCount').textContent=String(L.length).padStart(2,'0');
$('#yearedCount').textContent=Object.keys(H.years).length;
const tagged=D.buildings.filter(b=>b.heightBasis==='osm_height').length,levels=D.buildings.filter(b=>b.heightBasis==='levels').length;
$('#heightSummary').textContent=`本次 ${D.buildings.length} 个建筑对象中，${tagged} 个有高度标签、${levels} 个由 OSM 楼层数估算，其余 ${D.buildings.length-tagged-levels} 个采用示意高度。`;
const yeared=Object.keys(H.years).length;
$('#historySummary').textContent=`官方设施处年表（1756–2025）中的 ${yeared} 个落成年份已匹配到模型建筑，并附建筑师信息；另有 ${H.milestones.length} 条校史里程碑。`;
// Era lookup: which colour band does a completion year fall into?
const eraOf=y=>H.eras.find(e=>y>=e.from&&y<=e.to)||H.eras[H.eras.length-1];
const eraById=new Map(H.eras.map(e=>[e.id,e]));
$('#eraLegend').innerHTML=H.eras.map(e=>`<span><i style="background:${e.color}"></i>${escape(e.zh)}</span>`).join('');
function toast(text){$('#toast').textContent=text;$('#toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').hidden=true,3200);}
function list(){
 let items=L.filter(l=>state.filter==='all'||(state.filter==='life'?['life','residential'].includes(l.category):l.category===state.filter));
 if(state.query){const q=state.query.toLowerCase();items=D.buildings.filter(b=>{let l=lm.get(b.id);return [b.name,l?.zh,l?.en].some(x=>x?.toLowerCase().includes(q))&&(state.filter==='all'||(state.filter==='life'?['life','residential'].includes(l?.category||b.category):(l?.category||b.category)===state.filter));}).map(b=>lm.get(b.id)||{id:b.id,zh:b.name,en:'OpenStreetMap · 建筑记录'}).sort((a,b)=>(lm.has(b.id)?1:0)-(lm.has(a.id)?1:0));}
 $('#resultCount').textContent=String(items.length).padStart(2,'0');$('#listHeading').textContent=state.query?'搜索结果':'精选校园地标';
 $('#buildingList').innerHTML=items.length?items.slice(0,100).map((l,i)=>`<button class="building-row ${state.selected===l.id?'active':''}" data-id="${escape(l.id)}" aria-pressed="${state.selected===l.id}"><span class="row-number">${String(i+1).padStart(2,'0')}</span><span class="row-text"><strong>${escape(l.zh)}</strong><small>${escape(l.en)}</small></span><span class="row-arrow">↗</span></button>`).join('')+(items.length>100?`<div class="list-more">仅列出前 100 条，共 ${items.length} 条。输入更完整的名称可缩小范围。</div>`:''):'<div class="empty">没有找到匹配建筑。<br>试试中文地标名或英文名称。</div>';
 $$('#buildingList button').forEach(el=>el.addEventListener('click',()=>{select(el.dataset.id,true);$('#sidebar').classList.remove('open');$('#sidebarToggle').setAttribute('aria-expanded','false');syncSidebar();}));
}
list();
function footprint(b){let ps=b.outer;let xs=ps.map(p=>p[0]),zs=ps.map(p=>p[1]);let xmin=Math.min(...xs),xmax=Math.max(...xs),zmin=Math.min(...zs),zmax=Math.max(...zs),scale=Math.min(190/(xmax-xmin),65/(zmax-zmin));const path=p=>p.map((v,i)=>`${i?'L':'M'}${125+(v[0]-(xmin+xmax)/2)*scale},${47+(v[1]-(zmin+zmax)/2)*scale}`).join(' ')+'Z';return `<svg viewBox="0 0 250 100" role="img" aria-label="${escape(b.name)} 的开放地图建筑平面"><defs><pattern id="planGrid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="#d9dfcf" stroke-width=".4"/></pattern></defs><rect x="15" y="5" width="220" height="80" fill="url(#planGrid)"/><path d="${[ps,...b.holes].map(path).join(' ')}" fill="#e8c2a1" fill-rule="evenodd" stroke="#b8784d" stroke-width="1.2"/><path d="M15 86h25m-25-3v6m25-6v6" stroke="#a8b49d"/><text x="202" y="17" font-family="monospace" font-size="7" fill="#8c9c80">N ↑</text></svg><span>OSM FOOTPRINT</span>`;}
function showDetail(id){let b=byId.get(id),l=lm.get(id);if(!b)return;const hy=H.years[id],era=hy?eraOf(hy.y):null;const notYet=state.timing&&hy&&hy.y>state.year,room=indoor.destinations.get(id);$('#detail').innerHTML=`<div class="detail-header"><span>${l?'CAMPUS LANDMARK':'MAP BUILDING'} / ${l?String(L.indexOf(l)+1).padStart(2,'0'):'OSM'}</span><button id="closeDetail" aria-label="关闭建筑详情">×</button></div><div class="footprint-art">${footprint(b)}</div><div class="detail-body"><span class="tag">${escape(l?.type||({academic:'教学科研',residential:'住宿建筑',library:'图书馆',sport:'体育设施',life:'校园生活',context:'周边建筑',landmark:'校园地标'}[b.category]))}</span>${era?`<span class="detail-year-badge"><i style="background:${era.color}"></i>${escape(era.zh)}</span>`:''}<h2>${escape(l?.zh||b.name)}</h2><div class="detail-en">${escape(l?.en||'Campus building')}</div>${room&&engine?`<button class="inside-action" id="insideEnter">进入室内 · ${escape(room.main)}<span>↗</span></button><small>${room.featured?'地标主题':'通用场景'}示意 · ${escape(room.annex)}相连</small>`:''}${!state.timing&&engine?(AtlasDesign.byArcade.get(id)||[]).map((p,i)=>`<button class="arch-action" data-arcade="${i}">穿过${escape(p.name)} <span>→</span></button>`).join(''):''}<div class="detail-subtitle">${escape(l?.label||'开放地图记录 · 点击探索空间位置')}</div>${notYet?`<div class="detail-future"><strong>⏳ ${state.year} 年时这栋楼尚未建成</strong>官方年表记录它于 ${hy.y} 年落成。时光机当前停在 ${state.year} 年，所以模型中暂时看不到它。</div>`:''}<div class="detail-facts"><div><span>${l||hy?'落成 / 启用年份':'平面投影面积'}</span><strong>${l||hy?escape(l?.year||hy.y):b.area.toLocaleString()}${l||hy?'':'<small> m²</small>'}</strong></div><div><span>主体高度 · ${b.heightBasis==='osm_height'?'标签值':'估算 / 示意'}</span><strong>${b.height.toFixed(b.height%1?1:0)} <small>m</small></strong></div></div><p class="detail-description">${escape(l?.description||'这一建筑的位置与平面轮廓来自 OpenStreetMap。当前未单独核对其历史、用途或开放状态。你可以通过来源链接查看原始地图记录。')}</p>${l?.story?`<div class="detail-story"><strong>历史故事</strong>${escape(l.story)}</div>`:''}${hy?.note?`<div class="detail-story"><strong>年表备注</strong>${escape(hy.note)}</div>`:''}${(l?.architect||hy?.a)?`<p class="detail-arch">建筑师 / 风格：<b>${escape(l?.architect||hy.a)}</b></p>`:''}<div class="detail-look"><strong>观察建筑</strong>${escape(l?.look||'平面轮廓来自社区地图，楼高、屋顶、窗户等视觉细节可能为简化示意。')}</div><button class="detail-action" id="detailFly">↟ 从这里开始漫游</button><button class="detail-action detail-share" id="detailShare">🔗 复制这栋楼的链接</button><a class="detail-source" href="${l?l.source:'https://www.openstreetmap.org/'+(id.startsWith('r')?'relation/'+id.slice(1).split('_')[0]:'way/'+id)}" target="_blank" rel="noopener">${escape(l?.sourceTitle||'OpenStreetMap 原始建筑记录')} ↗</a><div class="model-tag">${b.lat.toFixed(5)}° N · ${Math.abs(b.lon).toFixed(5)}° W<br>${escape(b.heightNote)} · 地面平坦化处理<br>${roofNote(id)}${hy?`<br>落成年份来源：官方设施处年表`:`<br>无官方落成年份`}</div></div>`;
 for(const a of $$('#detail [data-arcade]'))a.onclick=()=>crossArcade(id,+a.dataset.arcade);
 if($('#insideEnter'))$('#insideEnter').onclick=()=>indoor.enter(id);$('#detail').hidden=false;$('#viewport').classList.add('detail-open');$('#closeDetail').onclick=closeDetail;$('#detailFly').onclick=()=>setMode('walk');$('#detailShare').onclick=()=>copyLink({b:id},'已复制这栋楼的链接');$('#detail').scrollTop=0;}
function closeDetail(){state.selected=null;syncHash();$('#detail').hidden=true;$('#viewport').classList.remove('detail-open');list();if(engine)highlight(null);dirty=true;}
let engine=false,dirty=true,renderer,scene,camera,buildGroup,treeGroup,roadsGroup,windowMat,sun,ambient,ground,highlightGroup,windows,edgeLines,miniTimer=0,fly=null,lastTime=0,blender=false;
// Per-building decorations (windows, outline edges, gables, cupola) follow their building's
// state in the time machine, so nothing floats where a building has not been built yet.
const windowRanges=new Map(),edgesById=new Map(),decor=new Map(),aoMats=[],treeRand=[];let crownMesh=null,crownMeshes={},treeSlot=[],landMatsRef=null;
// Seasons recolour trees and ground; winter also whitens roofs. Purely illustrative.
const SEASONS={spring:'春',summer:'夏',autumn:'秋',winter:'冬'};
function seasonCrown(r,c){const [a,b,d]=r;switch(state.season){case 'spring':return a<.4?c.setHSL(.93+b*.04,.55,.82+d*.06):c.setHSL(.22+b*.06,.45+d*.15,.48+d*.1);case 'autumn':return a<.15?c.setHSL(.27,.42,.26):c.setHSL(.015+b*.115,.78+d*.15,.42+d*.1);case 'winter':return a<.25?c.setHSL(.36,.28,.26+d*.06):c.setHSL(.08,.08,.78+d*.12);default:return c.setHSL(.25+b*.07,.42+d*.18,.24+a*.12);}}
function setSeason(sea){if(!SEASONS[sea])sea='summer';state.season=sea;$$('[data-season]').forEach(x=>{const on=x.dataset.season===sea;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});if(!engine)return;
 const c=new THREE.Color();treeRand.forEach((r,i)=>{const [k,j]=treeSlot[i];crownMeshes[k].setColorAt(j,k==='conifer'?c.setHSL(.33+r[1]*.04,.34+r[2]*.12,.2+r[2]*.07):seasonCrown(r,c));});for(const m of Object.values(crownMeshes))if(m.instanceColor)m.instanceColor.needsUpdate=true;
 const snow=sea==='winter';for(const m of [ground.material,...Object.values(landMatsRef),...(outerGround?[outerGround.material]:[])]){if(m.userData.summer===undefined)continue;const base=new THREE.Color(m.userData.summer);if(snow&&m!==landMatsRef.water&&m!==landMatsRef.parking)base.lerp(new THREE.Color(0xf1f5f7),.85);else if(sea==='autumn')base.lerp(new THREE.Color(0xc9b46a),.25);else if(sea==='spring')base.lerp(new THREE.Color(0xb8e08a),.2);m.color.copy(base);}
 makeWeather(sea);colorPeople();highlight(state.selected);if(state.ready)syncHash();dirty=true;}let windowMatrices=[],nearbyTimer=0,sky=null;
const addDecor=(id,o)=>{if(!decor.has(id))decor.set(id,[]);decor.get(id).push(o);return o;};
const meshes=new Map(),labels=new Map(),keys=new Set(),bounds=D.bounds;
const campusHome={x:-136,z:-109,r:672,phi:.973,theta:-.483};const orbit={...campusHome};const walk={x:0,z:0,yaw:0,pitch:.05},vel={x:0,z:0};
const categories={academic:0x9aa99e,library:0x91b3c8,residential:0xc9a888,landmark:0xdca079,life:0xd5b78b,sport:0x8daf9b,context:0xd8d9cc};
function select(id,focus){if(!byId.has(id))return;if(indoor.room)indoor.leave(false);state.selected=id;showDetail(id);list();syncHash();if(engine){highlight(id);if(focus){if(state.mode==='walk')setMode('orbit');focusBuilding(id);}dirty=true;}}
const hash=new Map();function cellKey(x,z){return Math.floor(x/40)+','+Math.floor(z/40);}
// Road paint: a yellow centre line on the streets (double and solid on the larger ones, dashed on
// residential streets), kept clear of junctions, and zebra crossings where a footpath crosses a
// street. Illustrative: OSM here has no lane or crossing data.
function makeMarkings(major){const pos=[],col=[],Y=new THREE.Color(0xe8c547),W=new THREE.Color(0xf4f2ea),G=new THREE.Color(0x7c8589),key=p=>Math.round(p[0]*2)+','+Math.round(p[1]*2),deg=new Map();
 for(const r of D.roads)if(major.includes(r.type)||r.type==='service')r.points.forEach((p,i)=>{const k=key(p),end=i===0||i===r.points.length-1;deg.set(k,(deg.get(k)||0)+(end?1:2));});
 const quad=(ax,az,bx,bz,w,y,c)=>{const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,ox=-dz/l*w/2,oz=dx/l*w/2;pos.push(ax+ox,y,az+oz,bx+ox,y,bz+oz,bx-ox,y,bz-oz,ax+ox,y,az+oz,bx-ox,y,bz-oz,ax-ox,y,az-oz);for(let i=0;i<6;i++)col.push(c.r,c.g,c.b);};
 const inB=(x,z)=>x>bounds[0]&&x<bounds[2]&&z>bounds[1]&&z<bounds[3];
 for(const r of D.roads){if(!major.includes(r.type)||r.type.endsWith('_link'))continue;const P=r.points,closed=P.length>2&&key(P[0])===key(P[P.length-1]);if(closed)continue;
  const big=['primary','secondary','tertiary','trunk'].includes(r.type),cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const junc=[];P.forEach((p,i)=>{if((deg.get(key(p))||0)>2)junc.push(cum[i]);});const clear=s=>junc.every(j=>Math.abs(s-j)>7)&&s>(deg.get(key(P[0]))>1?7:2)&&s<cum[cum.length-1]-(deg.get(key(P[P.length-1]))>1?7:2);
  const at=s=>{let i=1;while(i<P.length-1&&cum[i]<s)i++;const a=P[i-1],b=P[i],t=(s-cum[i-1])/((cum[i]-cum[i-1])||1);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
  const step=1,dash=big?1e9:3,gap=big?0:6;for(let s=0;s<cum[cum.length-1]-step;s+=step){const ph=big?0:s%(dash+gap);if(ph>=dash||!clear(s)||!clear(s+step))continue;const a=at(s),b=at(s+step);if(!inB(a[0],a[1])||nearRoadIsland(a[0],a[1],1.5)||nearRoadIsland(b[0],b[1],1.5))continue;
   if(big){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*.13,nz=dx/l*.13;quad(a[0]+nx,a[1]+nz,b[0]+nx,b[1]+nz,.12,.205,Y);quad(a[0]-nx,a[1]-nz,b[0]-nx,b[1]-nz,.12,.205,Y);}else quad(a[0],a[1],b[0],b[1],.13,.205,Y);}}
 // zebra crossings
 const cars=[];for(const r of D.roads)if(major.includes(r.type))for(let i=1;i<r.points.length;i++)cars.push([r.points[i-1],r.points[i]]);const grid=new Map(),gk=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20);
 cars.forEach((s,i)=>{const n=Math.max(1,Math.ceil(Math.hypot(s[1][0]-s[0][0],s[1][1]-s[0][1])/10));for(let k=0;k<=n;k++){const x=s[0][0]+(s[1][0]-s[0][0])*k/n,z=s[0][1]+(s[1][1]-s[0][1])*k/n,g=gk(x,z);if(!grid.has(g))grid.set(g,new Set());grid.get(g).add(i);}});
 const done=[];for(const r of D.roads){if(!['footway','path','pedestrian','cycleway'].includes(r.type))continue;for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],cand=new Set();const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/10));for(let k=0;k<=n;k++)for(const j of grid.get(gk(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))||[])cand.add(j);
  for(const j of cand){const [c,d]=cars[j],r1=[b[0]-a[0],b[1]-a[1]],r2=[d[0]-c[0],d[1]-c[1]],den=r1[0]*r2[1]-r1[1]*r2[0];if(Math.abs(den)<1e-6)continue;const t=((c[0]-a[0])*r2[1]-(c[1]-a[1])*r2[0])/den,u=((c[0]-a[0])*r1[1]-(c[1]-a[1])*r1[0])/den;if(t<0||t>1||u<0||u>1)continue;
   const x=a[0]+r1[0]*t,z=a[1]+r1[1]*t;if(!inB(x,z)||done.some(q=>Math.hypot(q[0]-x,q[1]-z)<9)||onRoadIsland(x,z))continue;const l2=Math.hypot(r2[0],r2[1]),dx=r2[0]/l2,dz=r2[1]/l2,cross=Math.abs(r1[0]*dz-r1[1]*dx)/Math.hypot(r1[0],r1[1]);if(cross<.5)continue;done.push([x,z]);
   quad(x-dx*1.7,z-dz*1.7,x+dx*1.7,z+dz*1.7,8,.25,G);for(let k=-3.5;k<=3.5;k++){const ox=-dz*k,oz=dx*k;quad(x+ox-dx*1.5,z+oz-dz*1.5,x+ox+dx*1.5,z+oz+dz*1.5,.5,.26,W);}}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}));m.receiveShadow=true;m.userData.crossings=done.length;m.userData.points=done;markings=m;return m;}
let markings=null;
let roadIslands=[];
function findRoadIslands(major){const key=p=>Math.round(p[0]*2)+','+Math.round(p[1]*2),pos=new Map(),adj=new Map(),half=new Map();
 for(const r of D.roads){const car=major.includes(r.type);if(!car&&r.type!=='service')continue;const h=car?4:2.25;for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],ka=key(a),kb=key(b);if(ka===kb)continue;pos.set(ka,a);pos.set(kb,b);for(const [u,v] of [[ka,kb],[kb,ka]]){if(!adj.has(u))adj.set(u,new Set());adj.get(u).add(v);half.set(u+'>'+v,Math.min(half.get(u+'>'+v)??9,h));}}}
 const ang=(u,v)=>Math.atan2(pos.get(v)[1]-pos.get(u)[1],pos.get(v)[0]-pos.get(u)[0]),order=new Map();for(const [u,s] of adj)order.set(u,[...s].sort((a,b)=>ang(u,a)-ang(u,b)));
 const seen=new Set(),out=[];for(const [u,s] of adj)for(const v of s){if(seen.has(u+'>'+v))continue;const cyc=[];let a=u,b=v,ok=false;for(let n=0;n<60;n++){seen.add(a+'>'+b);cyc.push(a);const nb=order.get(b),c=nb[(nb.indexOf(a)-1+nb.length)%nb.length];a=b;b=c;if(a===u&&b===v){ok=true;break;}}
  if(!ok)continue;const P=cyc.map(k=>pos.get(k));let A=0,per=0,d=9;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];A+=p[0]*q[1]-q[0]*p[1];per+=Math.hypot(q[0]-p[0],q[1]-p[1]);d=Math.min(d,half.get(cyc[i]+'>'+cyc[(i+1)%P.length]));}A/=2;
  if(A>0&&A<1500&&A-per*d+Math.PI*d*d<40&&!D.buildings.some(b=>pointIn(b.center,P)))out.push(P);}
 return out;}
const onRoadIsland=(x,z)=>roadIslands.some(P=>pointIn([x,z],P));
const nearRoadIsland=(x,z,r)=>roadIslands.some(P=>pointIn([x,z],P)||P.some((p,i)=>{const q=P[(i+1)%P.length],dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t)<r;}));
function pointIn(p,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
for(const b of D.buildings){const xs=b.outer.map(v=>v[0]),zs=b.outer.map(v=>v[1]);b.box=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];for(let x=Math.floor(b.box[0]/40);x<=Math.floor(b.box[2]/40);x++)for(let z=Math.floor(b.box[1]/40);z<=Math.floor(b.box[3]/40);z++){let k=x+','+z;if(!hash.has(k))hash.set(k,[]);hash.get(k).push(b);}}
const obstacles=new Map();function addObstacle(x,z,r){const k=cellKey(x,z);if(!obstacles.has(k))obstacles.set(k,[]);obstacles.get(k).push([x,z,r]);}
function hitObstacle(x,z,m){for(const dx of [-2,0,2])for(const dz of [-2,0,2])for(const [ox,oz,r] of obstacles.get(cellKey(x+dx,z+dz))||[])if(Math.hypot(x-ox,z-oz)<r+m)return true;return false;}
function nearBuildings(x,z,margin=0){if(!margin)return hash.get(cellKey(x,z))||[];const out=new Set();for(const dx of [-margin,0,margin])for(const dz of [-margin,0,margin])for(const b of hash.get(cellKey(x+dx,z+dz))||[])out.add(b);return out;}
function buildingAt(x,z){for(const b of hash.get(cellKey(x,z))||[]){if(b.type==='construction'||x<b.box[0]||x>b.box[2]||z<b.box[1]||z>b.box[3])continue;if(pointIn([x,z],b.outer)&&!b.holes.some(h=>pointIn([x,z],h)))return b;}return null;}
function edgeDist(x,z,r){let d=Infinity;for(const b of nearBuildings(x,z,r)){if(x<b.box[0]-r||x>b.box[2]+r||z<b.box[1]-r||z>b.box[3]+r)continue;for(const ring of [b.outer,...b.holes])for(let i=0;i<ring.length;i++)d=Math.min(d,segDist(x,z,ring[i],ring[(i+1)%ring.length]));}return d;}
function blocked(x,z,margin=0,placement=false){for(const b of nearBuildings(x,z,margin)){if((!placement&&(b.type==='construction'||(!state.timing&&AtlasDesign.inArcade(b.id,x,z,margin))))||x<b.box[0]-margin||x>b.box[2]+margin||z<b.box[1]-margin||z>b.box[3]+margin)continue;if(pointIn([x,z],b.outer)&&!b.holes.some(h=>pointIn([x,z],h)))return true;if(margin){for(let i=0;i<b.outer.length;i++){let a=b.outer[i],c=b.outer[(i+1)%b.outer.length];if(segDist(x,z,a,c)<margin)return true;}}}return false;}
function segDist(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);}
function shapeOf(outer,holes=[]){const sh=new THREE.Shape(outer.map(p=>new THREE.Vector2(p[0],-p[1])));for(const h of holes)sh.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],-p[1]))));return sh;}
// Colours by building type. OSM has no facade or roof colours, so this is an
// illustrative palette: warm stone and slate for the collegiate core, brick for
// shops, painted siding and red-brown roofs for houses, light concrete and glass
// for buildings from 1950 on. Henry House is red brick per the Joseph Henry Project.
const PAL={stone:[0xad9981,0xb1997d,0xcbb99e,0xa1907d,0xbba98c],brick:[0xb0614a,0xa35a44,0xbf7457,0x9c5440],house:[0xf3e3c3,0xdcc59c,0xc6dbe0,0xebc6a0,0xd3e4c0,0xf4d9cf,0xbcd0e8,0xead58a,0xe0e6ea],modern:[0xeceeea,0xd8e0e6,0xc3d6e4,0xe2e6e1,0xcfd8d4],sport:[0xd6bb8e,0xcbb084],
 slate:[0x46586b,0x536273,0x3b4a5c,0x5a687a],tile:[0x9c4a32,0x7f4433,0xab5a3b,0x5c6670,0x8a3f2e],flat:[0x7e848a,0x8c9194,0x737b82]};
function palette(b,index){const h=(index*2654435761)>>>0,pick=a=>a[h%a.length],y=H.years[b.id]?.y,pitched=!!MODELS?.roofs?.[b.id];
 if(b.id==='141233380')return [0x536273,0xa4523c];
 if(b.id==='27341267')return [0x3e4c56,0xb89873];
 if(b.id==='27341319')return [0x54626d,0xb4a994];
 if(b.id==='40719692')return [0x465967,0x98604d];
 if(['27364709','27364736'].includes(b.id))return [0x69777c,0xdfd7bf];
 if(streets?.specs.get(b.id)?.family==='brick')return [pick(PAL.slate),pick(PAL.brick)];
 if(streets?.specs.get(b.id)?.family==='gothic')return [pick(PAL.slate),pick([0xa39683,0xa69d92,0xb1a48c,0x968570])];
 if(['house','detached','residential','apartments','Appartment'].includes(b.type))return [pick(PAL.tile),pick(PAL.house)];
 if(b.category==='sport')return [pick(PAL.slate),pick(PAL.sport)];
 if(b.type==='retail'||b.type==='commercial')return [pick(PAL.flat),pick(PAL.brick)];
 if((y&&y>=1950)||!pitched)return [pick(PAL.flat),pick(PAL.modern)];
 return [pick(PAL.slate),pick(PAL.stone)];}
const LAND_Y={green:.05,golf_course:.06,park:.08,garden:.1,pitch:.12,parking:.13,water:.15};
const OFFSET={polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1};
function material(color,extra={}){return new THREE.MeshStandardMaterial({color,roughness:.9,metalness:0,...extra});}
// Wall detail without extra geometry: a darker plinth at street level and a lighter
// cornice band just under the eaves (object space, so it follows the time machine).
const waterTime={value:0};
function waterMaterial(mat){mat.onBeforeCompile=sh=>{sh.uniforms.uTime=waterTime;
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xz;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vW;uniform float uTime;').replace('#include <color_fragment>','#include <color_fragment>\nfloat wv=sin(vW.x*.35+uTime*.8)*sin(vW.y*.31-uTime*.6)+.5*sin((vW.x+vW.y)*.9+uTime*1.3);diffuseColor.rgb*=1.+wv*.07;diffuseColor.rgb+=smoothstep(1.15,1.45,wv)*.2;');};
 mat.customProgramCacheKey=()=>'water';return mat;}
let streets,stars,arcades,archRide=null,groundBatches=[];
function arcadeGeometry(geo,id){
  if(!AtlasDesign.byArcade.has(id))return geo;
  const cut=AtlasDesign.carveArcades(geo,id);cut.userData.original=geo;return cut;
}
function syncArcades(){
  arcades.visible=!state.timing;
  for(const id of AtlasDesign.byArcade.keys()){
    const m=meshes.get(id);if(!m)continue;
    const g=blenderOn()?m.userData.blenderGeo:m.userData.plainGeo;
    if(g)m.geometry=state.timing?(g.userData.original||g):g;
  }
}
function crossArcade(id,index=0){
  const p=AtlasDesign.byArcade.get(id)?.[index];
  if(!p||state.timing||!engine)return false;
  if(indoor.room)indoor.leave(false);
  stopGuide();endTour();keys.clear();fly=null;vel.x=vel.z=0;
  function space(dir){
    let a=0;
    for(let d=.6;d<12;d+=.49){
      const x=p.x+p.nx*(p.len*.5+d)*dir,z=p.z+p.nz*(p.len*.5+d)*dir;
      if(blocked(x,z,.715)||hitObstacle(x,z,.361))break;
      a=d;
    }
    return a;
  }
  const from=-p.len*.5-space(-1),to=p.len*.5+space(1);
  state.mode='walk';state.nearby=undefined;state.approach=null;
  Object.assign(walk,{x:p.x+from*p.nx,z:p.z+from*p.nz,yaw:Math.atan2(p.nx,-p.nz),pitch:.122});
  archRide={p,from,to,s:from};
  setModeButtons();syncWalkLook();updateNearby();dirty=true;
  if(reduced){archRide=null;toast('前方是'+p.name+'，按 W 或 ↑ 穿过拱廊');}
  else toast('正穿过'+p.name+' · 方向键可接管');
  return true;
}
function stepArcade(dt){
  if(!archRide)return;
  if(state.mode!=='walk'||keys.size||guide){archRide=null;return;}
  const a=archRide,{p}=a;
  a.s=Math.min(a.to,a.s+dt*3.065);
  walk.x=p.x+p.nx*a.s;walk.z=p.z+p.nz*a.s;dirty=true;
  if(a.s>=a.to)archRide=null;
}

const drawOutdoor=AtlasDesign.campusRenderer();
function renderCampus(){
  drawOutdoor(renderer,scene,camera,{groundBatches,trees:treeGroup,lamps:lampGroup,people,traffic,exterior:streets,windows,
    level:qState.level,orbit,walking:state.mode==='walk',time:state.time,sun,timing:state.timing,year:state.year,season:state.season,roofs:blenderOn()});
}
function wallDetail(mat,top,b){return AtlasDesign.masonry(mat,top,streets.specs.get(b.id).family,streets.uniform,streets.doors.get(b.id),streets.night);}
// Grass that isn't one flat colour: two octaves of value noise in world space, a few percent either way.
const NOISE_GLSL='float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}';
function grassDetail(mat){return AtlasDesign.lawnProgram(mat);}
// Pitched roofs get courses of tiles or slate (staggered joints); flat roofs a faint membrane mottle.
// The pattern fades out where it would shimmer (far away or seen edge-on).
function roofDetail(mat){mat.onBeforeCompile=sh=>{
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRWP;varying vec3 vRWN;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvRWP=(modelMatrix*vec4(transformed,1.)).xyz;vRWN=normalize(mat3(modelMatrix)*objectNormal);');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRWP;varying vec3 vRWN;'+NOISE_GLSL).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 rn=normalize(vRWN);float up=abs(rn.y);
 if(up>.12&&up<.97){float cy=vRWP.y*3.;vec2 t=normalize(vec2(-rn.z,rn.x)+1e-5);float u=dot(vRWP.xz,t)*2.6+floor(cy)*.5;float fade=clamp(1.-max(fwidth(cy),fwidth(u))*1.6,0.,1.);
  float course=mix(.8,1.,smoothstep(0.,.14,fract(cy)));float joint=mix(.86,1.,smoothstep(0.,.07,fract(u))*smoothstep(1.,.93,fract(u)));float tile=.94+.12*h21(floor(vec2(u,cy)));
  diffuseColor.rgb*=mix(1.,course*joint*tile,fade);}
 else if(up>=.97){diffuseColor.rgb*=.94+.1*vnoise(vRWP.xz/3.);}`);};
 mat.customProgramCacheKey=()=>'roofDetail';return mat;}
function flatPoly(poly,y,mat){if(poly.length<3)return;let g=new THREE.ShapeGeometry(shapeOf(poly));g.rotateX(-Math.PI/2);let m=new THREE.Mesh(g,mat);m.position.y=y;m.receiveShadow=true;scene.add(m);return m;}
function addBox(x,y,z,w,h,d,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function minRect(p){let best=null;for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],ang=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(ang),s=Math.sin(ang);let xs=p.map(v=>v[0]*c+v[1]*s),ys=p.map(v=>-v[0]*s+v[1]*c);let lo=Math.min(...xs),hi=Math.max(...xs),bot=Math.min(...ys),top=Math.max(...ys),area=(hi-lo)*(top-bot);if(!best||area<best.area)best={area,ang,cx:(lo+hi)/2*c-(bot+top)/2*s,cz:(lo+hi)/2*s+(bot+top)/2*c,w:hi-lo,d:top-bot};}if(best.w<best.d){[best.w,best.d]=[best.d,best.w];best.ang+=Math.PI/2;}return best;}
function gable(b,widthScale=1){let r=minRect(b.outer),w=r.w,d=r.d*widthScale,h=Math.min(5,d*.28),v=new Float32Array([-w/2,0,-d/2,w/2,0,-d/2,w/2,h,0,-w/2,0,-d/2,w/2,h,0,-w/2,h,0,-w/2,h,0,w/2,h,0,w/2,0,d/2,-w/2,h,0,w/2,0,d/2,-w/2,0,d/2,-w/2,0,-d/2,-w/2,h,0,-w/2,0,d/2,w/2,0,-d/2,w/2,0,d/2,w/2,h,0]);let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(v,3));geo.computeVertexNormals();let m=new THREE.Mesh(geo,material(0x717b70,{side:THREE.DoubleSide}));m.rotation.y=-r.ang;m.position.set(r.cx,b.height+.1,r.cz);m.castShadow=true;m.userData.gable=true;scene.add(addDecor(b.id,m));return r;}
function init(){
 renderer=new THREE.WebGLRenderer({canvas:$('#scene'),antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 scene=new THREE.Scene();scene.background=new THREE.Color(0xd3e6f3);scene.fog=new THREE.Fog(0xe5e9df,2100,3800);camera=new THREE.PerspectiveCamera(42,1,.2,6000);
 ambient=new THREE.HemisphereLight(0xeaf3ff,0xb4ab94,2.1);scene.add(ambient);sun=new THREE.DirectionalLight(0xfff4da,3.2);sun.position.set(-500,800,-650);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-1200,right:1200,top:1200,bottom:-1200,near:50,far:2400});sun.shadow.bias=-.00015;sun.shadow.normalBias=1.5;scene.add(sun);sun.target.position.set(0,0,100);scene.add(sun.target);
 sky=makeSky();sky.visible=true;stars=AtlasDesign.nightSky(sky);arcades=AtlasDesign.arcadeStructures(scene);clouds=makeClouds();
 streets=AtlasDesign.createExterior({scene,D,H,lm,models:MODELS,buildingAt,nearBuildings,pointIn,segDist,inside:indoor.destinations});
 ground=addBox(98,-8,195,2078,8,1702,material(0x90ac6c));
 // Countryside beyond the mapped area, so the land runs on into the haze instead of ending at a cliff edge.
 {const sh=new THREE.Shape();sh.absarc(98,195,7000,0,Math.PI*2);const hole=new THREE.Path();hole.moveTo(98-1039,195-851);hole.lineTo(98+1039,195-851);hole.lineTo(98+1039,195+851);hole.lineTo(98-1039,195+851);hole.closePath();sh.holes.push(hole);const g=new THREE.ShapeGeometry(sh,48);g.rotateX(Math.PI/2);const m=new THREE.Mesh(g,grassDetail(material(0x9cc078,{side:THREE.DoubleSide})));m.position.y=-.02;m.material.userData.summer=0x9cc078;m.receiveShadow=false;scene.add(m);outerGround=m;}ground.receiveShadow=true;ground.castShadow=false;
 const landMats={green:material(0x88ac63),park:material(0x779c59),garden:material(0x739952),pitch:material(0x72b05a),golf_course:material(0xaed089),water:waterMaterial(material(0x5d9fd0,{roughness:.28})),parking:material(0xb4b7b3)};for(const [k,m] of Object.entries(landMats))m.userData.summer=m.color.getHex();ground.material.userData.summer=ground.material.color.getHex();aoMats.push(ground.material,...Object.values(landMats));landMatsRef=landMats;for(const m of [ground.material,landMats.green,landMats.park,landMats.garden,landMats.pitch,landMats.golf_course])grassDetail(m);worldUV(ground.geometry,ground.position.x,ground.position.z);
 for(const p of D.land){let center=p.points.reduce((a,v)=>[a[0]+v[0]/p.points.length,a[1]+v[1]/p.points.length],[0,0]);if(center[0]>bounds[0]&&center[0]<bounds[2]&&center[1]>bounds[1]&&center[1]<bounds[3]){let m=flatPoly(p.points,LAND_Y[p.type]??.08,landMats[p.type]||landMats.green);if(m)worldUV(m.geometry);}}
 roadsGroup=new THREE.Group();scene.add(roadsGroup);let roadPositions=[],roadColors=[];const rc=new THREE.Color();const major=['secondary','tertiary','primary','trunk','residential','unclassified','living_street','primary_link','secondary_link','tertiary_link','road'];
 const roadEnds=new Map();for(const r of D.roads)for(const p of r.points){const k=Math.round(p[0]*2)+','+Math.round(p[1]*2);roadEnds.set(k,(roadEnds.get(k)||0)+1);}
 for(const r of D.roads){let isMajor=major.includes(r.type),width=isMajor?8:r.type==='service'?4.5:r.type==='steps'?2.8:2.2;rc.setHex(isMajor?0x7c8589:r.type==='service'?0x999f9a:0xd0c0a7);for(let i=0;i<r.points.length-1;i++){let a=r.points[i],b=r.points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.1)continue;let mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(mx<bounds[0]||mx>bounds[2]||mz<bounds[1]||mz>bounds[3])continue;let ox=-dz/len*width/2,oz=dx/len*width/2,y=isMajor?.2:r.type==='service'?.22:.24;roadPositions.push(a[0]+ox,y,a[1]+oz,a[0]-ox,y,a[1]-oz,b[0]-ox,y,b[1]-oz,a[0]+ox,y,a[1]+oz,b[0]-ox,y,b[1]-oz,b[0]+ox,y,b[1]+oz);for(let j=0;j<6;j++)roadColors.push(rc.r,rc.g,rc.b);}
  // Round joins: each segment is a butt-ended rectangle, so on a bend the corners poke out on the
  // inside and a wedge goes missing on the outside. A disc at every bend (and where two roads meet)
  // fills it, which makes the strip a clean round-joined line.
  const R=width/2/Math.cos(Math.PI/12),y=isMajor?.2:r.type==='service'?.22:.24;for(let i=0;i<r.points.length;i++){const p=r.points[i];if(p[0]<bounds[0]||p[0]>bounds[2]||p[1]<bounds[1]||p[1]>bounds[3])continue;const end=i===0||i===r.points.length-1;
   if(end&&!(roadEnds.get(Math.round(p[0]*2)+','+Math.round(p[1]*2))>1))continue;if(!end){const a=r.points[i-1],b=r.points[i+1],t1=Math.atan2(p[1]-a[1],p[0]-a[0]),t2=Math.atan2(b[1]-p[1],b[0]-p[0]);const turn=Math.abs(((t2-t1+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);if(turn<1e-4)continue;
    // A gentle bend only opens a thin wedge (a hairline crack across the road): close it with two triangles.
    if(turn<.3){const h=width/2,n1=[-Math.sin(t1)*h,Math.cos(t1)*h],n2=[-Math.sin(t2)*h,Math.cos(t2)*h];for(const s of [1,-1]){roadPositions.push(p[0],y,p[1],p[0]+n1[0]*s,y,p[1]+n1[1]*s,p[0]+n2[0]*s,y,p[1]+n2[1]*s);for(let j=0;j<3;j++)roadColors.push(rc.r,rc.g,rc.b);}continue;}}
   for(let k=0;k<12;k++){const u=k*Math.PI/6,v=(k+1)*Math.PI/6;roadPositions.push(p[0],y,p[1],p[0]+Math.cos(u)*R,y,p[1]+Math.sin(u)*R,p[0]+Math.cos(v)*R,y,p[1]+Math.sin(v)*R);for(let j=0;j<3;j++)roadColors.push(rc.r,rc.g,rc.b);}}}
 // Small islands between car roads (splitter islands where a street forks before a roundabout,
 // triangles at Y-junctions). The road strips cover all but a sliver of grass in the middle, which
 // reads as a hole in the road, so paint the sliver as road. Faces of the street graph whose area,
 // after taking off half a road width all round, comes to under 40 m² count; the roundabout's own
 // centre and real blocks are far bigger and stay green.
 roadIslands=findRoadIslands(major);rc.setHex(0x7c8589);for(const P of roadIslands){const tris=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);for(const t of tris){for(const k of t)roadPositions.push(P[k][0],.2,P[k][1]);for(let j=0;j<3;j++)roadColors.push(rc.r,rc.g,rc.b);}}
 let rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(roadPositions,3));rg.setAttribute('color',new THREE.Float32BufferAttribute(roadColors,3));rg.computeVertexNormals();worldUV(rg);let rm=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));AtlasDesign.paving(rm.material,streets.uniform);aoMats.push(rm.material);rm.receiveShadow=true;roadsGroup.add(rm);roadsGroup.add(makeMarkings(major));groundBatches=[AtlasDesign.partitionGround(rm),AtlasDesign.partitionGround(markings)];
 buildGroup=new THREE.Group();scene.add(buildGroup);let windowTransforms=[];const dummy=new THREE.Object3D();
 
 for(const [index,b] of D.buildings.entries()){
  const [roof,base]=palette(b,index),renderH=b.height-(MODELS?.lowered?.[b.id]||0);const m=new THREE.Mesh(new THREE.ExtrudeGeometry(shapeOf(b.outer,b.holes),{depth:renderH,bevelEnabled:false,curveSegments:1}),[roofDetail(material(roof,OFFSET)),wallDetail(material(base,OFFSET),renderH,b)]);m.geometry.rotateX(-Math.PI/2);m.geometry=arcadeGeometry(m.geometry,b.id);m.userData.plainGeo=m.geometry;m.castShadow=true;m.receiveShadow=true;m.userData.buildingId=b.id;m.userData.colors=[roof,base];m.userData.fullHeight=b.height;m.userData.year=H.years[b.id]?.y||null;buildGroup.add(m);meshes.set(b.id,m);
  const edgePositions=[],w0=windowTransforms.length;edgesById.set(b.id,edgePositions);
  for(const ring of [b.outer,...b.holes])for(let i=0;i<ring.length;i++){let a=ring[i],c=ring[(i+1)%ring.length];edgePositions.push(a[0],b.height+.05,a[1],c[0],b.height+.05,c[1]);if(lm.has(b.id))edgePositions.push(a[0],.2,a[1],a[0],b.height,a[1]);
  }
  streets.addWindows(b.id,windowTransforms,dummy);
  if(windowTransforms.length>w0)windowRanges.set(b.id,[w0,windowTransforms.length-w0]);
 }
 edgeLines=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0x6f7a68,transparent:true,opacity:.35}));scene.add(edgeLines);windowMatrices=windowTransforms;
 windowMat=new THREE.MeshStandardMaterial({color:0x66796d,roughness:.6,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});windows=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),windowMat,windowTransforms.length);windowTransforms.forEach((m,i)=>windows.setMatrixAt(i,m));windows.setColorAt(0,new THREE.Color(1,1,1));
 // Per-window colour also scales the glow, so at night some rooms are lit and some are dark.
 AtlasDesign.glazingProgram(windows,streets.style,streets.uniform,streets.night);windows.instanceMatrix.needsUpdate=true;scene.add(windows);
 let nr=gable(byId.get('27341267'));gable(byId.get('27341319'),.52);gable(byId.get('40719672'),.6);
 nr.cx=-248.14;nr.cz=-202.98;streets.attachClock(nr.cx,nr.cz,-nr.ang);let cupMat=material(0xe9debf),metal=material(0x986344,{metalness:.24,roughness:.53});let tower=new THREE.Mesh(new THREE.CylinderGeometry(3.1,3.7,8,8),cupMat);tower.position.set(nr.cx,24,nr.cz);tower.castShadow=true;scene.add(addDecor('27341267',tower));let dome=new THREE.Mesh(new THREE.SphereGeometry(3.6,32,18,0,Math.PI*2,0,Math.PI/2),metal);dome.position.set(nr.cx,28,nr.cz);dome.castShadow=true;scene.add(addDecor('27341267',dome));addDecor('27341267',addBox(nr.cx,30,nr.cz,.18,3.881,.18,metal));
 makeTrees();makeLamps();highlightGroup=new THREE.Group();scene.add(highlightGroup);
 for(const l of L){const el=document.createElement('button');el.className='map-label';el.innerHTML=`<span></span>${escape(l.zh)}`;el.ariaLabel='查看'+l.zh;el.onclick=()=>select(l.id,true);$('#labels').appendChild(el);labels.set(l.id,el);}
 engine=true;$('#quality').value=qState.pick;applyQuality(qState.pick==='auto'?'high':qState.pick);syncDecor();resize();setLight(14);setSeason(state.season||'summer');state.ready=true;$('#loading').hidden=true;requestAnimationFrame(frame);loadBlenderModels();
}
// Texture coordinates in model space, matching blender/bake_ground_ao.py: u east, v north.
function worldUV(geo,ox=0,oz=0){const p=geo.attributes.position,uv=new Float32Array(p.count*2),[x0,z0,x1,z1]=MODELS?.bounds||bounds;for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)+ox-x0)/(x1-x0);uv[i*2+1]=(z1-p.getZ(i)-oz)/(z1-z0);}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
function buildState(id){if(!state.timing)return 'solid';const y=H.years[id]?.y;return y===undefined?'ghost':y<=state.year?'solid':'hidden';}
const blenderOn=()=>blender&&$('#layerRoofs').checked;
function syncDecor(){if(!engine)return;syncArcades();const zero=new THREE.Matrix4().makeScale(0,0,0),pos=[];
 for(const b of D.buildings){const show=buildState(b.id)==='solid'&&b.type!=='construction',r=windowRanges.get(b.id);if(r)for(let i=r[0];i<r[0]+r[1];i++)windows.setMatrixAt(i,show?windowMatrices[i]:zero);if(show)for(const v of edgesById.get(b.id))pos.push(v);for(const o of decor.get(b.id)||[])o.visible=show&&!(o.userData.gable&&blenderOn());}
 windows.instanceMatrix.needsUpdate=true;edgeLines.geometry.dispose();edgeLines.geometry=new THREE.BufferGeometry();edgeLines.geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 // The baked occlusion shows today's buildings, so it is switched off inside the time machine.
 for(const m of aoMats)m.aoMapIntensity=state.timing||!$('#layerAO').checked?0:1;if(lampGroup)lampGroup.visible=!state.timing&&$('#layerLamps').checked;syncWeather();dirty=true;}
// Blender layer: illustrative roofs (blender/build_models.py) and baked ground occlusion
// (blender/bake_ground_ao.py). Each building keeps its own mesh, so picking, colours and
// the time machine work as before; if anything fails the plain extrusions stay.
function loadBlenderModels(){
 const off=why=>{console.warn('Blender layer unavailable:',why);$('#layerRoofs').checked=false;$('#layerRoofs').disabled=true;$('#layerAO').disabled=!aoMats[0]?.aoMap;state.blender='off: '+why;};
 if(!MODELS||!ADDONS?.GLTFLoader){off('not bundled');$('#layerAO').disabled=true;return;}
 new THREE.TextureLoader().load(MODELS.groundAO,t=>{t.colorSpace=THREE.NoColorSpace;for(const m of aoMats){m.aoMap=t;m.needsUpdate=true;}syncDecor();},undefined,()=>{$('#layerAO').checked=false;$('#layerAO').disabled=true;});
 let bin;try{bin=Uint8Array.from(atob(MODELS.buildings),c=>c.charCodeAt(0));}catch(e){off(e.message);return;}
 ADDONS.MeshoptDecoder.ready.then(()=>{const loader=new ADDONS.GLTFLoader();loader.setMeshoptDecoder(ADDONS.MeshoptDecoder);loader.parse(bin.buffer,'',gltf=>{try{
  gltf.scene.updateMatrixWorld(true);const parts=D.buildings.map(()=>[[],[]]),v=new THREE.Vector3();
  gltf.scene.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position,bid=g.attributes._bid,ix=g.index,slot=o.material.name==='wall'?1:0;if(!bid||!ix)throw Error('mesh without building index');
   for(let t=0;t<ix.count;t++){const k=bid.getX(ix.getX(t-t%3)),out=parts[k]?.[slot];if(!out)continue;v.fromBufferAttribute(p,ix.getX(t)).applyMatrix4(o.matrixWorld);out.push(v.x,v.y,v.z);}g.dispose();});
  let n=0;D.buildings.forEach((b,k)=>{const [r,w]=parts[k],m=meshes.get(b.id);if(!r.length&&!w.length)return;const geo=new THREE.BufferGeometry(),a=new Float32Array(r.length+w.length);a.set(r);a.set(w,r.length);geo.setAttribute('position',new THREE.BufferAttribute(a,3));geo.addGroup(0,r.length/3,0);geo.addGroup(r.length/3,w.length/3,1);geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();m.userData.blenderGeo=arcadeGeometry(geo,b.id);m.userData.top=geo.boundingBox.max.y;n++;});
  blender=n>0;state.blender=n;setRoofs($('#layerRoofs').checked);}catch(e){off(e.message);}loadPeople(loader);loadTrees(loader);loadVehicles(loader);},e=>off(e?.message||e));}).catch(e=>off(e?.message||e));
}
function setRoofs(on){for(const m of meshes.values()){const g=on?m.userData.blenderGeo:m.userData.plainGeo;if(g&&m.geometry!==g)m.geometry=g;}syncDecor();if(state.selected)showDetail(state.selected);}
function roofNote(id){if(!blenderOn())return '屋顶未单独建模（平顶体量）';const r=MODELS.roofs?.[id];return r?`屋顶：${{h:'四坡顶',g:'双坡（人字）顶',p:'坡屋顶'}[r[0]]}，高约 ${r[1]} m，Blender 按平面生成的示意，非实测`:'平屋顶体量';}
// Illustrative street lamps along footpaths (no lamp survey exists): posts by day,
// warm bulbs and pools of light at night. Hidden in the time machine.
let lampGroup=null,lampBulbMat=null,lampPoolMat=null;
function makeLamps(){lampGroup=new THREE.Group();scene.add(lampGroup);const pts=[],seen=new Set();
 for(const r of D.roads){if(!['footway','path','pedestrian'].includes(r.type))continue;let carry=0;for(let i=0;i<r.points.length-1;i++){const a=r.points[i],b=r.points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.1)continue;for(let d=34-carry;d<len;d+=34){const x=a[0]+dx*d/len-dz/len*2.2,z=a[1]+dz*d/len+dx/len*2.2;if(x<-570||x>720||z<-430||z>780)continue;const k=Math.round(x/14)+','+Math.round(z/14);if(seen.has(k)||blocked(x,z,1.2))continue;seen.add(k);pts.push([x,z]);}carry=(carry+len)%34;}}
 const post=new THREE.InstancedMesh(new THREE.CylinderGeometry(.09,.13,4.2,6),material(0x3e4a44),pts.length);lampBulbMat=new THREE.MeshBasicMaterial({color:0x8a8f86});const bulb=new THREE.InstancedMesh(new THREE.SphereGeometry(.239,8,6),lampBulbMat,pts.length);
 const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),grad=g.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'rgba(255,214,150,.85)');grad.addColorStop(1,'rgba(255,214,150,0)');g.fillStyle=grad;g.fillRect(0,0,64,64);
 lampPoolMat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const pool=new THREE.InstancedMesh(new THREE.PlaneGeometry(9,9).rotateX(-Math.PI/2),lampPoolMat,pts.length);pool.visible=false;
 const o=new THREE.Object3D();pts.forEach(([x,z],i)=>{addObstacle(x,z,.25);o.position.set(x,2.1,z);o.updateMatrix();post.setMatrixAt(i,o.matrix);o.position.y=4.35;o.updateMatrix();bulb.setMatrixAt(i,o.matrix);o.position.y=.3;o.updateMatrix();pool.setMatrixAt(i,o.matrix);});
 post.castShadow=true;lampGroup.add(post,bulb,pool);lampGroup.userData={count:pts.length,pool};AtlasDesign.lampposts(lampGroup,pts);}
function makeTrees(){
 treeGroup=new THREE.Group();scene.add(treeGroup);let seed=20261018;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};const trees=D.trees.map(p=>({p,source:'osm'}));const occupied=new Set();let roadHash=new Map();
 for(const r of D.roads)for(let i=0;i<r.points.length-1;i++){let a=r.points[i],b=r.points[i+1];let xmin=Math.floor((Math.min(a[0],b[0])-8)/40),xmax=Math.floor((Math.max(a[0],b[0])+8)/40),zmin=Math.floor((Math.min(a[1],b[1])-8)/40),zmax=Math.floor((Math.max(a[1],b[1])+8)/40);if((xmax-xmin)*(zmax-zmin)>100)continue;for(let x=xmin;x<=xmax;x++)for(let z=zmin;z<=zmax;z++){let k=x+','+z;if(!roadHash.has(k))roadHash.set(k,[]);roadHash.get(k).push([a,b]);}}
 for(const r of D.roads){if(!['footway','path','pedestrian'].includes(r.type))continue;for(let i=0;i<r.points.length-1;i++){let a=r.points[i],b=r.points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);for(let d=12;d<len;d+=22){if(rand()>.55)continue;let side=rand()>.5?1:-1,offset=9+rand()*10,x=a[0]+dx*d/len-dz/len*offset*side,z=a[1]+dz*d/len+dx/len*offset*side;if(x< -570||x>720||z< -430||z>780)continue;let k=Math.round(x/12)+','+Math.round(z/12);if(occupied.has(k)||blocked(x,z,7,true)||(roadHash.get(cellKey(x,z))||[]).some(([v,w])=>segDist(x,z,v,w)<5))continue;if(D.land.some(p=>['pitch','water','parking'].includes(p.type)&&pointIn([x,z],p.points)))continue;trees.push({p:[x,z],source:'illustrative'});occupied.add(k);}}}
 AtlasDesign.gardenSites(streets,trees,D,(x,z,r)=>blocked(x,z,r,true),pointIn,onRoadIsland);
 const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.204,.379,5.82,8),material(0x644b39),trees.length),o=new THREE.Object3D();
 // Three illustrative crown shapes (blender/build_trees.py): broad, upright and conifer.
 // Simple shapes stand in until the Blender crowns have loaded.
 const kinds=trees.map(()=>{const a=rand(),b=rand(),d=rand();return {r:[a,b,d],k:a<.18?'conifer':b<.35?'oval':'round'};}),count=k=>kinds.filter(x=>x.k===k).length;
 const crownMat=AtlasDesign.foliageMaterial(material(0xffffff,{flatShading:true})),placeholder={round:new THREE.IcosahedronGeometry(1,1),oval:new THREE.IcosahedronGeometry(1,1).scale(.8,1.15,.8),conifer:new THREE.ConeGeometry(.9,2.2,8).translate(0,.1,0)};
 for(const k of ['round','oval','conifer']){const m=new THREE.InstancedMesh(placeholder[k],crownMat,count(k));m.castShadow=true;m.receiveShadow=true;m.userData.kind=k;crownMeshes[k]=m;treeGroup.add(m);}
 const next={round:0,oval:0,conifer:0};
 trees.forEach((t,i)=>{let h=6.4+rand()*5.9,rad=3.65+rand()*2.55;const {r,k}=kinds[i];if(k==='conifer'){rad*=.62;h*=1.12;}else if(k==='oval')rad*=.78;const wall=edgeDist(t.p[0],t.p[1],8);if(wall<rad+.4)rad=Math.max(1.3,wall-.4);addObstacle(t.p[0],t.p[1],.532);
  streets.addTree({x:t.p[0],z:t.p[1],kind:k,rad,h,code:r[0],seed:i*73+13});
  o.position.set(t.p[0],2.91,t.p[1]);o.scale.set(1,1,1);o.rotation.set(0,0,0);o.updateMatrix();trunk.setMatrixAt(i,o.matrix);o.position.y=h;o.scale.set(rad,h*.58,rad);o.rotation.y=rand()*Math.PI;o.updateMatrix();const j=next[k]++;crownMeshes[k].setMatrixAt(j,o.matrix);treeRand[i]=r;treeSlot[i]=[k,j];});
 crownMesh=crownMeshes.round;trunk.castShadow=true;treeGroup.add(trunk);treeGroup.userData.trunks=trunk;treeGroup.userData.count=trees.length;
}
function syncSidebar(){const hidden=innerWidth<=760&&!$('#sidebar').classList.contains('open');$('#sidebar').inert=hidden;$('#sidebar').setAttribute('aria-hidden',String(hidden));}
function resize(){syncSidebar();if(!renderer)return;let r=$('#viewport').getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();dirty=true;}
const SNOW=new THREE.Color(0xf3f6f8);
function highlight(id){const useEra=$('#layerEra').checked,use=$('#layerUse').checked&&!useEra;for(const [bid,m] of meshes){let active=bid===id&&state.mode==='top'&&!state.photo,ghost=state.timing&&m.userData.year===null;let eraColor=useEra?(m.userData.year?new THREE.Color(eraOf(m.userData.year).color):new THREE.Color(0xd8d9cc)):null;m.material[0].color.copy(active?new THREE.Color(0xc9763f):eraColor||(use?new THREE.Color(categories[byId.get(bid).category]):new THREE.Color(m.userData.colors[0]).lerp(SNOW,state.season==='winter'?.8:0)));m.material[1].color.copy(active?new THREE.Color(0xe6a575):eraColor||(use?new THREE.Color(categories[byId.get(bid).category]):new THREE.Color(m.userData.colors[1])));const construction=byId.get(bid).type==='construction',needGhost=ghost||construction;m.material[0].transparent=m.material[1].transparent=needGhost;m.material[0].opacity=m.material[1].opacity=construction?.105:needGhost?.30:1;m.material[0].depthWrite=m.material[1].depthWrite=!needGhost;m.material[0].needsUpdate=m.material[1].needsUpdate=true;m.castShadow=!needGhost;}
 while(highlightGroup.children.length){let m=highlightGroup.children[0];highlightGroup.remove(m);m.geometry?.dispose();m.material?.dispose();}if(id&&buildState(id)!=='hidden'&&(state.mode==='top'||orbit.r>246)){const b=byId.get(id),positions=b.outer.map(p=>new THREE.Vector3(p[0],b.height+.4,p[1]));let g=new THREE.BufferGeometry().setFromPoints(positions);const loop=new THREE.LineLoop(g,new THREE.LineBasicMaterial({color:0xffa44e,depthTest:false,transparent:true,opacity:.95}));loop.renderOrder=5;highlightGroup.add(loop);}for(const [bid,el] of labels)el.classList.toggle('active',bid===id);dirty=true;}
function go(to,duration=1000){fly={from:{...orbit},to:{...orbit,...to},start:performance.now(),duration:reduced?0:duration};dirty=true;}
function focusBuilding(id){const b=byId.get(id),wide=innerWidth>760;const portal=streets.doors.get(id),top=state.mode==='top';
 const reach=Math.max(...b.outer.map(p=>Math.hypot(p[0]-b.center[0],p[1]-b.center[1])));
 let theta=orbit.theta;
 if(!top&&portal){
   const aim=portal.angle+.182;
   theta+=Math.atan2(Math.sin(aim-theta),Math.cos(aim-theta));
 }
 const r=top?Math.max(190,reach*3.48):Math.max(85,Math.min(410,reach*(wide?2.75:4.19)+b.height*1.13));
 const offset=wide?Math.min(.162,128/Math.max(1,renderer.domElement.clientHeight)) * r:0;
 const pitch=top?.015:1.064;
 const vertical=wide?0:Math.min(1.21,.196/Math.max(.26,Math.cos(pitch)))*r;
 go({x:b.center[0]+Math.cos(theta)*offset+Math.sin(theta)*vertical,z:b.center[1]-Math.sin(theta)*offset+Math.cos(theta)*vertical,r,phi:pitch,theta},1010);}
function home(){if(indoor.room)indoor.leave(false);stopGuide();state.mode='orbit';syncWalkLook();setModeButtons();closeDetail();endTour();go(campusHome,1000);}
function setModeButtons(){$$('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===state.mode);b.setAttribute('aria-pressed',String(b.dataset.view===state.mode));});$('#viewport').classList.toggle('walking',state.mode==='walk');$('#walkControls').hidden=state.mode!=='walk';$('#mapHint').textContent=state.mode==='top'?'拖动平移 · 滚轮缩放 · 点击查看建筑':'拖动旋转 · 滚轮缩放 · 右键拖动平移';}
function startAtDoor(id){
   const entry=AtlasDesign.campusEntry(streets.specs.get(id),blocked,hitObstacle,streets.roadDistance);
   if(!entry)return false;
   if(state.timing)tmClose();
   const {x,z,yaw,pitch}=entry;
   fly=null;stopGuide();endTour();keys.clear();vel.x=vel.z=0;
   Object.assign(walk,{x,z,yaw,pitch});state.mode='walk';state.nearby=undefined;state.approach={id,x,z,yaw};
   setModeButtons();syncWalkLook();updateNearby();dirty=true;return true;
 }
 function setMode(mode){if(indoor.room)indoor.leave(false);if(!engine){toast('3D 图形尚未就绪');return;}if(mode===state.mode)return;fly=null;if(mode==='walk'){if(startAtDoor(state.selected||'27341267'))return;endTour();let b=byId.get(state.selected||'27341267'),best=null;for(const r of D.roads){if(!['footway','path','pedestrian'].includes(r.type)||r.access==='private'||r.access==='no'||r.foot==='no')continue;for(let i=0;i<r.points.length-1;i++){let a=r.points[i],c=r.points[i+1],dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((b.center[0]-a[0])*dx+(b.center[1]-a[1])*dz)/(dx*dx+dz*dz||1)));let radius=Math.max(...b.outer.map(p=>Math.hypot(p[0]-b.center[0],p[1]-b.center[1]))),desired=Math.max(55,radius+38);for(const u of [t,0,.25,.5,.75,1]){let x=a[0]+dx*u,z=a[1]+dz*u,d=Math.hypot(x-b.center[0],z-b.center[1]);if(d<desired*.8||d>desired*1.7||blocked(x,z,4))continue;let obstructed=false;for(let n=1;n<10;n++){let f=n/10,px=x+(b.center[0]-x)*f,pz=z+(b.center[1]-z)*f;for(const other of hash.get(cellKey(px,pz))||[]){if(other.id!==b.id&&pointIn([px,pz],other.outer)&&!other.holes.some(h=>pointIn([px,pz],h))){obstructed=true;break;}}if(obstructed)break;}let score=Math.abs(d-desired)+(obstructed?250:0);if(!best||score<best.score)best={x,z,d,score};}}}
 if(!best){toast('附近没有可用的漫游起点');return;}walk.x=best.x;walk.z=best.z;walk.yaw=Math.atan2(b.center[0]-walk.x,-(b.center[1]-walk.z));walk.pitch=Math.atan2(Math.min(b.height*.4,12)-2.6,best.d);toast('拖动环顾，WASD 或方向键移动；这是简化地面视角。');
 }else if(state.mode==='walk'){orbit.x=walk.x;orbit.z=walk.z;orbit.r=400;orbit.theta=-walk.yaw;}
 state.mode=mode;if(mode==='top')go({phi:.015},700);if(mode==='orbit')go({phi:.8},700);setModeButtons();syncWalkLook();dirty=true;}
function paintWindows(night){if(!windows)return;const c=new THREE.Color();for(let i=0;i<windows.count;i++){const h=((i*2654435761)>>>0)/4294967296;if(!night)c.setRGB(1,1,1);else if(h<.58)c.setRGB(1,.82+h*.25,.6+h*.5);else c.setRGB(.1,.12,.17);windows.setColorAt(i,c);}windows.instanceColor.needsUpdate=true;}
let sunDir=null;
// The shadow map follows the view: a tight box close up gives crisp, soft-edged shadows.
function followShadow(){if(!sun||!sunDir)return;const walking=state.mode==='walk',half=walking?140:Math.max(160,Math.min(1200,orbit.r*.95)),tex=2*half/2048,x=Math.round((walking?walk.x:orbit.x)/tex)*tex,z=Math.round((walking?walk.z:orbit.z)/tex)*tex;
 sun.target.position.set(x,0,z);sun.target.updateMatrixWorld();sun.position.set(x+sunDir.x*1400,sunDir.y*1400,z+sunDir.z*1400);const c=sun.shadow.camera;if(c.right!==half){c.left=-half;c.right=half;c.top=half;c.bottom=-half;c.near=10;c.far=3200;c.updateProjectionMatrix();sun.shadow.normalBias=Math.max(.12,tex*1.1);}}
function setLight(v){state.time=+v;if(indoor.room){indoor.room.illuminate(+v);indoor.changed(false);}$('#timeRange').value=v;let h=Math.floor(v),m=String(Math.round((v%1)*60)%60).padStart(2,'0');$('#timeOutput').textContent=String(h).padStart(2,'0')+':'+m;let night=v>=19.5||v<=6.5,dusk=v>=17&&v<19.5;$('#lightName').textContent=night?'夜间光影':dusk?'日落光影':v<12?'晨间光影':'午后光影';$('#sunIcon').textContent=night?'☾':dusk?'◒':'☀';$('#viewport').classList.toggle('night',night);if(!engine)return;let angle=(v-6)/14*Math.PI;sunDir=new THREE.Vector3(-Math.cos(angle)*900,Math.max(60,Math.sin(angle)*1000),-600).normalize();followShadow();const L=skyAt(v);sun.intensity=L.sunI;sun.color.copy(L.sun);ambient.intensity=L.amb;scene.background.copy(L.bg);paintSky(L.top.getHex(),L.hor.getHex());scene.fog.color.copy(scene.background);renderer.toneMappingExposure=L.exp;if(clouds)clouds.material.color.copy(L.cloud);windowMat.color.setHex(night?0x395a70:0x557a99);if(lampBulbMat){lampBulbMat.color.setHex(night?0xffe0a8:dusk?0xd9c39a:0x8a8f86);lampGroup.userData.pool.visible=night;}windowMat.emissive.setHex(night?0xdca958:0x000000);windowMat.emissiveIntensity=night?1.435:0;if(paintWindows.night!==night){paintWindows(night);paintWindows.night=night;}syncTrafficLights();dirty=true;}
function updateCamera(){
 const fov=state.mode==='walk'?63:42;
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
 streets.update({state,orbit,walk,quality:qState.level,on:$('#layerDetail').checked,roofs:blenderOn(),trees:$('#layerTrees').checked});
 edgeLines.visible=state.mode!=='walk'&&orbit.r>191;highlightGroup.visible=state.mode!=='walk'&&!state.photo&&(state.mode==='top'||orbit.r>246);stars.visible=state.mode!=='top'&&(state.time>=19.3||state.time<=6.44);
 stars.material.opacity=Math.min(1,Math.max(0,state.time>=19.3?(state.time-19.3)*.85:(6.44-state.time)*1.65));
 if(state.mode==='walk'){camera.position.set(walk.x,2.6,walk.z);camera.lookAt(walk.x+Math.sin(walk.yaw)*100,2.6+Math.tan(walk.pitch)*100,walk.z-Math.cos(walk.yaw)*100);}else{let s=Math.sin(orbit.phi);camera.position.set(orbit.x+orbit.r*s*Math.sin(orbit.theta),orbit.r*Math.cos(orbit.phi),orbit.z+orbit.r*s*Math.cos(orbit.theta));camera.lookAt(orbit.x,0,orbit.z);}if(sky)sky.position.set(camera.position.x,0,camera.position.z);if(state.mode!=='walk'){scene.fog.near=Math.max(700,orbit.r*1.7);scene.fog.far=orbit.r*4.2+900;}followShadow();waterTime.value=performance.now()/1000;const nearP=state.mode==='walk'?.2:Math.max(.5,Math.min(30,orbit.r*.012));if(camera.near!==nearP){camera.near=nearP;camera.updateProjectionMatrix();}camera.updateMatrixWorld();$('#compass').style.transform=`rotate(${state.mode==='walk'?walk.yaw*180/Math.PI:orbit.theta*180/Math.PI}deg)`;}
function updateLabels(){let w=renderer.domElement.clientWidth,h=renderer.domElement.clientHeight,rects=[];const on=$('#layerLabels').checked,items=[];
 for(const l of L){const b=byId.get(l.id),el=labels.get(l.id),pos=new THREE.Vector3(b.center[0],(blenderOn()&&meshes.get(l.id)?.userData.top||b.height)+10,b.center[1]);items.push({l,el,pos,d:pos.distanceTo(camera.position)});}
 // The selected landmark first, then the nearest: a far label gives way to a near one.
 items.sort((a,b)=>(b.l.id===state.selected)-(a.l.id===state.selected)||a.d-b.d);
 for(const {l,el,pos,d} of items){pos.project(camera);let x=(pos.x+1)*w/2,y=(-pos.y+1)*h/2;
  if(state.mode==='walk'){
     if(state.nearby===l.id||d>111){el.hidden=true;continue;}
     const b=byId.get(l.id),steps=Math.ceil(d/3.4);
     let obscured=false;
     for(let j=1;j<steps;j++){
       const q=j/steps,front=buildingAt(walk.x+(b.center[0]-walk.x)*q,walk.z+(b.center[1]-walk.z)*q);
       if(front&&front.id!==l.id&&front.height>2.6+q*(b.height+7.4)){obscured=true;break;}
     }
     if(obscured){el.hidden=true;continue;}
   }
   if(!el._w){el.hidden=false;el.style.left='-999px';el._w=el.offsetWidth||Math.max(76,l.zh.length*10+22);el._h=el.offsetHeight||27;}
  let rw=el._w,rh=el._h,rr={x:x-rw/2,y:y-rh,w:rw,h:rh};let hidden=!on||pos.z>1||pos.z< -1||x<rw/2+8||x>w-rw/2-8||y<75||y>h-100||(state.mode==='walk'&&d>250);if(!hidden&&state.timing&&(H.years[l.id]?.y||9999)>state.year)hidden=true;if(!hidden&&state.selected&&innerWidth>760&&x>w-325&&y>80)hidden=true;if(!hidden&&state.mode==='walk'&&state.nearby&&x<339&&y<335)hidden=true;
   if(!hidden&&state.mode!=='walk'&&!state.selected&&!$('#viewport').classList.contains('explored')&&x<262&&y<195)hidden=true;
   if(!hidden&&state.selected&&state.mode!=='top'&&l.id!==state.selected&&orbit.r<240)hidden=true;
   if(!hidden&&x>w-rw/2-74&&y<364)hidden=true;
   if(!hidden&&x<271+rw/2&&y>h-156)hidden=true;
   if(!hidden&&x>w-188-rw/2&&y>h-146)hidden=true;
   if(!hidden&&rects.length>=Math.max(6,Math.min(15,Math.round(w*h/52600)))&&state.mode!=='top')hidden=true;
   if(!hidden&&rects.some(r=>rr.x<r.x+r.w+6&&rr.x+rr.w>r.x-6&&rr.y<r.y+r.h+6&&rr.y+rr.h>r.y-6))hidden=true;el.hidden=hidden;if(!hidden){el.style.left=x+'px';el.style.top=y+'px';rects.push(rr);}}
}
function drawMini(){const canvas=$('#miniMap'),c=canvas.getContext('2d');c.clearRect(0,0,320,224);c.fillStyle='#e8edde';c.fillRect(0,0,320,224);let sx=320/(bounds[2]-bounds[0]),sz=224/(bounds[3]-bounds[1]);for(const b of D.buildings){const y=H.years[b.id]?.y;if(state.timing&&y!==undefined&&y>state.year)continue;c.beginPath();b.outer.forEach((p,i)=>{let x=(p[0]-bounds[0])*sx,z=(p[1]-bounds[1])*sz;i?c.lineTo(x,z):c.moveTo(x,z);});c.closePath();c.fillStyle=b.id===state.selected?'#d75d26':state.timing&&y===undefined?'#dfe4d3':state.timing?'#8d9c7c':'#b6c0a7';c.fill();}let x=((state.mode==='walk'?walk.x:orbit.x)-bounds[0])*sx,z=((state.mode==='walk'?walk.z:orbit.z)-bounds[1])*sz;if(state.mode==='walk'){const a=Math.atan2(-Math.cos(walk.yaw),Math.sin(walk.yaw));c.fillStyle='#d4784355';c.beginPath();c.moveTo(x,z);c.arc(x,z,22,a-.5,a+.5);c.closePath();c.fill();}c.strokeStyle='#d47843';c.lineWidth=1.5;c.beginPath();c.arc(x,z,10,0,Math.PI*2);c.stroke();c.fillStyle='#bd5627';c.beginPath();c.arc(x,z,3,0,Math.PI*2);c.fill();}
// Illustrative seasonal weather (not a forecast): snow in winter, leaves in autumn,
// petals in spring. Particles live in a box around the view and wrap around it.
let weather=null;
const WEATHER={winter:{n:2600,size:2.4,walk:.26,fall:[2.4,3.8],sway:.7,colors:[0xffffff,0xeef4fa],shape:'snow'},autumn:{n:900,size:3,walk:.55,fall:[1.6,2.6],sway:2.4,colors:[0xd9622b,0xe8a23a,0xb8401f,0xc99a34,0x9c4a22],shape:'leaf'},spring:{n:1000,size:2.4,walk:.4,fall:[.9,1.7],sway:2,colors:[0xf7c6d4,0xfbe1ea,0xf2a9c0,0xffffff],shape:'leaf'}};
function weatherTexture(shape){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');
 if(shape==='snow'){const r=g.createRadialGradient(32,32,0,32,32,30);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.9)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);}
 else{g.translate(32,32);g.rotate(.6);g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,26,13,0,0,Math.PI*2);g.fill();g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;g.beginPath();g.moveTo(-24,0);g.lineTo(24,0);g.stroke();}
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t;}
function makeWeather(sea){if(weather){scene.remove(weather.pts);weather.pts.geometry.dispose();weather.pts.material.map.dispose();weather.pts.material.dispose();weather=null;}
 const c=WEATHER[sea];if(!c||!scene)return;const n=c.n,pos=new Float32Array(n*3),col=new Float32Array(n*3),speed=new Float32Array(n),phase=new Float32Array(n),tmp=new THREE.Color();let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<n;i++){pos[i*3]=(rnd()-.5)*2;pos[i*3+1]=rnd();pos[i*3+2]=(rnd()-.5)*2;tmp.setHex(c.colors[i%c.colors.length]);col.set([tmp.r,tmp.g,tmp.b],i*3);speed[i]=c.fall[0]+rnd()*(c.fall[1]-c.fall[0]);phase[i]=rnd()*Math.PI*2;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
 const pts=new THREE.Points(geo,new THREE.PointsMaterial({size:c.size,map:weatherTexture(c.shape),vertexColors:true,transparent:true,depthWrite:false,alphaTest:.08,sizeAttenuation:true}));pts.frustumCulled=false;pts.renderOrder=3;scene.add(pts);
 // Positions start as unit offsets; the first step spreads them over the current view.
 weather={pts,c,speed,phase,init:false};geo.setDrawRange(0,Math.round(n*QUALITY[qState.level].weather));syncWeather();}
function syncWeather(){if(!weather)return;weather.pts.visible=$('#layerWeather').checked&&!state.timing;dirty=true;}
function stepWeather(dt,t){if(!weather||!weather.pts.visible)return;const walking=state.mode==='walk',cx=walking?walk.x:orbit.x,cz=walking?walk.z:orbit.z,R=walking?48:Math.min(650,Math.max(140,orbit.r*.75)),H=walking?32:Math.min(240,Math.max(60,orbit.r*.3)),p=weather.pts.geometry.attributes.position.array,{speed,phase,c}=weather,sway=c.sway,s=t/1000;
 weather.pts.material.size=walking?c.walk:c.size*Math.min(2.6,Math.max(.8,orbit.r/400));
 const wrap=(v,o)=>o+((((v-o+R)%(2*R))+2*R)%(2*R))-R;
 for(let i=0;i<speed.length;i++){let k=i*3;if(!weather.init){p[k]=cx+p[k]*R;p[k+1]*=H;p[k+2]=cz+p[k+2]*R;}
  p[k+1]-=speed[i]*dt*(walking?1:3);p[k]+=Math.sin(s*.7+phase[i])*sway*dt;p[k+2]+=Math.cos(s*.5+phase[i]*1.3)*sway*.6*dt;if(p[k+1]<0)p[k+1]+=H;else if(p[k+1]>H)p[k+1]=H*(phase[i]/6.3);p[k]=wrap(p[k],cx);p[k+2]=wrap(p[k+2],cz);}
 weather.init=true;weather.pts.geometry.attributes.position.needsUpdate=true;dirty=true;}
// Illustrative students and professors (blender/build_people.py) walking the footpaths.
// Generic low-poly figures, not real people. Each body part is one InstancedMesh;
// legs and arms swing as they walk. Shown from close range and on foot only.
let people=null;
const HIP=.86,SHOULDER=1.42;
const SKIN=[0xf1d3bd,0xe8bf9d,0xd6a27a,0xc08a5f,0x9c6a45,0x7a4f32,0x5c3a24];
const HAIR=[0x1d1713,0x2d2018,0x4a3222,0x6b4a2e,0x9a7a4c,0xc9b48a,0x8f8a84,0xc7c3bd];
const SHIRT={summer:[0x3f6fb5,0xd85a3a,0x2f8a6a,0xe8c34a,0xf2f2ee,0x7a4fa0,0xd9827a,0x4fa3c9,0xe07a2e],winter:[0x2b3a55,0x7a2e2e,0x2f4a3a,0x5a5a62,0xb5452e,0x3a5f8a,0x4a3a2e]};
const PANTS=[0x2e3440,0x3b4a66,0x5a4a3a,0x23262b,0x6a6e72,0xb7a582];
const COAT=[0x2c2f36,0x4a3b30,0x3b4250,0x5b5145,0x6e3b33];
const BAG=[0xd9622b,0x2f6fb0,0x3a7a52,0x24272c,0xc9a03a,0x8a3f6a];
function glbGeometries(gltf){gltf.scene.updateMatrixWorld(true);const geo={};gltf.scene.traverse(o=>{if(o.isMesh){const q=o.geometry.attributes.position,f=new Float32Array(q.count*3);for(let i=0;i<q.count;i++)f.set([q.getX(i),q.getY(i),q.getZ(i)],i*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setIndex(o.geometry.index);g.applyMatrix4(o.matrixWorld);geo[o.name]=g;}});return geo;}
function loadTrees(loader){if(!MODELS?.trees)return;let bin;try{bin=Uint8Array.from(atob(MODELS.trees),c=>c.charCodeAt(0));}catch(e){return;}
 loader.parse(bin.buffer,'',gltf=>{const geo=glbGeometries(gltf);let n=0;for(const k of ['round','oval','conifer']){const g=geo['crown_'+k];if(g&&crownMeshes[k]){crownMeshes[k].geometry.dispose();crownMeshes[k].geometry=g;n++;}}state.treeModels=n;dirty=true;},e=>console.warn('tree crowns unavailable:',e?.message||e));}
function loadPeople(loader){if(!MODELS?.people)return;let bin;try{bin=Uint8Array.from(atob(MODELS.people),c=>c.charCodeAt(0));}catch(e){return;}
 loader.parse(bin.buffer,'',gltf=>{try{makePeople(gltf);}catch(e){console.warn('figures unavailable:',e.message);}},e=>console.warn('figures unavailable:',e?.message||e));}
function makePeople(gltf){gltf.scene.updateMatrixWorld(true);const geo={};// Positions arrive quantised (normalised int16): unpack to floats before moving them into place.
 gltf.scene.traverse(o=>{if(o.isMesh){const q=o.geometry.attributes.position,f=new Float32Array(q.count*3);for(let i=0;i<q.count;i++)f.set([q.getX(i),q.getY(i),q.getZ(i)],i*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setIndex(o.geometry.index);g.applyMatrix4(o.matrixWorld);geo[o.name]=g;}});
 // Routes: footpaths that never pass through a building, a tree trunk or a lamp post.
 const routes=[];for(const r of D.roads){if(!['footway','path','pedestrian'].includes(r.type)||r.points.length<2)continue;const pts=r.points,cum=[0];let ok=true;
  for(let i=1;i<pts.length&&ok;i++){const a=pts[i-1],b=pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);cum.push(cum[i-1]+len);for(let d=0;d<=len;d+=1.5){const x=a[0]+(b[0]-a[0])*d/(len||1),z=a[1]+(b[1]-a[1])*d/(len||1);if(x<-560||x>700||z<-420||z>770||blocked(x,z,1.3)||hitObstacle(x,z,1.3)){ok=false;break;}}}
  if(ok&&cum[cum.length-1]>25)routes.push({pts,cum,len:cum[cum.length-1]});}
 if(!routes.length)return;const total=routes.reduce((a,r)=>a+r.len,0);let seed=1756;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const pickRoute=()=>{let t=rnd()*total;for(const r of routes){if((t-=r.len)<=0)return r;}return routes[0];};
 const S=260,P=70,N=S+P,agents=[];
 for(let i=0;i<N;i++){const prof=i>=S,r=pickRoute();agents.push({prof,r,s:rnd()*r.len,dir:rnd()<.5?1:-1,lane:.35+rnd()*.6,speed:prof?1.05+rnd()*.25:1.2+rnd()*.35,phase:rnd()*6.3,seg:0,skin:SKIN[(rnd()*SKIN.length)|0],hair:HAIR[prof&&rnd()<.45?6+((rnd()*2)|0):(rnd()*6)|0],shirt:rnd(),pants:PANTS[(rnd()*PANTS.length)|0],coat:COAT[(rnd()*COAT.length)|0],bag:BAG[(rnd()*BAG.length)|0],x:0,z:0,hx:0,hz:-1,wait:0});}
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,flatShading:true}),mk=(name,count)=>{const m=new THREE.InstancedMesh(geo[name],mat,count);m.castShadow=true;m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);group.add(m);return m;};
 const group=new THREE.Group();group.visible=false;scene.add(group);
 const parts={student:mk('torso_student',S),prof:mk('torso_prof',P),backpack:mk('backpack',S),briefcase:mk('briefcase',P),head:mk('head',N),hair:mk('hair',N),leg:mk('leg',2*N),arm:mk('arm',2*N)};
 people={group,agents,parts,routes:routes.length};colorPeople();}
function colorPeople(){if(!people)return;const c=new THREE.Color(),P=people.parts,pal=state.season==='winter'||state.season==='autumn'?SHIRT.winter:SHIRT.summer;let k={student:0,prof:0,backpack:0,briefcase:0,head:0,hair:0,leg:0,arm:0};
 for(const a of people.agents){const top=a.prof?a.coat:pal[(a.shirt*pal.length)|0];P[a.prof?'prof':'student'].setColorAt(k[a.prof?'prof':'student']++,c.setHex(top));if(a.prof)P.briefcase.setColorAt(k.briefcase++,c.setHex(0x5a3a24));else P.backpack.setColorAt(k.backpack++,c.setHex(a.bag));
  P.head.setColorAt(k.head++,c.setHex(a.skin));P.hair.setColorAt(k.hair++,c.setHex(a.hair));for(let j=0;j<2;j++){P.leg.setColorAt(k.leg++,c.setHex(a.prof?0x2a2c31:a.pants));P.arm.setColorAt(k.arm++,c.setHex(top));}}
 for(const m of Object.values(P))if(m.instanceColor)m.instanceColor.needsUpdate=true;people.colorOrder=true;}
const peopleOn=()=>people&&$('#layerPeople').checked&&!state.timing&&(state.mode==='walk'||orbit.r<480);
function routeAt(r,s,out){let i=1;while(i<r.cum.length-1&&r.cum[i]<s)i++;const a=r.pts[i-1],b=r.pts[i],seg=r.cum[i]-r.cum[i-1]||1,t=(s-r.cum[i-1])/seg;out.x=a[0]+(b[0]-a[0])*t;out.z=a[1]+(b[1]-a[1])*t;out.dx=(b[0]-a[0])/seg;out.dz=(b[1]-a[1])/seg;return out;}
const _M=new THREE.Matrix4(),_L=new THREE.Matrix4(),_R=new THREE.Matrix4(),_T=new THREE.Matrix4(),_p={x:0,z:0,dx:0,dz:0};
function stepPeople(dt){if(!people)return;const on=peopleOn();people.group.visible=!!on;if(!on)return;
 const night=state.time>=19.5||state.time<=6.5,share=(night?.3:1)*QUALITY[qState.level].people,A=people.agents,P=people.parts,grid=new Map(),key=(x,z)=>Math.floor(x/2)+','+Math.floor(z/2);
 A.forEach((a,i)=>{if(!(a.x||a.z)||(i%10)/10>=share)return;const k=key(a.x,a.z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);});
 const k={student:0,prof:0,backpack:0,briefcase:0,head:0,hair:0,leg:0,arm:0};
 A.forEach((a,i)=>{if((i%10)/10>=share)return;routeAt(a.r,a.s,_p);const hx=_p.dx*a.dir,hz=_p.dz*a.dir;
  // keep to the right of the path; slow down behind someone instead of walking through them
  const x=_p.x-hz*a.lane,z=_p.z+hx*a.lane;let blockedAhead=false;for(const dx of [-1,0,1])for(const dz of [-1,0,1])for(const o of grid.get(key(x+dx*2,z+dz*2))||[]){if(o===a)continue;const ox=o.x-x,oz=o.z-z,d=Math.hypot(ox,oz);if(d<.75&&ox*hx+oz*hz>0&&o.hx*hx+o.hz*hz>.3)blockedAhead=true;}
  if(state.mode==='walk'&&Math.hypot(walk.x-x,walk.z-z)<1.1&&(walk.x-x)*hx+(walk.z-z)*hz>0)blockedAhead=true;
  const v=blockedAhead?0:a.speed;a.s+=v*dt*a.dir;if(a.s<0){a.s=0;a.dir=1;}else if(a.s>a.r.len){a.s=a.r.len;a.dir=-1;}a.x=x;a.z=z;a.hx=hx;a.hz=hz;a.phase+=v*dt*4.5;
  const sw=Math.sin(a.phase)*(v?.45:0),bob=v?Math.abs(Math.sin(a.phase))*.035:0;_M.makeRotationY(Math.atan2(-hx,-hz)).setPosition(x,bob,z);
  const torso=a.prof?'prof':'student';P[torso].setMatrixAt(k[torso]++,_M);P.head.setMatrixAt(k.head++,_M);P.hair.setMatrixAt(k.hair++,_M);if(!a.prof)P.backpack.setMatrixAt(k.backpack++,_M);
  for(const side of [-1,1]){_L.copy(_M).multiply(_T.makeTranslation(side*.1,HIP,0)).multiply(_R.makeRotationX(sw*side));P.leg.setMatrixAt(k.leg++,_L);
   _L.copy(_M).multiply(_T.makeTranslation(side*.235,SHOULDER,0)).multiply(_R.makeRotationX(-sw*side*.75));P.arm.setMatrixAt(k.arm++,_L);if(a.prof&&side===1)P.briefcase.setMatrixAt(k.briefcase++,_L);}});
 for(const [n,m] of Object.entries(P)){m.count=k[n];m.instanceMatrix.needsUpdate=true;}dirty=true;}
const personNear=(x,z,r)=>!!people&&peopleOn()&&people.agents.some(a=>Math.hypot(a.x-x,a.z-z)<r);
// Quality: high / balanced / saver, or auto (starts high and steps down when the frame
// rate stays low while things move). Saved in this browser only.
const QUALITY={high:{ratio:1.8,shadow:2048,people:1,weather:1,zh:'高'},balanced:{ratio:1.3,shadow:1024,people:.6,weather:.6,zh:'均衡'},saver:{ratio:1,shadow:1024,people:.3,weather:.35,zh:'省电'}};
const qState={pick:(()=>{try{return localStorage.getItem('atlas-quality')||'auto';}catch(e){return 'auto';}})(),level:'high',frames:[],stepped:0};
function applyQuality(level){if(!QUALITY[level])level='high';qState.level=level;const q=QUALITY[level];if(!renderer)return;renderer.setPixelRatio(Math.min(devicePixelRatio,q.ratio));
 if(sun&&sun.shadow.mapSize.x!==q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);sun.shadow.map?.dispose();sun.shadow.map=null;}
 if(weather)weather.pts.geometry.setDrawRange(0,Math.round(weather.c.n*q.weather));resize();$('#qualityNow').textContent=q.zh;dirty=true;}
function setQuality(pick){qState.pick=pick;try{localStorage.setItem('atlas-quality',pick);}catch(e){}$('#quality').value=pick;qState.frames=[];applyQuality(pick==='auto'?'high':pick);}
// Called on every drawn frame; only frames drawn back to back (things moving) count.
function watchFrameRate(t){if(qState.pick!=='auto'||qState.level==='saver')return;const f=qState.frames;if(f.length&&t-f[f.length-1]>250)f.length=0;f.push(t);if(f.length<90)return;const fps=1000*(f.length-1)/(t-f[0]);f.length=0;
 if(fps<26){applyQuality(qState.level==='high'?'balanced':'saver');qState.stepped++;toast(`画面不够流畅（约 ${Math.round(fps)} 帧/秒），已自动调到「${QUALITY[qState.level].zh}」画质`);}}
// Photo mode: hide the interface, then save the view with a small caption.
function setPhoto(on){document.body.classList.toggle('photo-mode',on);$('#photoBar').hidden=!on;state.photo=on;resize();dirty=true;}
async function savePhoto(){if(indoor.room)indoor.draw();else{updateCamera();renderCampus();}const src=renderer.domElement,c=document.createElement('canvas');c.width=src.width;c.height=src.height;const g=c.getContext('2d');g.drawImage(src,0,0);
 const k=c.width/1200,pad=18*k,seasons={spring:'春',summer:'夏',autumn:'秋',winter:'冬'},line1=indoor.room?('Princeton · '+indoor.room.name+' / '+$('#roomArea').textContent):'Princeton Campus Atlas',line2=`${seasons[state.season]||'夏'} · ${$('#timeOutput').textContent} · 示意模型 · © OpenStreetMap contributors`;
 g.font=`600 ${Math.round(22*k)}px Georgia,serif`;const w=Math.max(g.measureText(line1).width,(g.font=`${Math.round(13*k)}px sans-serif`,g.measureText(line2).width));g.fillStyle='rgba(252,252,245,.86)';g.fillRect(pad,c.height-pad-62*k,w+28*k,62*k);
 g.fillStyle='#24342e';g.font=`600 ${Math.round(22*k)}px Georgia,serif`;g.fillText(line1,pad+14*k,c.height-pad-34*k);g.font=`${Math.round(13*k)}px sans-serif`;g.fillStyle='#55625a';g.fillText(line2,pad+14*k,c.height-pad-12*k);
 const name=`princeton-atlas-${new Date().toISOString().slice(0,10)}.png`,blob=await new Promise(r=>c.toBlob(r,'image/png'));state.lastPhoto={name,bytes:blob.size,w:c.width,h:c.height};
 const file=new File([blob],name,{type:'image/png'});// Phones and tablets get the share sheet (Save Image goes to Photos); computers download the file.
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'Princeton Campus Atlas'});return;}catch(e){if(e.name==='AbortError')return;}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast('图片已保存');}
// Traffic and street furniture (blender/build_vehicles.py), all illustrative:
// cars drive the streets and turn onto connecting streets, bicycles ride the
// cycleways and paths, benches sit beside footpaths. Cars and bikes slow down
// behind each other and stop for the walker; benches block the walker.
let traffic=null;
const CAR_ROADS=['primary','secondary','tertiary','trunk','residential','unclassified','living_street','primary_link','secondary_link','tertiary_link','road'];
const CAR_COLORS=[0xf2f2ef,0xc9ccd0,0x2a2d31,0x7b8087,0x2f5a8a,0xa3332b,0x3d5a45,0xe9e2d0,0x5a6f86];
function loadVehicles(loader){if(!MODELS?.vehicles)return;let bin;try{bin=Uint8Array.from(atob(MODELS.vehicles),c=>c.charCodeAt(0));}catch(e){return;}
 loader.parse(bin.buffer,'',gltf=>{try{makeTraffic(glbGeometries(gltf));}catch(e){console.warn('traffic unavailable:',e.message);}},e=>console.warn('traffic unavailable:',e?.message||e));}
function polyRoute(r){const cum=[0];for(let i=1;i<r.points.length;i++)cum.push(cum[i-1]+Math.hypot(r.points[i][0]-r.points[i-1][0],r.points[i][1]-r.points[i-1][1]));return {pts:r.points,cum,len:cum[cum.length-1],type:r.type};}
function makeTraffic(geo){let seed=1879;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,inCore=(x,z)=>x>-560&&x<700&&z>-420&&z<770;
 const roads=D.roads.filter(r=>CAR_ROADS.includes(r.type)&&r.points.length>1).map(polyRoute).filter(r=>r.len>12&&r.pts.some(p=>inCore(p[0],p[1])));
 const ends=new Map(),ek=p=>Math.round(p[0]/2)+','+Math.round(p[1]/2);roads.forEach((r,i)=>{for(const [e,p] of [[0,r.pts[0]],[1,r.pts[r.pts.length-1]]]){const k=ek(p);if(!ends.has(k))ends.set(k,[]);ends.get(k).push([i,e]);}});
 const total=roads.reduce((a,r)=>a+r.len,0),pick=list=>{let t=rnd()*list.reduce((a,r)=>a+r.len,0);for(const r of list)if((t-=r.len)<=0)return r;return list[0];};
 const cars=[];for(let i=0;i<64&&roads.length;i++){const r=pick(roads);cars.push({r,ri:roads.indexOf(r),s:rnd()*r.len,dir:rnd()<.5?1:-1,top:9+rnd()*4,v:0,color:CAR_COLORS[(rnd()*CAR_COLORS.length)|0],x:0,z:0,hx:0,hz:1});}
 const bikeRoads=D.roads.filter(r=>['cycleway','path','footway'].includes(r.type)&&r.points.length>1).map(polyRoute).filter(r=>{if(r.len<40)return false;for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let d=0;d<=len;d+=2){const x=a[0]+(b[0]-a[0])*d/(len||1),z=a[1]+(b[1]-a[1])*d/(len||1);if(!inCore(x,z)||blocked(x,z,1.4)||hitObstacle(x,z,1.4))return false;}}return true;});
 const bikes=[];for(let i=0;i<30&&bikeRoads.length;i++){const r=pick(bikeRoads.filter(b=>b.type==='cycleway').length&&rnd()<.4?bikeRoads.filter(b=>b.type==='cycleway'):bikeRoads);bikes.push({r,s:rnd()*r.len,dir:rnd()<.5?1:-1,top:3.8+rnd()*1.6,v:0,phase:rnd()*6.3,shirt:SHIRT.summer[(rnd()*SHIRT.summer.length)|0],skin:SKIN[(rnd()*SKIN.length)|0],x:0,z:0,hx:0,hz:1});}
 // Benches: every ~70 m along footpaths, on the side away from the lamps, facing the path.
 const benches=[];for(const r of D.roads){if(!['footway','pedestrian'].includes(r.type))continue;let carry=20;for(let i=0;i<r.points.length-1;i++){const a=r.points[i],b=r.points[i+1],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<3)continue;for(let d=carry;d<len-1.5;d+=70){const nx=dz/len*2.6,nz=-dx/len*2.6,x=a[0]+dx*d/len+nx,z=a[1]+dz*d/len+nz;if(!inCore(x,z)||blocked(x,z,1.3)||hitObstacle(x,z,1.5)||onRoadIsland(x,z)||benches.some(q=>Math.hypot(q.x-x,q.z-z)<45))continue;benches.push({x,z,yaw:Math.atan2(-nx,-nz)});addObstacle(x,z,1.05);}carry=Math.max(0,carry-len);}}
 const group=new THREE.Group();group.visible=false;scene.add(group);const plain=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7,flatShading:true});
 const headMat=new THREE.MeshStandardMaterial({color:0xf3efe2,emissive:0x000000,flatShading:true}),tailMat=new THREE.MeshStandardMaterial({color:0x9c1c1c,emissive:0x000000,flatShading:true});
 const mk=(name,mat,n)=>{const m=new THREE.InstancedMesh(geo[name],mat,Math.max(1,n));m.castShadow=true;m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);group.add(m);return m;};
 const P={car_body:mk('car_body',plain(0xffffff),cars.length),car_glass:mk('car_glass',new THREE.MeshStandardMaterial({color:0x26323d,roughness:.25,metalness:.2,flatShading:true}),cars.length),car_wheels:mk('car_wheels',plain(0x1b1c1e),cars.length),car_head:mk('car_head',headMat,cars.length),car_tail:mk('car_tail',tailMat,cars.length),
  bike:mk('bike',plain(0x22262b),bikes.length),rider:mk('rider',plain(0xffffff),bikes.length),rider_head:mk('rider_head',plain(0xffffff),bikes.length)};
 const c=new THREE.Color();cars.forEach((a,i)=>P.car_body.setColorAt(i,c.setHex(a.color)));bikes.forEach((b,i)=>{P.rider.setColorAt(i,c.setHex(b.shirt));P.rider_head.setColorAt(i,c.setHex(b.skin));});
 const benchGroup=new THREE.Group();benchGroup.visible=false;scene.add(benchGroup);const bw=new THREE.InstancedMesh(geo.bench_wood,plain(0x8a5a36),benches.length),bf=new THREE.InstancedMesh(geo.bench_frame,plain(0x2b2e31),benches.length),M=new THREE.Matrix4();
 benches.forEach((b,i)=>{M.makeRotationY(b.yaw).setPosition(b.x,.24,b.z);bw.setMatrixAt(i,M);bf.setMatrixAt(i,M);});bw.castShadow=bf.castShadow=true;benchGroup.add(bw,bf);
 traffic={group,benchGroup,cars,bikes,benches,roads,ends,P,headMat,tailMat};syncTrafficLights();}
function syncTrafficLights(){if(!traffic)return;const night=state.time>=19.5||state.time<=6.5,dusk=state.time>=17&&!night;traffic.headMat.emissive.setHex(night||dusk?0xfff1c8:0);traffic.headMat.emissiveIntensity=night?1.6:.6;traffic.tailMat.emissive.setHex(night||dusk?0xff2a1a:0);traffic.tailMat.emissiveIntensity=night?1.4:.5;}
const trafficOn=()=>traffic&&$('#layerTraffic').checked&&!state.timing;
function stepTraffic(dt){if(!traffic)return;const on=trafficOn(),walking=state.mode==='walk';traffic.group.visible=!!on&&(walking||orbit.r<600);traffic.benchGroup.visible=!!on&&(walking||orbit.r<420);if(!traffic.group.visible)return;
 const {cars,bikes,P,roads,ends}=traffic,q=QUALITY[qState.level].people,night=state.time>=19.5||state.time<=6.5,grid=new Map(),key=(x,z)=>Math.floor(x/10)+','+Math.floor(z/10);
 for(const a of [...cars,...bikes])if(a.x||a.z){const k=key(a.x,a.z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(a);}
 const ahead=(a,x,z,hx,hz,dist)=>{for(const dx of [-1,0,1])for(const dz of [-1,0,1])for(const o of grid.get(key(x+dx*10,z+dz*10))||[]){if(o===a)continue;const ox=o.x-x,oz=o.z-z,f=ox*hx+oz*hz,side=Math.abs(ox*hz-oz*hx);if(f>0&&f<dist&&side<1.4&&o.hx*hx+o.hz*hz>.2)return true;}return false;};
 const k={car_body:0,car_glass:0,car_wheels:0,car_head:0,car_tail:0,bike:0,rider:0,rider_head:0};
 cars.forEach((a,i)=>{if((i%10)/10>=q*(night?.6:1))return;routeAt(a.r,a.s,_p);const hx=_p.dx*a.dir,hz=_p.dz*a.dir,x=_p.x-hz*1.9,z=_p.z+hx*1.9;
  let stop=ahead(a,x,z,hx,hz,9);if(walking&&(walk.x-x)*hx+(walk.z-z)*hz>0&&(walk.x-x)*hx+(walk.z-z)*hz<8&&Math.abs((walk.x-x)*hz-(walk.z-z)*hx)<2.2)stop=true;
  a.v+=((stop?0:a.top)-a.v)*Math.min(1,dt*(stop?4:1.2));a.s+=a.v*dt*a.dir;
  if(a.s<0||a.s>a.r.len){const end=a.s<0?0:1,p=end?a.r.pts[a.r.pts.length-1]:a.r.pts[0],next=(ends.get(Math.round(p[0]/2)+','+Math.round(p[1]/2))||[]).filter(([j])=>j!==a.ri);
   if(next.length){const [j,e]=next[(Math.random()*next.length)|0];a.ri=j;a.r=roads[j];a.dir=e===0?1:-1;a.s=e===0?0:a.r.len;}else{a.dir=-a.dir;a.s=Math.max(0,Math.min(a.r.len,a.s));}}
  a.x=x;a.z=z;a.hx=hx;a.hz=hz;_M.makeRotationY(Math.atan2(hx,hz)).setPosition(x,.02,z);for(const n of ['car_body','car_glass','car_wheels','car_head','car_tail'])P[n].setMatrixAt(k[n]++,_M);});
 bikes.forEach((b,i)=>{if((i%10)/10>=q*(night?.3:1))return;routeAt(b.r,b.s,_p);const hx=_p.dx*b.dir,hz=_p.dz*b.dir,x=_p.x-hz*.6,z=_p.z+hx*.6;
  let slow=ahead(b,x,z,hx,hz,4);if(!slow&&people&&peopleOn())for(const o of people.agents){const ox=o.x-x,oz=o.z-z,f=ox*hx+oz*hz;if(f>0&&f<3.5&&Math.abs(ox*hz-oz*hx)<1.1){slow=true;break;}}
  if(walking&&Math.hypot(walk.x-x,walk.z-z)<3.5&&(walk.x-x)*hx+(walk.z-z)*hz>0)slow=true;
  b.v+=((slow?0:b.top)-b.v)*Math.min(1,dt*3);b.s+=b.v*dt*b.dir;if(b.s<0){b.s=0;b.dir=1;}else if(b.s>b.r.len){b.s=b.r.len;b.dir=-1;}b.phase+=b.v*dt*1.2;
  b.x=x;b.z=z;b.hx=hx;b.hz=hz;_M.makeRotationY(Math.atan2(hx,hz)).setPosition(x,.02,z);P.bike.setMatrixAt(k.bike++,_M);P.rider.setMatrixAt(k.rider++,_M);P.rider_head.setMatrixAt(k.rider_head++,_M);});
 for(const [n,m] of Object.entries(P)){m.count=k[n];m.instanceMatrix.needsUpdate=true;}dirty=true;}
const benchNear=(x,z,r)=>!!traffic&&traffic.benchGroup.visible&&traffic.benches.some(b=>Math.hypot(b.x-x,b.z-z)<r);
const vehicleNear=(x,z,r)=>!!traffic&&traffic.group.visible&&[...traffic.cars,...traffic.bikes].some(a=>Math.hypot(a.x-x,a.z-z)<r);

// Time-lapse: the light runs from morning to night and round again.
let timelapse=false;
function setTimelapse(on){timelapse=on;$('#timePlay').textContent=on?'Ⅱ':'▶';$('#timePlay').setAttribute('aria-pressed',String(on));$('#timePlay').setAttribute('aria-label',on?'暂停时间流逝':'播放时间流逝');dirty=true;}
function stepTimelapse(dt){if(!timelapse)return;let v=state.time+dt*.5;if(v>22)v=6;setLight(Math.round(v*100)/100);}

// Guided walk: from where you stand to the next landmark along the footpaths
// (A* over the path network; stretches through buildings, such as archways, cost 400 times more and the walk stops outside the door).
let walkGraph=null,guide=null;
function buildWalkGraph(){const kinds=['footway','path','pedestrian','steps','cycleway','living_street','service','residential','tertiary','secondary','unclassified','primary_link'];const id=new Map(),pos=[],adj=[],node=p=>{const k=Math.round(p[0]*2)+','+Math.round(p[1]*2);if(!id.has(k)){id.set(k,pos.length);pos.push([p[0],p[1]]);adj.push([]);}return id.get(k);};
 for(const r of D.roads){if(!kinds.includes(r.type))continue;const foot=['footway','path','pedestrian','steps','cycleway'].includes(r.type);for(let i=1;i<r.points.length;i++){const a=r.points[i-1],b=r.points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.01)continue;let inside=false;for(let d=0;d<=len+.01&&!inside;d+=Math.min(2,len/2||1))inside=blocked(a[0]+(b[0]-a[0])*d/len,a[1]+(b[1]-a[1])*d/len,.3);const cost=len*(foot?1:1.5)*(inside?400:1),u=node(a),v=node(b);adj[u].push([v,cost]);adj[v].push([u,cost]);}}
 walkGraph={pos,adj};}
// Footpaths often run right along a wall: keep the guided camera at least min metres off it.
function clearOfWalls(x,z,min){const x0=x,z0=z,edge=(list)=>{let best=null,bd=Infinity;for(const b of list)for(const ring of [b.outer,...b.holes])for(let i=0;i<ring.length;i++){const a=ring[i],c=ring[(i+1)%ring.length],dx=c[0]-a[0],dz=c[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);if(d<bd){bd=d;best=[px,pz,d];}}return best;};
 for(let pass=0;pass<4;pass++){const near=[...nearBuildings(x,z,min+2)].filter(b=>!(x<b.box[0]-min-2||x>b.box[2]+min+2||z<b.box[1]-min-2||z>b.box[3]+min+2)),home=near.find(b=>pointIn([x,z],b.outer)&&!b.holes.some(h=>pointIn([x,z],h)));
  const e=edge(home?[home]:near);if(!e||(!home&&e[2]>=min))break;let ux=x-e[0],uz=z-e[1];const ul=Math.hypot(ux,uz)||1;if(home){ux=-ux;uz=-uz;}x=e[0]+ux/ul*min;z=e[1]+uz/ul*min;}
 if(blocked(x,z,0)&&!blocked(x0,z0,0))return [x0,z0];if(blocked(x,z,0)){x=x0;z=z0;const home=[...nearBuildings(x,z,2)].find(b=>pointIn([x,z],b.outer)&&!b.holes.some(h=>pointIn([x,z],h))),e=home&&edge([home]);if(e)for(const m of [1.2,.8,.4,.15]){const ul=e[2]||1,tx=e[0]-(x-e[0])/ul*m,tz=e[1]-(z-e[1])/ul*m;if(!blocked(tx,tz,0))return [tx,tz];}}return [x,z];}
function nearestNode(x,z){let best=0,bd=Infinity;walkGraph.pos.forEach(([px,pz],i)=>{if(!walkGraph.adj[i].length)return;const d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;best=i;}});return best;}
function findPath(a,b){const {pos,adj}=walkGraph,n=pos.length,g=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),h=i=>Math.hypot(pos[i][0]-pos[b][0],pos[i][1]-pos[b][1]),open=[[h(a),a]];g[a]=0;
 const push=e=>{open.push(e);let i=open.length-1;while(i){const p=(i-1)>>1;if(open[p][0]<=open[i][0])break;[open[p],open[i]]=[open[i],open[p]];i=p;}},pop=()=>{const top=open[0],last=open.pop();if(open.length){open[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<open.length&&open[l][0]<open[m][0])m=l;if(r<open.length&&open[r][0]<open[m][0])m=r;if(m===i)break;[open[m],open[i]]=[open[i],open[m]];i=m;}}return top;};
 while(open.length){const [f,u]=pop();if(u===b)break;if(f-h(u)>g[u]+1e-6)continue;for(const [v,c] of adj[u]){const ng=g[u]+c;if(ng<g[v]){g[v]=ng;prev[v]=u;push([ng+h(v),v]);}}}
 if(!isFinite(g[b]))return null;const path=[];for(let u=b;u!==-1;u=prev[u])path.push(pos[u]);return path.reverse();}
function nextLandmark(){const from=guide?.target??-1;let best=null,bd=Infinity;L.forEach((l,i)=>{if(guide?.seen.has(l.id))return;const b=byId.get(l.id),d=Math.hypot(b.center[0]-walk.x,b.center[1]-walk.z);if(d<bd&&d>40){bd=d;best=i;}});return best;}
function startGuide(){if(!engine)return;if(!walkGraph)buildWalkGraph();if(state.mode!=='walk')setMode('walk');guide={seen:new Set(),target:-1,path:null,i:0,pause:0};planGuide();$('#walkAuto').setAttribute('aria-pressed','true');$('#walkAuto').classList.add('active');}
function planGuide(){const t=nextLandmark();if(t===null){stopGuide();toast('已经走遍了所有地标');return;}const l=L[t],b=byId.get(l.id),path=findPath(nearestNode(walk.x,walk.z),nearestNode(b.center[0],b.center[1]));if(!path){guide.seen.add(l.id);planGuide();return;}
 let safe=path.map(q=>clearOfWalls(q[0],q[1],1.6));{const cut=safe.findIndex(q=>blocked(q[0],q[1],.2));if(cut>0)safe=safe.slice(0,cut);}let clear=true;for(let d=0,len=Math.hypot(safe[0][0]-walk.x,safe[0][1]-walk.z);d<len&&clear;d+=1)clear=!blocked(walk.x+(safe[0][0]-walk.x)*d/len,walk.z+(safe[0][1]-walk.z)*d/len,.3);if(!clear){walk.x=safe[0][0];walk.z=safe[0][1];}
 guide.target=t;guide.path=[[walk.x,walk.z],...safe];guide.i=1;guide.pause=0;guide.dist=path.reduce((a,p,i)=>i?a+Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1]):0,0);toast(`下一站：${l.zh}，沿步道约 ${Math.round(guide.dist)} 米`);}
function stopGuide(){guide=null;archRide=null;$('#walkAuto')?.setAttribute('aria-pressed','false');$('#walkAuto')?.classList.remove('active');}
function stepGuide(dt){if(!guide)return;if(state.mode!=='walk'||keys.size){stopGuide();return;}if(guide.pause>0){guide.pause-=dt;if(guide.pause<=0)planGuide();dirty=true;return;}
 const p=guide.path[guide.i];if(!p){const l=L[guide.target],b=byId.get(l.id);guide.seen.add(l.id);walk.yaw=Math.atan2(b.center[0]-walk.x,-(b.center[1]-walk.z));toast(`到达：${l.zh}`);updateNearby();guide.pause=5;dirty=true;return;}
 const dx=p[0]-walk.x,dz=p[1]-walk.z,d=Math.hypot(dx,dz),step=4.2*sprint()*dt;if(d<=step){walk.x=p[0];walk.z=p[1];guide.i++;}else{walk.x+=dx/d*step;walk.z+=dz/d*step;}
 if(d>.3){const want=Math.atan2(dx,-dz);let diff=((want-walk.yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;walk.yaw+=diff*Math.min(1,dt*3);}dirty=true;}
function frame(t){let dt=Math.min(.06,(t-lastTime)/1000||.016);lastTime=t;
 if(indoor.room){
   if(!document.hidden){indoor.step(dt,t);stepTimelapse(dt);
     if(dirty){indoor.draw();watchFrameRate(t);dirty=false;}
   }
   requestAnimationFrame(frame);return;
 }
 if(fly){let q=fly.duration?Math.min(1,(t-fly.start)/fly.duration):1,e=1-Math.pow(1-q,3);for(const k of Object.keys(orbit))orbit[k]=fly.from[k]+(fly.to[k]-fly.from[k])*e;if(q===1)fly=null;dirty=true;}
 if(state.mode==='walk'&&(keys.size||Math.hypot(vel.x,vel.z)>.05)){let f=(keys.has('w')||keys.has('arrowup')||keys.has('forward')?1:0)-(keys.has('s')||keys.has('arrowdown')||keys.has('back')?1:0),s=(keys.has('d')||keys.has('arrowright')||keys.has('right')?1:0)-(keys.has('a')||keys.has('arrowleft')||keys.has('left')?1:0);let norm=Math.hypot(f,s)||1,v=5.8*sprint()/norm,k=Math.min(1,dt*9);
  // Ease in and out instead of starting and stopping dead.
  vel.x+=((Math.sin(walk.yaw)*f+Math.cos(walk.yaw)*s)*v-vel.x)*k;vel.z+=((-Math.cos(walk.yaw)*f+Math.sin(walk.yaw)*s)*v-vel.z)*k;if(!keys.size&&Math.hypot(vel.x,vel.z)<.3){vel.x=vel.z=0;}let nx=walk.x+vel.x*dt,nz=walk.z+vel.z*dt;if(nx>bounds[0]+5&&nx<bounds[2]-5&&!blocked(nx,walk.z,.7)&&!hitObstacle(nx,walk.z,.35)&&!personNear(nx,walk.z,.55)&&!benchNear(nx,walk.z,1.2)&&!vehicleNear(nx,walk.z,2.3))walk.x=nx;else vel.x=0;if(nz>bounds[1]+5&&nz<bounds[3]-5&&!blocked(walk.x,nz,.7)&&!hitObstacle(walk.x,nz,.35)&&!personNear(walk.x,nz,.55)&&!benchNear(walk.x,nz,1.2)&&!vehicleNear(walk.x,nz,2.3))walk.z=nz;else vel.z=0;dirty=true;}
 if(state.mode==='walk'&&t-nearbyTimer>250){nearbyTimer=t;updateNearby();}
 if(!document.hidden){stepWeather(dt,t);stepPeople(dt);stepTraffic(dt);stepTimelapse(dt);stepGuide(dt);stepArcade(dt);}
 if(dirty&&!document.hidden){stepClouds();updateCamera();renderCampus();watchFrameRate(t);updateLabels();if(t-miniTimer>70){drawMini();miniTimer=t;}dirty=false;}
 requestAnimationFrame(frame);
}
let pointers=new Map(),drag=null,pinchDist=null;const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
function pick(x,y){if(!engine)return null;let r=$('#scene').getBoundingClientRect();mouse.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);const hits=ray.intersectObjects(buildGroup.children,false).filter(h=>h.object.visible);return (hits.find(h=>byId.get(h.object.userData.buildingId).type!=='construction')||hits[0])?.object.userData.buildingId;}
$('#scene').addEventListener('contextmenu',e=>e.preventDefault());
$('#scene').addEventListener('pointerdown',e=>{if(!engine)return;$('#viewport').classList.add('explored');$('#layersPanel').hidden=true;$('#layersBtn').setAttribute('aria-expanded','false');$('#scene').setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});drag={x:e.clientX,y:e.clientY,total:0,button:e.button};fly=null;});
$('#scene').addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!drag||!engine)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.total+=Math.abs(dx)+Math.abs(dy);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){let p=[...pointers.values()],d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);if(pinchDist&&d>0){if(indoor.room)indoor.zoomBy(pinchDist/d);else orbit.r=Math.max(36,Math.min(2400,orbit.r*pinchDist/d));}pinchDist=d;drag.total+=10;}else if(indoor.room){indoor.dragBy(dx,dy);}else if(state.mode==='walk'){walk.yaw+=dx*.004;walk.pitch=Math.max(-.65,Math.min(.8,walk.pitch-dy*.003));}else if(drag.button===2||e.shiftKey||state.mode==='top'){let s=orbit.r*.0012;orbit.x+=(-dx*Math.cos(orbit.theta)-dy*Math.sin(orbit.theta))*s;orbit.z+=(dx*Math.sin(orbit.theta)-dy*Math.cos(orbit.theta))*s;orbit.x=Math.max(bounds[0],Math.min(bounds[2],orbit.x));orbit.z=Math.max(bounds[1],Math.min(bounds[3],orbit.z));}else{orbit.theta-=dx*.005;orbit.phi=Math.max(.15,Math.min(1.34,orbit.phi+dy*.004));}drag.x=e.clientX;drag.y=e.clientY;dirty=true;});
function pointerEnd(e){if(drag&&drag.total<6&&pointers.size===1&&e.button!==2){if(indoor.room)indoor.tap(e.clientX,e.clientY);else{let id=pick(e.clientX,e.clientY);if(id){if(state.mode==='walk'&&indoor.destinations.has(id))indoor.enter(id);else select(id,state.mode==='walk');}}}pointers.delete(e.pointerId);pinchDist=null;if(!pointers.size)drag=null;}
$('#scene').addEventListener('pointerup',pointerEnd);$('#scene').addEventListener('pointercancel',()=>{pointers.clear();drag=null;pinchDist=null;});
$('#scene').addEventListener('wheel',e=>{if(!engine)return;e.preventDefault();if(indoor.room){indoor.zoomBy(Math.exp(e.deltaY*.001));return;}if(state.mode==='walk')return;fly=null;orbit.r=Math.max(36,Math.min(2400,orbit.r*Math.exp(e.deltaY*.001)));dirty=true;},{passive:false});
document.addEventListener('keydown',e=>{if(indoor.catalogOpen||$('#aboutDialog').open)return;if(state.photo&&e.key==='Escape'){setPhoto(false);return;}if(indoor.room){indoor.key(e);return;}if(e.target.matches('input,textarea,select'))return;if(e.key.toLowerCase()==='e'&&state.mode==='walk'&&!e.repeat&&(state.door||state.nearby)){indoor.enter(state.door||state.nearby);return;}if(e.key==='/'){e.preventDefault();$('#search').focus();$('#sidebar').classList.add('open');$('#sidebarToggle').setAttribute('aria-expanded','true');syncSidebar();$('#search').focus();return;}if(e.key==='t'||e.key==='T'){if(e.target.matches('button,a'))return;e.preventDefault();state.timing?tmClose():tmOpen();return;}if(e.key==='Escape'){keys.clear();if(state.timing){tmClose();}else if(state.mode==='walk')setMode('orbit');else if(state.tour>=0)endTour();else closeDetail();$('#sidebar').classList.remove('open');$('#sidebarToggle').setAttribute('aria-expanded','false');syncSidebar();$('#layersPanel').hidden=true;$('#layersBtn').setAttribute('aria-expanded','false');}let k=e.key.toLowerCase();if(state.mode==='walk'&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)){e.preventDefault();keys.add(k);}if(state.mode!=='walk'&&engine&&k.startsWith('arrow')&&[$('#scene'),document.body].includes(document.activeElement)){e.preventDefault();nudge(k,e.shiftKey);}if(e.key==='+'||e.key==='=')zoom(.8);if(e.key==='-')zoom(1.25);});
document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();pointers.clear();drag=null;});document.addEventListener('visibilitychange',()=>{keys.clear();dirty=true;});
$('#walkRun').onclick=e=>{state.run=!state.run;e.currentTarget.classList.toggle('active',state.run);e.currentTarget.setAttribute('aria-pressed',String(state.run));};
$('#walkShare').onclick=()=>copyLink({w:walkParam()},'已复制当前位置的链接，朋友打开就站在这里');
$$('[data-move]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.move);});b.addEventListener('pointerup',()=>keys.delete(b.dataset.move));b.addEventListener('pointercancel',()=>keys.delete(b.dataset.move));});
// Keyboard equivalent of dragging: arrows rotate and tilt; Shift + arrows (or any arrow in the top view) pan.
function nudge(k,pan){fly=null;let h=k==='arrowright'?1:k==='arrowleft'?-1:0,v=k==='arrowdown'?1:k==='arrowup'?-1:0;if(pan||state.mode==='top'){let s=orbit.r*.048,dx=-h,dy=-v;orbit.x=Math.max(bounds[0],Math.min(bounds[2],orbit.x+(-dx*Math.cos(orbit.theta)-dy*Math.sin(orbit.theta))*s));orbit.z=Math.max(bounds[1],Math.min(bounds[3],orbit.z+(dx*Math.sin(orbit.theta)-dy*Math.cos(orbit.theta))*s));}else{orbit.theta-=h*.09;orbit.phi=Math.max(.15,Math.min(1.34,orbit.phi+v*.06));}dirty=true;}
function zoom(f){if(state.mode==='walk'){toast('漫游中请使用方向键前进或后退');return;}go({r:Math.max(36,Math.min(2400,orbit.r*f))},250);}

// ===== 时光机 Time Machine =====
// Buildings with an official completion year rise from the ground as the year
// passes. Buildings without an official year never claim a date: they stay as
// translucent ghosts so the model never invents history.
const YEAR_MIN=1746,YEAR_MAX=2026;
let tmTimer=null,tmSpeed=2,tmShownStory=null;
const yearsSorted=Object.entries(H.years).map(([id,v])=>({id,y:v.y})).sort((a,b)=>a.y-b.y);
// Ticks: one mark per decade, a taller mark where an era begins.
$('#tmTicks').innerHTML=H.eras.map(e=>{const p=(e.from-YEAR_MIN)/(YEAR_MAX-YEAR_MIN)*100;return `<i class="major" style="left:${p}%"></i>`;}).join('')+Array.from({length:29},(_,i)=>{const y=1750+i*10;if(y>YEAR_MAX)return '';return `<i style="left:${(y-YEAR_MIN)/(YEAR_MAX-YEAR_MIN)*100}%"></i>`;}).join('');
function builtCount(year){let n=0;for(const v of yearsSorted)if(v.y<=year)n++;return n;}
function applyYear(year){
 state.year=Math.max(YEAR_MIN,Math.min(YEAR_MAX,Math.round(year)));
 $('#tmRange').value=state.year;$('#tmYear').textContent=state.year;
 const era=eraOf(state.year);$('#tmEra').textContent=era.zh;
 const built=builtCount(state.year);
 $('#tmCount').textContent=`已建成 ${built} / ${yearsSorted.length} 栋`;
 // Grow or flatten every mesh according to its official year.
 for(const [id,m] of meshes){const y=m.userData.year;if(y===null)continue;const target=y<=state.year?1:0;m.scale.y=target;m.visible=target>0;}
 // Show the newest milestone reached, if any changed.
 const ms=H.milestones.filter(v=>v.year<=state.year);const latest=ms[ms.length-1];
 if(latest&&latest!==tmShownStory){tmShownStory=latest;$('#tmStory').innerHTML=`<b>${latest.year}</b>${escape(latest.zh)}<em>${escape(latest.en)}</em>${latest.focus?`<button data-focus="${latest.focus}">定位建筑 ↗</button>`:''}`;$('#tmStory').querySelector('button')?.addEventListener('click',e=>select(e.target.dataset.focus,true));}
 else if(!latest&&tmShownStory!==null){tmShownStory=null;$('#tmStory').innerHTML=`<b>1746</b>新泽西学院在伊丽莎白成立。此后十年间，学院在纽瓦克与普林斯顿之间辗转，直到 1756 年拿骚楼落成。`;}
 if(engine){highlight(state.selected);syncDecor();}syncHash();dirty=true;
}
function tmOpen(){if(indoor.room)indoor.leave(false);if(!engine){toast('3D 图形尚未就绪');return;}endTour();if(state.mode==='walk')setMode('orbit');$('#sidebar').classList.remove('open');$('#sidebarToggle').setAttribute('aria-expanded','false');syncSidebar();state.timing=true;$('#timeMachine').hidden=false;$('#viewport').classList.add('timing');$('#tmOpen').setAttribute('aria-pressed','true');applyYear(state.year>=YEAR_MAX?YEAR_MIN:state.year);toast('拖动年份滑块，或点 ▶ 播放 280 年校史');}
function tmClose(){tmPause();state.timing=false;$('#timeMachine').hidden=true;$('#viewport').classList.remove('timing');$('#tmOpen').setAttribute('aria-pressed','false');for(const m of meshes.values()){m.scale.y=1;m.visible=true;}if(engine){highlight(state.selected);syncDecor();}syncHash();dirty=true;}
function tmPause(){clearInterval(tmTimer);tmTimer=null;$('#tmPlay').textContent='▶';$('#tmPlay').setAttribute('aria-label','播放校史');}
function tmTick(){if(document.hidden)return;if(state.year>=YEAR_MAX){tmPause();toast('已抵达 2026 年 · 校园的今天');return;}applyYear(state.year+1);}
function tmPlay(){if(tmTimer){tmPause();return;}if(state.year>=YEAR_MAX)applyYear(YEAR_MIN);$('#tmPlay').textContent='Ⅱ';$('#tmPlay').setAttribute('aria-label','暂停校史播放');tmTimer=setInterval(tmTick,Math.round(260/tmSpeed));}
$('#tmOpen').onclick=()=>state.timing?tmClose():tmOpen();
$('#tmClose').onclick=tmClose;
$('#tmPlay').onclick=tmPlay;
$('#tmRange').oninput=e=>{tmPause();applyYear(+e.target.value);};
$('#tmShare').onclick=()=>copyLink({y:state.year,...(state.selected?{b:state.selected}:{})},`已复制 ${state.year} 年的链接`);
$('#tmNow').onclick=()=>{tmPause();applyYear(YEAR_MAX);};
$$('[data-speed]').forEach(b=>b.onclick=()=>{tmSpeed=+b.dataset.speed;$$('[data-speed]').forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));});if(tmTimer){clearInterval(tmTimer);tmTimer=setInterval(tmTick,Math.round(260/tmSpeed));}});
$('#layerEra').onchange=e=>{$('#eraLegend').hidden=!e.target.checked;$('#useLegend').hidden=true;$('#layerUse').checked=false;if(engine)highlight(state.selected);};
$$('[data-view]').forEach(b=>b.onclick=()=>setMode(b.dataset.view));$('#zoomIn').onclick=()=>zoom(.8);$('#zoomOut').onclick=()=>zoom(1.25);$('#resetBtn').onclick=home;$('#brandHome').onclick=home;$('#northBtn').onclick=()=>{if(state.mode==='walk'){walk.yaw=0;dirty=true;}else go({theta:0},500);};
$('#search').oninput=e=>{state.query=e.target.value.trim();list();};$$('[data-filter]').forEach(b=>b.onclick=()=>{state.filter=b.dataset.filter;$$('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});list();});
$('#layersBtn').onclick=()=>{let show=$('#layersPanel').hidden;$('#layersPanel').hidden=!show;$('#layersBtn').setAttribute('aria-expanded',String(show));};$('#layerLabels').onchange=()=>dirty=true;$$('[data-season]').forEach(b=>b.onclick=()=>setSeason(b.dataset.season));
$('#layerDetail').onchange=()=>{dirty=true;};$('#layerLamps').onchange=()=>syncDecor();$('#quality').onchange=e=>setQuality(e.target.value);$('#photoBtn').onclick=()=>setPhoto(true);$('#photoExit').onclick=()=>setPhoto(false);$('#photoSave').onclick=()=>savePhoto();$('#layerWeather').onchange=()=>syncWeather();$('#layerPeople').onchange=()=>{dirty=true;};if(reduced)$('#layerWeather').checked=false;$('#layerRoofs').onchange=e=>{if(engine)setRoofs(e.target.checked);};$('#layerAO').onchange=()=>syncDecor();$('#layerTrees').onchange=e=>{if(treeGroup)treeGroup.visible=e.target.checked;dirty=true;};$('#layerRoads').onchange=e=>{if(roadsGroup)roadsGroup.visible=e.target.checked;dirty=true;};$('#layerUse').onchange=e=>{$('#useLegend').hidden=!e.target.checked;$('#eraLegend').hidden=true;$('#layerEra').checked=false;if(engine)highlight(state.selected);};
$('#timeRange').oninput=e=>{setTimelapse(false);setLight(+e.target.value);};$('#timePlay').onclick=()=>setTimelapse(!timelapse);$('#walkAuto').onclick=()=>guide?stopGuide():startGuide();$('#layerTraffic').onchange=()=>{dirty=true;};$('#layerClouds').onchange=()=>{dirty=true;};$('#lightBtn').onclick=()=>setLight(state.time>=19?14:21);$('#sidebarToggle').onclick=()=>{let open=$('#sidebar').classList.toggle('open');$('#sidebarToggle').setAttribute('aria-expanded',String(open));syncSidebar();};
function about(){$('#aboutDialog').showModal();}$('#aboutBtn').onclick=about;$('#scopeBtn').onclick=about;$('#closeAbout').onclick=()=>$('#aboutDialog').close();$('#aboutDialog').addEventListener('click',e=>{if(e.target===$('#aboutDialog')){let r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}});
$('#downloadData').onclick=()=>{let blob=new Blob([JSON.stringify(D,null,2)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='princeton-osm-model-2026-10-18.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
$('#downloadModel').onclick=()=>{if(!MODELS){toast('此版本未内嵌 3D 模型');return;}let bin=Uint8Array.from(atob(MODELS.buildings),c=>c.charCodeAt(0)),u=URL.createObjectURL(new Blob([bin],{type:'model/gltf-binary'})),a=document.createElement('a');a.href=u;a.download=`princeton-campus-buildings-v${document.body.dataset.version}.glb`;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
$('#miniMap').onclick=e=>{if(!engine)return;let r=e.target.getBoundingClientRect(),x=bounds[0]+(e.clientX-r.left)/r.width*(bounds[2]-bounds[0]),z=bounds[1]+(e.clientY-r.top)/r.height*(bounds[3]-bounds[1]);
 if(state.mode==='walk'){stopGuide();state.approach=null;if(blocked(x,z,.7)){toast('那里在建筑内部，换个空地再点');return;}walk.x=x;walk.z=z;vel.x=vel.z=0;state.nearby=undefined;syncWalkLook();toast('已传送');return;}go({x,z,r:650},700);};
const tourOrder=L.map(l=>l.id);let tourTimer=null;
const TOUR_LEN=tourOrder.length;
function tourStep(i){state.tour=Math.max(0,Math.min(TOUR_LEN-1,i));if(state.mode==='walk')setMode('orbit');state.tour=Math.max(0,Math.min(TOUR_LEN-1,i));$('#tourPanel').hidden=false;$('#viewport').classList.add('touring');let l=lm.get(tourOrder[state.tour]);$('#tourStep').textContent=String(state.tour+1).padStart(2,'0')+' / '+String(TOUR_LEN).padStart(2,'0');$('#tourName').textContent=l.zh;$('#tourProgress').innerHTML=tourOrder.map((_,n)=>`<span class="${n<=state.tour?'active':''}"></span>`).join('');$('#tourPrev').disabled=state.tour===0;$('#tourNext').disabled=state.tour===TOUR_LEN-1;select(l.id,true);}
function endTour(){clearInterval(tourTimer);tourTimer=null;state.tour=-1;state.playing=false;$('#tourPanel').hidden=true;$('#viewport').classList.remove('touring');$('#tourPlay').textContent='▶';$('#tourPlay').setAttribute('aria-label','自动播放导览');}
function tourTick(){if(document.hidden)return;if(state.tour===TOUR_LEN-1){togglePlay();toast(`已完成 ${TOUR_LEN} 个校园地标的导览`);return;}tourStep(state.tour+1);}
function togglePlay(){clearInterval(tourTimer);tourTimer=null;state.playing=!state.playing;if(state.playing)tourTimer=setInterval(tourTick,8500);$('#tourPlay').textContent=state.playing?'Ⅱ':'▶';$('#tourPlay').setAttribute('aria-label',state.playing?'暂停自动导览':'自动播放导览');}
// A manual step restarts the autoplay clock so the chosen stop gets its full 8.5 s.
function manualStep(i){tourStep(i);if(state.playing){clearInterval(tourTimer);tourTimer=setInterval(tourTick,8500);}}
$('#tourStart').onclick=()=>{if(state.mode==='walk')setMode('orbit');tourStep(0);};$('#tourPrev').onclick=()=>manualStep(state.tour-1);$('#tourNext').onclick=()=>manualStep(state.tour+1);$('#tourEnd').onclick=endTour;$('#tourPlay').onclick=togglePlay;
const sprint=()=>keys.has('shift')||state.run?2.2:1;
// On foot: a gradient sky and a closer fog, so the campus reads at eye level.
function makeSky(){const g=new THREE.SphereGeometry(2600,32,16,0,Math.PI*2,0,Math.PI/2),c=[],p=g.attributes.position;for(let i=0;i<p.count;i++)c.push(0,0,0);g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));m.visible=false;m.renderOrder=-1;scene.add(m);return m;}
// Light through the day as keyframes, blended: pink dawn, warm morning, clear day, golden hour,
// an orange sunset, blue hour and night.
const SKY_KEYS=[[0,0x1c3040,0x0c1d2e,0x2a4656,0xc1d6ee,.3,.62,.7,0x3c4a5c],[5.6,0x1c3040,0x0c1d2e,0x2a4656,0xc1d6ee,.3,.62,.7,0x3c4a5c],[6.3,0x6a6f8a,0x2f3f68,0xf0a48a,0xff9a6a,1.1,.9,.86,0xe7aaa0],[7.3,0xf2d5c4,0x6d8fc2,0xf8c9a0,0xffc48e,2.4,1.3,.97,0xfbe0cf],
 [9,0xd3e6f3,0x5f9ad6,0xd9ebf6,0xfff3da,3.4,1.6,.98,0xffffff],[16.5,0xd3e6f3,0x5f9ad6,0xd9ebf6,0xfff3da,3.4,1.6,.98,0xffffff],[18.2,0xf0d6bd,0x5f7fb0,0xf7c08f,0xffc395,1.9,1.4,1.02,0xfad1ae],[19.3,0xd99a86,0x41507e,0xf08a62,0xff8a5a,1.1,1.05,.95,0xe99a86],
 [20.2,0x1c3040,0x0c1d2e,0x2a4656,0xc1d6ee,.3,.62,.7,0x3c4a5c],[24,0x1c3040,0x0c1d2e,0x2a4656,0xc1d6ee,.3,.62,.7,0x3c4a5c]];
function skyAt(v){let i=1;while(i<SKY_KEYS.length-1&&SKY_KEYS[i][0]<v)i++;const a=SKY_KEYS[i-1],b=SKY_KEYS[i],t=Math.min(1,Math.max(0,(v-a[0])/((b[0]-a[0])||1))),c=k=>new THREE.Color(a[k]).lerp(new THREE.Color(b[k]),t),n=k=>a[k]+(b[k]-a[k])*t;
 return {bg:c(1),top:c(2),hor:c(3),sun:c(4),sunI:n(5),amb:n(6),exp:n(7),cloud:c(8)};}
// Low-poly clouds drifting slowly from the west; unlit by fog, tinted with the time of day.
let clouds=null,outerGround=null;
function makeClouds(){let seed=1746;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,base=new THREE.IcosahedronGeometry(1,1),mat=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true,fog:false,emissive:0x8899aa,emissiveIntensity:.35}),grp=new THREE.Group();
 for(let c=0;c<34;c++){const cy=520+rnd()*260,n=5+((rnd()*4)|0),s=40+rnd()*50,parts=[];for(let k=0;k<n;k++){const g=base.clone(),r=s*(.55+rnd()*.5);g.scale(r*(1.3+rnd()*.5),r*.55,r);g.translate((k-n/2)*s*.55+rnd()*12,rnd()*12,(rnd()-.5)*s*.6);parts.push(g);}
  let total=0;for(const g of parts)total+=g.attributes.position.count;const pos=new Float32Array(total*3);let o=0;for(const g of parts){pos.set(g.attributes.position.array,o);o+=g.attributes.position.array.length;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.computeVertexNormals();const m=new THREE.Mesh(geo,mat);const ang=rnd()*Math.PI*2,rad=1500+rnd()*1300;m.userData.x0=98+Math.cos(ang)*rad;m.position.set(m.userData.x0,cy,195+Math.sin(ang)*rad);m.renderOrder=-0.5;grp.add(m);}
 grp.material=mat;scene.add(grp);return grp;}
function stepClouds(){if(!clouds)return;clouds.visible=state.mode!=='top'&&!state.timing&&$('#layerClouds').checked;const t=performance.now()/1000;for(const m of clouds.children)m.position.x=m.userData.x0+Math.sin(t/900+m.userData.x0)*120;}
function paintSky(top,horizon){if(!sky)return;const p=sky.geometry.attributes.position,c=sky.geometry.attributes.color,a=new THREE.Color(top),b=new THREE.Color(horizon),x=new THREE.Color();for(let i=0;i<p.count;i++){x.copy(b).lerp(a,Math.pow(Math.max(0,p.getY(i))/2600,.6));c.setXYZ(i,x.r,x.g,x.b);}c.needsUpdate=true;}
function syncWalkLook(){const on=state.mode==='walk';if(sky)sky.visible=true;scene.fog.near=on?160:2100;scene.fog.far=on?1500:3800;if(!on){$('#nearby').hidden=true;$('#walkPortal').hidden=true;state.nearby=null;state.door=null;state.approach=null;}if(engine)highlight(state.selected);dirty=true;}
// Close to a door, give the entrance priority over a more distant landmark.
 function updateDoor(){
   let next=null,distance=8.9;
   for(const [id,e]of streets.doors){
     const dx=walk.x-e.x,dz=walk.z-e.z,d=Math.hypot(dx,dz);
     if(d>=distance||dx*e.nx+dz*e.nz<.1)continue;
     if([.29,.56,.79].some(t=>blocked(e.x+t*dx,e.z+t*dz,.02)))continue;
     next=id;distance=d;
   }
   if(state.approach){
     const p=state.approach;
     if(Math.hypot(p.x-walk.x,p.z-walk.z)<5.8&&Math.cos(p.yaw-walk.yaw)>.526)next=p.id;
     else state.approach=null;
   }
   state.door=next;
   const el=$('#walkPortal');
   el.hidden=!next||lm.has(next);
   if(!el.hidden){
     const b=byId.get(next),room=indoor.destinations.get(next);
     el.textContent='进入 '+(b.name!=='未命名建筑'?b.name+' · ':'')+room.main+'  [E]';
     el.onclick=()=>indoor.enter(next);
   }
 }
 // Walking past a landmark brings up its story, as a guide would.
function updateNearby(){updateDoor();let best=null;for(const l of L){if(state.timing&&(H.years[l.id]?.y||9999)>state.year)continue;const b=byId.get(l.id);let d=Infinity;for(let i=0;i<b.outer.length;i++)d=Math.min(d,segDist(walk.x,walk.z,b.outer[i],b.outer[(i+1)%b.outer.length]));if(pointIn([walk.x,walk.z],b.outer))d=0;if(d<45&&(!best||d<best.d))best={l,d};}
 if(state.door&&!lm.has(state.door))best=null;
 if(state.door&&lm.has(state.door))best={l:lm.get(state.door),d:0};
 const id=best?.l.id||null;if(id===state.nearby)return;state.nearby=id;const el=$('#nearby');if(!best){el.hidden=true;return;}const l=best.l,story=(l.story||l.description||'').split(/(?<=[。！？])/)[0];
 el.innerHTML=`<span class="eyebrow">NEARBY · 附近</span><strong>${escape(l.zh)}<small>${escape(l.en)}${l.year?' · '+escape(l.year):''}</small></strong><p>${escape(story)}</p><button id="nearbyEnter">进入室内 <kbd>E</kbd></button><button id="nearbyMore">查看详情 ↗</button>`;el.hidden=false;$('#nearbyEnter').onclick=()=>indoor.enter(l.id);$('#nearbyMore').onclick=()=>{setMode('orbit');select(l.id,true);};}
// Shareable links: #b=<OSM building id> opens that building, #y=<year> opens the time machine
// at that year; both can be combined. The address bar follows what is on screen.
const hashParams=()=>{if(indoor.room)return new URLSearchParams(indoor.params()).toString();const p=new URLSearchParams();if(state.selected)p.set('b',state.selected);if(state.timing)p.set('y',state.year);if(state.season&&state.season!=='summer')p.set('s',state.season);return p.toString();};
const walkParam=()=>`${Math.round(walk.x)},${Math.round(walk.z)},${Math.round(((walk.yaw*180/Math.PI)%360+360)%360)}`;
function syncHash(){const h=hashParams(),want=h?'#'+h:'';if(location.hash===want||(!want&&!location.hash))return;try{history.replaceState(null,'',want||location.pathname+location.search);}catch(e){}}
function linkFor(params){const u=new URL(location.href);u.hash=new URLSearchParams(params).toString();return u.href;}
function copyLink(params,done){const text=linkFor(params),ok=()=>toast(done),fail=()=>{const t=document.createElement('textarea');t.value=text;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();let copied=false;try{copied=document.execCommand('copy');}catch(e){}t.remove();copied?ok():toast('复制失败，请手动复制：'+text);};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(ok,fail);else fail();}
function applyHash(){const p=new URLSearchParams(location.hash.slice(1)),y=parseInt(p.get('y'),10),b=p.get('b');if(p.has('s')&&Object.hasOwn(SEASONS,p.get('s'))&&p.get('s')!==state.season)setSeason(p.get('s'));
 if(indoor.fromLink(p))return;
 if(Number.isInteger(y)&&y>=YEAR_MIN&&y<=YEAR_MAX){if(!state.timing)tmOpen();applyYear(y);}else if(state.timing&&!p.has('y'))tmClose();
 if(b&&byId.has(b)){if(state.selected!==b)select(b,true);}else if(b)toast('链接里的建筑不在模型中');
 const w=(p.get('w')||'').split(',').map(Number);if(w.length===3&&w.every(Number.isFinite)&&w[0]>bounds[0]&&w[0]<bounds[2]&&w[1]>bounds[1]&&w[1]<bounds[3]&&!blocked(w[0],w[1],.7)){if(state.mode!=='walk')setMode('walk');walk.x=w[0];walk.z=w[1];walk.yaw=w[2]*Math.PI/180;walk.pitch=.05;state.nearby=undefined;syncWalkLook();}}
/* room controller */
window.addEventListener('hashchange',()=>{if(engine)applyHash();});
window.addEventListener('resize',resize);new ResizeObserver(()=>resize()).observe($('#viewport'));
window.__atlas={state,indoor,startAtDoor,crossArcade,arcades:AtlasDesign.ARCADES,data:D,landmarks:L,history:H,select,home,setMode,setLight,tmOpen,tmClose,applyYear,applyHash,linkFor,get exterior(){return streets;},get camera(){return camera;},get orbit(){return orbit;},get walk(){return walk;},get renderer(){return renderer;},hitObstacle,get scene(){return scene;},windowRanges,get trees(){return treeGroup?.userData.count;},get sky(){return sky;},setSeason,get crowns(){return crownMesh;},crownMeshes,get lamps(){return lampGroup;},get markings(){return markings;},get clouds(){return clouds;},skyAt,get roadIslands(){return roadIslands;},get weather(){return weather;},get people(){return people;},get traffic(){return traffic;},setTimelapse,get timelapse(){return timelapse;},startGuide,stopGuide,get guide(){return guide;},stepGuide,stepTimelapse,clearOfWalls,findPath,buildWalkGraph,get walkGraph(){return walkGraph;},quality:qState,setQuality,applyQuality,setPhoto,savePhoto,watchFrameRate,get models(){return MODELS;},get vel(){return vel;},get sprint(){return sprint();},walkParam,get windows(){return windows;},get edges(){return edgeLines;},decor,meshes,syncDecor,setRoofs,blocked};
try{if(!window.THREE)throw Error('THREE unavailable');init();applyHash();}catch(error){console.error('Campus model initialization failed:',error);$('#loading').hidden=true;$('#fallback').hidden=false;state.error=error.message;}
})();
