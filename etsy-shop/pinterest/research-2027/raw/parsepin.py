import re,json,sys,html
def objs(s):
    # find all JSON objects containing "aggregated_pin_data" by scanning __PWS_ scripts
    out={}
    for m in re.finditer(r'<script[^>]*>(\{.*?\})</script>',s,re.S):
        try: d=json.loads(m.group(1))
        except Exception: continue
        def walk(o):
            if isinstance(o,dict):
                if o.get('type')=='pin' or ('aggregated_pin_data' in o and 'id' in o):
                    pid=str(o.get('id') or o.get('entityId') or '')
                    if pid and pid.isdigit(): 
                        prev=out.get(pid,{}); prev.update({k:v for k,v in o.items() if v not in (None,'',[],{})}); out[pid]=prev
                for v in o.values(): walk(v)
            elif isinstance(o,list):
                for v in o: walk(v)
        walk(d)
    return out
if __name__=='__main__':
    s=open(sys.argv[1]).read(); o=objs(s)
    print(len(o))
    for pid,p in list(o.items())[:8]:
        a=p.get('aggregated_pin_data') or {}
        print(pid,(a.get('aggregated_stats') or {}).get('saves'),p.get('repin_count'),(p.get('title') or p.get('grid_title') or '')[:60],p.get('domain'),list(p.keys())[:12])

def relay(s,pid):
    dec=json.JSONDecoder()
    best=None
    for m in re.finditer(r'\{"data":\{"v3GetPinQueryv2"',s):
        try: d,_=dec.raw_decode(s,m.start())
        except Exception: continue
        p=((d.get('data') or {}).get('v3GetPinQueryv2') or {}).get('data') or {}
        if str(p.get('entityId'))==pid:
            if best is None or len(json.dumps(p))>len(json.dumps(best)): best=p
    return best or {}
