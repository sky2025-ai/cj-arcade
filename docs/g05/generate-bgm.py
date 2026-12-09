import numpy as np, subprocess, pathlib
root=pathlib.Path(__file__).resolve().parents[2] / 'assets/g05/audio';root.mkdir(exist_ok=True)
sr=22050
# Original pentatonic melodies, plucked-string-like synthesis, no sampled recordings.
menu=[60,62,64,67,64,62,60,None, 64,67,69,67,64,62,60,None, 57,60,62,64,67,64,62,None, 60,64,62,57,60,None,None,None]
play=[67,69,72,69,67,64,62,64, 67,67,69,72,74,72,69,None, 64,67,69,67,64,62,60,62, 64,67,64,62,60,62,64,None]
clear=[60,64,67,72,69,72,76,None]
def make(name, melody, beat, repeats):
    n=round(len(melody)*beat*repeats*sr); y=np.zeros(n)
    def note(m,t,d,amp,kind):
        if m is None:return
        start=round(t*sr); length=round(d*sr); x=np.arange(length)/sr; f=440*2**((m-69)/12)
        env=np.minimum(1,x/.012)*np.exp(-x*(4.2 if kind==0 else 2.3)/d)*np.minimum(1,(d-x)/.035)
        wave=sum(a*np.sin(2*np.pi*f*h*x) for h,a in [(1,1),(2,.35),(3,.13),(4,.05)])
        np.add.at(y,(start+np.arange(length))%n,amp*env*wave)
    for i,m in enumerate(melody*repeats):
        note(m,i*beat,beat*1.4,.19,0)
        if i%4==0: note([48,55,57,55][(i//4)%4],i*beat,beat*3.5,.13,1)
        if name=='play' and i%2==0:note(36,i*beat,.10,.09,0)
        if name=='clear' and m is not None:note(m-12,i*beat,beat*1.5,.10,1)
    if name=='clear':y[-int(sr*.25):]*=np.linspace(1,0,int(sr*.25))
    y*=.72/max(.72,np.max(abs(y)))
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','pipe:0','-codec:a','libmp3lame','-b:a','64k',str(root/f'bgm_{name}.mp3')],input=(y*32767).astype('<i2').tobytes(),check=True)
make('menu',menu,.625,2);make('play',play,.375,5);make('clear',clear,.75,1)
