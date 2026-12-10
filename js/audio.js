/* Olivar: la campaña · Sonido generado con Web Audio: ambiente, motor, herramientas y melodía de recogida */
/* ================= SONIDO (generado con Web Audio) ================= */
const OPT={vol:.7,sens:1,inv:false,shadow:true,brightNight:false,ambiente:true};try{Object.assign(OPT,JSON.parse(localStorage.getItem('olivar-opts')||'{}'))}catch(e){}
const saveOpt=()=>{try{localStorage.setItem('olivar-opts',JSON.stringify(OPT))}catch(e){}};
const AU={ctx:null,out:null,on:true,nb:null,eng:null,vac:null,amb:null,last:{}};
try{AU.on=localStorage.getItem('olivar-snd')!=='0'}catch(e){}
function audioInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{const c=AU.ctx=new AC();AU.out=c.createGain();AU.out.gain.value=AU.on?OPT.vol:0;AU.out.connect(c.destination);
    const b=AU.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const loopN=()=>{const n=c.createBufferSource();n.buffer=AU.nb;n.loop=true;n.start();return n};
    /* ambiente: chicharras y viento */
    const ci=loopN(),cf=c.createBiquadFilter();cf.type='bandpass';cf.frequency.value=4800;cf.Q.value=9;const cg=c.createGain();cg.gain.value=0;
    const lfo=c.createOscillator();lfo.frequency.value=17;const lg=c.createGain();lg.gain.value=.018;lfo.connect(lg);lg.connect(cg.gain);lfo.start();
    ci.connect(cf);cf.connect(cg);cg.connect(AU.out);
    const wi=loopN(),wf=c.createBiquadFilter();wf.type='lowpass';wf.frequency.value=380;const wg=c.createGain();wg.gain.value=.03;
    const wl=c.createOscillator();wl.frequency.value=.07;const wlg=c.createGain();wlg.gain.value=.022;wl.connect(wlg);wlg.connect(wg.gain);wl.start();wi.connect(wf);wf.connect(wg);wg.connect(AU.out);
    AU.amb={cg,lg};
    /* motor del tractor */
    /* motor: dos tonos graves suaves + golpeteo lento de pistón, muy filtrado */
    const eo=c.createOscillator();eo.type='triangle';eo.frequency.value=42;const eo2=c.createOscillator();eo2.type='sine';eo2.frequency.value=84;
    const e2g=c.createGain();e2g.gain.value=.35;const ef=c.createBiquadFilter();ef.type='lowpass';ef.frequency.value=170;ef.Q.value=.5;
    const am=c.createGain();am.gain.value=.7;const pl=c.createOscillator();pl.type='sine';pl.frequency.value=7;const plg=c.createGain();plg.gain.value=.3;pl.connect(plg);plg.connect(am.gain);
    const eg=c.createGain();eg.gain.value=0;eo.connect(ef);eo2.connect(e2g);e2g.connect(ef);ef.connect(am);am.connect(eg);eg.connect(AU.out);
    eo.start();eo2.start();pl.start();AU.eng={eo,eo2,pl,ef,eg};
    /* aspiradora */
    const vi=loopN(),vf=c.createBiquadFilter();vf.type='bandpass';vf.frequency.value=900;vf.Q.value=1.2;const vg=c.createGain();vg.gain.value=0;vi.connect(vf);vf.connect(vg);vg.connect(AU.out);AU.vac={vg,vf};
  }catch(e){AU.ctx=null}
}
function tone(f,dur,{type='sine',vol=.2,at=0,slide=0,att=.005}={}){const c=AU.ctx;if(!c||!AU.on)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(AU.out);o.start(t);o.stop(t+dur+.05)}
function noise(dur,{vol=.2,at=0,type='lowpass',f=1000,q=1,f2=0}={}){const c=AU.ctx;if(!c||!AU.on)return;const t=c.currentTime+at,n=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();n.buffer=AU.nb;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+dur);fl.Q.value=q;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(fl);fl.connect(g);g.connect(AU.out);n.start(t,Math.random());n.stop(t+dur+.05)}
/* escala frigia andaluza (mi frigio mayor) para la recolección: cada aceituna, la nota siguiente */
const ESCALA=[329.63,349.23,415.3,440,493.88,523.25,587.33,659.25,698.46,830.61,880,987.77];
const MEL={i:0,dir:1,t:0,n:0};
function nextNote(){const now=performance.now();if(now-MEL.t>1200){MEL.i=0;MEL.dir=1;MEL.n=0}MEL.t=now;const f=ESCALA[MEL.i];MEL.n++;
  MEL.i+=MEL.dir;if(MEL.i>=ESCALA.length-1||MEL.i<=0)MEL.dir*=-1;return f}
function pluck(f,vol){tone(f,.16,{type:'triangle',vol});tone(f*2,.07,{vol:vol*.3});if(MEL.n%8===0)tone(f*1.5,.3,{type:'triangle',vol:vol*.6,at:.04})}
const limit=(k,ms)=>{const now=performance.now();if(now-(AU.last[k]||0)<ms)return false;AU.last[k]=now;return true};
const SFX={
  thump:(big)=>{noise(.14,{vol:big?.6:.45,f:big?300:500});tone(big?70:95,.18,{vol:.45,slide:45})},
  patter:n=>{for(let i=0;i<Math.min(n,9);i++){const at=.12+Math.random()*.45;tone(1700+Math.random()*900,.03,{type:'triangle',vol:.05,at});noise(.03,{vol:.05,at,type:'highpass',f:3000})}},
  pick:()=>{if(limit('pick',70))pluck(nextNote(),.07)},
  milk:()=>{pluck(nextNote(),.09);noise(.04,{vol:.04,type:'bandpass',f:2500,q:3})},
  rake:()=>noise(.35,{vol:.16,type:'bandpass',f:1600,f2:3600,q:2}),
  comb:()=>{if(limit('comb',90)){tone(130,.12,{type:'sawtooth',vol:.05});SFX.patter(2)}},
  sell:()=>{tone(1319,.25,{type:'triangle',vol:.16});tone(1760,.4,{type:'triangle',vol:.14,at:.08});noise(.12,{vol:.07,type:'highpass',f:5000,at:.02})},
  buy:()=>{[523,659,784].forEach((f,i)=>tone(f,.16,{type:'triangle',vol:.13,at:i*.07}))},
  quest:()=>{[659,784,988,1319].forEach((f,i)=>tone(f,.3,{type:'triangle',vol:.14,at:i*.09}))},
  gold:()=>{[1568,2093,2637].forEach((f,i)=>tone(f,.35,{vol:.1,at:i*.06}))},
  deny:()=>{if(limit('deny',400))tone(180,.15,{type:'square',vol:.05,slide:120})}
};
function setSound(on){AU.on=on;try{localStorage.setItem('olivar-snd',on?'1':'0')}catch(e){}if(AU.out)AU.out.gain.value=on?OPT.vol:0;$('oSnd').checked=on}
