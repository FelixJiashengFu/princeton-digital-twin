// This controller is bundled inside the application closure in build.py. The
// campus camera and animation loop stay alive but do no outdoor work indoors.
const indoor=(()=>{
  const destinations=new Map(), catalog=$('#roomCatalog'), ui=$('#roomUI'), canvas=$('#scene');
  const highlights=['27341319','27341305','59268697','27341267','141230075','r19423335'];
  const entries=[...L.map(l=>byId.get(l.id)),...D.buildings.filter(b=>!lm.has(b.id))];
  for(const b of entries) {
    const info=AtlasDesign.roomInfo(b);
    if(info)destinations.set(b.id,info);
  }
  const sceneLabel='三维室内示意。拖动环顾，点地面走近。方向键移动，J 和 L 转向，I 和 K 俯仰，Esc 返回。';
  const outsideLabel=canvas.getAttribute('aria-label');
  const control=$('#roomSection'),panel=$('#roomNotes'),caption=$('#roomWalkHint');
  let room=null,section=null,route=[],destMap=null,selectedStop=-1,previous=null,lastZone=null,stuck=0,changedAt=0,needsLink=false;
  let stickX=0,stickZ=0,stickId=null;
  const isPhone=()=>matchMedia('(pointer:coarse),(max-width:760px)').matches;
  const label=id=>lm.get(id)?.zh||(byId.get(id).name==='未命名建筑'?'街区建筑 · '+id:byId.get(id).name);
  const ready=()=>engine&&state.ready;
  const count=$('#roomCatalogCount');
  const roomPhoto=info=>!!info?.study?.scope.includes('室内');
  const archive=info=>!!info?.study?.scope.includes('历史');
  const photoCount=[...destinations.values()].filter(roomPhoto).length;
  count.textContent=L.length+' 处地标中，'+photoCount+' 处参考室内照片，含历史影像。另有 '+(destinations.size-L.length)+' 处通用空间。模型均未经测绘。';
  const basisText=info=>roomPhoto(info)?archive(info)?'历史影像':'实拍参考':info.study?'外观参考':'通用示意';
  let basis='all';
  const criteria={all:()=>true,interior:roomPhoto,historic:archive,generic:x=>!x.study};
  function setBasis(next){
    basis=next;
    for(const button of $$('#studyFilter button'))button.setAttribute('aria-pressed',String(button.dataset.basis===basis));
    listRooms();
  }
  $('#roomHighlights').innerHTML=highlights.map(id=>{
    const entry=destinations.get(id);
    const photo=window.ROOM_PREVIEWS?.[id];
    return '<button type="button" data-room-id="'+id+'">'+(photo?'<img alt="" src="'+photo+'">':'')+
      '<span>'+escape(label(id))+'<small>'+escape(entry.main)+'</small></span></button>';
  }).join('');
  function listRooms(){
    const term=$('#roomSearch').value.trim().toLowerCase();
    const matches=[...destinations].filter(([id,x])=>criteria[basis](x)&&(!term||
      [id,label(id),lm.get(id)?.en,byId.get(id).name,x.main,x.annex,x.study?.note].some(v=>v?.toLowerCase().includes(term))));
    $('#roomMatches').textContent=term||basis!=='all'?(matches.length?'匹配 '+matches.length+' 处':'当前筛选下没有结果，试试切换到「全部」。'):'地标与街区 · '+matches.length+' 处';
    const holder=$('#roomList');
    holder.innerHTML=matches.map(([id,x])=>{
      const cover=window.ROOM_PREVIEWS?.[id];
      return '<button data-room-id="'+id+'"><span>'+(cover?'<img loading="lazy" alt="" src="'+cover+'">':'')+escape(label(id))+
        '</span><small>'+escape(x.main)+' / '+escape(x.annex)+(x.study?'<em>'+basisText(x)+'</em>':'')+'</small><b>↗</b></button>';
    }).join('');
    holder.scrollTop=0;
    $('#roomHighlights').hidden=!!term||basis!=='all';
    catalog.classList.toggle('filtered',$('#roomHighlights').hidden);
  }
  function browse(){
    if(!ready()){toast('3D 图形尚未就绪');return;}
    keys.clear();route=[];releaseStick();
    $('#roomSearch').value='';setBasis('all');
    catalog.showModal();catalog.scrollTop=0;
  }
  function closeNotes(){
    panel.hidden=true;$('#roomInfo').setAttribute('aria-expanded','false');
  }
  function setStop(index){
    selectedStop=index;
    for(const [i,b] of $$('#roomStops button').entries())b.setAttribute('aria-pressed',String(index===i&&!section));
  }
  function hint(){
    caption.textContent=section?'拖动旋转 · 缩放查看 · 点空地落脚':isPhone()?'拖动环顾 · 摇杆移动 · 点地面走近':'WASD 移动   ·   拖动环顾   ·   点地面走近   ·   Esc 返回';
  }
  function changeZoom(value){
    if(!room||!Number.isFinite(value))return;
    room.lens.zoom=Math.max(.8,Math.min(3,value));
    const tag=Number(room.lens.zoom.toFixed(2))+'×';
    $('#lensOutput').textContent=tag;$('#roomLens').value=String(room.lens.zoom);
    $('#zoomReset').textContent=tag+' · 还原';
    $('#zoomReset').hidden=Math.abs(room.lens.zoom-1)<.009;
    changed(false);
  }
  function cutaway(on){
    section=on?{yaw:-.419,phi:.575,scale:1}:null;
    ui.classList.toggle('section-mode',!!section);
    control.setAttribute('aria-pressed',String(!!section));control.querySelector('span').textContent=section?'步行':'剖视';
    hint();setStop(selectedStop);route=[];dirty=true;
    releaseStick();
  }
  function changed(manual=true){
    if(manual)setStop(-1);
    dirty=true;changedAt=performance.now();needsLink=true;
  }
  function visit(index){
    if(!room||!room.visit(index))return;
    changeZoom(1);
    if(section)cutaway(false);
    setStop(index);route=[];changed(false);closeNotes();
    $('#roomAnnounce').textContent=room.name+'，'+room.stops[index].label;
  }
  function goLevel(level){
    if(!room?.changeLevel(level))return false;
    $('#roomStops').innerHTML=room.stops.map((p,i)=>'<button data-stop="'+i+'" title="'+(i+1)+' · '+escape(p.label)+'">'+escape(p.label)+'</button>').join('');
    for(const b of $$('#roomDecks button'))b.setAttribute('aria-pressed',String(+b.dataset.level===level));
    $('#roomMapKey').innerHTML=room.deck?'高廊示意':'室内示意 <i></i> 出口';
    visit(0);syncHash();needsLink=false;
    return true;
  }
  function enter(id,pose=null,level=0){
    if(!destinations.has(id)||!ready()||state.timing)return false;
    const b=byId.get(id),l=lm.get(id);
    let next;
    try{next=AtlasDesign.createInterior(b,l,state.season);}
    catch(error){console.error('Could not build interior',error);toast('室内暂时无法载入，仍可探索校园');return false;}
    if(catalog.open)catalog.close();
    if(state.photo)setPhoto(false);
    if(!room)previous={mode:state.mode,selected:state.selected,focus:document.activeElement,origin:id};
    room?.dispose();room=next;
    clearTimeout(toast.timer);$('#toast').hidden=true;
    if(timelapse)setTimelapse(false);
    stopGuide();endTour();fly=null;keys.clear();vel.x=vel.z=0;
    pointers.clear();drag=null;pinchDist=null;
    $('#nearby').hidden=true;state.nearby=undefined;
    $('#sidebar').classList.remove('open');$('#sidebarToggle').setAttribute('aria-expanded','false');
    $('#layersPanel').hidden=true;$('#layersBtn').setAttribute('aria-expanded','false');
    state.mode='interior';state.interior=id;
    const {info}=room;
    document.body.classList.add('inside');
    ui.hidden=false;lastZone=null;destMap=null;
    $('#roomBuilding').textContent=room.name;
    $('#roomEnglish').textContent=l?.en||room.name;
    $('#roomStory').textContent=info.note;
    const study=info.study;
    $('#roomBasis').textContent=study?basisText(info)+' · 非测绘':'通用示意';
    $('#roomEvidence').textContent=study?'参考范围 · '+study.scope:'按建筑用途生成';
    $('#roomInfo span').textContent=study?'实景资料':'介绍';
    $('#roomInfo').title=study?'查看原始照片出处与建模说明':'空间介绍';
    $('#roomInfo').setAttribute('aria-label',$('#roomInfo').title);
    $('#roomScope').textContent=(study?.limit||'按建筑用途生成的通用空间。')+' 尺寸、朝向和房间连接均为估算，不能用于实际导航。';
    $('#studySources').hidden=!study;
    $('#roomCompare').hidden=!roomPhoto(info);
    $('#otherSources').replaceChildren();
    const ref=$('#roomReference');
    ref.hidden=!study;
    ref.removeAttribute('href');ref.textContent='';
    const sourceLinks=study?.refs||[];
    sourceLinks.forEach(([author,url],i)=>{
      const link=i===0?ref:document.createElement('a');
      const page=url.match(/#page=(\d+)/)?.[1];
      link.href=url;link.target='_blank';link.rel='noopener noreferrer';
      link.textContent=String(i+1).padStart(2,'0')+'  '+author+(page?' · PDF 第 '+page+' 页':'')+' ↗';
      if(i)$('#otherSources').append(link);
    });
    panel.scrollTop=0;
    $('#roomDecks').hidden=room.galleries.length===0;
    $('#roomDecks').innerHTML=['主层',...room.galleries.map(p=>p.name)].map((name,i)=>'<button data-level="'+i+'">'+escape(name)+'</button>').join('');
    closeNotes();cutaway(false);if(!goLevel(level))goLevel(0);
    if(pose?.length===4&&pose.every(Number.isFinite)&&room.teleport(pose[0],pose[1],pose[2]*Math.PI/180,pose[3]*Math.PI/180))setStop(-1);
    room.illuminate(state.time);canvas.setAttribute('aria-label',sceneLabel);canvas.focus({preventScroll:true});
    resize();syncHash();needsLink=false;dirty=true;
    return true;
  }
  function leave(refocus=true){
    if(!room)return;
    if(state.photo)setPhoto(false);
    if(catalog.open)catalog.close();
    setTimelapse(false);closeNotes();releaseStick();
    keys.clear();pointers.clear();drag=null;pinchDist=null;route=[];section=null;
    const current=room.info.id,prev=previous;
    room.dispose();room=null;state.interior=null;needsLink=false;destMap=null;
    state.mode=prev.mode;
    previous=null;ui.hidden=true;
    document.body.classList.remove('inside');canvas.setAttribute('aria-label',outsideLabel);
    setModeButtons();syncWalkLook();resize();setLight(state.time);
    if(refocus&&(current!==prev.origin||(prev.selected!==current&&prev.mode!=='walk'))){
      if(state.mode==='walk')setMode('orbit');
      select(current,true);
    }
    if(refocus)syncHash();
    if(state.mode==='walk')updateNearby();
    const target=prev.focus?.isConnected&&prev.focus.getClientRects().length>0&&prev.focus!==document.body?prev.focus:canvas;
    target.focus({preventScroll:true});dirty=true;
  }
  function params(){
    if(!room)return {};
    const {x,z,yaw,pitch}=room.pose;
    return {i:room.info.id,p:[x.toFixed(3),z.toFixed(3),(yaw*180/Math.PI).toFixed(2),(pitch*180/Math.PI).toFixed(2)].join(','),
      t:String(state.time),...(Math.abs(room.lens.zoom-1)>.001?{zoom:+room.lens.zoom.toFixed(3)}:{}),...(room.level?{floor:room.level}:{}),...(state.season!=='summer'?{s:state.season}:{}),...(section?{cut:[section.yaw,section.phi,section.scale].map(v=>v.toFixed(3)).join(',')}:{})};
  }
  function fromLink(p){
    const id=p.get('i');
    if(catalog.open)catalog.close();
    if(!destinations.has(id)||p.has('y')){
      if(room)leave(false);
      if(id&&!p.has('y'))toast('此建筑没有室内模型');
      return false;
    }
    if(state.timing)tmClose();
    const season=p.get('s');if(!Object.hasOwn(SEASONS,season))setSeason('summer');
    if(p.has('t')&&Number.isFinite(+p.get('t'))&&+p.get('t')>=6&&+p.get('t')<=22)setLight(+p.get('t'));
    const pose=(p.get('p')||'').split(',').map(Number);
    const result=enter(id,pose,Number(p.get('floor')));
    const mag=Number(p.get('zoom'));
    if(result&&mag>=.8&&mag<=3){changeZoom(mag);syncHash();}
    const cut=(p.get('cut')||'').split(',').map(Number);
    if(result&&cut.length===3&&cut.every(Number.isFinite)){
      cutaway(true);section.yaw=cut[0]%(Math.PI*2);section.phi=Math.max(.02,Math.min(1.29,cut[1]));section.scale=Math.max(.44,Math.min(1.7,cut[2]));syncHash();
    }
    return result;
  }
  function routeTo(x,z){
    if(section){
      if(room.teleport(x,z,room.pose.yaw,.016)){cutaway(false);changed();}
      else toast('请选择没有家具的空地');
      return;
    }
    route=AtlasDesign.walkRoute(room,x,z);stuck=0;
    if(!route.length)toast('请点选可到达的地面');
    dirty=true;
  }
  function dragBy(dx,dy){
    if(section){
      section.yaw-=dx*.006;section.phi=Math.max(.02,Math.min(1.29,section.phi+dy*.005));changed(false);
    }else{
      room.pose.yaw+=dx*.0044/room.lens.zoom;room.pose.pitch=Math.max(-1.41,Math.min(1.49,room.pose.pitch-dy*.0044/room.lens.zoom));changed();
    }
  }
  function zoomBy(f){
    if(section){section.scale=Math.max(.44,Math.min(1.7,section.scale*f));changed(false);}
    else if(room)changeZoom(room.lens.zoom/f);
  }
  function tap(x,y){
    if(state.photo)return;
    const point=AtlasDesign.floorHit(room,canvas,x,y);
    if(point)routeTo(...point);
  }
  function key(e){
    const key=e.key.toLowerCase();
    if(key==='escape'){
      e.preventDefault();
      if(!panel.hidden)closeNotes();
      else if(section){cutaway(false);changed(false);}
      else leave();
    }else if(!e.target.matches('select,input,textarea')){
      if(key==='e'&&room.atExit&&!section){e.preventDefault();leave();return;}
      if(/^[1-5]$/.test(key)){e.preventDefault();visit(+key-1);}
      else if(key==='f'&&!e.repeat&&room.galleries.length){e.preventDefault();goLevel((room.level+1)%(room.galleries.length+1));}
      else if(key==='v'&&!e.repeat){cutaway(!section);changed(false);}
      else if(['w','s','a','d','i','j','k','l','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(key)){
        e.preventDefault();keys.add(key);route=[];
      }else if(key==='0')changeZoom(1);
      else if(key==='='||key==='+')zoomBy(.89);
      else if(key==='-')zoomBy(1.12);
    }
  }
  function step(dt,t){
    if(catalog.open||document.hidden)return;
    const active=(a,b)=>Number(keys.has(a)||keys.has(b));
    const forward=active('w','arrowup')-active('s','arrowdown')-stickZ;
    const side=active('d','arrowright')-active('a','arrowleft')+stickX;
    const turn=active('l')-active('j'),tilt=active('k')-active('i');
    const {pose}=room;
    if(turn||tilt)dragBy(turn*dt*341,tilt*dt*258);
    if(section){
      if(forward||side)dragBy(side*dt*213,forward*dt*175);
    }else if(forward||side){
      const v=dt*(keys.has('shift')?4.85:2.427)/Math.max(1,Math.hypot(forward,side));
      room.move(v*(Math.sin(pose.yaw)*forward+Math.cos(pose.yaw)*side),v*(Math.sin(pose.yaw)*side-Math.cos(pose.yaw)*forward));
      route=[];changed();
    }else if(route.length){
      const [a,b]=route[0],x=a-pose.x,z=b-pose.z,dist=Math.hypot(x,z);
      if(dist<.048)route.shift();
      else{
        const factor=Math.min(1,dt*3.55/dist),ox=pose.x,oz=pose.z;
        room.move(factor*x,factor*z);
        stuck=Math.hypot(ox-pose.x,oz-pose.z)<.0001?stuck+dt:0;
        if(stuck>.283){route=[];toast('前方有障碍，请换个落脚点');}
      }
      changed();
    }
    if(needsLink&&t-changedAt>283){syncHash();needsLink=false;}
  }
  function draw(){
    const rect=$('#viewport').getBoundingClientRect();
    const old=renderer.toneMappingExposure;
    renderer.toneMappingExposure=1.067;
    try{AtlasDesign.renderRoom(room,renderer,rect.width/Math.max(1,rect.height),section,qState.level);}
    finally{renderer.toneMappingExposure=old;}
    const zone=section?'空间剖视':room.deck?.name||(room.annex?room.info.annex:room.info.main);
    if(zone!==lastZone){$('#roomArea').textContent=zone;lastZone=zone;}
    $('#roomDoor').hidden=!!section||!room.atExit;
    if(!section&&!state.photo)destMap=AtlasDesign.floorPlan(room,$('#roomMap'),route);
  }
  const pad=$('#roomStick');
  function releaseStick(){
    stickId=null;stickX=stickZ=0;pad.firstElementChild.style.transform='translate(0,0)';
  }
  function moveStick(e){
    if(e.pointerId!==stickId)return;
    const o=pad.getBoundingClientRect(),x=e.clientX-o.left-o.width*.5,z=e.clientY-o.top-o.height*.5;
    const n=Math.max(o.width*.31,Math.hypot(x,z));
    stickX=x/n;stickZ=z/n;
    pad.firstElementChild.style.transform='translate('+stickX*o.width*.26+'px,'+stickZ*o.height*.26+'px)';
  }
  pad.onpointerdown=e=>{e.preventDefault();stickId=e.pointerId;pad.setPointerCapture(e.pointerId);moveStick(e);};
  pad.onpointermove=moveStick;pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=releaseStick;
  window.addEventListener('blur',releaseStick);
  window.addEventListener('resize',()=>{if(room)hint();});
  document.addEventListener('visibilitychange',releaseStick);
  $('#roomMap').onclick=e=>{
    if(!destMap||!room)return;
    const r=e.target.getBoundingClientRect(),[x,z]=destMap((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
    if(room.teleport(x,z,room.pose.yaw,room.pose.pitch)){route=[];changed();}
    else toast('请选择平面图中的浅色空地');
  };
  $('#roomLeave').onclick=$('#roomDoor').onclick=()=>leave();
  $('#roomCopy').onclick=()=>copyLink(params(),'已复制室内视角链接');
  $('#roomPhoto').onclick=()=>{closeNotes();setPhoto(true);};
  $('#roomExport').onclick=()=>{
    if(!room)return;
    const button=$('#roomExport');button.disabled=true;
    try{
      const blob=AtlasDesign.roomGLB(room),u=URL.createObjectURL(blob);
      const a=document.createElement('a');a.href=u;a.download='princeton-interior-'+room.info.id+'-v'+document.body.dataset.version+'.glb';
      document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),15000);
      toast('已生成室内 GLB · '+(blob.size/1048576).toFixed(1)+' MB');
    }catch(error){console.error('Could not export interior',error);toast('导出未完成，请关闭其他大型页面后重试');}
    finally{button.disabled=false;}
  };
  $('#roomInfo').onclick=()=>{
    panel.hidden=!panel.hidden;$('#roomInfo').setAttribute('aria-expanded',String(!panel.hidden));
    if(!panel.hidden)panel.scrollTop=0;
  };
  $('#roomCompare').onclick=()=>{
    const view=room?.info.study?.view||[0,0];
    if(room&&goLevel(view[0])){visit(view[1]);canvas.focus({preventScroll:true});}
  };
  $('#roomDismiss').onclick=()=>{closeNotes();$('#roomInfo').focus();};
  control.onclick=()=>{cutaway(!section);changed(false);closeNotes();};
  $('#roomStops').onclick=e=>{const b=e.target.closest('[data-stop]');if(b)visit(+b.dataset.stop);};
  $('#roomDecks').onclick=e=>{const b=e.target.closest('[data-level]');if(b)goLevel(+b.dataset.level);};
  $('#zoomReset').onclick=()=>{changeZoom(1);canvas.focus({preventScroll:true});};
  $('#roomLens').oninput=e=>{if(section)cutaway(false);changeZoom(+e.target.value);};
  $('#roomSwap').onclick=$('#roomBrowse').onclick=browse;
  $('#roomSearch').oninput=listRooms;
  $('#studyFilter').onclick=e=>{
    const button=e.target.closest('button[data-basis]');
    if(button)setBasis(button.dataset.basis);
  };
  catalog.onclick=e=>{
    const b=e.target.closest('[data-room-id]');
    if(b){if(state.timing)tmClose();enter(b.dataset.roomId);}
    else if(e.target===catalog){const r=catalog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)catalog.close();}
  };
  $('#closeRooms').onclick=()=>catalog.close();
  return {get room(){return room;},get section(){return section;},get catalogOpen(){return catalog.open;},get route(){return route;},
    destinations,params,fromLink,enter,leave,draw,step,visit,goLevel,dragBy,tap,key,zoomBy,routeTo,hint,cutaway,changed};
})();
