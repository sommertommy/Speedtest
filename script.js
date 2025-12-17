const game=document.getElementById("game");
const startBtn=document.getElementById("startBtn");
const stopBtn=document.getElementById("stopBtn");
const timeLeftEl=document.getElementById("timeLeft");
const currentSeqEl=document.getElementById("currentSeq");
const sequenceWrap=document.getElementById("sequenceName");
const nextSeqEl=document.getElementById("nextSeq");
const pulse=document.getElementById("pulse");

let circles=[];
let running=false;
let animating=false;
let seqEnd=0;
let hardStopped=false;
let canAnnounce=false;

// COLORS
const COLORS={
 OPSTART:"#00d469",
 LANGSOM:"#00bcd4",
 TRIPLE:"#8200d4",
 HURTIG:"#e37a35",
 EKSTREM:"#d4007d",
 STIGENDE:"#08d2ec",
 STOP:"#6b6b6b"
};
let currentColor=COLORS.LANGSOM;

// AUDIO
const audioCtx=new(window.AudioContext||window.webkitAudioContext)();
function click(){
 const o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type="sine";o.frequency.value=880;
 g.gain.setValueAtTime(.1,audioCtx.currentTime);
 g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+.08);
 o.connect(g);g.connect(audioCtx.destination);
 o.start();o.stop(audioCtx.currentTime+.09);
 pulse.classList.remove("active");void pulse.offsetWidth;
 pulse.classList.add("active");
}

// CORE
function spawn(){
 const c=document.createElement("div");
 c.className="circle";
 c.style.left=window.innerWidth+"px";
 c.style.color=currentColor;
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
 requestAnimationFrame(animate);
}

const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rand=(a,b)=>Math.random()*(b-a)+a;

function setDuration(ms){seqEnd=Date.now()+ms}
function updateHUD(){
 if(!running) return;
 timeLeftEl.textContent=Math.max(0,Math.ceil((seqEnd-Date.now())/1000))+"s";
}

// ANNOUNCE (STRICT)
function announceNext(name){
 if(!canAnnounce || hardStopped) return;
 nextSeqEl.textContent=name;
 sequenceWrap.classList.add("show");
 setTimeout(()=>sequenceWrap.classList.remove("show"),1600);
}

function setCurrent(name){
 currentSeqEl.textContent=name;
 currentColor=COLORS[name]||COLORS.LANGSOM;
}

// SEQUENCES
async function runSequence(name,duration,loop){
 canAnnounce=true;
 announceNext(name);
 await wait(900);
 canAnnounce=false;

 setCurrent(name);
 setDuration(duration);
 await loop();
}

// SEQUENCE DEFINITIONS
async function opstart(){
 await runSequence("OPSTART",10000,async()=>{
  while(Date.now()<seqEnd&&running){spawn();await wait(2000);}
 });
}

async function langsom(){
 const d=rand(10000,30000);
 await runSequence("LANGSOM",d,async()=>{
  while(Date.now()<seqEnd&&running){spawn();await wait(1500);}
 });
}

async function triple(){
 const d=rand(10000,30000);
 await runSequence("TRIPLE",d,async()=>{
  while(Date.now()<seqEnd&&running){
   spawn();await wait(500);
   spawn();await wait(500);
   spawn();await wait(1500);
  }
 });
}

async function hurtig(){
 const d=rand(10000,30000);
 await runSequence("HURTIG",d,async()=>{
  while(Date.now()<seqEnd&&running){spawn();await wait(1000);}
 });
}

async function ekstrem(){
 const d=rand(5000,15000);
 await runSequence("EKSTREM",d,async()=>{
  while(Date.now()<seqEnd&&running){spawn();await wait(500);}
 });
}

async function stopPause(){
 const d=rand(5000,15000);
 await runSequence("STOP",d,async()=>{
  while(Date.now()<seqEnd&&running){await wait(100);}
 });
}

async function stigende(){
 const p=[2000,2000,2000,1500,1500,1500,1000,1000,1000,500,500,500,500,200,200,200,200,200,200,2000,2000,2000,1500,1500,1500,1000,1000,1000,500,500,500,500,500,500,200,200,200,200,200,200,200,200,200];
 const d=p.reduce((a,b)=>a+b,0);
 await runSequence("STIGENDE",d,async()=>{
  for(let i of p){if(!running)return;spawn();await wait(i);}
 });
}

// FLOW
async function startGame(){
 if(running) return;
 hardStopped=false;
 running=true;animating=true;
 startBtn.classList.add("hidden");
 stopBtn.classList.remove("hidden");
 requestAnimationFrame(animate);

 await opstart();
 while(running){
  await langsom();
  await triple();
  await hurtig();
  await ekstrem();
  await stopPause();
  await stigende();
 }
}

function stopGame(){
 hardStopped=true;
 running=false;animating=false;
 circles.forEach(c=>game.removeChild(c.el));
 circles=[];
 startBtn.classList.remove("hidden");
 stopBtn.classList.add("hidden");
 timeLeftEl.textContent="0s";
 currentSeqEl.textContent="—";
 nextSeqEl.textContent="GAME OVER";
 sequenceWrap.classList.add("show");
 setTimeout(()=>sequenceWrap.classList.remove("show"),3000);
}

startBtn.onclick=startGame;
stopBtn.onclick=stopGame;
