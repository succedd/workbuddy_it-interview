"""Publish one strictly numeric document. Never edit site or workflow branches."""
import os,json,base64,time
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError
REPO='succedd/workbuddy_it-interview'
BRANCH='ai-market-data'
SIZES={'types':3,'roles':14,'cities':39,'tags':12,'series':14}

def validate(d,now):
    if set(d)!=set(SIZES)|{'schema','count','asOf','day'}: raise ValueError('keys')
    for k in ('schema','count','asOf','day'):
        if type(d[k])!=int: raise ValueError('type')
    if d['schema']!=1 or not 50<=d['count']<=2000000 or not now-604800<=d['asOf']<=now+600:
        raise ValueError('time or count')
    if d['day'] not in ((now+28800)//86400,(now+28800)//86400-1): raise ValueError('bad day')
    for k,n in SIZES.items():
        if type(d[k])!=list or len(d[k])!=n or not all(type(x)==int and 0<=x<=(2000000 if k=='series' else d['count']) for x in d[k]):
            raise ValueError(k)
    if sum(d['types'])!=d['count'] or sum(d['cities'])<d['count']: raise ValueError('totals')

def api(path,method='GET',body=None,missing=False):
    req=Request('https://api.github.com/repos/'+REPO+path,method=method,
        data=json.dumps(body).encode() if body else None,
        headers={'Authorization':'Bearer '+os.environ['GH_TOKEN'],'Content-Type':'application/json','Accept':'application/vnd.github+json'})
    try:
        with urlopen(req,timeout=25) as response: return json.load(response)
    except HTTPError as exc:
        if missing and exc.code==404:return None
        raise

def main():
    if os.environ['GITHUB_REPOSITORY']!=REPO or os.environ['GITHUB_REF']!='refs/heads/main': raise ValueError('ref')
    d=json.loads(Path('market.json').read_bytes())
    validate(d,int(time.time()))
    ref=api('/git/ref/heads/'+BRANCH,missing=True)
    if ref is None:
        api('/git/refs','POST',{'ref':'refs/heads/'+BRANCH,'sha':os.environ['GITHUB_SHA']})
    path='/contents/market.json'
    current=api(path+'?ref='+BRANCH,missing=True)
    args={'message':'Update domestic AI title aggregates','branch':BRANCH}
    if current:
        prev=json.loads(base64.b64decode(current['content']))
        if prev['asOf']>d['asOf'] or prev['day']>d['day']: raise ValueError('refuse regression')
        if prev==d:
            print('MARKET_SKIP no changes');return
        if d['count']<prev['count']*.5: raise ValueError('sample dropped over 50%; manual check required')
        args['sha']=current['sha']
    payload=json.dumps(d,sort_keys=True,separators=(',',':'))+'\n'
    args['content']=base64.b64encode(payload.encode()).decode()
    r=api(path,'PUT',args)
    print('MARKET_PUBLISHED',r['commit']['sha'])
if __name__=='__main__':main()
