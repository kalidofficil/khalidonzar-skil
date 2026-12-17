import subprocess,time,json,sys,os,parsepin
rows=[]
for line in open('pinurls.txt'):
    kw,pid=line.strip().split('|')
    f=f'pins/{pid}.html'
    if not os.path.exists(f) or os.path.getsize(f)<10000:
        subprocess.run(['curl','-s','-L','-o',f,f'https://www.pinterest.com/pin/{pid}/'])
        time.sleep(1.5)
    s=open(f,errors='ignore').read()
    o=parsepin.objs(s); p=o.get(pid) or {}
    if not p:
        r=parsepin.relay(s,pid)
        if r:
            p={'title':r.get('title') or r.get('gridTitle'),'aggregated_pin_data':{'aggregated_stats':(r.get('aggregatedPinData') or {}).get('aggregatedStats'),'comment_count':(r.get('aggregatedPinData') or {}).get('commentCount')},'repin_count':r.get('repinCount'),'created_at':r.get('createdAt'),'domain':r.get('domain'),'link':r.get('link'),'dominant_color':r.get('dominantColor'),'is_video':r.get('isVideo'),'seo_description':r.get('seoDescription'),'description':r.get('description'),'pin_join':{'visual_annotation':(r.get('pinJoin') or {}).get('visualAnnotation')},'pinner':{'follower_count':(r.get('pinner') or {}).get('followerCount')},'images':{'474x':r.get('images_474x') or {}}}
    a=p.get('aggregated_pin_data') or {}
    st=a.get('aggregated_stats') or {}
    pj=p.get('pin_join') or {}
    pinner=p.get('pinner') or {}
    rows.append(dict(keyword=kw,id=pid,url=f'https://www.pinterest.com/pin/{pid}/',ok=bool(p),
      title=p.get('title') or p.get('grid_title') or '',saves=st.get('saves'),repins=p.get('repin_count'),comments=a.get('comment_count',p.get('comment_count')),
      created=p.get('created_at'),domain=p.get('domain'),link=p.get('link'),color=p.get('dominant_color'),is_video=p.get('is_video'),
      visual=p.get('seo_description') or '',desc=(p.get('description') or '')[:400],annot=(pj.get('visual_annotation') or [])[:10],
      pinner_followers=pinner.get('follower_count'),img=(p.get('images') or {}).get('474x',{}).get('url')))
json.dump(rows,open('pins.json','w'),indent=1)
print(sum(r['ok'] for r in rows),'of',len(rows))
