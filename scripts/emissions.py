# Low-memory acoustic pass: weights memory-mapped, 12 s windows, resumable, stops itself if memory is low.
import torch,torchaudio,numpy as np,soundfile as sf,psutil,sys,os,time
from pathlib import Path
psutil.Process().nice(psutil.BELOW_NORMAL_PRIORITY_CLASS); torch.set_num_threads(4)
def guard():
    a=psutil.virtual_memory().available/2**30
    if a<0.7: print(f'STOPPED: only {a:.2f} GB free',flush=True); sys.exit(3)
    return a
guard(); out=Path('song/work/em'); out.mkdir(exist_ok=True)
b=torchaudio.pipelines.MMS_FA
with torch.device('meta'): m=torchaudio.models.wav2vec2_model(**b._params)
sd=torch.load(Path.home()/'.cache/torch/hub/checkpoints/model.pt',mmap=True,weights_only=True,map_location='cpu')
rm=set(b._remove_aux_axis); keep=[i for i in range(31) if i not in rm]; print('trim',rm)
for k in ('aux.weight','aux.bias'): sd[k]=sd[k][keep].clone()
print(m.load_state_dict(sd,assign=True),f'free {guard():.2f} GB',flush=True); m.eval()
wav='song/work/voc16.wav'; v,sr=sf.read(wav,dtype='float32'); assert sr==16000
H=320; core=12*50; ctx=75; N=len(v)//H; t0=time.time(); low=9
for s in range(0,N,core):
    f=out/f'{s:06d}.npy'
    if f.exists(): continue
    a=max(0,s-ctx); e=min(N,s+core+ctx); x=torch.from_numpy(v[a*H:e*H+80].copy())[None]
    with torch.inference_mode():
        x=torch.nn.functional.layer_norm(x,x.shape); y=torch.log_softmax(m(x)[0],-1)[0]
    y=y[s-a:s-a+min(core,N-s)].numpy(); np.save(f,y); low=min(low,guard())
print('done',N,'frames',round(time.time()-t0),'s, lowest free',round(low,2),'GB')
