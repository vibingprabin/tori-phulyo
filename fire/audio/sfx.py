# Quiet sounds made here, on the contact beats, mixed under the song. Writes sfx.wav and mix.wav
import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
song,sr=sf.read('cut.wav');N=len(song);PER=.41439;out=np.zeros((N,2));R=np.random.default_rng(7)
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=sr,output='sos'),x)
ns=lambda d:R.standard_normal(int(d*sr));T=lambda d:np.arange(int(d*sr))/sr;un=lambda x:x/(abs(x).max()+1e-9)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);log=[]
def put(name,beat,x,below,pan=0):       # below = dB under the song's own level right there; wraps round the loop
    n=len(x);i=int(round(beat*PER*sr));ix=np.arange(i,i+n)%N;lv=rms(song[ix[:max(n,sr//4)]] if n>=sr//4 else song[np.arange(i,i+sr//4)%N])
    x=un(x);k=min(n,int(.12*sr));pk=max(np.sqrt((x[j:j+k]**2).mean()) for j in range(0,max(1,n-k+1),max(1,k//2)));x=x*10**((lv-below)/20)/pk
    a=(pan+1)*np.pi/4;out[ix,0]+=x*np.cos(a)*1.414;out[ix,1]+=x*np.sin(a)*1.414;log.append(f'{name} {beat} {lv-below:.0f} dB')
def flare(d=1.1):t=T(d);return bp(ns(d),900,9000)*(np.exp(-t*3.2)*(1-np.exp(-t*60)))+.5*bp(ns(d),200,900)*np.exp(-t*5)
def thump(f=90,d=.28,c=.3):t=T(d);return np.sin(6.283*(f*t+f*.35*(1-np.exp(-t*30))/30))*np.exp(-t*16)+c*bp(ns(d),400,4000)*np.exp(-t*70)
def click(f=2200,d=.03):t=T(d);return bp(ns(d),f*.6,f*1.5)*np.exp(-t*220)
def tear(d):t=T(d);g=(R.random(len(t))<.012)*R.random(len(t));return bp(np.convolve(g,np.exp(-np.arange(200)/40))[:len(t)]+.05*ns(d)[:len(t)],1200,9000)*np.interp(t/d,[0,.1,.9,1],[0,1,1,0])
def wind(d,a=250,b=1400):t=T(d);return bp(ns(d),a,b)*np.sin(np.pi*t/d)**1.5
def whoosh(d,a=300,b=3000):t=T(d)/d;return bp(ns(d),a,b)*t**2.2*(1-t)**.5
put('match flares',1,flare(),9);put('thrown',3.1,whoosh(.6),13,.2)
put('stamp',6,thump(75,.3,.6),8);put('hiss of the tear',12,flare(.5),14)
for i in range(8):put('telegraph',14.75+i*.25,click(1800),15,-.3)
put('bat',18,un(thump(210,.16,1.2))+np.pad(click(1500,.04),(0,int(.16*sr)-int(.04*sr))),4);put('ball away',18.2,whoosh(.9),13,.4);put('lamp breaks',20.55,click(4200,.09)+.6*np.roll(click(6100,.09),1500)+.5*np.roll(click(3300,.09),2600),14,.4)
put('bulbs',24,click(2600,.05),12);put('car',24.85,whoosh(.62,120,900),11,.3);put('paper tears',29.95,tear(.95),7)
put('dress',33.1,wind(1.2,300,2400),14)
for b in(36.8,37.0,37.22,37.48,37.74,38.0):put('wheel',b,click(1400,.035),9)
put('lift-off',39.8,bp(ns(.75),50,500)*np.interp(T(.75),[0,.1,.75],[0,1,.2]),9);put('nothing but the candle',43.2,wind(.7,150,700),20)
put('scales',46,thump(140,.25,.8),10);put('crack',49.8,tear(.3),8);put('train',50.8,bp(ns(.8),80,700)*np.interp(T(.8),[0,.2,.6,.8],[0,1,1,0]),13)
put('wave',52.9,wind(1.4,300,3500),12);put('far flame',58.2,wind(.9,150,900),17)
for b in(61,61.5,62,62.5,63,63.5,64):put('can',b,click(2600,.05),11,R.uniform(-.5,.5))
put('foam',64,wind(.5,2000,9000),10);put('last ember',75.35,whoosh(.17,500,5000),12);put('fire line',76,flare(2.6),13)
for b in range(92,100,2):put('handed on',b,flare(.4),14,(-.3 if b%4 else .3))
put('he blows',101.6,wind(.55,500,3500),5);put('it comes back',104,flare(.7),6);put('match box',105,un(sum(np.interp(np.arange(int(.25*sr)),np.arange(int(.03*sr))+int(k*.05*sr),click(3000,.03),left=0,right=0) for k in range(4))),14,.2)
out=sosfilt(butter(1,9500,'low',fs=sr,output='sos'),out,axis=0);m=song+out;p=abs(m).max();sf.write('sfx.wav',out,sr);sf.write('mix_raw.wav',m,sr,subtype='FLOAT');print('peak',round(20*np.log10(p),2),'dB, song rms',round(rms(song),1),'effects rms',round(rms(out),1),len(m)/sr);print('; '.join(log))
