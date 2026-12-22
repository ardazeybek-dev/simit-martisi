# Reads a CPU profile from frames.cjs (PROF=file.cpuprofile): python tests/profile.py file.cpuprofile
import json,sys,collections
p=json.load(open(sys.argv[1])); N={n['id']:n for n in p['nodes']}; par={c:n['id'] for n in p['nodes'] for c in n.get('children',[])}
selfT=collections.Counter(); tot=collections.Counter(); T=0
def nm(n): c=n['callFrame']; return f"{c['functionName'] or '(anon)'}@{c['url'].split('/')[-1].split('?')[0]}:{c['lineNumber']+1}"
for s,d in zip(p['samples'],p['timeDeltas']):
    T+=d; selfT[nm(N[s])]+=d; seen=set(); i=s
    while i in N:
        k=nm(N[i]); 
        if k not in seen: tot[k]+=d; seen.add(k)
        i=par.get(i)
print('SELF'); [print(f"{v/T*100:5.1f}% {k}") for k,v in selfT.most_common(22)]
print('TOTAL'); [print(f"{v/T*100:5.1f}% {k}") for k,v in tot.most_common(34)]
