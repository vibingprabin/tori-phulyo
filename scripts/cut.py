import json,csv,numpy as np,soundfile as sf,librosa
A=json.load(open('song/work/align_candidates.json',encoding='utf8')); full=A['A']['TM']+A['B']['PPkT']+A['C']['WWSTM']
aa=[30.8,48.5,111.5,174.5,191.9]
W=[]; k=0
for w in full:
    w=dict(w)
    if w['word']=='हो': continue            # aligner found no clear "ho" (score ~0)
    if w['word']=='आ': w['start']=aa[k]; k+=1; w['note']='start read from vocal picture'
    W.append(w)
json.dump(W,open('song/words_full_song.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
T=[[w for w in W if w['line']=='T'][i:i+10] for i in (0,10,20)]
print('chorus repeat check (s from first word):'); 
for a in zip(*T): print('  ',a[0]['word'],[round(x['start']-t[0]['start'],2) for x,t in zip(a,T)])
y,sr=sf.read('song/work/song.wav'); m,_=librosa.load('song/work/sep/htdemucs/song/no_vocals.wav',sr=22050)
hop=256; C=librosa.feature.chroma_stft(y=m,sr=22050,hop_length=hop); O=librosa.onset.onset_strength(y=m,sr=22050,hop_length=hop); fps=22050/hop
F=np.vstack([C-C.mean(1,keepdims=True),.5*((O-O.mean())/O.std())[None,:C.shape[1]]])
def sim(a,b,l,r): 
    x=F[:,int((a-l)*fps):int((a+r)*fps)]; z=F[:,int((b-l)*fps):int((b-l)*fps)+x.shape[1]]; return float((x*z).sum()/np.sqrt((x*x).sum()*(z*z).sum()))
B=np.loadtxt('song/work/beats.txt')
# loop: end point = start point + chorus distance, refined on the instruments
k0=int(np.argmin(abs(B-16.75))); s=float(B[k0]); L=float(B[k0+146]-s); print('start',s,'loop distance',round(L,2),'(146 beats; voice says 80.78)')
c=[(sim(i,j,1.1,.3),i,j) for i in B[(B>52.2)&(B<54.6)] for j in B[(B>74.9)&(B<77.3)]]; q,i,j=max(c); print('splice',i,'->',j,'similarity',round(q,2),'candidates',len(c))
e=s+L; x=int(.03*sr); f=np.linspace(0,1,x)[:,None]
def seg(a,b): return y[int(a*sr):int(b*sr)].copy()
p1=seg(s,i+.015); p2=seg(j-.015,e+.015); lead=seg(s-.015,s+.015)
mid=p1[-x:]*np.sqrt(1-f)+p2[:x]*np.sqrt(f); out=np.vstack([p1[:-x],mid,p2[x:]]); n=int(round((i-s+e-j)*sr)); out=out[:n]
g=int(.015*sr); h=np.linspace(0,1,g)[:,None]; out[-g:]=out[-g:]*np.sqrt(1-h)+seg(s-.015,s)[:g]*np.sqrt(h)
sf.write('song/cut.wav',out,sr); D=n/sr; print('cut length',round(D,2),'s =',round(D*30),'frames')
R=[]
for w in W:
    t=w['start']; 
    if s<=t<i: u=t-s; v=w['end']-s
    elif j<=t<e: u=t-j+i-s; v=w['end']-j+i-s
    else: continue
    R.append(dict(cut_start=round(u,2),frame=round(u*30),song_start=t,line=w['line'],word=w['word'],confidence=w['score'],cut_end=round(v,2)))
for a,b in zip(R,R[1:]+[dict(cut_start=D)]): a['until_next']=round(b['cut_start']-a['cut_start'],2)
cw=csv.DictWriter(open('song/cut_words.csv','w',newline='',encoding='utf-8-sig'),R[0].keys()); cw.writeheader(); cw.writerows(R)
for r in R: print(r['cut_start'],r['frame'],r['line'],r['word'],'gap',r['until_next'],'conf',r['confidence'])
ts=lambda t:f'{int(t//3600)}:{int(t//60%60):02d}:{t%60:05.2f}'
ev=[]; 
for n_,r in enumerate(R):
    a=r['cut_start']; b=min(D,a+r['until_next']); st=n_
    while st>0 and R[st-1]['line']==r['line']: st-=1
    ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},A,,0,0,0,,{r['word']}"); ev.append(f"Dialogue: 0,{ts(a)},{ts(b)},B,,0,0,0,,{' '.join(q['word'] for q in R[st:n_+1])}"); ev.append(f"Dialogue: 0,{ts(a)},{ts(a+.1)},C,,0,0,0,,●")
open('song/work/check.ass','w',encoding='utf-8-sig').write("[Script Info]\nPlayResX: 720\nPlayResY: 1280\nWrapStyle: 0\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,Alignment,MarginL,MarginR,MarginV\nStyle: A,Nirmala UI,110,&H0040D0FF,5,40,40,0\nStyle: B,Nirmala UI,40,&H00E0E0E0,2,40,40,260\nStyle: C,Arial,120,&H004040FF,8,40,40,200\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n"+'\n'.join(ev))
