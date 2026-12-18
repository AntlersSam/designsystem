import json,re,unicodedata
s=json.load(open('script.json'));sc={x['id']:x['vo'] for x in s['scenes']}
norm=lambda w: re.sub(r"[^\w']","",w.lower().replace('’',"'"))
js=open('refs/film.js').read()
bad=0
for m in re.finditer(r'W\("([^"]+)",\s*(\d+),\s*"([^"]+)"(?:,\s*(\d+))?\)',js):
    i,k,w,n=m.group(1),int(m.group(2)),m.group(3),int(m.group(4) or 1)
    words=[norm(x) for x in sc[i][k].split()]
    c=sum(1 for x in words if x.startswith(norm(w)))
    if c<n: print('MISSING',i,k,w,n); bad+=1
print('bad',bad)
