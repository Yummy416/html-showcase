#!/usr/bin/env python3
"""Compile a presenter-authored JSON outline into a single portable HTML file."""
import argparse
import base64
import html
import json
import math
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

ASSETS = Path(__file__).resolve().parents[1] / "assets"
LAYOUTS = ("points", "flow", "explore", "scenes", "people", "metrics", "table")
LIMITS = {"points": 5, "flow": 5, "explore": 5, "scenes": 5, "people": 4, "metrics": 6, "table": 7}
TYPES = {".jpg":"jpeg",".jpeg":"jpeg",".png":"png",".webp":"webp",".gif":"gif",".avif":"avif",".svg":"svg+xml"}

def require(ok, msg):
    if not ok:
        raise ValueError(msg)

def string(x, where):
    require(isinstance(x,str) and x.strip(), f"{where} needs nonempty text")
    return x

def keys(obj, allowed, where):
    require(isinstance(obj,dict), f"Expected object at {where}")
    extra = set(obj) - set(allowed)
    require(not extra, f"Unknown field(s) at {where}: {sorted(extra)}")

def cells(rows, n, where):
    require(isinstance(rows,list) and rows, f"{where} needs rows")
    for row in rows:
        require(isinstance(row,list) and len(row)==n, f"{where} expects {n} cells")
        for x in row:
            require(isinstance(x,str) or type(x) in (int,float) and math.isfinite(x), f"Bad cell at {where}")

def source(obj, where):
    if 'source' not in obj:
        return
    ref=obj['source']
    keys(ref,('label','url'),where+'.source')
    string(ref.get('label'),where+'.source.label')
    if 'url' in ref:
        u=urlsplit(string(ref['url'],where+'.source.url'))
        require(u.scheme in ('http','https') and u.hostname and not u.username and not u.password, where+': use a public HTTP(S) source link without credentials')

def width(s):
    return sum(1 if ord(c)>255 else .56 for c in str(s))

def groups(entries, cost, limit, budget):
    # Keep one semantic item together. Rebalance short tails instead of leaving a single row.
    out=[[]]; used=0
    for item in entries:
        n=cost(item)
        if out[-1] and (len(out[-1])>=limit or used+n>budget):
            out.append([]); used=0
        out[-1].append(item); used+=n
    if len(out)>1 and len(out[-1])==1 and len(out[-2])>=3 and cost(out[-1][0])+cost(out[-2][-1])<=budget:
        out[-1].insert(0,out[-2].pop())
    return out

