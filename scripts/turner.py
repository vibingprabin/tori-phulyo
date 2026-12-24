import urllib.request,urllib.parse,re,html,time
from concurrent.futures import ThreadPoolExecutor
def look(w):
    u='https://dsal.uchicago.edu/cgi-bin/app/turnernepali_query.py?'+urllib.parse.urlencode(dict(qs=w,matchtype='default'))
    t=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=20).read().decode('utf8','ignore')
    t=re.sub(r'(?s)<(script|style).*?</\1>',' ',t); t=re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',t))); return t
ws='पल्कनु अल्झनु सिउरनु फेदि घुम्ति चुल्ठो लेक झुल्नु मुना टपक्क झर्नु पछ्याउनु कलिलो'.split()
with ThreadPoolExecutor(2) as p:
    for w,t in zip(ws,p.map(look,ws)):
        i=t.find('Nepali Language',t.find('Nepali Language')+5); b=t[i+15:]
        h=[m.start() for m in re.finditer(w[:3],b)][:3]; print('==',w,'|',b[h[0]:h[0]+420] if h else b[:200])
