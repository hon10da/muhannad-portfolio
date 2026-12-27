// Lo-fi music, played by the browser itself, so there is no music file.
// Tempo comes from the dance: one round of her dance is 32 beats in 18.23 seconds, about 105 beats a minute.
export const SPB=18.233333/32
const hz=m=>440*2**((m-69)/12)
// soft jazz chords, one bar each: Gmaj9, F#m7, Bm9, Em9 / A
const CH=[[43,[59,62,66,69]],[42,[57,61,64,69]],[47,[57,61,62,66]],[40,[55,59,62,66]],
          [43,[59,62,66,69]],[42,[57,61,64,69]],[47,[57,61,62,66]],[45,[55,59,62,66]]]
// a small lazy tune, one letter is a sixteenth note
const TUNE=['....d...b.a.....','......8...a.....','....b...a.8.6...','................','....d...e...b...','......a.8.......','....6...8...a...','..........8.6...']
const N={6:74,8:76,a:78,b:81,d:83,e:85}
let noise
const hiss=c=>{if(!noise||noise.sampleRate!=c.sampleRate){noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return noise}
/* warm old-tape sound for everything, with a little vinyl crackle underneath */
export function tape(c,to){const inp=c.createGain(),lp=c.createBiquadFilter(),hp=c.createBiquadFilter(),wow=c.createDelay(.05),lfo=c.createOscillator(),d=c.createGain()
  lp.type='lowpass';lp.frequency.value=6800;inp.gain.value=.72;lp.Q.value=.4;hp.type='highpass';hp.frequency.value=38;wow.delayTime.value=.004;lfo.frequency.value=.45;d.gain.value=.0009;lfo.connect(d).connect(wow.delayTime);lfo.start()
  inp.connect(wow).connect(lp).connect(hp).connect(to)
  const b=c.createBuffer(1,c.sampleRate*4,c.sampleRate),x=b.getChannelData(0);let k=0;for(let i=0;i<x.length;i++){if(Math.random()<9/c.sampleRate)k=(Math.random()*.5+.2)*(Math.random()<.5?-1:1);x[i]=k*(Math.random()*.6+.4)+(Math.random()*2-1)*.022;k*=.9}
  const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.value=.075;s.connect(g).connect(hp);s.start();return inp}
/* only two soft drums: a round low pulse and an airy shaker, nothing that knocks or taps */
function hit(c,out,t,type,vol){const g=c.createGain();g.connect(out);g.gain.setValueAtTime(0,t)
  if(type=='kick'){const o=c.createOscillator();o.frequency.setValueAtTime(72,t);o.frequency.exponentialRampToValueAtTime(46,t+.12);g.gain.linearRampToValueAtTime(vol,t+.014);g.gain.exponentialRampToValueAtTime(.001,t+.36);o.connect(g);o.start(t);o.stop(t+.38);return}
  const s=c.createBufferSource(),f=c.createBiquadFilter();s.buffer=hiss(c);f.type='highpass';f.frequency.value=5200;g.gain.linearRampToValueAtTime(vol,t+.025);g.gain.exponentialRampToValueAtTime(.001,t+.1);s.connect(f).connect(g);s.start(t,Math.random()*.5);s.stop(t+.12)}
function bass(c,out,t,f,len,vol){const o=c.createOscillator(),g=c.createGain(),b=c.createBiquadFilter();o.type='triangle';o.frequency.value=f;b.type='lowpass';b.frequency.value=420;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.setValueAtTime(vol,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);o.connect(b).connect(g).connect(out);o.start(t);o.stop(t+len+.02)}
/* electric piano: a soft sine that is bent a little by another one when the key is struck */
function keys(c,out,t,f,len,vol){const o=c.createOscillator(),m=c.createOscillator(),i=c.createGain(),g=c.createGain();o.frequency.value=f;m.frequency.value=f*2;o.detune.value=Math.random()*8-4
  i.gain.setValueAtTime(f*1.1,t);i.gain.exponentialRampToValueAtTime(f*.12,t+.35);m.connect(i).connect(o.frequency)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(vol*.38,t+Math.min(.5,len*.5));g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(out);o.start(t);m.start(t);o.stop(t+len+.02);m.stop(t+len+.02)}
/* one sixteenth note; the off ones come a touch late, which gives the lazy swing */
export function step(c,out,n,at){const s=n%16,bar=(n/16|0)%8,big=(n/16|0)%16,[root,chord]=CH[bar],q=SPB/4,t=at+(s%2?q*.24:0)
  if(s==0||s==8)hit(c,out,t,'kick',.36);if(s%4==2)hit(c,out,t,'shaker',.09)
  if(s==0)bass(c,out,t,hz(root),SPB*1.6,.21);if(s==7)bass(c,out,t,hz(root),SPB*.7,.15);if(s==10)bass(c,out,t,hz(root+7),SPB*1.2,.16)
  if(s==0)chord.forEach((m,i)=>keys(c,out,t+i*.013,hz(m),SPB*2.7,.082));if(s==11)chord.slice(1).forEach((m,i)=>keys(c,out,t+i*.01,hz(m),SPB*1.3,.05))
  if(big>3){const k=TUNE[bar][s];if(k!='.')keys(c,out,t,hz(N[k]),SPB*1.7,.085)}}
let ctx,out,bus,timer,start=0,next=0,on=false
/* where the music is now, in beats, or null when it is off */
export const beat=()=>on&&ctx&&ctx.state=='running'?Math.max(0,(ctx.currentTime-(ctx.outputLatency||ctx.baseLatency||0)-start)/SPB):null
export async function sound(play){
  if(!ctx){if(!play)return;ctx=new(window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.gain.value=0;const c=ctx.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=4;c.connect(ctx.destination);out.connect(c);bus=tape(ctx,out)
    document.addEventListener('visibilitychange',()=>document.hidden?ctx.suspend():on&&ctx.resume())}
  clearInterval(timer);on=play
  if(play){await ctx.resume();start=ctx.currentTime+.12;next=0;const plan=()=>{while(start+next*SPB/4<ctx.currentTime+.25){step(ctx,bus,next,start+next*SPB/4);next++}};plan();timer=setInterval(plan,50)}
  out.gain.cancelScheduledValues(ctx.currentTime);out.gain.setTargetAtTime(play?1:0,ctx.currentTime,play?.08:.12)}