def prepare(spec, base):
    icons=(ASSETS/'symbols.svg').read_text(encoding='utf-8')
    media={}
    def image(obj,key):
        if key not in obj:
            return
        raw=string(obj[key],key)
        require(raw!='@default' and '..' not in Path(raw).parts and str(Path(raw))==raw,'Use an ordinary relative image path without .. or ./')
        path=(base/raw).resolve()
        require(not Path(raw).is_absolute() and base in path.parents and path.is_file(),f"Missing or non-local image {raw!r}. Put approved assets beside the JSON or in a subfolder.")
        mime=TYPES.get(path.suffix.lower())
        require(mime and path.stat().st_size, f"Unsupported or empty image {raw!r}")
        if raw not in media:
            data=path.read_bytes()
            if mime=='svg+xml':
                txt=data.decode('utf-8')
                require(re.search(r'<svg\b',txt) and not re.search(r'<(?:script|foreignObject|!DOCTYPE)|\bon\w+\s*=|\bhref\s*=\s*["\x27](?!#)|@import|url\(\s*(?!#)',txt,re.I), "Use a static self-contained SVG without active or external content")
            media[raw]='data:image/'+mime+';base64,'+base64.b64encode(data).decode('ascii')
    def icon(name):
        require('id="ic'+string(name,'icon')+'"' in icons,f"Unknown icon {name!r}. See --icons.")
    def graphic(obj,loc):
        if 'icon' in obj: icon(obj['icon'])
        require(not ('art' in obj and 'image' in obj),loc+': choose art or image')
        image(obj,'image')
        if 'art' in obj:
            require('id="art-'+string(obj['art'],loc+'.art')+'"' in icons, f"Unknown illustration at {loc}. See --icons.")
        if 'image' in obj: string(obj.get('alt'),loc+'.alt')
    def texts(obj,fieldlist,where):
        for k in fieldlist.split():
            if k in obj: string(obj[k],where+'.'+k)
    keys(spec,'title brand brandIcon kicker summary hero heroAlt heroFit cover homeLabel coverNote primary jump lang pages'.split(),'deck')
    string(spec.get('title'),'title')
    texts(spec,'brand kicker summary heroAlt homeLabel coverNote primary','deck')
    if 'brandIcon' in spec: icon(spec['brandIcon'])
    require(spec.get('lang','zh') in ('zh','en'),'lang must be zh or en')
    require(type(spec.get('cover',True))==bool,'cover must be boolean')
    require(spec.get('heroFit','wide') in ('wide','object'),'heroFit must be wide or object')
    if spec.get('cover',True): image(spec,'hero')
    if not spec.get('cover',True):
        require(not any(k in spec for k in ('jump','primary','hero','heroFit','heroAlt','coverNote','homeLabel','summary','kicker')),'Omit cover-only fields when cover is false')
    if 'jump' in spec:
        keys(spec['jump'],('label','target','icon'),'jump')
        string(spec['jump'].get('label'),'jump.label')
        if 'icon' in spec['jump']: icon(spec['jump']['icon'])
    rawpages=spec.get('pages',[])
    require(isinstance(rawpages,list) and (rawpages or spec.get('cover',True)),'Need at least one screen')
    pages=[]; ids={'home'}
    for num,p in enumerate(rawpages,1):
        name=f'pages[{num-1}]'
        keys(p,('id','nav','title','lead','note','source','image','alt','focus','caption','split','columns','unit','input','output','notice','takeaway',*LAYOUTS),name)
        texts(p,'id nav title lead note focus caption unit input output notice takeaway',name)
        string(p.get('title'),name+'.title')
        pid=p.get('id','p'+str(num))
        require(re.fullmatch(r'[a-zA-Z][a-zA-Z0-9_-]*',pid),name+': invalid id')
        source(p,name)
        kinds=[k for k in LAYOUTS if k in p]
        require(len(kinds)<=1 and (kinds or p.get('image') or p.get('focus') or p.get('lead')),f"{name}: give the page one main content field, got {kinds}")
        kind=kinds[0] if kinds else 'points'
        if 'image' in p or 'focus' in p:
            require(kind=='points' and not ('image' in p and 'focus' in p),name+' needs points with image OR focus')
            graphic(p,name)
        for field,needed in [('columns','table'),('unit','metrics'),('input','scenes'),('output','scenes'),('notice','scenes')]:
            require(field not in p or kind==needed,f"{name}.{field} belongs with {needed}")
        entries=p.get(kind,[])
        if kinds: require(isinstance(entries,list) and entries,name+'.'+kind+' cannot be empty')
        if kind=='table':
            cols=p.get('columns')
            require(isinstance(cols,list) and len(cols)>=2,'Give table at least two columns')
            for col in cols: string(col,'columns')
            cells(entries,len(cols),name+'.table')
        else:
            for i,it in enumerate(entries):
                ctx=f'{name}.{kind}[{i}]'
                extra={'points':[],'flow':['title','detail'],'explore':['title','rows','diagram','image','alt','art','tag','meta'],'scenes':['title','rows','result'],'people':['title','rows','tag'],'metrics':['value']}[kind]
                keys(it,['label','text','icon','source']+extra,ctx)
                string(it.get('label'),ctx+'.label')
                texts(it,'text title detail tag meta result',ctx)
                graphic(it,ctx);source(it,ctx)
                if 'rows' in it: cells(it['rows'],2,ctx+'.rows')
                if 'diagram' in it:
                    require(not it.get('image') and not it.get('art') and isinstance(it['diagram'],list) and 2<=len(it['diagram'])<=5,ctx+' needs 2–5 diagram nodes, without a separate illustration')
                    for node in it['diagram']:
                        keys(node,('label','text','icon','image','alt','art'),ctx+'.diagram')
                        string(node.get('label'),ctx+'.diagram.label')
                        texts(node,'text',ctx+'.diagram')
                        graphic(node,ctx)
                if kind=='metrics':
                    v=it.get('value')
                    require(type(v) in (int,float) and math.isfinite(v) and v>=0,ctx+' needs a nonnegative numeric value')
                elif kind=='scenes':
                    string(it.get('text'),ctx+'.text')
                    string(it.get('result'),ctx+'.result')
                    require('rows' in it,ctx+' needs rows')
                else:
                    require(any(k in it for k in ('text','rows','diagram','image','art','title')),ctx+' needs descriptive content')
        def cost(it):
            if kind=='table':return max(math.ceil(width(v)*len(cols)/68) for v in it) or 1
            if kind in ('people','points','metrics'):
                return max(1.5, math.ceil(width(it.get('text',''))/(31 if p.get('image') or p.get('focus') or kind=='metrics' else 48)))
            return 1
        split=p.get('split',True)
        require(type(split)==bool,name+'.split must be true or false')
        limit=LIMITS[kind]
        if kind=='points' and ('focus' in p or 'image' in p):limit=4
        chunks=groups(entries,cost,limit,10) if split else [entries]
        for i,chunk in enumerate(chunks):
            sid=pid if not i else f'{pid}-{i+1}'
            require(sid not in ids,'Duplicate id: '+sid)
            ids.add(sid)
            screen={k:v for k,v in p.items() if k!=kind}
            screen.update(id=sid,kind=kind,items=chunk,part=i+1,parts=len(chunks),offset=sum(map(len,chunks[:i])))
            if kind=='metrics': screen['ceiling']=max(it['value'] for it in entries)
            pages.append(screen)
    if 'jump' in spec:
        require(spec['jump'].get('target') in {p['id'] for p in pages},'jump.target must reference an existing page id')
    if spec.get('cover',True) and not spec.get('hero'):
        media['@default']='data:image/png;base64,'+base64.b64encode((ASSETS/'orbit.png').read_bytes()).decode('ascii')
    return pages,media,icons

