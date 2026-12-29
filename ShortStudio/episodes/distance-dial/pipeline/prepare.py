from pathlib import Path
import sys,json,statistics,math,collections,datetime as dt,hashlib
raw=Path(sys.argv[1]).read_bytes()
src=json.loads(raw)['semanticSegments']
days=collections.defaultdict(list);seen=set();dups=0;times=[]; modes=collections.Counter()
for s in src:
 if 'activity' not in s: continue
 a=s['activity']; m=a['distanceMeters']; start,end=[dt.datetime.fromisoformat(s[k+'Time']) for k in ['start','end']]
 assert math.isfinite(m) and m>=0 and start<=end and start.date()==end.date() and start.utcoffset()==end.utcoffset()==dt.timedelta(hours=5)
 key=start,end,m
 if key in seen:dups+=1;continue
 seen.add(key); times.append((start,end));days[str(start.date())].append(m);modes[a['topCandidate']['type']]+=m
times.sort(); assert all(a[1]<=b[0] for a,b in zip(times,times[1:]))
rows=[dict(date=k,km=math.fsum(v)/1000,segments=len(v)) for k,v in sorted(days.items())]
ordered=sorted(rows,key=lambda r:r['km']);v=[r['km'] for r in ordered]
n=max(i for i in range(len(v)) if math.fsum(v[:i])<v[-1]); total=math.fsum(v[:n])
q1,med,q3=statistics.quantiles(v,n=4,method='inclusive'); cut=q3+1.5*(q3-q1)
for i,r in enumerate(ordered):r['rank_ascending']=i+1
out=dict(sha256=hashlib.sha256(raw).hexdigest(),segments=len(src),activities=len(times),duplicates=dups,days=len(v),missing_distance=0,overlaps=0,median=med,mean=statistics.mean(v),q1=q1,q3=q3,outlier_cut=cut,upper_outliers=sum(x>cut for x in v),peak=ordered[-1],total=math.fsum(v),n=n,short=total,margin=v[-1]-total,with_next=total+v[n],peak_segments_km=[x/1000 for x in days[ordered[-1]['date']]],mode_estimates_km={k:x/1000 for k,x in modes.items()})
for name,data in [('processed/days',rows),('analysis/stats',out)]:Path('data/'+name+'.json').write_text(json.dumps(data,indent=2))
print(json.dumps(out,indent=1))
