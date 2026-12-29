"""Domestic AI title statistics. Only numeric aggregates may leave this job."""
import base64, datetime as dt, gzip, hashlib, json, os, pathlib, re, sqlite3, tempfile, unicodedata
from urllib.request import Request, urlopen

PROJECT = 'lijiaqi-AI-Product-Manager/job_radar'
TAG = 'data-latest'
UTC = dt.timezone.utc
CN = dt.timezone(dt.timedelta(hours=8))
ROOT = pathlib.Path('.market-cache')
# Position in these tuples is part of the v1 wire format. Never expose source strings.
CITIES = '北京 上海 深圳 广州 杭州 成都 南京 武汉 西安 苏州 重庆 合肥 长沙 天津 郑州 青岛 厦门 济南 大连 宁波 东莞 珠海 福州 无锡 沈阳 昆明 南昌 佛山 贵阳 哈尔滨 长春 石家庄 太原 南宁 海口 常州 南通 惠州 嘉兴'.split()
KEYS = (r'大模型|(?<![a-z])llms?(?![a-z])', r'智能体|(?<![a-z])agents?(?![a-z])', r'多模态|多模態|multimodal',
        r'机器学习|machine learning', r'深度学习|deep learning', r'自然语言|(?<![a-z])nlp(?![a-z])',
        r'计算机视觉|机器视觉|视觉算法|computer vision', r'数据标注|语料标注|标注员', r'推理加速|推理优化|推理引擎',
        r'强化学习|reinforcement learning',r'(?<![a-z])rag(?![a-z])|检索增强',r'具身智能|embodied ai')
PATTERNS = [re.compile(k) for k in KEYS]
AI = re.compile(r'人工智能|(?<![a-z])(?:ai|aigc|aiops|genai|mlops|llmops|chatgpt|deepseek)(?![a-z])|生成式模型|智算|算力集群|智能问答|模型微调|模型训练|神经网络|(?<![a-z])gpu.{0,6}(?:集群|运维|训练|推理|调度)')
ROLES = [re.compile(x) for x in (
    r'应用开发|应用工程|应用研发|rag(?![a-z])|检索增强|知识库',
    KEYS[1],r'产品经理|产品策划|产品设计|product manager',r'解决方案|售前|架构师|solution architect',
    r'技术支持|技术服务|售后|客户支持',r'交付|驻场|实施|现场部署|(?<![a-z])fde(?![a-z])',r'运维|集群|调度|算力|智算|sre(?![a-z])',
    r'推理|部署|量化加速',r'平台|网关|mlops|框架|基础设施|infra(?![a-z])',r'标注|训练师|质检',r'评测|测评|测试|评估',
    r'数据分析|数据科学|data scientist',r'模型训练|微调|预训练|算法|训练优化|强化学习',KEYS[2]+'|'+KEYS[6])]
def stamp(value):
    return int(dt.datetime.fromisoformat(value.replace('Z','+00:00')).timestamp())
def day(ts):
    return (ts+28800)//86400
def mask(rx, title):
    return sum(1<<i for i,p in enumerate(rx) if p.search(title))
def add(arr, bits):
    for i in range(len(arr)):
        arr[i] += (bits>>i)&1
def classify(title):
    title=unicodedata.normalize('NFKC',title[:320]).lower()
    tags=mask(PATTERNS,title)
    return (mask(ROLES,title),tags) if tags or AI.search(title) else None
def read_index(db, now):
    # Treat the upstream SQLite snapshot as data, never load code or run its SQL.
    db.execute('PRAGMA trusted_schema=OFF')
    db.execute('PRAGMA query_only=ON')
    for name in ('job','source_run'):
        if db.execute("SELECT type FROM sqlite_master WHERE name=?",(name,)).fetchone()!=('table',):
            raise ValueError('invalid snapshot schema')
    last=dict(db.execute("SELECT source_id,max(ts) FROM source_run WHERE status='ok' GROUP BY source_id"))
    asof=stamp(max(last.values()))
    if asof>now+600 or now-asof>7*86400:
        raise ValueError('snapshot outside allowed time range')
    records={}
    sql="""SELECT source_id,company_id,title,cities,recruit_type,first_seen,last_seen,closed_at,miss_count,apply_end
           FROM job WHERE first_seen>=? OR (closed_at IS NULL AND last_seen>=?)"""
    times=[dt.datetime.fromtimestamp(asof-d*86400,UTC).strftime('%Y-%m-%dT%H:%M:%SZ') for d in (16,2)]
    for src,company,title,cities,kind,first,seen,closed,miss,end in db.execute(sql,times):
        # Scope to explicitly named mainland cities. No employer names, URLs, contact details or JD.
        if not title or not cities or kind not in ('campus','social','intern'): continue
        title=unicodedata.normalize('NFKC',title[:320]).lower()
        if not (AI.search(title) or any(p.search(title) for p in PATTERNS)): continue
        loc=' '.join(str(c) for c in json.loads(cities))
        where=sum(1<<i for i,c in enumerate(CITIES) if c in loc)
        if not where: continue
        role,keys=classify(title)
        # Match repeated ads across channels. Keep earliest observation and latest active deadline.
        ident=hashlib.sha256(json.dumps([company,re.sub(r'\s+','',title),where,kind]).encode()).hexdigest()[:32]
        active=(not closed and not miss and last.get(src)==seen and asof-172800<=stamp(seen)<=asof)
        expires=0
        if active:
            if not end: expires=999999
            elif len(end)==10: expires=day(stamp(end+'T00:00:00Z'))
            else: expires=day(stamp(end))
        start=day(stamp(first))
        if ident in records:
            prev=records[ident]
            start=min(start,prev[0]);expires=max(expires,prev[1])
        records[ident]=[start,expires,where,role,keys,('campus','social','intern').index(kind)]
    return asof,records

