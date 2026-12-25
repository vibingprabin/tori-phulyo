# acoustic pass (memory-mapped weights, 12 s windows) on a.16.wav and b.16.wav
import torch,torchaudio,numpy as np,soundfile as sf,psutil,sys
from pathlib import Path
torch.set_num_threads(4)
def guard():
    a=psutil.virtual_memory().available/2**30
    if a<0.7: print(f'STOPPED: {a:.2f} GB free');sys.exit(3)
    return a
guard();b=torchaudio.pipelines.MMS_FA
with torch.device('meta'): m=torchaudio.models.wav2vec2_model(**b._params)
sd=torch.load(Path.home()/'.cache/torch/hub/checkpoints/model.pt',mmap=True,weights_only=True,map_location='cpu')
rm=set(b._remove_aux_axis);keep=[i for i in range(31) if i not in rm]
for k in('aux.weight','aux.bias'): sd[k]=sd[k][keep].clone()
m.load_state_dict(sd,assign=True);m.eval();H=320;core=600;ctx=75
for n in 'ab':
    v,sr=sf.read(n+'.16.wav',dtype='float32');N=len(v)//H;o=[]
    for s in range(0,N,core):
        a=max(0,s-ctx);e=min(N,s+core+ctx);x=torch.from_numpy(v[a*H:e*H+80].copy())[None]
        with torch.inference_mode(): x=torch.nn.functional.layer_norm(x,x.shape);y=torch.log_softmax(m(x)[0],-1)[0]
        o.append(y[s-a:s-a+min(core,N-s)].numpy());guard()
    E=np.concatenate(o);np.save(n+'.em.npy',E)
    lab=b.get_labels(star=None);p=E.argmax(-1);t='';last=-1
    for i,c in enumerate(p):
        if c!=last and lab[c]!='-': t+=lab[c]
        last=c
        if i%100==99: t+=f' [{(i+1)*.02:.0f}] '
    print(n,'heard:',t)
