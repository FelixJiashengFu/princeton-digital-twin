"""Build a compact local-metre campus dataset from an attributed OSM snapshot.
No terrain, live telemetry, surveyed roof geometry, or imagery is inferred.
"""
import json, math, pathlib, xml.etree.ElementTree as ET
ROOT = pathlib.Path(__file__).resolve().parents[1]
raw = ET.parse(ROOT / 'source/osm-raw.xml').getroot()
origin = [40.3469, -74.6564]
sx = 111320 * math.cos(math.radians(origin[0])); sy = 111320
def xy(lat,lon): return [round((float(lon)-origin[1])*sx,2),round((origin[0]-float(lat))*sy,2)]
def tags(el): return {t.get('k'):t.get('v') for t in el.findall('tag')}
nodes = {n.get('id'):xy(n.get('lat'),n.get('lon')) for n in raw.findall('node')}
ways = {w.get('id'):w for w in raw.findall('way')}
def points(w): return [nodes[n.get('ref')] for n in w.findall('nd') if n.get('ref') in nodes]
def closed(p): return len(p)>3 and p[0]==p[-1]
def area(p): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1])))/2
def rings(parts):
 out=[]
 while parts:
  p=parts.pop(0)
  while p and p[0]!=p[-1]:
   for i,q in enumerate(parts):
    if p[-1]==q[0]: p+=q[1:];parts.pop(i);break
    if p[-1]==q[-1]: p+=q[-2::-1];parts.pop(i);break
    if p[0]==q[-1]: p=q[:-1]+p;parts.pop(i);break
    if p[0]==q[0]: p=q[:0:-1]+p;parts.pop(i);break
   else: break
  if closed(p):out.append(p)
 return out
def inside(pt,ring):
 x,y=pt; c=False
 for a,b in zip(ring,ring[1:]+ring[:1]):
  if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:c=not c
 return c
buildings=[]; covered=set()
curated={'27341267':16,'27341305':22,'27341319':27,'40719672':17,'40719692':19,'131929874':22,'27341386':19,'r34660':18,'140418364':58}
def building(ident,t,outer,holes=[]):
 if area(outer)<12:return
 c=[sum(p[k] for p in outer[:-1])/(len(outer)-1) for k in (0,1)]
 lat=origin[0]-c[1]/sy;lon=origin[1]+c[0]/sx
 if not (40.3375<lat<40.3528 and -74.6675<lon<-74.643): return
 h=None; basis='typology'; source='按建筑用途设置的示意高度'
 try:
  if t.get('height'):
   h=float(t['height'].replace(' m',''));basis='osm_height';source='OpenStreetMap 高度标签，未现场复核'
  elif t.get('building:levels'):
   h=float(t['building:levels'])*3.6;basis='levels';source='OSM 楼层数 × 3.6 m 的估算'
 except ValueError: pass
 if h is None:
  h=curated.get(ident, {'house':8,'garage':3.2,'roof':4,'dormitory':15,'university':14,'church':17,'retail':8,'stadium':22}.get(t.get('building'),11))
  if ident in curated:source='用于表现地标体量的示意高度'
 h=min(85,max(2,h))
 name=t.get('name','未命名建筑')
 cat='context'
 if t.get('building')=='university' or 'Princeton University' in t.get('operator',''):cat='academic'
 if t.get('building')=='dormitory':cat='residential'
 if t.get('amenity')=='library':cat='library'
 if t.get('leisure') in ('stadium','sports_centre') or t.get('building')=='stadium':cat='sport'
 if ident in ['27341267','27341319','40719692']:cat='landmark'
 if ident=='27341386':cat='life'
 buildings.append(dict(id=ident,name=name,type=t.get('building'),category=cat,outer=outer[:-1],holes=[p[:-1] for p in holes],center=[round(v,2) for v in c],lat=round(lat,6),lon=round(lon,6),height=h,heightBasis=basis,heightNote=source,area=round(area(outer)-sum(area(p) for p in holes)),osmTags={k:v for k,v in t.items() if k in ['height','building:levels','start_date','fixme','wikidata']}))
for r in raw.findall('relation'):
 t=tags(r)
 if 'building' not in t:continue
 parts={'outer':[],'inner':[]}
 for m in r.findall('member'):
  if m.get('type')=='way' and m.get('ref') in ways:
   role=m.get('role') or 'outer'
   if role in parts:parts[role].append(points(ways[m.get('ref')]))
   covered.add(m.get('ref'))
 outs=rings(parts['outer']); ins=rings(parts['inner'])
 for j,p in enumerate(outs):building('r'+r.get('id')+('' if j==0 else '_'+str(j)),t,p,[q for q in ins if inside(q[0],p)])
roads=[];land=[];trees=[]
for ident,w in ways.items():
 t=tags(w);p=points(w)
 if 'building' in t and ident not in covered and closed(p):building(ident,t,p)
 if 'highway' in t and len(p)>1 and t['highway'] not in ['construction','proposed']:
  roads.append(dict(id=ident,name=t.get('name',''),type=t['highway'],points=p,access=t.get('access'),foot=t.get('foot'),surface=t.get('surface')))
 kind=None
 if t.get('landuse') in ['grass','meadow','forest','recreation_ground']:kind='green'
 if t.get('natural') in ['wood','scrub','grassland']:kind='green'
 if t.get('leisure') in ['park','garden','pitch','golf_course']:kind=t['leisure']
 if t.get('natural')=='water':kind='water'
 if t.get('amenity')=='parking' and 'building' not in t:kind='parking'
 if kind and closed(p):land.append(dict(type=kind,points=p[:-1],name=t.get('name','')))
for n in raw.findall('node'):
 if tags(n).get('natural')=='tree':trees.append(nodes[n.get('id')])
data=dict(origin=origin,bounds=[-940,-656,1137,1046],snapshot='2026-10-18',projection='Local equirectangular; x east, z south; metres',attribution='© OpenStreetMap contributors',license='https://opendatacommons.org/licenses/odbl/1-0/',buildings=buildings,roads=roads,land=land,trees=trees)
(ROOT/'dist/campus-data.js').write_text('window.CAMPUS_DATA='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8',newline='\n')
(ROOT/'dist/campus-data.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8',newline='\n')
print(json.dumps(dict(buildings=len(buildings),roads=len(roads),land=len(land),trees=len(trees),heightSources={k:sum(b['heightBasis']==k for b in buildings) for k in ['osm_height','levels','typology']})))
