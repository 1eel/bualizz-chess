/* Source of jazz.mp3: an original 32-bar swing tune for bass, electric piano, vibraphone and brushes.
   Run in a browser; resolves to {y: mono samples, R: sample rate}. The file holds the loop with
   0.3 s of overlap at each end, so that it repeats without a gap. */
async function compose(){const R=22050,Q=60/88,BAR=4*Q,LEN=32*BAR,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,o=new OC(1,Math.ceil((LEN+3)*R),R);
 let z=20;const rnd=()=>(z=z*16807%2147483647)/2147483647,hz=m=>440*2**((m-69)/12);
 const out=o.createGain(),wet=o.createGain(),rev=o.createConvolver(),ir=o.createBuffer(1,R*1.6,R),d=ir.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(rnd()*2-1)*(1-i/d.length)**3*.5;rev.buffer=ir;wet.gain.value=.22;out.connect(o.destination);out.connect(wet).connect(rev).connect(o.destination);
 const nb=o.createBuffer(1,R,R),nd=nb.getChannelData(0);for(let i=0;i<R;i++)nd[i]=rnd()*2-1;
 const tone=(t,f,len,v,parts,att,cut)=>{const g=o.createGain(),l=o.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(v*.35,t+len*.6);g.gain.exponentialRampToValueAtTime(.0004,t+len);g.connect(l).connect(out);for(const[k,a]of parts){const w=o.createOscillator(),h=o.createGain();w.frequency.value=f*k;h.gain.value=a;w.connect(h).connect(g);w.start(t);w.stop(t+len+.02)}};
 const brush=(t,len,v,fq)=>{const n=o.createBufferSource(),g=o.createGain(),b=o.createBiquadFilter();n.buffer=nb;n.loop=true;b.type='bandpass';b.frequency.value=fq;b.Q.value=.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+len);n.connect(b).connect(g).connect(out);n.start(t,rnd()*.8);n.stop(t+len+.02)};
 /* chord: bass root, rootless piano voicing, tones for the melody */
 const C={Gm:[43,[58,62,65,69]],C7:[36,[58,62,64,69]],F:[41,[57,60,64,67]],D7:[38,[54,60,63,69]],Cm:[36,[58,62,63,67]],F7:[41,[57,62,63,67]],Bb:[46,[57,60,62,65]],Bbm:[46,[56,60,61,65]],Eb:[39,[55,60,61,65]],Am:[45,[55,60,64,67]]};
 const A=['Gm','C7','F','D7','Gm','C7','F'],form=[...A,'D7',...A,'F7','Cm','F7','Bb','Bb','Bbm','Eb','Am','D7',...A,'F'].slice(0,32);while(form.length<32)form.push('F');
 const sw=2/3; /* swung off-beat */
 form.forEach((n,b)=>{const[root,v]=C[n],next=C[form[(b+1)%32]][0],t=b*BAR,fifth=root>42?root-5:root+7,third=root+(['Gm','Cm','Bbm','Am'].includes(n)?3:4);
  [root,third,fifth,next+(next>root?-1:1)].forEach((m,i)=>tone(t+i*Q+rnd()*.012,hz(m),Q*1.05,.3+(i%2?0:.04),[[1,1],[2,.28],[3,.07]],.012,700));
  for(const[at,len]of b%4===3?[[0,1.4],[2+sw,1.3]]:b%2?[[1+sw,2.2]]:[[0,2.6]])v.forEach((m,i)=>tone(t+at*Q+i*.009,hz(m),len*Q+.5,.05,[[1,1],[2,.22],[4,.05]],.01,1700));
  for(let i=0;i<4;i++){brush(t+i*Q,.16,i%2?.05:.034,6500);if(i%2)brush(t+(i+sw)*Q,.09,.022,7200);brush(t+i*Q,Q*.85,.011,2600)}
  /* two bars of melody, two of rest */
  if(b%4<2||b%8===6){let at=b%2?0:sw;while(at<3.6){const up=v[Math.floor(rnd()*4)]+12;tone(t+at*Q,hz(up),1.5,.075,[[1,1],[4,.13]],.006,3400);at=rnd()<.45?Math.floor(at)+1+(rnd()<.5?sw:0):at+1+Math.floor(rnd()*2)*.5+(rnd()<.3?1:0)}}});
 const x=(await new Promise((ok,no)=>{o.oncomplete=e=>ok(e.renderedBuffer);const q=o.startRendering();if(q&&q.catch)q.catch(no)})).getChannelData(0),L=Math.round(LEN*R),y=new Float32Array(L);y.set(x.subarray(0,L));for(let i=L;i<x.length;i++)y[i-L]+=x[i]; /* the last ring-out joins the first bar */
 let pk=0;for(const w of y)pk=Math.max(pk,Math.abs(w));for(let i=0;i<L;i++)y[i]*=.8/pk;return{y,R}}