def compile_site(src,dst,force):
    require(src.resolve()!=dst.resolve() and dst.suffix.lower()=='.html','Choose a separate HTML output file')
    require(force or not dst.exists(),'File exists. Choose another path or use --force for an authorized update.')
    spec=json.loads(src.read_text(encoding='utf-8-sig'))
    screens,media,icons=prepare(spec,src.resolve().parent)
    head={k:v for k,v in spec.items() if k!='pages'}
    def safe(obj):
        return json.dumps(obj,ensure_ascii=False,separators=(',',':'),allow_nan=False).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
    assets=lambda f:(ASSETS/f).read_text(encoding='utf-8')
    vals={'TITLE':html.escape(head['title']),'LANG':('en' if head.get('lang')=='en' else 'zh-CN'),
          'CSS':assets('theme.css'),'JS':assets('deck.js'),'ICONS':icons,
          'DATA':safe(dict(config=head,pages=screens,media=media)),'SOURCE':safe(spec)}
    webpage=re.sub(r'%%([A-Z]+)%%', lambda m:vals[m[1]],assets('frame.html'))
    dst.parent.mkdir(parents=True,exist_ok=True)
    dst.write_text(webpage,encoding='utf-8')
    print(f"{dst}: {len(screens)+int(head.get('cover',True))} pages, {len(media)} images")
    for x in screens:
        print(x['id'],x['kind'],x['title'],f"{x['part']}/{x['parts']}" if x['parts']>1 else '')
    if not head.get('hero') and head.get('cover',True): print('Using bundled abstract cover')

def unpack(src,dest):
    require(not dest.exists(),'Unpack into a new folder')
    text=src.read_text(encoding='utf-8')
    def data(id):
        m=re.search('<script type="application/json" id="'+id+'">(.*?)</script>',text,re.S)
        require(m,'Missing deck metadata: '+id)
        return json.loads(m[1])
    spec=data('source'); media=data('model')['media']
    entries={}
    for k,v in media.items():
        if k=='@default':continue
        path=(dest/k).resolve()
        require(not Path(k).is_absolute() and dest.resolve() in path.parents and path.suffix.lower() in TYPES and path not in entries,'Unsafe media path')
        require(v.startswith('data:image/'+TYPES[path.suffix.lower()]+';base64,'),'Unexpected media type')
        entries[path]=base64.b64decode(v.split(',',1)[1],validate=True)
    dest.mkdir(parents=True)
    for path,b in entries.items():
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(b)
    (dest/'deck.json').write_text(json.dumps(spec,ensure_ascii=False,indent=2),encoding='utf-8')
    print(dest/'deck.json')

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('file',type=Path,nargs='?')
    ap.add_argument('-o','--out',type=Path)
    ap.add_argument('--force',action='store_true')
    ap.add_argument('--unpack',action='store_true')
    ap.add_argument('--icons',action='store_true')
    a=ap.parse_args()
    if a.icons:
        s=(ASSETS/'symbols.svg').read_text(encoding='utf-8')
        for k in ('ic','art-'): print(k,', '.join(re.findall(r'id="'+k+r'([A-Za-z0-9_-]+)"',s)))
        return
    if not a.file or not a.out:ap.error('Give an input file and -o path')
    try:
        if a.unpack: unpack(a.file,a.out)
        else: compile_site(a.file,a.out,a.force)
    except (ValueError, OSError, KeyError, TypeError, OverflowError) as ex:ap.error(str(ex))
if __name__=='__main__':main()
