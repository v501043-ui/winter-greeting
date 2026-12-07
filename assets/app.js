
(()=>{'use strict';

const svg='http://www.w3.org/2000/svg',lights=document.getElementById('lights'),foil=document.getElementById('ribbon-drawn');
const add=(p,t,a)=>{let n=document.createElementNS(svg,t);for(const k in a)n.setAttribute(k,a[k]);p.append(n);return n};
const warm=[[338, 665], [662, 607], [342, 540], [612, 495], [403, 443], [542, 394], [470, 278]];
for(const [i,[x,y]] of warm.entries()){
 const g=add(lights,'g',{class:'warm-dot',style:'--lamp-num:'+i+';--period:'+([3.8,4.7,5.45,4.25,5.1,3.65,5.8][i])+'s','data-warm-light':i+1});
 const pulse=add(g,'g',{class:'bulb-glow'});
 add(pulse,'circle',{cx:x,cy:y,r:36,fill:'url(#gold-glow)',opacity:.98});
 add(pulse,'circle',{cx:x,cy:y,r:6.3,fill:'#fbd391',opacity:.93});
 add(g,'circle',{cx:x-.62,cy:y-.88,r:3.65,fill:'#fff7db'});
}





const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const span=[[0,690],[870,1430],[1590,2050]];
const trail=document.querySelector('#light-trail'),drape=document.querySelector('#drape-level');
const layers=span.map(([start,end],idx)=>{
 const cloth=document.getElementById('fabric-track-'+idx);
 const track=document.getElementById('gold-turn-'+idx);
 const reveal=document.getElementById('cloth-reveal-'+idx);
 return {start,end,len:cloth.getTotalLength(),track,goldLen:track.getTotalLength(),reveal};
});
const backs=layers.slice(0,-1).map(({end},i)=>{
 const track=document.getElementById('gold-back-'+i);
 return {start:end,end:layers[i+1].start,track,goldLen:track.getTotalLength(),back:true};
});
const spiral=[layers[0],backs[0],layers[1],backs[1],layers[2]];
const halos=[add(trail,'path',{stroke:'#e5af56','stroke-width':7.6,opacity:.16}),add(trail,'path',{stroke:'#ffdda2','stroke-width':3.4,opacity:.41}),add(trail,'path',{stroke:'#fff4d5','stroke-width':1.2,opacity:.92})];
const smooth=t=>t*t*(3-2*t);
const coord=p=>p.x.toFixed(2)+' '+p.y.toFixed(2);
function point(s,t){return s.track.getPointAtLength(s.goldLen*clamp((t-s.start)/(s.end-s.start)))}
function lightAt(t){
 const FIRST=1320,DELAY=350,when=t-FIRST,follower=when-DELAY,whole=2050;
 const active=when>=0&&when<whole+145;
 const following=follower>=0&&follower<whole+255;
 trail.setAttribute('data-passage',when<0?'waiting':active?(following?'chasing':'leading'):following?'following':'finished');
 const fade=active?clamp(when/95)*(1-clamp((when-whole)/145)):0;
 const current=spiral.find(s=>when>=s.start&&when<s.end)||spiral.at(-1);
 const phase=clamp((when-current.start)/(current.end-current.start));
 const edge=current.back?1-smooth(Math.min(1,Math.min(phase,1-phase)*3.6)):1;
 lead.style.opacity=fade*(current.back?edge*.55:.91);
 const where=point(current,when);
 lead.setAttribute('transform','translate('+(where.x*5/3)+' '+(where.y*5/3)+')');
 const pieces=[];
 for(const s of spiral){
  const tail=Math.max(s.start,when-183),head=Math.min(s.end,when);
  if(head<=tail||!active)continue;
  // The rear sweep really travels behind the fir. At the very edge a little
  // of its trace remains, then the branches naturally occlude it.
  let line=[];
  for(let i=0;i<19;i++){
   const ms=tail+(head-tail)*i/18,u=(ms-s.start)/(s.end-s.start);
   if(s.back&&u>.12&&u<.88){if(line.length)pieces.push(line);line=[];continue}
   line.push(point(s,ms));
  }
  if(line.length)pieces.push(line);
 }
 const d=pieces.map(line=>'M'+line.map(coord).join('L')).join(' ');
 for(const h of halos)h.setAttribute('d',d);
 trail.style.opacity=fade;
 drape.setAttribute('opacity',clamp((follower-2013)/250));
 for(const {start,end,len,reveal} of layers){
  const u=clamp((follower-start)/(end-start)),frac=u*.70+smooth(u)*.30;
  reveal.setAttribute('stroke-dasharray',frac*len+' '+(len+25));
  reveal.setAttribute('opacity',follower<=start?0:1);
 }
}
const $=id=>document.getElementById(id), card=$('card'),score=$('score'),inside=$('inside'),cover=$('cover'),music=$('music');

let sound=true,opened=false,snowing=false,beamFrame=0;

const FX_SAMPLE_RATE=24000, FX_PAPER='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AgADAPT/9v8OABIA9f8DABMA9P/o/wEAAQANAP7/+/8DAO//+/8FAPb/7f8OABgAGAD0//D/9//0//X/FgAMABMACgALAPX/DADu//T/DQDw/wcA7/8QABMA/f/9//r/BwD8//T/7P8BAAkA//8HABMA/P/u/woA/v8QAAoADQABAPD/7f/8/wgACQAKAPH//v/v//z/BwAKAPf/+P8EAAkA/f/8/wsA+f/4//L/CAAPAPz////4//L/+P8DAAwACwAOAAsABAAIAAgA/f/2/wEA8v/y/wcAAgAHAAkA/v/6//3//P8DAAAA+P/5//7/AQADAAQA+v8AAPv//P/4/wEACwAOAPr/+/8HAAsACwAIAAMA+v8AAAAA+v/7//b/AAADAP3/AgD8/wMA/f/8/wcA+v8DAAAA/f/6//n/+/8CAAQACAAAAPv/AgAFAAgA+v/6//v/AQACAPz/+v/8/wIABQAFAAAAAwAIAAYABgD8/wQAAQD8/wAA/v///wMABAD9/wEABAABAP7/+f////7/BQD//wEA+v8BAAIABAAFAPv//f/8/wMABQD7//3/+/8EAAEAAQD+/wMA/f8DAAIABQD+/wIA+v/5/wAA//////z//v8DAAIABQAGAP3//P8DAAQA///+/wIA/v8EAAQAAwAAAP3//f/8/////v8BAAMA///8/////v///wEAAwADAAQAAAD+/wMA/v8CAP3/AgACAAAA/v/8/wEAAgADAAEAAgAAAPz//P8BAAEAAgD9//3//f//////AAACAP//AAAAAAAAAQABAP///v8CAP///v///wAA//8DAAMAAgACAP7//v8CAAEAAAD+//////8BAAIAAQAAAAAA/////wEAAAD+/wAAAgD/////AQACAAIAAAD+/wAAAQABAAIAAQD///////8AAAAAAQD//wAAAQAAAP////8BAAEA//8AAP7/AAABAAEA//8BAAEAAQD///////8AAAAA////////AQAAAP//AQABAAAAAQABAAAAAQAAAAAAAQD//wAAAAD/////AAD//wAAAAAAAAEAAAABAP//AAABAP//AAABAAEAAQAAAP//AAD//wEAAQAAAP///////wAAAAD//wAAAAAAAAEAAAABAP//AQD/////AAAAAP//AAABAAEAAQAAAP////8AAAAAAQAAAAAA/////wAAAAAAAAAAAQAAAAAA//8AAAAAAAAAAP//AAAAAAAAAAABAAAAAAAAAAAAAQAAAAAAAAD//wAAAAAAAAAA//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
let fxContext=null, fxBuffer=null, fxSource=null;
function stopEffects(){
 if(fxSource){try{fxSource.stop()}catch(_){}fxSource=null}
}
function startEffects(){
 stopEffects();
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context)return;
 try{
  if(!fxContext)fxContext=new Context();
  if(fxContext.state==='suspended')fxContext.resume().catch(()=>{});
  if(!fxBuffer){
    const bytes=atob(FX_PAPER);
    fxBuffer=fxContext.createBuffer(1,bytes.length/2,FX_SAMPLE_RATE);
    const pcm=fxBuffer.getChannelData(0);
    for(let i=0;i<pcm.length;i++)pcm[i]=((bytes.charCodeAt(2*i)|(bytes.charCodeAt(2*i+1)<<8))<<16>>16)/32768;
  }
  const source=fxContext.createBufferSource();
  const gain=fxContext.createGain();
  gain.gain.value=0.4;
  source.buffer=fxBuffer;source.connect(gain);gain.connect(fxContext.destination);
  fxSource=source;
  source.onended=()=>{if(fxSource===source)fxSource=null;source.disconnect();gain.disconnect()};
  source.start(fxContext.currentTime+.012);
 }catch(_){stopEffects()}
}
const lead=$('light-lead'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const snow=$('snow-effect'),snowButton=$('snow-toggle');
for(let i=0;i<35;i++){
 const b=document.createElement('i');b.className='flake';b.style.cssText='--x:'+(2+(i*37%96))+'%;--sz:'+(1.5+(i*11%5)*.81)+'px;--op:'+(.24+(i%5)*.131)+';--dur:'+(5+(i*23%55)/10)+'s;--lag:-'+(i*13%70)/10+'s;--drift:'+((i*31%81)-40)+'px;--rest:'+(4+(i*23%88))+'%';snow.append(b);
}
function setSnow(on){snowing=on;snow.style.setProperty('--height',(card.clientHeight+35)+'px');snow.classList.toggle('on',on);snowButton.setAttribute('aria-pressed',String(on));$('snow-tip').textContent=on?'暫停下雪':'點選雪花';snowButton.setAttribute('aria-label',on?'暫停下雪':'點選雪花，開始下雪');}
snowButton.addEventListener('click',()=>{if(opened)setSnow(!snowing);});
window.addEventListener('resize',()=>{if(snowing)snow.style.setProperty('--height',(card.clientHeight+35)+'px');});

function tipAt(t){lightAt(t)}
function runBeam(){
 cancelAnimationFrame(beamFrame);tipAt(0);
 if(reduced.matches){tipAt(6400);return}
 const started=performance.now();
 const step=now=>{const t=now-started;tipAt(t);if(opened&&t<4100)beamFrame=requestAnimationFrame(step)};
 beamFrame=requestAnimationFrame(step);
}
window.addEventListener('card:preview',e=>{cancelAnimationFrame(beamFrame);tipAt(e.detail)});
function label(){music.textContent=(sound&&!score.paused)?'關閉音樂':'開啟音樂';music.setAttribute('aria-pressed',String(sound&&!score.paused));music.title='音樂與音效';}
function play(){score.volume=.58;score.play().then(label).catch(label);}
$('open').addEventListener('click',()=>{opened=true;card.classList.add('open');runBeam();setSnow(true);inside.inert=false;cover.inert=true;$('blessing').focus({preventScroll:true});if(sound){startEffects();play();}});
$('music').addEventListener('click',()=>{if(!opened)return;sound=score.paused;if(sound)play();else{stopEffects();score.pause();label();}});
$('replay').addEventListener('click',()=>{opened=false;cancelAnimationFrame(beamFrame);tipAt(0);setSnow(false);stopEffects();card.classList.add('closed-now');card.classList.remove('open');cover.inert=false;inside.inert=true;score.pause();score.currentTime=0;label();$('open').focus({preventScroll:true});requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.remove('closed-now')));});
score.addEventListener('play',label);score.addEventListener('pause',label);
})();
