import sherpa_onnx as s, numpy as np, soundfile as sf, re, unicodedata, difflib
D='dl/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
def tts(th=2):
    m=s.OfflineTtsSupertonicModelConfig(D+'duration_predictor.int8.onnx',D+'text_encoder.int8.onnx',D+'vector_estimator.int8.onnx',D+'vocoder.int8.onnx',D+'tts.json',D+'unicode_indexer.bin',D+'voice.bin')
    return s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=m,num_threads=th)))
def say(t,text,lang,sid,steps=12,speed=1.05):
    g=s.GenerationConfig(); g.sid=sid; g.num_steps=steps; g.speed=speed; g.extra['lang']=lang; a=t.generate(text,g); return np.array(a.samples,dtype=np.float32),a.sample_rate
def asr(lang,th=2):
    W='dl/sherpa-onnx-whisper-small/small-'; return s.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language=lang,num_threads=th,tail_paddings=800)
def hear(r,x,sr):
    st=r.create_stream(); st.accept_waveform(sr,x); r.decode_stream(st); return st.result.text
norm=lambda t:re.sub(r'[^\w ]','',re.sub(r'<\w+>','',t).lower()).split()
def same(a,b): return difflib.SequenceMatcher(None,''.join(norm(a)),''.join(norm(b))).ratio()
def f0(x,sr):
    n=int(sr*.04); out=[]
    for i in range(0,len(x)-n,n):
        w=x[i:i+n]*np.hanning(n)
        if np.sqrt((w**2).mean())<.02: continue
        c=np.fft.irfft(np.abs(np.fft.rfft(w,4*n))**2); lo,hi=int(sr/380),int(sr/65); k=lo+c[lo:hi].argmax()
        if c[k]>.35*c[0]: out.append(sr/k)
    o=np.array(out) if out else np.array([1.]); return np.median(o),12*np.std(np.log2(o/np.median(o)))
