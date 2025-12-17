const game=document.getElementById("game");
const startBtn=document.getElementById("startBtn");
const stopBtn=document.getElementById("stopBtn");
const timeLeftEl=document.getElementById("timeLeft");
const currentSeqEl=document.getElementById("currentSeq");
const sequenceWrap=document.getElementById("sequenceName");
const nextSeqEl=document.getElementById("nextSeq");
const flowBar=document.getElementById("flowBar");
const pulse=document.getElementById("pulse");

let circles=[],running=false,animating=false;
let seqEnd=0,runToken=0;
let overlayHideTimeout=null;

// FLOW PROGRESS
let flowStart=0;
let flowEnd=0;

const COLORS={
 OPVARMNING:"#00d469",
 LANGSOM:"#00bcd4",
 TRIPLE:"#8200d4",
 STIGENDE:"#08d2ec",
 "FIVE FAST":"#e3c235",
 "3-1":"#35e37a",
 WAVE:"#2bd4a8",
 OFFBEAT:"#d4a200",
 HURTIG:"#e37a35",
 EKSTREM:"#d4007d",
 CONFETTI:"#ffffff"
};
let currentColor=COLORS.LANGSOM;

const audioCtx=new(window.AudioContext||window.webkitAudioContext)();
function click(){
 const o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type="sine";o.frequency.value=880;
 g.gain.setValueAtTime(.1,audioCtx.currentTime);
 g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.08);
 o.connect(g);g.connect(audioCtx.destination);
 o.start();o.stop(audioCtx.currentTime+.09);
 pulse.classList.remove("active");void pulse.offsetWidth;pulse.classList.add("active");
}

function spawn(color=null){
 const c=document.createElement("div");
 c.className="circle";
 c.style.left=window.innerWidth+"px";
 c.style.color=color||currentColor;
 game.appendChild(c);
 circles.push({el:c,hit:false});
}

function animate(){
 if(!animating) return;
 circles.forEach((c,i)=>{
  let x=parseFloat(c.el.style.left)-5;
  c.el.style.left=x+"px";
  const tx=window.innerWidth/2-40;
  if(x<tx&&x>tx-8&&!c.hit){click();c.hit=true;}
  if(x<-80){game.removeChild(c.el);circles.splice(i,1);}
 });
 updateHUD();
 updateFlowBar();
 requestAnimationFrame(animate);
}

const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rand=(a,b)=>Math.random()*(b-a)+a;

function setDuration(ms){seqEnd=Date.now()+ms}
function updateHUD(){
 if(!running) return;
 timeLeftEl.textContent=Math.max(0,Math.ceil((seqEnd-Date.now())/1000))+"s";
}

function updateFlowBar(){
 if(!running||Date.now()>flowEnd) return;
 const p=(Date.now()-flowStart)/(flowEnd-flowStart);
 flowBar.style.width=Math.min(100,Math.max(0,p*100))+"%";
}

function clearOverlayTimers(){
 if(overlayHideTimeout){clearTimeout(overlayHideTimeout);overlayHideTimeout=null;}
}

function showOverlay(text,{mode="soon",duration=1600,token}={}){
 if(token!==runToken) return;
 clearOverlayTimers();
 nextSeqEl.textContent=text;
 sequenceWrap.classList.remove("gameover");
 if(mode==="gameover") sequenceWrap.classList.add("gameover");
 sequenceWrap.classList.add("show");
 overlayHideTimeout=setTimeout(()=>{
   if(token!==runToken) return;
   sequenceWrap.classList.remove("show");
 },duration);
}

function setCurrent(name,token){
 if(token!==runToken) return;
 currentSeqEl.textContent=name;
 currentColor=COLORS[name]||COLORS.LANGSOM;
}

async function runSequence(name,duration,fn,token){
 showOverlay(name,{token});
 await wait(800);
 if(token!==runToken||!running) return;
 setCurrent(name,token);
 setDuration(duration);
 await fn(token);
}

// ---- SEQUENCES ----
async function opvarmning(t){
 const d=rand(15000,25000);
 await runSequence("OPVARMNING",d,async()=>{
  const p=[2000,2000,1800,1800,1600];let i=0;
  while(Date.now()<seqEnd&&running){spawn();await wait(p[i++%p.length]);}
 },t);
}

