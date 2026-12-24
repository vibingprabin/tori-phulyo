import torch,torchaudio,json,re,sys,itertools,numpy as np
import torchaudio.functional as F, uroman
torch.set_num_threads(4)
b=torchaudio.pipelines.MMS_FA; D=b.get_dict(star=None); u=uroman.Uroman(); import glob; E=torch.tensor(np.concatenate([np.load(f) for f in sorted(glob.glob('song/work/em/*.npy'))]))

L=dict(
T='तोरी फुल्यो लेक नै झुल्यो सुनौला पातमा माहुरी अल्झेर हो आ',
M='मायामा पल्की लौ पछ्याई आएँ घुम्तीदेखि फेदीमा झरेर हो आ',
P='पलाइआयो कलिला मुना हरियो रुखको हाँगोमा',
K='टपक्क टिपी फूलको थुँगा सिउरिदिन्छु चुल्ठीमा',
k='टपक्क टिपी फूलको थुँगा सिउरिदिन्छु चुल्ठीमा चुल्ठीमा',
W='लहरै मिल्यो कोपिला झरी फुलेको बनै ढाकेर',
S='समाई औँली तानेर ल्यायो पारि गाउँको यानीमायाले')
rom=lambda w: re.sub('[^a-z]','',str(u.romanize_string(w,lcode='nep')).lower())
blocks={'A':(16.5,53.5,['TM','TTM','TMM','TMT','TTMM','TMTM']),
'B':(65.5,116.5,['PPKT','PPkT','PPkkT','PPKKT','PKT','PkT','PPkTT','PPKTT']),
'C':(128.5,201,['WWST','WWSTM','WWSSTM','WWSTMM','WWSSTMM','WWSTTM','WSTM','WWSSTTM'])}
out={}
for n,(a,c,cands) in blocks.items():
    em=E[int(a*50):int(c*50)][None]
    fr=.02; lab=b.get_labels(star=None)
    g=''.join(lab[i] for i in torch.unique_consecutive(em[0].argmax(-1)).tolist()).replace('-',''); print(f'\n{n} heard:',g)
    res=[]
    for cd in cands:
        ws=[(l,j,w) for j,l in enumerate(cd) for w in L[l].split()]; tk=[[D[x] for x in rom(w)] for _,_,w in ws]
        al,sc=F.forced_align(em,torch.tensor([sum(tk,[])]),blank=0); sp=F.merge_tokens(al[0],sc[0].exp())
        i=0;W=[]
        for (l,j,w),t in zip(ws,tk):
            s=sp[i:i+len(t)]; i+=len(t); W.append(dict(line=l,rep=j,word=w,start=round(a+s[0].start*fr,2),end=round(a+s[-1].end*fr,2),score=round(sum(x.score*(x.end-x.start) for x in s)/sum(x.end-x.start for x in s),2)))
        res.append((float(sc.mean()),np.mean([x['score'] for x in W]),min(np.mean([x['score'] for x in W if x['rep']==j]) for j in range(len(cd))),cd,W))
    for r in sorted(res,key=lambda r:-r[2]): print(f'{r[3]:8s} path {r[0]:.3f} word {r[1]:.2f} weakest-line {r[2]:.2f}')
    out[n]={r[3]:r[4] for r in res}
    r=max(res,key=lambda r:r[2]); print('BEST',r[3]); 
    for j in range(len(r[3])): print('  '+'  '.join(f"{x['word']} {x['start']}({x['score']})" for x in r[4] if x['rep']==j))
json.dump(out,open('song/work/align_candidates.json','w',encoding='utf8'),ensure_ascii=False)
