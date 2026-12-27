// Each entry describes an interpretive room and adjoining space, never a floor survey.
// Coordinates are local to a scene. No private floor plans or access information.
const FEATURES = {
  '27341267': ['council','教员议事厅','纪念门厅','两列木席相向而设。穿过身后的石拱，可回到浅色大理石门厅。','nassau'],
  '141233381': ['house','校友会客厅','藏书间','从壁炉和书桌之间，看看小尺度住宅与大型学院建筑的区别。'],
  '141233382': ['library','旧藏书室','阅览前厅','想象火灾后临时安置藏书的情景，留意书脊、梯架和桌灯。'],
  '141233380': ['house','亨利的书房','会客间','观察书桌上的线圈模型和成排的藏书。'],
  '27341367': ['dining','花园餐厅','壁炉休息室','桌上的花器和窗外绿意呼应，身后是会客空间。'],
  '141230075': ['rotunda','八角阅览厅','书廊','抬头看八面拱架和拼色玻璃天窗，再沿环廊看一圈。','rotunda'],
  '40719652': ['commons','书院起居厅','自习间','围炉而坐的沙发和窗边的读书角组成两种聚会空间。'],
  '40719586': ['theater','小剧场','海报廊','从中间过道靠近舞台，观察幕布褶皱与灯架。'],
  '40719692': ['concert','音乐厅','音乐厅前厅','拾级式的座席朝向舞台，近看三角钢琴的琴键和撑杆。'],
  '27364709': ['debate','克莱奥辩论厅','社团书廊','观察相向的辩论席和会场尽头的演讲台。'],
  '27364736': ['debate','辉格辩论厅','社团会客厅','沿着两列对坐的长椅走到演讲台，回望木梁和吊灯。'],
  '40719672': ['commons','拱门公共厅','书院门厅','高拱窗下的绒面沙发、壁炉和长桌构成共用起居空间。'],
  'r34660': ['library','人文阅览室','旧书廊','沿长桌走向两侧书墙，回望窗格落下的光影。'],
  '40718042': ['lecture','阶梯讲堂','导修讨论室','从书写板回看分排课桌，再去后方的小组讨论室。'],
  '141297741': ['commons','学院休息室','公共自习室','由木质护墙和扶手椅围出的空间适合小组讨论。'],
  'r34377': ['dining','学院长桌厅','学院会客厅','成排长桌上方，深色木梁和吊灯沿着大厅重复。'],
  '59268019': ['rink','冰球场','队史陈列厅','沿着冰面标线走到球门，抬头看跨越场馆的钢桁架。','rink'],
  '27341319': ['chapel','礼拜堂中殿','西端门廊','穿过两列长椅，抬头看交叉肋拱和彩窗。尽头两侧排列着管风琴音管。','chapel'],
  '59268020': ['theater','镜框舞台','观众前厅','红色侧幕、层叠台口和高处的灯光吊杆勾勒舞台边界。'],
  '27341417': ['gym','体育馆球场','奖杯陈列厅','沿中线观察篮架、球场拼木和高窗。'],
  '27341305': ['library','高窗阅览厅','藏书廊','在书架间看一看烫金书脊，或走到绿色台灯下翻开的书边。','firestone'],
  '40718016': ['lecture','公共事务讲堂','研讨室','现代格栅顶下设讲台和讨论席，后方是小组讨论空间。'],
  'r19423335': ['gallery','采光展厅','艺术步廊','沿展线欣赏原创几何绘画和金属雕塑。展品均为本模型创作。','museum'],
  '140418355': ['astronomy','天文展示厅','星图室','沿地面轨道走近望远镜，观察架台、镜筒与星空穹顶。'],
  '140418364': ['lecture','数学讲堂','黑板讨论室','在黑板旁回看成排桌椅，转身走向讨论室。'],
  '27341529': ['gym','训练球场','运动陈列厅','沿球场走向篮架，仰看跨度很大的屋架。'],
  '27341386': ['cafe','校园咖啡厅','活动门厅','吧台、手写菜单和散座分布在中央通道两侧。'],
  '59268696': ['science','科学中庭','科普展室','抬头看连桥与悬挂的立方晶格模型，再到两侧展台看细节。'],
  '131929874': ['modernLibrary','科学阅览室','协作空间','金属书架和灯带之间是开放的阅读长桌。'],
  '59268697': ['chemistry','玻璃中庭','分子展示厅','抬头看采光顶、连桥和悬挂的 C₆₀ 模型。两侧是为探索设计的化学展台。','frick'],
  '428100743': ['science','能源展示厅','交流前厅','中庭悬挂着以光伏板和风轮为灵感的装置，两侧展台通向交流前厅。'],
  '40718784': ['lecture','拱窗教室','导修室','站在黑板前，回望拱形窗列和木制书桌。'],
  '1086611652': ['gallery','自然主题展厅','标本廊','模型里的展品以矿物切面和地貌为灵感。'],
  '141447465': ['library','学院书房','讨论室','从木架和书桌之间找一处安静的阅读位置。'],
  '302942852': ['dining','书院餐厅','公共客厅','长桌、餐具和鲜花为主厅增添生活气息。']
};
const REFERENCES = {
  nassau: ['Princetoniana · Nassau Hall','https://princetoniana.princeton.edu/campus/nassau-hall'],
  rotunda: ['Chancellor Green · Rotunda','https://pr.princeton.edu/home/04/0206_green/hmcap.html'],
  firestone: ['Firestone Library · Renovation','https://library.princeton.edu/about/library-news/2018/transforming-princeton-icon-firestone-library-renovation-project'],
  museum: ['Princeton University Art Museum · Building','https://artmuseum.princeton.edu/visit/new-museum/project-fact-sheet'],
  chapel: ['University Chapel · Tour','https://chapel.princeton.edu/chapel/chapel/tour-chapel'],
  frick: ['Princeton Chemistry · Frick','https://chemistry.princeton.edu/research-facilites/frick-chemistry-laboratory/'],
  rink: ['Princeton Alumni Weekly · Baker Rink','https://paw.princeton.edu/article/100-years-baker-rink-has-been-hockey-heaven']
};
const ROOM_TYPES = {
  // width, length, height to ceiling, side bays, furniture layout
  council: [12,21,8.5,5,'议事厅','石砌前厅'],
  debate: [11,17,6.8,4,'演讲厅','会客间'],
  library: [14,25,8.8,5,'阅览厅','书廊'],
  rotunda: [16,16,9,4,'圆厅','书廊'],
  modernLibrary: [16,22,7,5,'阅览室','讨论区'],
  chapel: [18,40,16,8,'礼拜堂','门廊'],
  lecture: [13,17,5.8,4,'讲堂','讨论室'],
  house: [8.8,10,3.9,3,'会客厅','书房'],
  commons: [12,16,5.5,4,'公共客厅','自习间'],
  dining: [15,23,8,5,'餐厅','休息室'],
  cafe: [11,15,4.8,4,'咖啡馆','门厅'],
  shop: [8.6,11,4.1,3,'店堂','陈列间'],
  gallery: [15,24,7.5,5,'展厅','展廊'],
  theater: [16,24,9,5,'剧场','前厅'],
  concert: [18,26,11,6,'音乐厅','前厅'],
  astronomy: [14,16,7,4,'天文展示厅','门厅'],
  gym: [22,34,10,7,'球场','陈列室'],
  rink: [30,52,12,9,'冰场','陈列室'],
  science: [15,25,10,5,'科学展厅','交流区'],
  chemistry: [18,32,13,6,'科学中庭','展示间'],
  lobby: [9,11,4,3,'公共门厅','会客间']
};
const NON_ROOMS = new Set(['roof','storage_tank','garage','utility','shed','construction','industrial','pavilion','stadium']);
function seedFor(id) {
  let s=13;
  for(const c of String(id)) s=(Math.imul(s,31)+c.charCodeAt(0))>>>0;
  return s || 71;
}
function randomFor(seed) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function genericRoom(b) {
  const name=b.name||'';
  if(NON_ROOMS.has(b.type)||b.area<36||/(?:Garage|Plant|Utility|Construction|Power Station|Parking|Substation|Cooling Tower)\b/i.test(name)) return null;
  if(/Library/i.test(name)||b.category==='library') return 'library';
  if(/Theat(er|re)|Auditorium|Music Building/i.test(name)) return 'theater';
  if(/Gym|Field House/i.test(name)) return 'gym';
  if(/Museum|Arts? (Center|Tower)/i.test(name)) return 'gallery';
  if(/School|Center for Statistics/i.test(name)||b.type==='school') return 'lecture';
  if(/Ice Rink/i.test(name)) return 'rink';
  if(/Observatory|Space Physics/i.test(name)) return 'astronomy';
  if(/\bLab(oratory)?\b|Engineering|Science|Physics/i.test(name)) return 'science';
  if(/Chapel|Church/i.test(name)||b.type==='church') return 'chapel';
  if(/Cafe|Coffee|Pub|Pizza|Brew|Bakery|Market &/i.test(name)) return 'cafe';
  if(/Club|Inn\b|Commons|Dining/i.test(name)) return 'dining';
  if(b.type==='retail') return 'shop';
  if(b.type==='dormitory'||b.type==='apartments'||b.type==='Appartment') return 'commons';
  if(['house','residential','detached'].includes(b.type)||/House|Cottage/i.test(name)) return 'house';
  if(b.type==='university'&&b.area>420&&/Hall|School|Wing/i.test(name)) return 'lecture';
  return 'lobby';
}
function roomInfo(b) {
  if(!b) return null;
  const feature=FEATURES[b.id], type=feature?.[0]||genericRoom(b);
  if(!type) return null;
  const study=typeof FIELD_STUDIES==='undefined'?null:FIELD_STUDIES[b.id];
  const [width,depth,height,bays]=study?.size||ROOM_TYPES[type],seed=seedFor(b.id);
  const [,,,,main,annex]=ROOM_TYPES[type];
  // Rooms are independent vignettes, with furniture at human scale. Generic scenes adapt to footprint area.
  const scale=feature ? 1 : Math.max(.83,Math.min(1.18,Math.sqrt(b.area/(width*depth*1.65))));
  const w=width*scale, d=depth*scale;
  const modern=['chemistry','science','gallery','modernLibrary','gym','lobby','cafe','shop'].includes(type)||['40718016','140418364'].includes(b.id);
  const h=height*Math.max(.93,scale);
  return {id:b.id,type,seed,w,d,h,bays,modern:study?.modern??modern,study,featured:!!feature,main:study?.label||feature?.[1]||main,annex:study?.annex||feature?.[2]||annex,
    note:study?.note||feature?.[3]||'沿通道走到相邻空间。布局与陈设按建筑类型生成，仅供体验。',reference:REFERENCES[feature?.[4]],
    aw:Math.min(11.8,w*.89),ad:Math.min(8,Math.max(4.8,d*.32)),ah:Math.min(5.4,h-.18),door:Math.min(4,w*.39)};
}