async function langsom(t){
 const d=rand(10000,30000);
 await runSequence("LANGSOM",d,async()=>{
  while(Date.now()<seqEnd&&running){spawn();await wait(1500);}
 },t);
}

async function triple(t){
 const d=rand(10000,30000);
 await runSequence("TRIPLE",d,async()=>{
  while(Date.now()<seqEnd&&running){
   spawn();await wait(500);
   spawn();await wait(500);
   spawn();await wait(1500);
  }
 },t);
}

async function stigende(t){
 const p=[2000,2000,1500,1500,1000,1000,500,500,200,200];
 const d=p.reduce((a,b)=>a+b,0);
 await runSequence("STIGENDE",d,async()=>{
  for(const ms of p){if(!running)return;spawn();await wait(ms);}
 },t);
}

async function fiveFast(t){
 const d=rand(10000,30000);
 await runSequence("FIVE FAST",d,async()=>{
  while(Date.now()<seqEnd&&running){
   for(let i=0;i<5;i++){spawn();await wait(700);}
   await wait(2000);
  }
 },t);
}

async function threeOne(t){
 const d=rand(10000,30000);
 await runSequence("3-1",d,async()=>{
  while(Date.now()<seqEnd&&running){
   spawn();await wait(700);
   spawn();await wait(700);
   spawn();await wait(700);
   spawn();await wait(1000);
   spawn();await wait(1000);
  }
 },t);
}

async function wave(t){
 const d=rand(15000,30000);
 await runSequence("WAVE",d,async()=>{
  const p=[1500,1200,1000,700,1000,1200];let i=0;
  while(Date.now()<seqEnd&&running){spawn();await wait(p[i++%p.length]);}
 },t);
}

async function offbeat(t){
 const d=rand(10000,20000);
 await runSequence("OFFBEAT",d,async()=>{
  const p=[1000,500,1500,500];let i=0;
  while(Date.now()<seqEnd&&running){spawn();await wait(p[i++%p.length]);}
 },t);
}

async function ekstrem(t){
 const d=rand(5000,15000);
 await runSequence("EKSTREM",d,async()=>{
  while(Date.now()<seqEnd&&running){spawn();await wait(500);}
 },t);
}

async function confettiBurst(t){
 setCurrent("CONFETTI",t);
 setDuration(60*60*1000);
 const palette=Object.values(COLORS);
 let i=0;
 while(running&&t===runToken){
  spawn(palette[i++%palette.length]);
  await wait(300);
 }
}

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

// ---- FLOW ----
async function startGame(){
 if(running) return;
 runToken++;const t=runToken;
 running=true;animating=true;
 startBtn.classList.add("hidden");stopBtn.classList.remove("hidden");
 clearOverlayTimers();sequenceWrap.classList.remove("show","gameover");

 // Estimate TOTAL FLOW TIME (before confetti)
 const estOp=20000;
 const estLang=20000;
 const estMid=3*20000;
 const estEnd=10000;
 flowStart=Date.now();
 flowEnd=flowStart+estOp+estLang+estMid+estEnd;

 requestAnimationFrame(animate);

 await opvarmning(t); if(!running||t!==runToken) return;
 await langsom(t);   if(!running||t!==runToken) return;

 const mids=shuffle([triple,stigende,fiveFast,threeOne,wave,offbeat]).slice(0,Math.floor(rand(2,5)));
 for(const s of mids){if(!running||t!==runToken) return; await s(t);}

 if(!running||t!==runToken) return;
 await ekstrem(t);

 // Freeze flow bar at 100%
 flowBar.style.width="100%";

 await confettiBurst(t);
}

function stopGame(){
 runToken++;const t=runToken;
 running=false;animating=false;
 clearOverlayTimers();
 circles.forEach(c=>game.removeChild(c.el));circles=[];
 startBtn.classList.remove("hidden");stopBtn.classList.add("hidden");
 timeLeftEl.textContent="0s";currentSeqEl.textContent="—";
 showOverlay("GAME OVER",{mode:"gameover",duration:3000,token:t});
 flowBar.style.width="0%";
}

startBtn.onclick=startGame;
stopBtn.onclick=stopGame;