def reconcile(old,new):
    removed=old.keys()-new.keys()
    changed={k:v for k,v in new.items() if old.get(k)!=v}
    added=len(new.keys()-old.keys())
    for k in removed: del old[k]
    old.update(changed)
    print('MARKET_DELTA added=%d updated=%d removed=%d'%(added,len(changed)-added,len(removed)))
    return old

def summary(asof,records,now):
    roles=[0]*len(ROLES);cities=[0]*len(CITIES);tags=[0]*len(KEYS);types=[0]*3
    series=[0]*14
    for first,expires,where,role,keys,kind in records.values():
        i=first-day(asof)+14
        if 0<=i<14: series[i]+=1
        if expires<day(now): continue
        add(roles,role);add(cities,where);add(tags,keys);types[kind]+=1
    return dict(schema=1,asOf=asof,day=day(now),count=sum(types),roles=roles,cities=cities,tags=tags,types=types,series=series)

def download(url,limit):
    with urlopen(Request(url,headers={'User-Agent':'ITInterview-Aggregates/1.0'}),timeout=90) as f:
        buf=f.read(limit+1)
        if len(buf)>limit: raise ValueError('oversize download')
        return buf

def meta():
    info=json.loads(download(f'https://api.github.com/repos/{PROJECT}/releases/tags/{TAG}',12000000))
    raw=re.search(r'<!--jobradar-snapshot:(.*?)-->',info['body'],re.S)
    manifest=json.loads(base64.b64decode(raw[1],validate=True))
    file=manifest['files']['jobs.db.gz'];sha=file['sha256']
    if (manifest.get('version')!=1 or not re.fullmatch('[0-9a-f]{64}',sha)
        or file['asset']!=sha[:20]+'-jobs.db.gz' or not 1000<file['size']<=220000000):
        raise ValueError('invalid release manifest')
    return file

def process(file,now):
    raw=download(f"https://github.com/{PROJECT}/releases/download/{TAG}/"+file['asset'],file['size'])
    if len(raw)!=file['size'] or hashlib.sha256(raw).hexdigest()!=file['sha256']:
        raise ValueError('bad digest')
    with tempfile.TemporaryDirectory() as tmp:
        path=pathlib.Path(tmp)/'snapshot.db'
        import io
        with gzip.GzipFile(fileobj=io.BytesIO(raw)) as inp,path.open('wb') as out:
            while chunk:=inp.read(1024*1024):
                if out.tell()+len(chunk)>1400000000: raise ValueError('oversize database')
                out.write(chunk)
        db=sqlite3.connect(path.as_uri()+'?mode=ro&immutable=1',uri=True)
        try: return read_index(db,now)
        finally: db.close()

def main():
    now=int(dt.datetime.now(UTC).timestamp())
    file=meta()
    ROOT.mkdir(exist_ok=True)
    cache=ROOT/'index.gz'
    old={}
    if cache.exists():
        try:
            with gzip.open(cache,'rt') as f: old=json.load(f)
        except (OSError,ValueError): old={}
    records=old.get('records',{})
    if old.get('digest')==file['sha256'] and records:
        asof=old['asOf']
        print('MARKET_UNCHANGED verified digest, no database transfer')
    else:
        asof,rows=process(file,now)
        if asof<old.get('asOf',0): raise ValueError('regressed index')
        records=reconcile(records,rows)
    result=summary(asof,records,now)
    if result['count']<50 or now-asof>7*86400: raise ValueError('insufficient or old sample')
    with gzip.open(cache,'wt') as f: json.dump(dict(asOf=asof,digest=file['sha256'],records=records),f)
    pathlib.Path('market.json').write_text(json.dumps(result,sort_keys=True,separators=(',',':'))+'\n')
    print('MARKET_RESULT',dt.datetime.fromtimestamp(asof,CN).isoformat(),result['count'],sum(result['series'][-7:]),sum(result['series'][:7]))
    print('MARKET_NUMBERS',result['cities'],result['tags'],result['roles'])
    if os.getenv('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'],'a') as f: print('cachekey='+file['sha256'],file=f)
if __name__=='__main__': main()
