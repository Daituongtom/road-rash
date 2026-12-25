(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))e(n);new MutationObserver(n=>{for(const i of n)if(i.type==="childList")for(const a of i.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&e(a)}).observe(document,{childList:!0,subtree:!0});function r(n){const i={};return n.integrity&&(i.integrity=n.integrity),n.referrerPolicy&&(i.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?i.credentials="include":n.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function e(n){if(n.ep)return;n.ep=!0;const i=r(n);fetch(n.href,i)}})();const Ht=200,J=2e3,_t=1e3,Qt=.84,It=220,tt=["pacific-coast","sierra-nevada","napa-midnight"],V={"pacific-coast":{id:"pacific-coast",name:"Pacific Coast",subtitle:"Sun-bleached coastal cliffs & palm-lined straights",difficulty:"Easy",lengthSegments:1400,prizePool:[1500,1050,750,520,360,260,190,140,100,75,50,25],skyTop:"#1663b8",skyBottom:"#ff9457",horizonColor:"#ffd285",fogColor:"#e8a87c",grassLight:"#c9a66b",grassDark:"#b38d52",rumbleLight:"#f44336",rumbleDark:"#f5f5f5",roadLight:"#5a5f6b",roadDark:"#4f5460",laneColor:"#ffe066",copFrequency:.35,trafficDensity:.45,isNight:!1},"sierra-nevada":{id:"sierra-nevada",name:"Sierra Nevada",subtitle:"High-altitude switchbacks, steep crests & pine canyons",difficulty:"Medium",lengthSegments:1750,prizePool:[2800,1950,1400,980,680,480,340,240,175,125,85,50],skyTop:"#1b3556",skyBottom:"#e07a5f",horizonColor:"#f2cc8f",fogColor:"#8d7b74",grassLight:"#4e7340",grassDark:"#3f6133",rumbleLight:"#ff9800",rumbleDark:"#262626",roadLight:"#4b4e57",roadDark:"#42454e",laneColor:"#fff1a8",copFrequency:.65,trafficDensity:.68,isNight:!1},"napa-midnight":{id:"napa-midnight",name:"Napa Midnight",subtitle:"Neon-lit valley highway packed with interceptors & heavy traffic",difficulty:"Hard",lengthSegments:2100,prizePool:[4800,3400,2400,1680,1180,820,580,410,290,200,130,75],skyTop:"#070414",skyBottom:"#2d114d",horizonColor:"#ff2e88",fogColor:"#1a0c2e",grassLight:"#1c2438",grassDark:"#141a2b",rumbleLight:"#ff2e88",rumbleDark:"#2cf3ff",roadLight:"#2c2f40",roadDark:"#232636",laneColor:"#2cf3ff",copFrequency:.95,trafficDensity:.92,isNight:!0}},j=[{id:"shuriken-400",name:"Shuriken 400",price:0,maxSpeed:10800,accel:3400,handling:2.35,armor:100,color:"#ff3b30",accentColor:"#ffd13b",description:"Nimble streetfighter starter. Forgiving cornering for tight traffic weaves."},{id:"panda-600",name:"Panda 600",price:2200,maxSpeed:12600,accel:4200,handling:2.55,armor:130,color:"#f5f7ff",accentColor:"#19e6ff",description:"Balanced 600cc twin-turbo roadster. Strong midrange punch and tougher frame."},{id:"diablo-1000",name:"Diablo 1000",price:5400,maxSpeed:14600,accel:5100,handling:2.75,armor:165,color:"#ff1f6e",accentColor:"#ffe033",description:"Illegal superbike monster. Blistering top speed built to outrun midnight interceptors."}],Et=[{id:"rival-biff",name:"Biff",bikeColor:"#ff7b00",jacketColor:"#2b2b36",helmetColor:"#ff7b00",weapon:"bat",aggression:.78,speedFactor:.96},{id:"rival-natasha",name:"Natasha",bikeColor:"#d926ff",jacketColor:"#1f1533",helmetColor:"#ff52c8",weapon:"chain",aggression:.72,speedFactor:1.03},{id:"rival-viper",name:"Viper",bikeColor:"#2ee65c",jacketColor:"#17291e",helmetColor:"#72ff94",weapon:"crowbar",aggression:.86,speedFactor:1.06},{id:"rival-rhonda",name:"Rhonda",bikeColor:"#ff2e55",jacketColor:"#3a1622",helmetColor:"#ffd447",weapon:"none",aggression:.48,speedFactor:.93},{id:"rival-slater",name:"Slater",bikeColor:"#2998ff",jacketColor:"#14233b",helmetColor:"#8ad4ff",weapon:"bat",aggression:.64,speedFactor:.99},{id:"rival-axle",name:"Axle",bikeColor:"#ffd000",jacketColor:"#2c2516",helmetColor:"#fff2a6",weapon:"chain",aggression:.8,speedFactor:1.01},{id:"rival-kobra",name:"Kobra",bikeColor:"#e6e8f0",jacketColor:"#16161d",helmetColor:"#ff3556",weapon:"crowbar",aggression:.92,speedFactor:1.09},{id:"rival-torque",name:"Torque",bikeColor:"#00d4b8",jacketColor:"#112a2b",helmetColor:"#7af7e4",weapon:"bat",aggression:.68,speedFactor:.97},{id:"rival-blaze",name:"Blaze",bikeColor:"#ff512f",jacketColor:"#331510",helmetColor:"#ffb347",weapon:"chain",aggression:.83,speedFactor:1.04},{id:"rival-jinx",name:"Jinx",bikeColor:"#8f5bff",jacketColor:"#1d1636",helmetColor:"#d0b8ff",weapon:"none",aggression:.56,speedFactor:.95},{id:"rival-reaper",name:"Reaper",bikeColor:"#38bdf8",jacketColor:"#0f172a",helmetColor:"#f8fafc",weapon:"crowbar",aggression:.95,speedFactor:1.11}],X={none:{id:"none",name:"Bare Fists",damage:16,knockback:.42,range:.36,duration:.28,price:0,color:"#ffd13b"},bat:{id:"bat",name:"Baseball Bat",damage:28,knockback:.64,range:.47,duration:.34,price:600,color:"#d49b54"},chain:{id:"chain",name:"Metal Chain",damage:36,knockback:.78,range:.54,duration:.38,price:1100,color:"#b8c4d9"},crowbar:{id:"crowbar",name:"Steel Crowbar",damage:44,knockback:.92,range:.5,duration:.4,price:1600,color:"#ff4d4d"}},T={armor:[700,1500,2800],nitro:[650,1400,2600],topSpeed:[650,1450,2700],accel:[600,1350,2500],maxArmorLevel:3,maxNitroLevel:3,maxTopSpeedLevel:3,maxAccelLevel:3,koBonusPerKnockdown:150,copFineBase:450,maxRepairCost:600},H={cash:500,ownedBikeIds:["shuriken-400"],equippedBikeId:"shuriken-400",armorLevel:0,nitroLevel:0,topSpeedLevel:0,accelLevel:0,startingWeapon:"none",unlockedTracks:["pacific-coast"],bestRanks:{}};class Jt{ctx=null;masterGain=null;sfxGain=null;bgmGain=null;engineGain=null;engineOsc1=null;engineOsc2=null;engineFilter=null;engineStarted=!1;screechGain=null;screechFilter=null;sirenGain=null;sirenOsc=null;sirenPhase=0;noiseBuffer=null;muted=!1;bgmEnabled=!0;bgmTimer=null;bgmStep=0;bgmNextTime=0;isRacingNow=!1;lastUpdateMs=0;unlock(){try{if(!this.ctx){const t=window.AudioContext||window.webkitAudioContext;if(!t)return;this.ctx=new t,this.setupGraph()}this.ctx.state==="suspended"&&this.ctx.resume(),this.ensureContinuousNodes(),this.bgmEnabled&&this.isRacingNow&&!this.bgmTimer&&this.startBgmLoop()}catch{}}setMuted(t){if(this.muted=t,this.masterGain&&this.ctx){const r=this.ctx.currentTime;this.masterGain.gain.cancelScheduledValues(r),this.masterGain.gain.setTargetAtTime(t?0:.85,r,.02)}}isMuted(){return this.muted}setBgmEnabled(t){if(this.bgmEnabled=t,this.bgmGain&&this.ctx){const r=this.ctx.currentTime;this.bgmGain.gain.setTargetAtTime(t?.2:0,r,.04)}t&&this.isRacingNow&&this.ctx&&this.ctx.state==="running"?this.startBgmLoop():t||this.stopBgmLoop()}isBgmEnabled(){return this.bgmEnabled}updateEngine(t,r,e,n,i,a,s){if(this.isRacingNow=n,!this.ctx||!this.engineGain||!this.engineOsc1||!this.engineOsc2||!this.engineFilter)return;const o=performance.now(),l=this.lastUpdateMs>0?Math.min(.1,(o-this.lastUpdateMs)/1e3):.016;this.lastUpdateMs=o;const h=this.ctx.currentTime;if(this.ctx.state!=="running")return;this.ensureContinuousNodes(),n&&this.bgmEnabled&&!this.bgmTimer?this.startBgmLoop():!n&&this.bgmTimer&&this.stopBgmLoop();const f=Math.max(0,Math.min(1.15,r)),d=Math.max(0,Math.min(1.25,t)),c=Math.max(1,Math.min(6,e||1));if(!n){this.engineGain.gain.setTargetAtTime(0,h,.08),this.screechGain&&this.screechGain.gain.setTargetAtTime(0,h,.06),this.sirenGain&&this.sirenGain.gain.setTargetAtTime(0,h,.08);return}const p=52+c*16+f*125+d*42,u=i?Math.sin(h*45)*18:0,g=Math.max(38,p+u);this.engineOsc1.frequency.setTargetAtTime(g,h,.03),this.engineOsc2.frequency.setTargetAtTime(g*1.995,h,.03),this.engineFilter.frequency.setTargetAtTime(Math.min(2800,260+f*1150+d*500),h,.04);const x=i?.045:.09+f*.08+d*.04;if(this.engineGain.gain.setTargetAtTime(x,h,.04),this.screechGain&&this.screechFilter){const b=!i&&d>.35&&s>.45?Math.min(.14,(s-.45)*d*.22):0;this.screechGain.gain.setTargetAtTime(b,h,.03),this.screechFilter.frequency.setTargetAtTime(1400+s*650,h,.04)}if(this.sirenGain&&this.sirenOsc)if(a){this.sirenPhase+=l*2.8;const b=(Math.sin(this.sirenPhase*Math.PI)+1)*.5,y=b>.5?1:0,k=590+b*240+y*45;this.sirenOsc.frequency.setTargetAtTime(k,h,.03),this.sirenGain.gain.setTargetAtTime(.07,h,.05)}else this.sirenGain.gain.setTargetAtTime(0,h,.09)}playEvent(t){try{if(!this.ctx||!this.sfxGain||this.muted||this.ctx.state!=="running")return;const r=this.ctx.currentTime,e=Math.max(.3,Math.min(1.5,t.intensity??1));switch(t.type){case"punch":this.playNoiseBurst(r,.07,420,.22*e,"lowpass"),this.playTone(r,"triangle",175,62,.09,.28*e);break;case"kick":this.playNoiseBurst(r,.1,310,.28*e,"lowpass"),this.playTone(r,"sawtooth",140,44,.12,.3*e);break;case"weapon-swing":this.playNoiseBurst(r,.13,1800,.14*e,"bandpass",520),this.playTone(r,"sine",380,140,.11,.08*e);break;case"weapon-hit":this.playNoiseBurst(r,.12,1600,.3*e,"bandpass"),this.playTone(r,"square",640,150,.13,.2*e),this.playTone(r,"triangle",220,68,.11,.28*e);break;case"bat-hit":this.playNoiseBurst(r,.055,2200,.34*e,"bandpass",680),this.playTone(r,"triangle",920,260,.06,.28*e),this.playTone(r,"sine",165,52,.13,.32*e);break;case"chain-hit":this.playTone(r,"square",1180,420,.14,.18*e),this.playTone(r,"sawtooth",1680,610,.11,.12*e),this.playNoiseBurst(r,.06,3600,.2*e,"highpass",1800),this.playNoiseBurst(r+.045,.06,4200,.16*e,"highpass",2200),this.playNoiseBurst(r+.09,.07,3200,.12*e,"bandpass",1400);break;case"crash":this.playNoiseBurst(r,.48,1250,.46*e,"lowpass",150),this.playNoiseBurst(r+.03,.28,2800,.24*e,"bandpass",620),this.playTone(r,"sawtooth",135,28,.38,.35*e),this.playTone(r,"sine",95,26,.42,.32*e),this.playTone(r+.04,"square",310,56,.22,.15*e);break;case"ko":this.playTone(r,"square",260,520,.09,.16),this.playTone(r+.08,"square",520,780,.12,.18),this.playTone(r+.18,"triangle",1040,680,.22,.16);break;case"steal":this.playTone(r,"square",440,660,.07,.15),this.playTone(r+.06,"square",660,990,.08,.16),this.playTone(r+.13,"square",990,1320,.12,.17);break;case"siren-blip":this.playTone(r,"sawtooth",720,920,.09,.1),this.playTone(r+.09,"sawtooth",920,640,.1,.09);break;case"gear-shift":this.playNoiseBurst(r,.04,900,.08,"bandpass"),this.playTone(r,"triangle",220,130,.06,.11);break;case"countdown":this.playTone(r,"square",440,430,.14,.18),this.playTone(r,"triangle",220,215,.14,.14);break;case"go":this.playTone(r,"square",880,910,.16,.22),this.playTone(r,"sawtooth",440,660,.28,.18),this.playTone(r+.05,"triangle",1175,1320,.26,.16);break;case"finish":{[523.25,659.25,783.99,1046.5].forEach((i,a)=>{this.playTone(r+a*.1,"square",i,i,.22,.16),this.playTone(r+a*.1,"triangle",i*.5,i*.5,.22,.14)});break}case"busted":this.playTone(r,"sawtooth",780,520,.22,.18),this.playTone(r+.18,"sawtooth",520,310,.26,.2),this.playTone(r+.36,"square",240,110,.36,.22);break;case"nitro":this.playNoiseBurst(r,.4,650,.28*e,"bandpass",3200),this.playTone(r,"sawtooth",130,560,.32,.18*e),this.playTone(r,"sine",78,165,.28,.22*e);break;case"oil-slip":this.playTone(r,"sine",620,210,.18,.16),this.playTone(r+.08,"triangle",390,540,.14,.12),this.playNoiseBurst(r,.18,1200,.12,"bandpass",400);break}}catch{}}stopAll(){if(this.isRacingNow=!1,this.stopBgmLoop(),!this.ctx)return;const t=this.ctx.currentTime;this.engineGain&&this.engineGain.gain.setTargetAtTime(0,t,.04),this.screechGain&&this.screechGain.gain.setTargetAtTime(0,t,.04),this.sirenGain&&this.sirenGain.gain.setTargetAtTime(0,t,.04)}setupGraph(){this.ctx&&(this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.muted?0:.85,this.masterGain.connect(this.ctx.destination),this.sfxGain=this.ctx.createGain(),this.sfxGain.gain.value=.85,this.sfxGain.connect(this.masterGain),this.bgmGain=this.ctx.createGain(),this.bgmGain.gain.value=this.bgmEnabled?.2:0,this.bgmGain.connect(this.masterGain),this.noiseBuffer=this.createNoiseBuffer(1.5))}ensureContinuousNodes(){if(!this.ctx||!this.masterGain||this.engineStarted)return;this.engineStarted=!0;const t=this.ctx.createWaveShaper();if(t.curve=this.makeDistortionCurve(18),t.oversample="2x",this.engineFilter=this.ctx.createBiquadFilter(),this.engineFilter.type="lowpass",this.engineFilter.frequency.value=420,this.engineFilter.Q.value=2.2,this.engineGain=this.ctx.createGain(),this.engineGain.gain.value=0,this.engineOsc1=this.ctx.createOscillator(),this.engineOsc1.type="sawtooth",this.engineOsc1.frequency.value=72,this.engineOsc2=this.ctx.createOscillator(),this.engineOsc2.type="square",this.engineOsc2.frequency.value=144,this.engineOsc1.connect(t),this.engineOsc2.connect(t),t.connect(this.engineFilter),this.engineFilter.connect(this.engineGain),this.engineGain.connect(this.masterGain),this.engineOsc1.start(),this.engineOsc2.start(),this.noiseBuffer){const e=this.ctx.createBufferSource();e.buffer=this.noiseBuffer,e.loop=!0,this.screechFilter=this.ctx.createBiquadFilter(),this.screechFilter.type="bandpass",this.screechFilter.frequency.value=1750,this.screechFilter.Q.value=6,this.screechGain=this.ctx.createGain(),this.screechGain.gain.value=0,e.connect(this.screechFilter),this.screechFilter.connect(this.screechGain),this.screechGain.connect(this.masterGain),e.start()}this.sirenOsc=this.ctx.createOscillator(),this.sirenOsc.type="sawtooth",this.sirenOsc.frequency.value=620;const r=this.ctx.createBiquadFilter();r.type="bandpass",r.frequency.value=900,r.Q.value=1.6,this.sirenGain=this.ctx.createGain(),this.sirenGain.gain.value=0,this.sirenOsc.connect(r),r.connect(this.sirenGain),this.sirenGain.connect(this.masterGain),this.sirenOsc.start()}startBgmLoop(){if(this.bgmTimer||!this.ctx||!this.bgmEnabled)return;this.bgmNextTime=this.ctx.currentTime+.05,this.bgmStep=0;const t=60/144/2,r=[82.41,82.41,98,82.41,82.41,110,98,82.41,65.41,65.41,73.42,65.41,73.42,73.42,98,73.42,82.41,82.41,98,82.41,123.47,110,98,82.41,61.74,61.74,73.42,82.41,98,110,123.47,92.5],e=[0,329.63,392,329.63,440,0,392,329.63,0,261.63,293.66,329.63,0,392,329.63,293.66,0,329.63,0,493.88,440,392,329.63,392,369.99,0,293.66,329.63,392,440,493.88,0];this.bgmTimer=window.setInterval(()=>{if(!this.ctx||!this.bgmGain||!this.bgmEnabled||!this.isRacingNow){this.stopBgmLoop();return}if(this.ctx.state==="running")for(;this.bgmNextTime<this.ctx.currentTime+.18;){const n=this.bgmStep%r.length,i=this.bgmNextTime;this.playBgmNote(i,"sawtooth",r[n],t*.85,.24,520),n%2===0&&this.playBgmNote(i,"triangle",r[n]*.5,t*.9,.2,260);const a=e[n];a>0&&this.playBgmNote(i,"square",a,t*.72,.1,1700),n%4===0?this.playBgmKick(i):n%4===2&&this.playBgmSnare(i),this.playBgmHat(i,n%2===0?.08:.045),this.bgmNextTime+=t,this.bgmStep++}},60)}stopBgmLoop(){this.bgmTimer!==null&&(window.clearInterval(this.bgmTimer),this.bgmTimer=null)}playBgmNote(t,r,e,n,i,a){if(!this.ctx||!this.bgmGain)return;const s=this.ctx.createOscillator(),o=this.ctx.createBiquadFilter(),l=this.ctx.createGain();s.type=r,s.frequency.setValueAtTime(e,t),o.type="lowpass",o.frequency.setValueAtTime(a,t),l.gain.setValueAtTime(.001,t),l.gain.exponentialRampToValueAtTime(i,t+.01),l.gain.exponentialRampToValueAtTime(.001,t+n),s.connect(o),o.connect(l),l.connect(this.bgmGain),s.start(t),s.stop(t+n+.02)}playBgmKick(t){if(!this.ctx||!this.bgmGain)return;const r=this.ctx.createOscillator(),e=this.ctx.createGain();r.type="sine",r.frequency.setValueAtTime(145,t),r.frequency.exponentialRampToValueAtTime(42,t+.09),e.gain.setValueAtTime(.32,t),e.gain.exponentialRampToValueAtTime(.001,t+.12),r.connect(e),e.connect(this.bgmGain),r.start(t),r.stop(t+.14)}playBgmSnare(t){if(!this.ctx||!this.bgmGain||!this.noiseBuffer)return;const r=this.ctx.createBufferSource();r.buffer=this.noiseBuffer;const e=this.ctx.createBiquadFilter();e.type="highpass",e.frequency.setValueAtTime(950,t);const n=this.ctx.createGain();n.gain.setValueAtTime(.18,t),n.gain.exponentialRampToValueAtTime(.001,t+.11),r.connect(e),e.connect(n),n.connect(this.bgmGain),r.start(t),r.stop(t+.12)}playBgmHat(t,r){if(!this.ctx||!this.bgmGain||!this.noiseBuffer)return;const e=this.ctx.createBufferSource();e.buffer=this.noiseBuffer;const n=this.ctx.createBiquadFilter();n.type="highpass",n.frequency.setValueAtTime(6500,t);const i=this.ctx.createGain();i.gain.setValueAtTime(r,t),i.gain.exponentialRampToValueAtTime(.001,t+.04),e.connect(n),n.connect(i),i.connect(this.bgmGain),e.start(t),e.stop(t+.05)}playTone(t,r,e,n,i,a){if(!this.ctx||!this.sfxGain)return;const s=this.ctx.createOscillator(),o=this.ctx.createGain();s.type=r,s.frequency.setValueAtTime(Math.max(20,e),t),s.frequency.exponentialRampToValueAtTime(Math.max(20,n),t+i),o.gain.setValueAtTime(.001,t),o.gain.linearRampToValueAtTime(a,t+.008),o.gain.exponentialRampToValueAtTime(.001,t+i),s.connect(o),o.connect(this.sfxGain),s.start(t),s.stop(t+i+.02)}playNoiseBurst(t,r,e,n,i,a){if(!this.ctx||!this.sfxGain||!this.noiseBuffer)return;const s=this.ctx.createBufferSource();s.buffer=this.noiseBuffer;const o=this.ctx.createBiquadFilter();o.type=i,o.frequency.setValueAtTime(e,t),a!==void 0&&o.frequency.exponentialRampToValueAtTime(Math.max(60,a),t+r);const l=this.ctx.createGain();l.gain.setValueAtTime(n,t),l.gain.exponentialRampToValueAtTime(.001,t+r),s.connect(o),o.connect(l),l.connect(this.sfxGain),s.start(t),s.stop(t+r+.02)}createNoiseBuffer(t){const r=this.ctx.sampleRate,e=Math.floor(r*t),n=this.ctx.createBuffer(1,e,r),i=n.getChannelData(0);for(let a=0;a<e;a++)i[a]=Math.random()*2-1;return n}makeDistortionCurve(t){const e=new ArrayBuffer(1024),n=new Float32Array(e),i=Math.PI/180;for(let a=0;a<256;a++){const s=a*2/256-1;n[a]=(3+t)*s*20*i/(Math.PI+t*Math.abs(s))}return n}}const te=240,ee=20,ae=1250;class ie{spawn(t,r,e,n,i,a,s){for(let o=0;o<a;o++){t.particles.length>=te&&t.particles.shift();const l=i==="spark"?2.1:i==="hit"?1.5:i==="smoke"?.95:1.05,h=(Math.random()-.5)*l*2,f=i==="spark"?200+Math.random()*480:i==="hit"?140+Math.random()*340:i==="smoke"?90+Math.random()*220:55+Math.random()*170,d=(Math.random()-.5)*520,c=i==="spark"?.22+Math.random()*.26:i==="hit"?.18+Math.random()*.16:i==="smoke"?.42+Math.random()*.38:.28+Math.random()*.24,p=i==="spark"?3+Math.random()*3.5:i==="hit"?7+Math.random()*5:i==="smoke"?10+Math.random()*11:5+Math.random()*5;t.particles.push({x:r+(Math.random()-.5)*.08,y:e,z:n,vx:h,vy:f,vz:d,color:s,size:p,life:c,maxLife:c,kind:i})}}spawnExplosion(t,r,e,n){this.spawn(t,r,e+25,n,"hit",6,"#fff3b0"),this.spawn(t,r,e+20,n,"spark",14,"#ff9f1c"),this.spawn(t,r,e+28,n,"spark",10,"#ff3b30"),this.spawn(t,r,e+18,n,"smoke",10,"#3a3a42"),this.spawn(t,r,e+10,n,"dust",8,"#c7b299")}spawnScrapeSparks(t,r,e,n){this.spawn(t,r,e+18,n,"spark",5,"#ffe066"),this.spawn(t,r,e+22,n,"spark",3,"#ff8811")}addFloatingText(t,r,e,n,i,a=1){t.floatingTexts.length>=ee&&t.floatingTexts.shift();const s=.95;t.floatingTexts.push({text:r,screenX:e,screenY:n,color:i,life:s,maxLife:s,scale:a})}update(t,r){const e=Math.max(0,Math.min(.1,r)),n=Math.exp(-3.4*e),i=Math.exp(-1.9*e);for(let a=t.particles.length-1;a>=0;a--){const s=t.particles[a];if(s.life-=e,s.life<=0){t.particles.splice(a,1);continue}s.x+=s.vx*e,s.y+=s.vy*e,s.z+=s.vz*e,s.kind==="spark"?(s.vy-=ae*e,s.vx*=n,s.vz*=n):s.kind==="hit"?(s.vx*=n,s.vy*=n,s.size+=12*e):s.kind==="smoke"?(s.vx*=i,s.vy+=45*e,s.size+=14*e):(s.vy-=260*e,s.vx*=i,s.size+=8*e)}for(let a=t.floatingTexts.length-1;a>=0;a--){const s=t.floatingTexts[a];if(s.life-=e,s.life<=0){t.floatingTexts.splice(a,1);continue}s.screenY<=1.5&&s.screenY>=-.5?s.screenY-=.085*e:s.screenY-=62*e}}}const _=2.35,Ot=1,Gt=2600,Mt=[0,.22,.44,.66,.85,1.38],ne=[1.35,1.22,1.08,.96,.86],se=1.28,re=1.85;function P(m,t,r){return m<t?t:m>r?r:m}function R(m,t,r,e){return m+(t-m)*(1-Math.exp(-r*e))}function et(m,t,r){m.soundQueue.length<32&&m.soundQueue.push(r!==void 0?{type:t,intensity:r}:{type:t})}function oe(m,t,r,e=1.4){m.bannerText=t,m.bannerColor=r,m.bannerTimer=e}function Q(m,t){if(m.segments.length===0)return 0;const r=m.findSegment(t),e=r.index*m.segmentLength,n=P((t-e)/m.segmentLength,0,1);return r.p1.world.y+(r.p2.world.y-r.p1.world.y)*n}function le(m){const t=Math.max(.65,m.scale);switch(m.type){case"palm":case"pine":case"lamp":return .14*t;case"cactus":case"sign":return .16*t;case"rock":case"billboard":return .24*t;case"oil":return .25*t;case"ramp":return .3*t;default:return 0}}class ce{data;armorRating;nitroDrainPerSec;nitroRegenPerSec;nitroSoundCooldown=0;lastOilSlipZ=-1;oilSlipCooldown=0;dustSpawnAccum=0;nitroParticleAccum=0;crashParticleAccum=0;constructor(t,r){const e=P(r.topSpeedLevel??0,0,T.maxTopSpeedLevel),n=P(r.accelLevel??0,0,T.maxAccelLevel),i=P(r.armorLevel??0,0,T.maxArmorLevel),a=P(r.nitroLevel??0,0,T.maxNitroLevel),s=Math.round(t.maxSpeed*(1+e*.07)),o=Math.round(t.accel*(1+n*.1)),l=t.armor+i*25;this.armorRating=Math.max(80,l),this.nitroDrainPerSec=Math.max(15,28-a*3.8),this.nitroRegenPerSec=4.2+a*1.9;const h=1200;this.data={id:"player",name:"YOU",isPlayer:!0,isCop:!1,x:0,y:0,vy:0,z:h,speed:0,maxSpeed:s,accel:o,handling:t.handling,lean:0,gear:1,rpm:.16,stamina:100,maxStamina:100,bikeHp:l,nitro:70+a*10,weapon:r.startingWeapon,state:"riding",stateTimer:0,invulnTimer:0,attack:null,windupTimer:0,windupSide:"right",windupType:"punch",crashX:0,crashZ:h,bikeColor:t.color,jacketColor:"#1e222f",helmetColor:t.accentColor,aggression:0,targetX:0,aiCooldown:0,finished:!1,finishTime:0,rank:12,knockdowns:0}}getDamageMultiplier(){return P(100/this.armorRating,.4,1)}triggerCrash(t,r,e="WIPEOUT!"){const n=this.data;if(n.state==="crashing"||n.state==="running-to-bike"||n.state==="busted"||n.state==="finished"||n.invulnTimer>0)return;n.state="crashing",n.stateTimer=1.25,n.attack=null,n.windupTimer=0,n.crashX=P(n.x+(n.x>=0?.14:-.14),-_+.2,_-.2),n.crashZ=P(n.z+Math.min(n.speed*.08,360),0,t.trackLength-50),n.speed=Math.max(n.speed*.55,800),n.vy=Math.max(n.vy,320);const i=/CAR|TRAFFIC|TRUCK|VAN|SEDAN|PICKUP|SPORTS|TREE|PALM|PINE|ROCK|LAMP|BILLBOARD|SIGN/i.test(e),a=i?18:e==="KO!"?24:12,s=i?18:e==="KO!"?26:12;n.bikeHp=Math.max(0,n.bikeHp-a),n.stamina=Math.max(0,n.stamina-s*this.getDamageMultiplier()),r.spawn(t,n.x,n.y+45,n.z,"spark",16,"#ffd166"),r.spawn(t,n.x,n.y+20,n.z,"dust",10,"#d7c4a5"),t.cameraShake=Math.min(15,Math.max(t.cameraShake,i?12:8)),t.chaosLevel=Math.min(100,t.chaosLevel+(i?14:8)),et(t,"crash",i?1:.78),i?oe(t,e,"#ff4d4d",1.15):r.addFloatingText(t,e,.5,.42,"#ff4d4d",1.25)}chooseKickSide(t,r){const e=[...t.rivals,...t.cops];let n=null,i=1/0;for(let a=0;a<e.length;a++){const s=e[a];if(s.state==="crashing"||s.state==="running-to-bike"||s.state==="busted"||s.state==="finished")continue;const o=Math.abs(s.z-this.data.z),l=Math.abs(s.x-this.data.x);if(o<360&&l<.85){const h=l*480+o;h<i&&(i=h,n=s)}}return n?n.x>=this.data.x?"right":"left":r.left&&!r.right?"left":"right"}handleCombatInitiation(t,r){const e=this.data;if(e.state!=="riding"||e.attack!==null)return;let n=null,i="right";if(r.kick?(n="kick",i=this.chooseKickSide(t,r)):r.attackLeft?(i="left",n=e.weapon!=="none"?"weapon":"punch"):r.attackRight&&(i="right",n=e.weapon!=="none"?"weapon":"punch"),!n)return;const a=n==="weapon"?X[e.weapon].duration:n==="kick"?.34:.25;e.attack={type:n,side:i,timer:0,duration:a,hitApplied:!1},e.state="attacking",n==="weapon"?et(t,"weapon-swing",.88):n==="kick"?et(t,"kick",.65):et(t,"punch",.65)}updateGearAndRpm(t,r,e,n){const i=this.data,a=Math.max(1,r),s=P(i.speed/a,0,1.35);let o=1;for(let c=1;c<=5;c++)s>=Mt[c-1]&&(o=c);if(o!==i.gear){const c=o>i.gear;i.gear=o,c&&e&&i.speed>a*.14&&et(t,"gear-shift",.65+o*.06)}const l=Mt[i.gear-1],h=Mt[i.gear],f=P((s-l)/Math.max(.08,h-l),0,1),d=e?.24+f*.74:.16+f*.62;i.rpm=P(R(i.rpm,d,10,n),.12,1)}updateCrashOrRemount(t,r,e,n){const i=this.data,a=Q(r,i.z);if(i.state==="crashing"){i.stateTimer-=n,i.speed*=Math.exp(-2.9*n),i.speed<80&&(i.speed=0),i.rpm=P(R(i.rpm,.12,8,n),.12,1),i.gear=1,i.z=P(i.z+i.speed*n,0,t.trackLength-20),i.x=R(i.x,i.crashX,2.2,n),i.lean=R(i.lean,Math.sin(i.stateTimer*18)*1.15,12,n),i.y>a||i.vy>0?(i.vy-=Gt*n,i.y+=i.vy*n,i.y<=a&&(i.y=a,Math.abs(i.vy)>220?(i.vy=Math.abs(i.vy)*.28,e.spawn(t,i.x,i.y+15,i.z,"dust",4,"#c7b299")):i.vy=0)):i.y=a,this.crashParticleAccum+=n,i.speed>200&&this.crashParticleAccum>.05&&(this.crashParticleAccum=0,e.spawn(t,i.x,i.y+12,i.z,"spark",2,"#ffba08"),e.spawn(t,i.x,i.y+8,i.z,"smoke",1,"#aaaaaa")),i.stateTimer<=0&&(i.state="running-to-bike",i.stateTimer=.85,Math.abs(i.crashZ-i.z)<90&&(i.crashZ=P(i.z+180,0,t.trackLength-40)),i.speed=0,i.vy=0,i.lean=0);return}i.state==="running-to-bike"&&(i.stateTimer-=n,i.rpm=P(R(i.rpm,.12,10,n),.12,1),i.gear=1,i.x=R(i.x,i.crashX,4.5,n),i.z=R(i.z,i.crashZ,4.5,n),i.y=Q(r,i.z),i.lean=Math.sin(i.stateTimer*16)*.16,Math.random()<n*8&&e.spawn(t,i.x,i.y+6,i.z,"dust",1,"#ccb79d"),i.stateTimer<=0&&(i.state="riding",i.x=P(i.crashX,-_+.15,_-.15),i.z=i.crashZ,i.y=Q(r,i.z),i.vy=0,i.lean=0,i.invulnTimer=2,i.speed=i.maxSpeed*.22,i.gear=1))}update(t,r,e,n,i){const a=this.data,s=r.segmentLength;if(this.nitroSoundCooldown=Math.max(0,this.nitroSoundCooldown-i),this.oilSlipCooldown=Math.max(0,this.oilSlipCooldown-i),a.invulnTimer=Math.max(0,a.invulnTimer-i),t.countdown>0){a.speed=0,a.gear=1,a.y=Q(r,a.z),a.vy=0;const B=n.up?.92:.18;a.rpm=R(a.rpm,B,8,i);const E=((n.right?1:0)-(n.left?1:0))*.22;a.lean=R(a.lean,E,10,i),t.speedLinesAlpha=R(t.speedLinesAlpha,0,8,i),t.fovZoom=R(t.fovZoom,0,8,i),t.offroadBump=R(t.offroadBump,0,10,i);return}if(a.state==="busted"){a.speed*=Math.exp(-4*i),a.speed<60&&(a.speed=0),a.rpm=P(R(a.rpm,.12,8,i),.12,1),a.gear=1,a.z=P(a.z+a.speed*i,0,t.trackLength),a.y=Q(r,a.z),a.lean*=Math.exp(-8*i),t.speedLinesAlpha=R(t.speedLinesAlpha,0,6,i),t.fovZoom=R(t.fovZoom,0,8,i),t.offroadBump=R(t.offroadBump,0,10,i);return}if(a.state==="finished"){a.speed*=Math.exp(-1.3*i),a.speed<60&&(a.speed=0),this.updateGearAndRpm(t,a.maxSpeed,!1,i),a.rpm=P(R(a.rpm,.12,3.5,i),.12,1),a.speed<a.maxSpeed*.12&&(a.gear=1),a.z=Math.min(t.trackLength+s*2,a.z+a.speed*i);const B=r.findSegment(a.z),E=P(a.speed/Math.max(1,a.maxSpeed),0,1);a.x=P(a.x-B.curve*E*E*i*.35,-.7,.7),a.y=Q(r,a.z),a.lean*=Math.exp(-6*i),t.speedLinesAlpha=R(t.speedLinesAlpha,0,5,i),t.fovZoom=R(t.fovZoom,0,6,i),t.offroadBump=R(t.offroadBump,0,10,i);return}if(a.state==="crashing"||a.state==="running-to-bike"){this.updateCrashOrRemount(t,r,e,i),t.speedLinesAlpha=R(t.speedLinesAlpha,0,8,i),t.fovZoom=R(t.fovZoom,0,8,i),t.offroadBump=R(t.offroadBump,0,10,i);return}this.handleCombatInitiation(t,n);const o=r.findSegment(a.z),l=(o.p2.world.y-o.p1.world.y)/s,h=Q(r,a.z),f=a.y>h+8,d=n.nitro&&a.nitro>0&&a.speed>a.maxSpeed*.08;d?(a.nitro=Math.max(0,a.nitro-this.nitroDrainPerSec*i),this.nitroSoundCooldown<=0&&(et(t,"nitro",.9),this.nitroSoundCooldown=.42),this.nitroParticleAccum+=i,this.nitroParticleAccum>.025&&(this.nitroParticleAccum=0,e.spawn(t,a.x,a.y+24,a.z-28,"spark",2,"#ff6b35"),e.spawn(t,a.x,a.y+18,a.z-36,"smoke",1,"#ffd166")),t.fovZoom=R(t.fovZoom,1,6.5,i),t.chaosLevel=Math.min(100,t.chaosLevel+3.2*i)):(Math.abs(a.x)<=Ot&&a.speed>a.maxSpeed*.55&&(a.nitro=Math.min(100,a.nitro+this.nitroRegenPerSec*i)),t.fovZoom=R(t.fovZoom,0,5.2,i));const c=Math.abs(a.x)>Ot,p=ne[P(a.gear-1,0,4)],u=a.maxSpeed*(d?se:1),g=c?u*.6:u;if(n.up||d){const B=a.accel*p*(d?re:1);a.speed+=B*i}else n.down?a.speed-=a.accel*2.35*i:a.speed-=(a.maxSpeed*.22+a.speed*.18)*i;c&&a.speed>g&&(a.speed=R(a.speed,g,3.4,i)),a.speed-=l*3800*i;const x=u*1.12;a.speed>g&&!c&&(a.speed=R(a.speed,g,2.4,i)),a.speed=P(a.speed,0,x);const b=P(a.speed/Math.max(1,a.maxSpeed),0,1.35);b>.9&&(t.chaosLevel=Math.min(100,t.chaosLevel+1.8*i));const y=(n.right?1:0)-(n.left?1:0),k=f?.45:1,v=.25+.75*Math.min(1,b*1.8),S=a.handling*k*v*.96;a.x+=y*S*i;const C=f?.18:.62;a.x-=o.curve*b*b*i*C,a.x=P(a.x,-_,_);const I=P(y*.92-o.curve*b*.08,-1.05,1.05);a.lean=R(a.lean,I,11,i),a.z+=a.speed*i;const M=Q(r,a.z),A=r.findSegment(a.z),G=(A.p2.world.y-A.p1.world.y)/s;if(f||a.y>M+4){if(a.vy-=Gt*i,a.y+=a.vy*i,a.y<=M){const B=a.vy;a.y=M,a.vy=0,B<-520&&(t.cameraShake=Math.min(12,Math.max(t.cameraShake,Math.min(5.5,Math.abs(B)/260))),e.spawn(t,a.x,a.y+10,a.z,"dust",7,"#d1bc9d"))}}else{const B=l-G;B>.16&&b>.72?(a.vy=Math.min(1450,B*a.speed*.24),a.y=M+6):(a.y=M,a.vy=0)}if(c&&!f&&a.speed>900){const B=P(b*.95,.18,1);t.offroadBump=R(t.offroadBump,B,12,i),this.dustSpawnAccum+=i,this.dustSpawnAccum>.055&&(this.dustSpawnAccum=0,e.spawn(t,a.x,a.y+6,a.z-20,"dust",2,"#c8a97e"))}else t.offroadBump=R(t.offroadBump,0,12,i);this.updateGearAndRpm(t,g,n.up||d,i);const F=d?.95:b>.76?P((b-.76)*2.3,0,.68):0;t.speedLinesAlpha=R(t.speedLinesAlpha,F,8,i),a.state==="riding"&&(a.stamina=Math.min(a.maxStamina,a.stamina+2.4*i));const W=a.y-M,Z=A.props;for(let B=0;B<Z.length;B++){const E=Z[B];if(E.type==="crowd")continue;const yt=le(E);if(Math.abs(a.x-E.offset)>yt+.11)continue;if(E.type==="ramp"){if(W<35&&a.speed>a.maxSpeed*.28){const z=940+b*960;a.vy<z*.8&&(a.vy=z,a.y=M+12,e.spawn(t,a.x,M+14,a.z,"spark",6,"#ffe066"),e.addFloatingText(t,"AIR TIME!",.5,.36,"#ffe066",1.15),t.cameraShake=Math.max(t.cameraShake,2.5))}continue}if(E.type==="oil"){if(W<25&&this.oilSlipCooldown<=0&&Math.abs(a.z-this.lastOilSlipZ)>s*1.5&&a.invulnTimer<=0){this.oilSlipCooldown=.65,this.lastOilSlipZ=a.z,et(t,"oil-slip",.85);const z=Math.random()<.5?-1:1;a.x=P(a.x+z*.28,-_,_),a.lean=z*1.05,a.speed*=.8,t.cameraShake=Math.max(t.cameraShake,4.8),e.spawn(t,a.x,M+8,a.z,"smoke",8,"#2b2d42"),e.addFloatingText(t,"OIL SLICK!",.5,.42,"#a5d8ff",1.1)}continue}const xt=E.type==="rock"||E.type==="sign"||E.type==="cactus"?140:280;if(W<xt&&a.invulnTimer<=0){const z=E.type==="palm"?"PALM CRASH!":E.type==="pine"?"TREE CRASH!":E.type==="rock"?"ROCK SLAM!":E.type==="billboard"?"BILLBOARD!":E.type==="lamp"?"POLE HIT!":E.type==="cactus"?"CACTUS!":"SIGN HIT!";this.triggerCrash(t,e,z);return}}}}const he=2600,pt=2.2;function q(m,t,r){return m<t?t:m>r?r:m}function ft(m,t,r,e){return m+(t-m)*(1-Math.exp(-r*e))}function it(m,t,r){m.soundQueue.length<32&&m.soundQueue.push(r!==void 0?{type:t,intensity:r}:{type:t})}function nt(m,t){if(m.segments.length===0)return 0;const r=m.findSegment(t),e=r.index*m.segmentLength,n=q((t-e)/m.segmentLength,0,1);return r.p1.world.y+(r.p2.world.y-r.p1.world.y)*n}class de{units=[];copIdCounter=1;spawnCooldown=9;sirenBlipCooldown=.8;update(t,r,e,n,i){const a=e.data,s=t.track;if(this.sirenBlipCooldown=Math.max(0,this.sirenBlipCooldown-i),t.copWarning=!1,t.countdown>0||t.finished)return;for(let h=this.units.length-1;h>=0;h--){const f=this.units[h];(f.z<a.z-8500||f.state==="crashing"&&f.z<a.z-3400)&&this.units.splice(h,1)}const o=s.copFrequency>=.72?2:s.copFrequency>0?1:0,l=a.z>r.segmentLength*24&&a.z<t.trackLength-r.segmentLength*36;if(this.units.length<o&&l){const h=a.speed>a.maxSpeed*.78?1.25:.6,f=.6+t.chaosLevel*.025+a.knockdowns*.2;this.spawnCooldown-=i*h*f*(.45+s.copFrequency);const d=s.copFrequency>=.8?22:s.copFrequency>=.55?32:44;(this.spawnCooldown<=0||t.chaosLevel>=d*(this.units.length+1))&&(this.spawnUnit(t,r,a),this.spawnCooldown=s.copFrequency>=.8?14:s.copFrequency>=.55?20:28)}for(let h=0;h<this.units.length;h++){const f=this.units[h];this.updateUnit(t,r,e,f,n,i);const d=Math.abs(f.z-a.z),c=Math.abs(f.x-a.x);if(f.state!=="crashing"&&f.state!=="running-to-bike"&&d<3600&&(t.copWarning=!0,this.sirenBlipCooldown<=0&&d<2700&&(it(t,"siren-blip",q(1-d/2700,.3,.95)),this.sirenBlipCooldown=1.35),(a.state==="crashing"||a.state==="running-to-bike"||a.speed<a.maxSpeed*.14&&t.raceTime>2.5)&&d<460&&c<1.35&&!t.finished)){a.state="busted",a.speed=0,t.finished=!0,it(t,"busted",1),t.bannerText="BUSTED!",t.bannerColor="#ff2e55",t.bannerTimer=3.5,n.addFloatingText(t,"BUSTED!",.5,.38,"#ff2e55",1.6);return}}}spawnUnit(t,r,e){const n=Math.max(r.segmentLength*2,e.z-2200),i=e.x>=0?-.52:.52,a={id:`cop-${this.copIdCounter++}`,name:"OFFICER",isPlayer:!1,isCop:!0,x:i,y:nt(r,n),vy:0,z:n,speed:Math.max(e.speed*1.06,e.maxSpeed*.8),maxSpeed:e.maxSpeed*1.08,accel:e.accel*1.2,handling:2.55,lean:0,gear:3,rpm:.72,stamina:115,maxStamina:115,bikeHp:120,nitro:0,weapon:"bat",state:"riding",stateTimer:0,invulnTimer:.6,attack:null,windupTimer:0,windupSide:"right",windupType:"weapon",crashX:i,crashZ:n,bikeColor:"#161a24",jacketColor:"#0e1b36",helmetColor:"#f5f7ff",aggression:.96,targetX:i,aiCooldown:1,finished:!1,finishTime:0,rank:0,knockdowns:0};this.units.push(a),it(t,"siren-blip",.95),t.bannerText="COP IN PURSUIT!",t.bannerColor="#3a86ff",t.bannerTimer=1.5}chooseSafeTargetX(t,r,e,n){let i=q(n,-.82,.82);for(let s=0;s<t.traffic.length;s++){const o=t.traffic[s],l=o.z-e.z;if(l>0&&l<2200){const h=(o.width>2?o.width/J:o.width)*.5+.24;Math.abs(i-o.x)<h&&(i=o.x>0?q(o.x-h-.18,-.85,.85):q(o.x+h+.18,-.85,.85))}}const a=r.findSegment(e.z+r.segmentLength*2);for(let s=0;s<a.props.length;s++)a.props[s].type==="oil"&&Math.abs(i-a.props[s].offset)<.35&&(i=a.props[s].offset>0?-.45:.45);return q(i,-.88,.88)}updateUnit(t,r,e,n,i,a){const s=e.data;n.invulnTimer=Math.max(0,n.invulnTimer-a),n.aiCooldown=Math.max(0,n.aiCooldown-a);const o=nt(r,n.z);if(n.state==="crashing"){n.stateTimer-=a,n.speed*=Math.exp(-2.6*a),n.z=q(n.z+n.speed*a,0,t.trackLength-20),n.x=ft(n.x,n.crashX,2,a),n.lean=Math.sin(n.stateTimer*16)*1.1,n.y>o||n.vy>0?(n.vy-=he*a,n.y+=n.vy*a,n.y<=o&&(n.y=o,n.vy=Math.abs(n.vy)>200?Math.abs(n.vy)*.25:0)):n.y=o,n.stateTimer<=0&&(n.state="running-to-bike",n.stateTimer=1,n.speed=0);return}if(n.state==="running-to-bike"){n.stateTimer-=a,n.x=ft(n.x,n.crashX,4,a),n.z=ft(n.z,n.crashZ,4,a),n.y=nt(r,n.z),n.lean=Math.sin(n.stateTimer*15)*.14,n.stateTimer<=0&&(n.state="riding",n.invulnTimer=2,n.speed=n.maxSpeed*.35,n.lean=0,n.aiCooldown=1.2);return}const l=n.z-s.z;let h=1.02;l>900?h=.82:l<-1800?h=1.28:l<-220&&(h=1.12);const f=Math.max(s.speed*h,n.maxSpeed*.72);n.speed<f?n.speed=Math.min(f,n.speed+n.accel*a):n.speed=Math.max(f,n.speed-n.accel*1.1*a),n.z+=n.speed*a,n.y=nt(r,n.z);const d=n.x>=s.x?.28:-.28,c=q(s.x+d,-.82,.82);n.targetX=this.chooseSafeTargetX(t,r,n,c);const p=n.targetX-n.x,u=n.handling*.78;n.x=q(n.x+q(p*3.2,-u,u)*a,-pt,pt);const g=r.findSegment(n.z),x=q(p*1.8-g.curve*.05,-.95,.95);n.lean=ft(n.lean,x,8,a);const b=s.state!=="crashing"&&s.state!=="running-to-bike"&&s.state!=="busted"&&s.state!=="finished"&&!t.finished;if(n.state==="winding-up")n.windupTimer-=a,n.windupTimer<=0&&(n.state="attacking",n.attack={type:"weapon",side:n.windupSide,timer:0,duration:X.bat.duration,hitApplied:!1},Math.abs(l)<900&&it(t,"weapon-swing",.55));else if(n.state==="attacking"&&n.attack)n.attack.timer+=a,!n.attack.hitApplied&&n.attack.timer>=n.attack.duration*.42&&(n.attack.hitApplied=!0,this.applyCopHitOnPlayer(t,r,e,n,i)),n.attack.timer>=n.attack.duration&&(n.attack=null,n.state="riding",n.aiCooldown=1.5);else if(n.state==="riding"&&b&&n.aiCooldown<=0){const y=Math.abs(n.z-s.z),k=Math.abs(n.x-s.x);y<310&&k<.58&&(n.state="winding-up",n.windupTimer=.5,n.windupSide=s.x>=n.x?"right":"left",n.windupType="weapon")}}applyCopHitOnPlayer(t,r,e,n,i){const a=e.data;if(a.state==="crashing"||a.state==="running-to-bike"||a.state==="busted"||a.state==="finished"||a.invulnTimer>0)return;const s=nt(r,a.z);if(a.y>s+160)return;const o=n.windupSide==="right"?1:-1,l=a.x-n.x,h=Math.abs(a.z-n.z),f=o>0&&l>=-.1&&l<=X.bat.range+.12||o<0&&l<=.1&&l>=-.59;if(h>300||!f)return;const d=22*e.getDamageMultiplier();a.stamina=Math.max(0,a.stamina-d),a.bikeHp=Math.max(0,a.bikeHp-10),a.x=q(a.x+o*.3,-pt,pt),a.lean=o*.9,t.cameraShake=Math.min(12,Math.max(t.cameraShake,6.2)),i.spawn(t,a.x,a.y+48,a.z,"hit",8,"#ff4d4d"),it(t,"bat-hit",.92),i.addFloatingText(t,"CLUBBED!",.5,.42,"#ff5c5c",1.15),a.stamina<=0&&(e.triggerCrash(t,i,"CLUBBED DOWN!"),a.stamina=Math.max(a.stamina,62))}}const pe=1120,Ft=[{bg:"#161b33",border:"#ff5d73",title:"ROAD RASH",sub:"FULL THROTTLE"},{bg:"#1b3a4b",border:"#ffd166",title:"NITRO 98",sub:"OCTANE BOOST"},{bg:"#2b193d",border:"#06d6a0",title:"COAST GP",sub:"NO MERCY"},{bg:"#3d1e1e",border:"#ff9f1c",title:"BIKER JAM",sub:"SINCE 1991"},{bg:"#102542",border:"#3a86ff",title:"SPEEDWAY",sub:"HIGHWAY KING"}];function st(m,t,r){const e=m.length,i=(Math.floor(r/t)%e+e)%e;return m[i]}class fe{ctx;width;height;skyOffset=0;farHillOffset=0;cityOffset=0;hillOffset=0;stars=[];buildings=[];time=0;constructor(t,r,e){this.ctx=t,this.width=r,this.height=e,this.initBackdropData()}resize(t,r){this.width=Math.max(1,t),this.height=Math.max(1,r)}initBackdropData(){this.stars=[],this.buildings=[];let t=918273;const r=()=>(t=t*1664525+1013904223>>>0,t/4294967296);for(let n=0;n<95;n++)this.stars.push({x:r(),y:r()*.48,r:.7+r()*1.9,phase:r()*Math.PI*2});let e=0;for(;e<1;){const n=.024+r()*.036,i=Math.sin(e*Math.PI*4)*.35+.65,a=(.3+r()*.7)*i;this.buildings.push({x:e,w:n,h:a,winRows:4+Math.floor(r()*8),winCols:2+Math.floor(r()*3),seed:Math.floor(r()*1e4)}),e+=n+r()*.012}}project(t,r,e,n,i,a){t.camera.x=t.world.x-r,t.camera.y=t.world.y-e,t.camera.z=t.world.z-n;const s=Math.max(1,t.camera.z);t.screen.scale=i/s,t.screen.x=Math.round(this.width/2+t.screen.scale*t.camera.x*(this.width/2)),t.screen.y=Math.round(this.height/2-t.screen.scale*t.camera.y*(this.height/2)),t.screen.w=Math.round(t.screen.scale*a*(this.width/2))}render(t){const{ctx:r,width:e,height:n}=this,{track:i,segments:a,segmentLength:s,player:o}=t;if(this.time=t.raceTime||performance.now()*.001,!a||a.length===0)return;const l=st(a,s,o.z),h=(o.z%s+s)%s/s,f=l.p1.world.y+(l.p2.world.y-l.p1.world.y)*h,d=Math.max(0,o.y-f),c=Math.max(0,Math.min(1,t.fovZoom||0)),p=Qt*(1-c*.18),u=Math.min(1.65,Math.abs(o.speed)/Math.max(1,o.maxSpeed));this.skyOffset+=l.curve*u*45e-5,this.farHillOffset+=l.curve*u*.0012,this.cityOffset+=l.curve*u*.0022,this.hillOffset+=l.curve*u*.0036;let g=0,x=0;if(t.cameraShake>.05){const L=Math.min(18,t.cameraShake*1.4);g+=(Math.random()-.5)*L*2,x+=(Math.random()-.5)*L*2}const b=Math.max(0,Math.min(1,t.offroadBump||0));b>.02&&(g+=(Math.random()-.5)*b*4.5,x+=Math.sin(this.time*54)*b*6.5+(Math.random()-.5)*b*5),c>.15&&(g+=(Math.random()-.5)*c*1.8,x+=(Math.random()-.5)*c*1.8),r.save(),r.translate(g,x);const y=o.z-pe,k=st(a,s,y),v=(y%s+s)%s/s,S=k.p1.world.y+(k.p2.world.y-k.p1.world.y)*v,C=o.x*J,I=_t+S+Math.min(360,d*.35),M=k.index,A=a.length,G=A*s;let F=n,W=0,Z=-(k.curve*v);const B=[],E=new Map,yt=It+8;for(let L=0;L<yt;L++){const O=(M+L)%A,w=a[O],ht=Math.floor((y+L*s)/G)*G;let K=w.p1.world.z+ht;for(;K-y<-s*2;)K+=G;for(;K-y>G-s*2;)K-=G;const dt=K+s,D=W,Pt=W+Z,Yt=w.p1.world.z,Vt=w.p2.world.z;if(w.p1.world.z=K,w.p2.world.z=dt,this.project(w.p1,C-D,I,y,p,J),this.project(w.p2,C-Pt,I,y,p,J),w.p1.world.z=Yt,w.p2.world.z=Vt,W+=Z,Z+=w.curve,w.clip=F,w.p1.camera.z<=p||w.p2.screen.y>=w.p1.screen.y||w.p2.screen.y>=F)continue;const jt=L/It,Zt=Math.min(1,Math.pow(jt,2.2)),Bt={seg:w,drawIdx:L,clip:F,p1x:w.p1.screen.x,p1y:w.p1.screen.y,p1w:w.p1.screen.w,p1s:w.p1.screen.scale,p2x:w.p2.screen.x,p2y:w.p2.screen.y,p2w:w.p2.screen.w,p2s:w.p2.screen.scale,fog:Zt,xOff1:D,xOff2:Pt,worldZBase:K};B.push(Bt),E.set(O,Bt),F=w.p1.screen.y}const xt=B.length>0?Math.min(F,B[B.length-1].p2y):n*.5,z=Math.round(Math.max(n*.28,Math.min(n*.52,xt)));this.drawSkyAndBackdrop(i,f,d,c,z);const vt=new Map;for(const L of t.traffic){const O=st(a,s,L.z);let w=vt.get(O.index);w||(w=[],vt.set(O.index,w)),w.push(L)}const St=new Map,At=L=>{const O=st(a,s,L.z);let w=St.get(O.index);w||(w=[],St.set(O.index,w)),w.push(L)};for(const L of t.rivals)At(L);for(const L of t.cops)At(L);const wt=new Map;for(const L of t.particles){const O=st(a,s,L.z);let w=wt.get(O.index);w||(w=[],wt.set(O.index,w)),w.push(L)}for(let L=B.length-1;L>=0;L--){const O=B[L];this.drawRoadSegment(i,O);for(const w of O.seg.props)(w.type==="oil"||w.type==="ramp")&&this.drawProp(i,O,w)}i.isNight&&o.state!=="busted"&&this.drawPlayerHeadlightBeam(o);for(let L=B.length-1;L>=0;L--){const O=B[L],w=O.seg;w.index===4?this.drawOverheadArch(O,"START",!0,t.countdown):w.index===a.length-9&&this.drawOverheadArch(O,"FINISH",!1,0);for(const D of w.props)D.type!=="oil"&&D.type!=="ramp"&&this.drawProp(i,O,D);const ht=vt.get(w.index);if(ht)for(const D of ht)this.drawTrafficVehicleOnSeg(i,O,D,s);const K=St.get(w.index);if(K)for(const D of K)this.drawRacerOnSeg(i,O,D,s,t.activeRivalId===D.id);const dt=wt.get(w.index);if(dt)for(const D of dt)this.drawParticleOnSeg(O,D,s)}const Rt=E.get(l.index),zt=Rt?Rt.p1y:n*.89;this.drawPlayerBike(i,o,l.curve,zt,d,c);const Lt=Math.max(t.speedLinesAlpha,c*.92);Lt>.02&&this.drawSpeedLines(Lt,c>.12),this.drawVignette(i.isNight,t.copWarning,c),this.drawFloatingTexts(t),r.restore()}drawSkyAndBackdrop(t,r,e,n,i){const{ctx:a,width:s,height:o}=this,l=Math.max(-24,Math.min(24,r*.003+e*.02)),h=Math.round(i+6),f=a.createLinearGradient(0,0,0,h+20);if(f.addColorStop(0,t.skyTop),f.addColorStop(.65,t.skyBottom),f.addColorStop(1,t.horizonColor),a.fillStyle=f,a.fillRect(-30,-30,s+60,h+60),t.isNight){for(const x of this.stars){const b=((x.x-this.skyOffset*.4)%1+1)%1,y=.52+.48*Math.sin(this.time*2.5+x.phase);a.fillStyle=`rgba(255, 250, 225, ${y.toFixed(2)})`,a.beginPath(),a.arc(b*s,x.y*(h*1.45),x.r,0,Math.PI*2),a.fill()}const p=s*(((.72-this.skyOffset*.25)%1+1)%1),u=Math.max(58,h*.34),g=a.createRadialGradient(p,u,8,p,u,118);g.addColorStop(0,"rgba(235, 245, 255, 0.95)"),g.addColorStop(.28,"rgba(180, 210, 255, 0.34)"),g.addColorStop(1,"rgba(120, 160, 255, 0)"),a.fillStyle=g,a.beginPath(),a.arc(p,u,118,0,Math.PI*2),a.fill(),a.fillStyle="#eef5ff",a.beginPath(),a.arc(p,u,32,0,Math.PI*2),a.fill(),a.fillStyle="rgba(180, 195, 220, 0.35)",a.beginPath(),a.arc(p-10,u-6,8,0,Math.PI*2),a.arc(p+11,u+7,6,0,Math.PI*2),a.fill()}else{const p=s*(((.56-this.skyOffset*.25)%1+1)%1),u=Math.max(66,h-(t.id==="sierra-nevada"?92:84)),g=a.createRadialGradient(p,u,12,p,u,165);g.addColorStop(0,"rgba(255, 250, 200, 0.95)"),g.addColorStop(.32,"rgba(255, 190, 95, 0.45)"),g.addColorStop(1,"rgba(255, 120, 60, 0)"),a.fillStyle=g,a.beginPath(),a.arc(p,u,165,0,Math.PI*2),a.fill();const x=a.createLinearGradient(p,u-52,p,u+52);x.addColorStop(0,"#fff7b0"),x.addColorStop(.55,"#ffb703"),x.addColorStop(1,"#fb5607"),a.fillStyle=x,a.beginPath(),a.arc(p,u,48,0,Math.PI*2),a.fill(),a.fillStyle=t.skyBottom;for(let b=0;b<4;b++){const y=u+14+b*9;a.globalAlpha=.22+b*.1,a.fillRect(p-54,y,108,2+b*.8)}a.globalAlpha=1,a.fillStyle="rgba(255, 245, 230, 0.28)";for(let b=0;b<7;b++){const y=this.time*.004*(b%2===0?1:.7),k=((b*.19+.06-this.skyOffset*.65+y)%1+1)%1*(s+260)-130,v=h*(.2+b%3*.16)+l*.15,S=85+b%3*42;a.beginPath(),a.ellipse(k,v,S,16,0,0,Math.PI*2),a.ellipse(k-S*.35,v+5,S*.55,12,0,0,Math.PI*2),a.ellipse(k+S*.35,v+4,S*.5,11,0,0,Math.PI*2),a.fill()}}const d=t.id==="pacific-coast"?"#355c7d":t.id==="sierra-nevada"?"#8c4b3b":"#161b3a";this.drawMountainLayer(h,this.farHillOffset,126+n*10,.82,d,3.1,1.3),this.drawCitySkyline(t,h+2);const c=t.id==="pacific-coast"?"#264653":t.id==="sierra-nevada"?"#5f3127":"#0e1328";this.drawMountainLayer(h+4,this.hillOffset,44,.85,c,5.4,2.7),t.id==="pacific-coast"&&(a.fillStyle="#1b6ca8",a.fillRect(-30,h-2,s+60,14),a.fillStyle="rgba(255, 220, 140, 0.32)",a.fillRect(-30,h,s+60,3)),a.fillStyle=t.grassDark,a.fillRect(-30,h+4,s+60,o-h+30)}drawCitySkyline(t,r){const{ctx:e,width:n}=this,i=t.isNight,a=t.id==="pacific-coast",s=i?128:a?96:68,o=i?"#0d1024":a?"#2c4257":"#693c33",l=i?.96:a?.85:.62;e.save(),e.globalAlpha=l;for(const h of this.buildings){const d=((h.x-this.cityOffset)%1+1)%1*(n+160)-80,c=Math.max(18,h.w*n),p=Math.max(18,h.h*s),u=r-p;if(e.fillStyle=o,e.fillRect(d,u,c,p+18),h.h>.72&&(e.fillRect(d+c*.48,u-12,2,12),i&&(e.fillStyle="#ff2e63",e.fillRect(d+c*.48-1,u-14,4,3))),i||a){const g=Math.max(3,c*.16),x=(c-g*2)/Math.max(1,h.winCols),b=Math.max(7,(p-8)/Math.max(1,h.winRows));for(let y=0;y<h.winRows;y++)for(let k=0;k<h.winCols;k++){const v=(h.seed+y*31+k*17)%11;(i?v>4:v>7)&&(e.fillStyle=i?v===10?"rgba(44, 243, 255, 0.78)":v===9?"rgba(255, 46, 136, 0.72)":"rgba(255, 224, 130, 0.7)":"rgba(255, 232, 175, 0.55)",e.fillRect(d+g+k*x,u+6+y*b,Math.max(2,x*.48),Math.max(2,b*.42)))}}}e.restore()}drawMountainLayer(t,r,e,n,i,a,s){const{ctx:o,width:l}=this;o.fillStyle=i,o.beginPath(),o.moveTo(-20,t+30);const h=18;for(let f=-20;f<=l+36;f+=h){const d=f/l+r,c=Math.sin(d*Math.PI*a)*.52+Math.sin(d*Math.PI*a*2.1+s)*.3+Math.sin(d*Math.PI*a*4.2+.8)*.18,p=Math.max(8,(c*.5+.55)*e*n);o.lineTo(f,t-p+18)}o.lineTo(l+40,t+30),o.closePath(),o.fill()}drawQuad(t,r,e,n,i,a,s,o,l){const h=this.ctx;h.fillStyle=l,h.beginPath(),h.moveTo(t,r),h.lineTo(e,n),h.lineTo(i,a),h.lineTo(s,o),h.closePath(),h.fill()}drawRoadSegment(t,r){const{ctx:e,width:n}=this,{seg:i,p1x:a,p1y:s,p1w:o,p2x:l,p2y:h,p2w:f,fog:d}=r,c=i.colorScheme==="light",p=i.colorScheme==="start",u=i.colorScheme==="finish",g=c?t.grassLight:t.grassDark,x=c?t.rumbleLight:t.rumbleDark,b=c?t.roadLight:t.roadDark,y=o*.115,k=f*.115;e.fillStyle=g,e.fillRect(-30,h,n+60,s-h+1),this.drawQuad(a-o-y,s,a-o,s,l-f,h,l-f-k,h,x),this.drawQuad(a+o,s,a+o+y,s,l+f+k,h,l+f,h,x),this.drawQuad(a-o,s,a+o,s,l+f,h,l-f,h,b);const v=Math.max(1,o*.025),S=Math.max(1,f*.025),C=t.isNight?"rgba(220, 235, 255, 0.72)":"rgba(255, 255, 255, 0.65)";if(this.drawQuad(a-o+v,s,a-o+v*2.4,s,l-f+S*2.4,h,l-f+S,h,C),this.drawQuad(a+o-v*2.4,s,a+o-v,s,l+f-S,h,l+f-S*2.4,h,C),p||u)for(let M=0;M<12;M++){const A=-1+2*M/12,G=-1+2*(M+1)/12,F=(M+i.index)%2===0;this.drawQuad(a+o*A,s,a+o*G,s,l+f*G,h,l+f*A,h,F?"#f8f9fa":"#1b1d21")}else if(c){const I=Math.max(1,o*.028),M=Math.max(1,f*.028);for(const A of[-.33,.33]){const G=a+o*A,F=l+f*A;this.drawQuad(G-I,s,G+I,s,F+M,h,F-M,h,t.laneColor)}}d>.04&&(e.save(),e.globalAlpha=d*.85,e.fillStyle=t.fogColor,e.fillRect(-30,h,n+60,s-h+1),e.restore())}drawPlayerHeadlightBeam(t){const{ctx:r,width:e,height:n}=this,i=e*.5+t.lean*24,a=n*.88,s=r.createRadialGradient(i,a-20,10,i,n*.62,e*.34);s.addColorStop(0,"rgba(255, 250, 200, 0.22)"),s.addColorStop(.5,"rgba(255, 240, 175, 0.08)"),s.addColorStop(1,"rgba(255, 240, 175, 0)"),r.fillStyle=s,r.beginPath(),r.moveTo(i-28,a),r.lineTo(i-e*.24,n*.54),r.lineTo(i+e*.24,n*.54),r.lineTo(i+28,a),r.closePath(),r.fill()}drawOverheadArch(t,r,e,n){const{ctx:i}=this,a=t.p1w;if(a<24||t.p1y>t.clip+40)return;const s=Math.max(4,a*.09),o=Math.max(20,a*.88),l=Math.max(10,a*.26),h=t.p1x-a*1.12,f=t.p1x+a*1.12,d=t.p1y-o;i.save(),i.beginPath(),i.rect(-30,-30,this.width+60,t.clip+30),i.clip(),i.fillStyle="#3c414d",i.fillRect(h-s/2,d,s,o),i.fillRect(f-s/2,d,s,o),i.fillStyle="#d62828";for(let u=0;u<4;u++){const g=d+u*o/4;i.fillRect(h-s/2,g,s,o/10),i.fillRect(f-s/2,g,s,o/10)}i.fillStyle="#181b22",i.fillRect(h,d,f-h,l),i.strokeStyle=e?"#ffd166":"#06d6a0",i.lineWidth=Math.max(1.5,a*.015),i.strokeRect(h,d,f-h,l);const c=Math.max(3,l*.25);for(let u=0;u<4;u++)for(let g=0;g<3;g++)i.fillStyle=(u+g)%2===0?"#ffffff":"#111111",i.fillRect(h+g*c,d+u*c,c,c),i.fillRect(f-(g+1)*c,d+u*c,c,c);const p=Math.max(8,Math.round(l*.56));if(i.font=`900 ${p}px Impact, "Arial Black", sans-serif`,i.textAlign="center",i.textBaseline="middle",i.fillStyle=e?"#ffd166":"#f8f9fa",i.fillText(r,t.p1x,d+l*.52),e&&a>55){const u=Math.max(3,l*.14),g=n>2?["#ff3b30","#444","#444"]:n>1?["#ff3b30","#ff9f0a","#444"]:n>0?["#ff3b30","#ff9f0a","#ff3b30"]:["#34c759","#34c759","#34c759"];for(let x=0;x<3;x++){const b=t.p1x+(x-1)*u*3.1,y=d+l+u*1.4;i.fillStyle="#111",i.beginPath(),i.arc(b,y,u*1.35,0,Math.PI*2),i.fill(),i.fillStyle=g[x],i.beginPath(),i.arc(b,y,u,0,Math.PI*2),i.fill()}}i.restore()}drawProp(t,r,e){const{ctx:n}=this,i=r.p1x+e.offset*r.p1w,a=r.p1y,s=r.p1w*.18*e.scale;if(!(s<1.2||i<-s*4||i>this.width+s*4)&&!(e.type!=="oil"&&e.type!=="ramp"&&a>r.clip+s*5)){switch(n.save(),e.type!=="oil"&&e.type!=="ramp"&&(n.beginPath(),n.rect(-40,-40,this.width+80,r.clip+40),n.clip()),n.globalAlpha=Math.max(.18,1-r.fog*.8),e.type){case"palm":this.drawPalm(i,a,s,e.offset>0?-1:1);break;case"pine":this.drawPine(i,a,s,t.isNight);break;case"cactus":this.drawCactus(i,a,s,e.variant);break;case"rock":this.drawRock(i,a,s,t.id==="sierra-nevada");break;case"lamp":this.drawLamp(i,a,s,e.offset>0?-1:1,t.isNight);break;case"billboard":this.drawBillboard(i,a,s,e.variant,t.isNight);break;case"sign":this.drawSign(i,a,s,e.variant);break;case"crowd":this.drawCrowd(i,a,s,e.variant);break;case"oil":this.drawOilSlick(i,a,r.p1w*.24*e.scale);break;case"ramp":this.drawRamp(i,a,r.p1w*.28*e.scale);break}n.restore()}}drawPalm(t,r,e,n){const i=this.ctx,a=e*4.5,s=Math.sin(this.time*1.8+t*.02)*e*.14,o=t+n*e*.6+s,l=r-a;i.strokeStyle="#6c4f3d",i.lineWidth=Math.max(2,e*.34),i.lineCap="round",i.beginPath(),i.moveTo(t,r),i.quadraticCurveTo(t+n*e*.18,r-a*.55,o,l),i.stroke();const h=7;for(let f=0;f<h;f++){const d=f/h*Math.PI*2+.3,c=o+Math.cos(d)*e*2.1,p=l+Math.sin(d)*e*.9+e*.45;i.strokeStyle=f%2===0?"#2a9d8f":"#3a7d44",i.lineWidth=Math.max(1.5,e*.22),i.beginPath(),i.moveTo(o,l),i.quadraticCurveTo(o+Math.cos(d)*e*1.1,l-e*.45,c,p),i.stroke()}}drawPine(t,r,e,n){const i=this.ctx;i.fillStyle="#4a3222",i.fillRect(t-e*.18,r-e*.9,e*.36,e*.9);const a=[{yb:.7,yt:2.3,w:1.45,c:n?"#113026":"#1b4332"},{yb:1.7,yt:3.3,w:1.15,c:n?"#174032":"#2d6a4f"},{yb:2.6,yt:4.3,w:.85,c:n?"#1e523f":"#40916c"}];for(const s of a)i.fillStyle=s.c,i.beginPath(),i.moveTo(t,r-e*s.yt),i.lineTo(t-e*s.w,r-e*s.yb),i.lineTo(t+e*s.w,r-e*s.yb),i.closePath(),i.fill()}drawCactus(t,r,e,n){const i=this.ctx,a=e*(2.6+n%2*.5);i.strokeStyle="#3f7a44",i.lineCap="round",i.lineWidth=Math.max(2,e*.44),i.beginPath(),i.moveTo(t,r),i.lineTo(t,r-a),i.stroke(),i.lineWidth=Math.max(1.5,e*.3),i.beginPath(),i.moveTo(t,r-a*.45),i.lineTo(t-e*.72,r-a*.45),i.lineTo(t-e*.72,r-a*.82),i.stroke(),n!==1&&(i.beginPath(),i.moveTo(t,r-a*.58),i.lineTo(t+e*.68,r-a*.58),i.lineTo(t+e*.68,r-a*.92),i.stroke())}drawRock(t,r,e,n){const i=this.ctx;i.fillStyle=n?"#9e5a43":"#6c757d",i.beginPath(),i.moveTo(t-e*1.1,r),i.lineTo(t-e*.65,r-e*1),i.lineTo(t+e*.2,r-e*1.2),i.lineTo(t+e*1,r-e*.55),i.lineTo(t+e*1.15,r),i.closePath(),i.fill(),i.fillStyle=n?"#6e3828":"#495057",i.beginPath(),i.moveTo(t+e*.2,r-e*1.2),i.lineTo(t+e*1,r-e*.55),i.lineTo(t+e*1.15,r),i.lineTo(t+e*.05,r),i.closePath(),i.fill()}drawLamp(t,r,e,n,i){const a=this.ctx,s=e*4.4,o=t+n*e*1.25,l=r-s;if(a.strokeStyle="#495057",a.lineWidth=Math.max(1.5,e*.16),a.beginPath(),a.moveTo(t,r),a.lineTo(t,l+e*.3),a.quadraticCurveTo(t,l-e*.2,o,l),a.stroke(),a.fillStyle="#222",a.fillRect(o-e*.25,l-e*.08,e*.5,e*.18),i){const h=a.createLinearGradient(o,l,o,r);h.addColorStop(0,"rgba(255, 224, 130, 0.36)"),h.addColorStop(1,"rgba(255, 224, 130, 0)"),a.fillStyle=h,a.beginPath(),a.moveTo(o-e*.2,l+e*.08),a.lineTo(o+e*.2,l+e*.08),a.lineTo(o+e*2.1,r),a.lineTo(o-e*2.1,r),a.closePath(),a.fill();const f=a.createRadialGradient(o,l+e*.1,1,o,l+e*.1,e*1.2);f.addColorStop(0,"rgba(255, 250, 210, 0.95)"),f.addColorStop(.4,"rgba(255, 210, 100, 0.35)"),f.addColorStop(1,"rgba(255, 210, 100, 0)"),a.fillStyle=f,a.beginPath(),a.arc(o,l+e*.1,e*1.2,0,Math.PI*2),a.fill()}}drawBillboard(t,r,e,n,i){const a=this.ctx,s=Ft[n%Ft.length],o=e*3.8,l=e*1.75,h=t-o/2,f=r-e*3.6;a.fillStyle="#333942",a.fillRect(h+o*.18,f+l,Math.max(2,e*.22),e*1.85),a.fillRect(h+o*.78,f+l,Math.max(2,e*.22),e*1.85),a.fillStyle=s.bg,a.fillRect(h,f,o,l),i&&(a.shadowColor=s.border,a.shadowBlur=Math.min(14,e*.5)),a.strokeStyle=s.border,a.lineWidth=Math.max(1.5,e*.14),a.strokeRect(h,f,o,l),a.shadowBlur=0,o>24&&(a.fillStyle="#ffffff",a.font=`900 ${Math.max(6,Math.round(l*.36))}px Impact, "Arial Black", sans-serif`,a.textAlign="center",a.textBaseline="middle",a.fillText(s.title,t,f+l*.4),a.fillStyle=s.border,a.font=`700 ${Math.max(5,Math.round(l*.2))}px Arial, sans-serif`,a.fillText(s.sub,t,f+l*.74))}drawSign(t,r,e,n){const i=this.ctx;i.fillStyle="#555",i.fillRect(t-e*.09,r-e*2.1,Math.max(1.5,e*.18),e*2.1);const a=e*.72,s=r-e*2.3;if(i.fillStyle="#ffd166",i.strokeStyle="#111",i.lineWidth=Math.max(1,e*.08),i.beginPath(),i.moveTo(t,s-a),i.lineTo(t+a,s),i.lineTo(t,s+a),i.lineTo(t-a,s),i.closePath(),i.fill(),i.stroke(),a>5){const o=n===2?-1:1;i.strokeStyle="#111",i.lineWidth=Math.max(1.2,a*.16),i.beginPath(),i.moveTo(t-o*a*.25,s+a*.3),i.lineTo(t-o*a*.25,s-a*.15),i.lineTo(t+o*a*.32,s-a*.15),i.stroke()}}drawCrowd(t,r,e,n){const i=this.ctx,a=["#e63946","#457b9d","#ffb703","#2a9d8f","#f72585"];for(let s=-2;s<=2;s++){const o=t+s*e*.62,l=Math.abs(Math.sin(this.time*6+s*1.4+n))*e*.2,h=r-l;i.fillStyle="#222831",i.fillRect(o-e*.16,h-e*.6,e*.32,e*.6),i.fillStyle=a[Math.abs(s+n)%a.length],i.fillRect(o-e*.22,h-e*1.15,e*.44,e*.6),i.fillStyle="#f1c27d",i.beginPath(),i.arc(o,h-e*1.38,e*.19,0,Math.PI*2),i.fill(),i.strokeStyle=a[Math.abs(s+n)%a.length],i.lineWidth=Math.max(1,e*.12),i.beginPath(),i.moveTo(o-e*.18,h-e*1.05),i.lineTo(o-e*.38,h-e*1.5-l*.5),i.moveTo(o+e*.18,h-e*1.05),i.lineTo(o+e*.38,h-e*1.45-l*.5),i.stroke()}}drawOilSlick(t,r,e){const n=this.ctx;if(e<4)return;const i=e*.3;n.fillStyle="rgba(12, 12, 18, 0.88)",n.beginPath(),n.ellipse(t,r-i*.2,e*.65,i,0,0,Math.PI*2),n.fill(),n.fillStyle="rgba(90, 200, 250, 0.28)",n.beginPath(),n.ellipse(t-e*.18,r-i*.28,e*.24,i*.36,-.2,0,Math.PI*2),n.fill(),n.fillStyle="rgba(190, 80, 240, 0.22)",n.beginPath(),n.ellipse(t+e*.2,r-i*.12,e*.22,i*.28,.15,0,Math.PI*2),n.fill()}drawRamp(t,r,e){const n=this.ctx;if(e<6)return;const i=e*.42;n.fillStyle="#5c4b3a",n.beginPath(),n.moveTo(t-e*.55,r),n.lineTo(t+e*.55,r),n.lineTo(t+e*.48,r-i),n.lineTo(t-e*.48,r-i),n.closePath(),n.fill(),n.strokeStyle="#ffd166",n.lineWidth=Math.max(1.5,i*.22),n.beginPath(),n.moveTo(t-e*.46,r-i*.85),n.lineTo(t+e*.46,r-i*.85),n.stroke(),n.strokeStyle="#ff9f1c",n.lineWidth=Math.max(1.2,i*.12);for(let a=0;a<2;a++){const s=r-i*(.3+a*.28);n.beginPath(),n.moveTo(t-e*.22,s+i*.12),n.lineTo(t,s-i*.08),n.lineTo(t+e*.22,s+i*.12),n.stroke()}n.strokeStyle="#adb5bd",n.lineWidth=Math.max(1.5,e*.045),n.beginPath(),n.moveTo(t-e*.54,r),n.lineTo(t-e*.48,r-i),n.moveTo(t+e*.54,r),n.lineTo(t+e*.48,r-i),n.stroke()}drawTrafficVehicleOnSeg(t,r,e,n){const i=(e.z%n+n)%n/n,a=r.p1x+(r.p2x-r.p1x)*i,s=r.p1y+(r.p2y-r.p1y)*i,o=r.p1w+(r.p2w-r.p1w)*i,l=a+e.x*o,h=o*.34*(e.kind==="van"?1.15:e.kind==="pickup"?1.08:1);h<3||s>r.clip+h*1.4||(this.ctx.save(),this.ctx.beginPath(),this.ctx.rect(-30,-30,this.width+60,r.clip+30),this.ctx.clip(),this.ctx.globalAlpha=Math.max(.25,1-r.fog*.78),this.drawVehicleSprite(l,s,h,e,t.isNight),this.ctx.restore())}drawVehicleSprite(t,r,e,n,i){const a=this.ctx,s=n.kind==="van"?e*.96:n.kind==="pickup"?e*.8:n.kind==="sports"?e*.56:e*.68;a.fillStyle="rgba(0,0,0,0.42)",a.beginPath(),a.ellipse(t,r,e*.58,s*.14,0,0,Math.PI*2),a.fill(),a.fillStyle="#141416";const o=e*.18,l=s*.24;a.fillRect(t-e*.48,r-l*.85,o,l),a.fillRect(t+e*.48-o,r-l*.85,o,l);const h=r-s*.58;a.fillStyle=n.color,a.beginPath(),a.roundRect(t-e*.48,h,e*.96,s*.48,e*.08),a.fill();const f=n.kind==="van"?e*.86:n.kind==="sports"?e*.66:e*.74,d=n.kind==="van"?s*.45:s*.36,c=h-d+s*.05;a.fillStyle=n.color,a.beginPath(),a.roundRect(t-f/2,c,f,d,e*.08),a.fill(),a.fillStyle=n.oncoming?"#223b59":"#182436",a.beginPath(),a.roundRect(t-f*.42,c+d*.15,f*.84,d*.62,e*.04),a.fill(),a.fillStyle="rgba(200, 235, 255, 0.28)",a.fillRect(t-f*.36,c+d*.2,f*.28,d*.48),n.kind==="pickup"&&!n.oncoming&&(a.fillStyle="#22262c",a.fillRect(t-e*.4,h+s*.04,e*.8,s*.14)),a.fillStyle="#adb5bd",a.fillRect(t-e*.46,r-s*.2,e*.92,s*.08),a.fillStyle="#f8f9fa",a.fillRect(t-e*.11,r-s*.28,e*.22,s*.11);const p=h+s*.2,u=e*.16,g=s*.13;if(n.oncoming){if(i)for(const x of[-.34,.34]){const b=a.createRadialGradient(t+e*x,p+g/2,1,t+e*x,p+g/2,e*.45);b.addColorStop(0,"rgba(255, 250, 200, 0.95)"),b.addColorStop(1,"rgba(255, 250, 200, 0)"),a.fillStyle=b,a.beginPath(),a.arc(t+e*x,p+g/2,e*.45,0,Math.PI*2),a.fill()}a.fillStyle="#fff9c4",a.fillRect(t-e*.42,p,u,g),a.fillRect(t+e*.42-u,p,u,g),a.fillStyle="#1b1d21",a.fillRect(t-e*.2,p+g*.1,e*.4,g*.9)}else a.fillStyle="#ff2a2a",a.fillRect(t-e*.42,p,u,g),a.fillRect(t+e*.42-u,p,u,g),i&&(a.fillStyle="rgba(255, 40, 40, 0.35)",a.beginPath(),a.arc(t-e*.34,p+g/2,e*.22,0,Math.PI*2),a.arc(t+e*.34,p+g/2,e*.22,0,Math.PI*2),a.fill())}drawRacerOnSeg(t,r,e,n,i){const a=(e.z%n+n)%n/n,s=r.p1x+(r.p2x-r.p1x)*a,o=r.p1y+(r.p2y-r.p1y)*a,l=r.p1w+(r.p2w-r.p1w)*a,h=r.seg.p1.world.y+(r.seg.p2.world.y-r.seg.p1.world.y)*a,f=Math.max(0,e.y-h),d=s+e.x*l,c=Math.min(l*.175,this.height*.24),p=f*(l/J)*.85;if(c<3.5||o>r.clip+c*2.2)return;this.ctx.save(),this.ctx.beginPath(),this.ctx.rect(-30,-30,this.width+60,r.clip+30),this.ctx.clip(),this.ctx.globalAlpha=Math.max(.28,1-r.fog*.72),this.ctx.fillStyle="rgba(0,0,0,0.42)";const u=Math.max(.45,1-p/Math.max(40,c*4));if(this.ctx.beginPath(),this.ctx.ellipse(d,o,c*.56*u,c*.14*u,0,0,Math.PI*2),this.ctx.fill(),this.drawMotorcycleRider(d,o-p,c,e,t.isNight,!1),!e.isPlayer&&(i||c>30)&&e.state!=="crashing"&&e.state!=="busted"){const g=Math.max(26,c*.95),x=Math.max(4,c*.1),b=d-g/2,y=o-p-c*1.98;this.ctx.fillStyle="rgba(0,0,0,0.68)",this.ctx.fillRect(b-1,y-1,g+2,x+2);const k=Math.max(0,Math.min(1,e.stamina/Math.max(1,e.maxStamina)));this.ctx.fillStyle=e.isCop?"#3a86ff":k>.45?"#06d6a0":"#ff4d4f",this.ctx.fillRect(b,y,g*k,x)}this.ctx.restore()}drawPlayerBike(t,r,e,n,i,a){const{ctx:s,width:o,height:l}=this,h=Math.min(o,l)*.185,f=o*.5+r.lean*18,d=Math.min(l*.935,Math.max(l*.85,n)),c=Math.min(l*.28,Math.max(0,i*.24)),p=r.speed>5?Math.sin(this.time*48)*(1.3+a*1.4):0;s.save(),r.invulnTimer>0&&Math.floor(this.time*16)%2===0&&(s.globalAlpha=.5);const u=Math.max(.5,1-c/240);s.fillStyle="rgba(0, 0, 0, 0.48)",s.beginPath(),s.ellipse(f+e*2,d+2,h*.52*u,h*.14*u,0,0,Math.PI*2),s.fill();const g=(a>.08||r.speed>r.maxSpeed*.95&&r.nitro>0)&&r.state!=="crashing"&&r.state!=="running-to-bike";this.drawMotorcycleRider(f,d-c+p,h,r,t.isNight,g),s.restore()}drawMotorcycleRider(t,r,e,n,i,a){const s=this.ctx;if(n.state==="crashing"||n.state==="running-to-bike"){this.drawCrashSequence(t,r,e,n);return}s.save(),s.translate(t,r);const o=Math.max(-.44,Math.min(.44,n.lean*.35));if(s.rotate(o),a){const k=e*(.58+Math.random()*.44);for(const v of[-.22,.22]){const S=s.createLinearGradient(e*v,-e*.2,e*v,e*.14+k);S.addColorStop(0,"#ffffff"),S.addColorStop(.28,"#00e5ff"),S.addColorStop(.7,"#3a86ff"),S.addColorStop(1,"rgba(255, 85, 0, 0)"),s.fillStyle=S,s.beginPath(),s.moveTo(e*(v-.095),-e*.18),s.lineTo(e*(v+.095),-e*.18),s.lineTo(e*v,e*.14+k),s.closePath(),s.fill()}}const l=e*.34,h=e*.56;s.fillStyle="#141518",s.beginPath(),s.roundRect(-l/2,-h*.92,l,h,l*.35),s.fill();const f=n.z*.06%1;s.strokeStyle="#343a40",s.lineWidth=Math.max(1,e*.032);for(let k=0;k<4;k++){const v=-h*.82+(k+f)/4*(h*.78);s.beginPath(),s.moveTo(-l*.38,v),s.lineTo(l*.38,v-e*.03),s.stroke()}if(s.fillStyle="#6c757d",s.fillRect(-e*.29,-e*.42,e*.1,e*.26),s.fillRect(e*.19,-e*.42,e*.1,e*.26),s.fillStyle="#1b1d21",s.beginPath(),s.arc(-e*.24,-e*.18,e*.055,0,Math.PI*2),s.arc(e*.24,-e*.18,e*.055,0,Math.PI*2),s.fill(),n.isCop&&(s.fillStyle="#f8f9fa",s.strokeStyle="#111",s.lineWidth=Math.max(1,e*.02),s.beginPath(),s.roundRect(-e*.44,-e*.56,e*.24,e*.3,e*.04),s.roundRect(e*.2,-e*.56,e*.24,e*.3,e*.04),s.fill(),s.stroke()),s.fillStyle=n.isCop?"#181b22":n.bikeColor,s.beginPath(),s.moveTo(-e*.28,-e*.48),s.lineTo(-e*.22,-e*.84),s.lineTo(e*.22,-e*.84),s.lineTo(e*.28,-e*.48),s.closePath(),s.fill(),s.fillStyle=n.isCop?"#ffffff":"rgba(255,255,255,0.28)",s.fillRect(-e*.04,-e*.82,e*.08,e*.3),s.fillStyle="#ff2a2a",s.fillRect(-e*.19,-e*.72,e*.13,e*.09),s.fillRect(e*.06,-e*.72,e*.13,e*.09),(i||n.state==="attacking")&&(s.fillStyle="rgba(255, 45, 45, 0.35)",s.beginPath(),s.arc(0,-e*.67,e*.24,0,Math.PI*2),s.fill()),n.isCop){const k=Math.floor(this.time*10)%2===0;s.fillStyle="#111",s.fillRect(-e*.36,-e*1.12,e*.72,e*.12),s.fillStyle=k?"#ff2a2a":"#551111",s.fillRect(-e*.33,-e*1.1,e*.3,e*.08),s.fillStyle=k?"#112255":"#00a6ff",s.fillRect(e*.03,-e*1.1,e*.3,e*.08);const v=k?-e*.2:e*.2,S=s.createRadialGradient(v,-e*1.06,1,v,-e*1.06,e*.62);S.addColorStop(0,k?"rgba(255,50,50,0.8)":"rgba(0,180,255,0.8)"),S.addColorStop(1,"rgba(0,0,0,0)"),s.fillStyle=S,s.beginPath(),s.arc(v,-e*1.06,e*.62,0,Math.PI*2),s.fill()}s.strokeStyle="#1f2329",s.lineWidth=Math.max(2,e*.065),s.beginPath(),s.moveTo(-e*.44,-e*.94),s.lineTo(e*.44,-e*.94),s.stroke();const d=n.state==="attacking"&&n.attack?.type==="kick",c=n.attack?.side==="left"?-1:1,p=d&&n.attack?Math.sin(Math.min(1,n.attack.timer/Math.max(.01,n.attack.duration))*Math.PI):0;s.strokeStyle="#1e2430",s.lineWidth=Math.max(2,e*.14),s.lineCap="round";for(const k of[-1,1])if(d&&c===k){const v=k*e*(.48+.72*p),S=-e*(.56+.14*p);p>.25&&(s.save(),s.strokeStyle="rgba(255, 224, 102, 0.55)",s.lineWidth=Math.max(2,e*.08),s.beginPath(),s.moveTo(k*e*.36,-e*.5),s.lineTo(v,S),s.stroke(),s.restore()),s.strokeStyle="#1e2430",s.lineWidth=Math.max(2,e*.14),s.beginPath(),s.moveTo(k*e*.18,-e*.85),s.lineTo(v,S),s.stroke(),s.fillStyle="#111",s.beginPath(),s.arc(v+k*e*.04,S,e*.1,0,Math.PI*2),s.fill()}else s.beginPath(),s.moveTo(k*e*.18,-e*.85),s.lineTo(k*e*.34,-e*.35),s.stroke();s.fillStyle=n.isCop?"#1d2d44":n.jacketColor,s.beginPath(),s.moveTo(-e*.25,-e*.78),s.lineTo(-e*.33,-e*1.24),s.lineTo(e*.33,-e*1.24),s.lineTo(e*.25,-e*.78),s.closePath(),s.fill(),s.fillStyle=n.isCop?"#ffd166":"rgba(255,255,255,0.22)",s.fillRect(-e*.055,-e*1.23,e*.11,e*.42);const u=n.state==="winding-up",g=n.state==="attacking"&&n.attack?.type==="punch",x=n.state==="attacking"&&n.attack?.type==="weapon",b=n.attack?n.attack.side==="left"?-1:1:n.windupSide==="left"?-1:1,y=n.attack?Math.min(1,n.attack.timer/Math.max(.01,n.attack.duration)):0;if(u){const k=.55+.45*Math.sin(this.time*24);s.strokeStyle=`rgba(255, 190, 11, ${k.toFixed(2)})`,s.lineWidth=Math.max(2,e*.065),s.beginPath(),s.arc(b*e*.58,-e*1.34,e*(.28+k*.14),0,Math.PI*2),s.stroke()}for(const k of[-1,1]){const v=g&&b===k||x&&b===k||u&&b===k;let S=k*e*.39,C=-e*.94;if(v&&u)S=k*e*.6,C=-e*1.4;else if(v&&g){const I=Math.sin(y*Math.PI);S=k*e*(.42+.78*I),C=-e*1.15}else if(v&&x){const I=Math.sin(y*Math.PI);S=k*e*(.44+.64*I),C=-e*(1.36-.36*y)}s.strokeStyle=n.isCop?"#1d2d44":n.jacketColor,s.lineWidth=Math.max(2,e*.125),s.beginPath(),s.moveTo(k*e*.28,-e*1.2),s.lineTo(S,C),s.stroke(),s.fillStyle="#141518",s.beginPath(),s.arc(S,C,e*(v&&g?.11:.072),0,Math.PI*2),s.fill(),v&&n.weapon!=="none"&&(x||u)&&this.drawWeapon(S,C,e,n.weapon,k,u?-.9:y)}n.weapon!=="none"&&!x&&!u&&this.drawWeapon(e*.28,-e*1.04,e*.74,n.weapon,1,-.45),s.fillStyle=n.isCop?"#f8f9fa":n.helmetColor,s.beginPath(),s.arc(0,-e*1.44,e*.23,0,Math.PI*2),s.fill(),s.beginPath(),s.arc(0,-e*1.48,e*.2,Math.PI*1.15,Math.PI*1.85),s.lineWidth=Math.max(1.5,e*.05),s.strokeStyle=n.isCop?"#111":"rgba(255,255,255,0.45)",s.stroke(),s.restore()}drawWeapon(t,r,e,n,i,a){const s=this.ctx;s.save(),s.translate(t,r);const o=a<0?i*-.52:i*(-1.15+a*2.55);s.rotate(o),a>.15&&a<.85&&(s.save(),s.strokeStyle=n==="bat"?"rgba(255, 224, 150, 0.5)":n==="chain"?"rgba(200, 235, 255, 0.55)":"rgba(255, 90, 90, 0.52)",s.lineWidth=Math.max(2,e*.1),s.beginPath(),s.arc(0,0,e*.68,-Math.PI*.65,-Math.PI*.35),s.stroke(),s.restore()),n==="bat"?(s.fillStyle="#c88d55",s.beginPath(),s.moveTo(-e*.04,0),s.lineTo(e*.04,0),s.lineTo(e*.11,-e*.78),s.quadraticCurveTo(0,-e*.85,-e*.11,-e*.78),s.closePath(),s.fill(),s.fillStyle="rgba(255, 240, 200, 0.35)",s.fillRect(-e*.03,-e*.76,e*.035,e*.54),s.strokeStyle="#5c3c1e",s.lineWidth=Math.max(1,e*.02),s.stroke(),s.fillStyle="#1b1d21",s.fillRect(-e*.045,-e*.24,e*.09,e*.24),s.beginPath(),s.arc(0,.02*e,e*.058,0,Math.PI*2),s.fill()):n==="chain"?(s.strokeStyle="#adb5bd",s.lineWidth=Math.max(2,e*.068),s.setLineDash([e*.095,e*.048]),s.beginPath(),s.moveTo(0,0),s.quadraticCurveTo(i*e*.28,-e*.48,i*e*.1,-e*.94),s.stroke(),s.setLineDash([]),s.strokeStyle="#eef4ff",s.lineWidth=Math.max(1,e*.022),s.setLineDash([e*.06,e*.083]),s.beginPath(),s.moveTo(0,0),s.quadraticCurveTo(i*e*.28,-e*.48,i*e*.1,-e*.94),s.stroke(),s.setLineDash([]),s.fillStyle="#495057",s.strokeStyle="#dee2e6",s.lineWidth=Math.max(1,e*.02),s.beginPath(),s.arc(i*e*.1,-e*.94,e*.095,0,Math.PI*2),s.fill(),s.stroke()):n==="crowbar"&&(s.strokeStyle="#d62828",s.lineWidth=Math.max(2.2,e*.072),s.lineCap="round",s.beginPath(),s.moveTo(0,0),s.lineTo(0,-e*.8),s.arc(i*e*.11,-e*.8,e*.11,Math.PI,0,i<0),s.stroke(),s.strokeStyle="#e9ecef",s.lineWidth=Math.max(1.5,e*.048),s.beginPath(),s.moveTo(i*e*.22,-e*.8),s.lineTo(i*e*.22,-e*.68),s.moveTo(0,.02*e),s.lineTo(0,-e*.09),s.stroke()),s.restore()}drawCrashSequence(t,r,e,n){const i=this.ctx;if(i.save(),i.translate(t,r),n.state==="crashing")i.save(),i.translate(-e*.25,-e*.18),i.rotate(-1.25+Math.sin(this.time*18)*.12),i.fillStyle=n.bikeColor,i.fillRect(-e*.22,-e*.42,e*.44,e*.6),i.fillStyle="#141518",i.beginPath(),i.arc(0,e*.2,e*.2,0,Math.PI*2),i.fill(),i.restore(),i.save(),i.translate(e*.36,-e*.55-Math.abs(Math.sin(this.time*11))*e*.38),i.rotate(this.time*9),i.fillStyle=n.jacketColor,i.fillRect(-e*.16,-e*.24,e*.32,e*.48),i.fillStyle=n.helmetColor,i.beginPath(),i.arc(0,-e*.34,e*.16,0,Math.PI*2),i.fill(),i.restore();else{const a=Math.abs(Math.sin(this.time*16))*e*.14,s=Math.sin(this.time*16)*e*.22;i.fillStyle="#141518",i.fillRect(-e*.13,-e*.44,e*.26,e*.44),i.fillStyle=n.bikeColor,i.fillRect(-e*.2,-e*.68,e*.4,e*.28),i.translate(e*.52,-a),i.strokeStyle="#1e2430",i.lineWidth=Math.max(2,e*.11),i.beginPath(),i.moveTo(0,-e*.55),i.lineTo(-s,-e*.06),i.moveTo(0,-e*.55),i.lineTo(s,-e*.06),i.stroke(),i.fillStyle=n.jacketColor,i.fillRect(-e*.18,-e*.98,e*.36,e*.46),i.fillStyle=n.helmetColor,i.beginPath(),i.arc(0,-e*1.15,e*.17,0,Math.PI*2),i.fill()}i.restore()}drawParticleOnSeg(t,r,e){const n=(r.z%e+e)%e/e,i=t.p1x+(t.p2x-t.p1x)*n,a=t.p1y+(t.p2y-t.p1y)*n,s=t.p1w+(t.p2w-t.p1w)*n,o=t.p1s+(t.p2s-t.p1s)*n,l=t.seg.p1.world.y+(t.seg.p2.world.y-t.seg.p1.world.y)*n,h=Math.max(-40,r.y-l),f=i+r.x*s,d=a-h*o*(this.height/2),c=Math.max(1.8,Math.min(30,r.size*o*1150)),p=Math.max(0,Math.min(1,r.life/Math.max(.01,r.maxLife))),u=this.ctx;if(u.save(),u.globalAlpha=p,r.kind==="hit"){u.fillStyle=r.color,u.beginPath();for(let g=0;g<8;g++){const x=g/8*Math.PI*2,b=g%2===0?c*2.2:c*.85,y=f+Math.cos(x)*b,k=d+Math.sin(x)*b;g===0?u.moveTo(y,k):u.lineTo(y,k)}u.closePath(),u.fill()}else r.kind==="spark"?(u.strokeStyle=r.color,u.lineWidth=Math.max(1.5,c*.65),u.beginPath(),u.moveTo(f,d),u.lineTo(f-r.vx*12,d+r.vy*.035),u.stroke()):(u.fillStyle=r.color,u.beginPath(),u.arc(f,d,c,0,Math.PI*2),u.fill());u.restore()}drawSpeedLines(t,r){const{ctx:e,width:n,height:i}=this,a=n/2,s=i*.48;e.save(),e.strokeStyle=r?`rgba(110, 235, 255, ${Math.min(.6,t*.55).toFixed(2)})`:`rgba(255, 255, 255, ${Math.min(.45,t*.45).toFixed(2)})`,e.lineWidth=r?2.6:2;const o=r?28:20;for(let l=0;l<o;l++){const h=l/o*Math.PI*2+Math.sin(this.time*14+l)*.04,f=Math.max(n,i)*(.34+(this.time*(r?9:6)+l*.37)%.18),d=Math.max(n,i)*.74;e.beginPath(),e.moveTo(a+Math.cos(h)*f,s+Math.sin(h)*f),e.lineTo(a+Math.cos(h)*d,s+Math.sin(h)*d),e.stroke()}e.restore()}drawVignette(t,r,e){const{ctx:n,width:i,height:a}=this,s=n.createRadialGradient(i/2,a/2,Math.min(i,a)*(.32-e*.05),i/2,a/2,Math.max(i,a)*.72);if(s.addColorStop(0,"rgba(0,0,0,0)"),s.addColorStop(1,e>.15?`rgba(0, 140, 255, ${(.18*e+(t?.35:.12)).toFixed(3)})`:t?"rgba(4,8,20,0.48)":"rgba(10,8,4,0.22)"),n.fillStyle=s,n.fillRect(0,0,i,a),r){const o=Math.max(0,Math.sin(this.time*14)),l=Math.floor(this.time*7)%2===0;n.fillStyle=l?`rgba(255, 30, 30, ${(.08*o).toFixed(3)})`:`rgba(0, 140, 255, ${(.08*o).toFixed(3)})`,n.fillRect(0,0,i,a)}}drawFloatingTexts(t){const{ctx:r,width:e,height:n}=this;for(const i of t.floatingTexts){const a=Math.max(0,Math.min(1,i.life/Math.max(.01,i.maxLife))),s=i.screenX>=0&&i.screenX<=1.5?i.screenX*e:i.screenX,o=i.screenY>=0&&i.screenY<=1.5?i.screenY*n:i.screenY;r.save(),r.globalAlpha=a;const l=Math.round(26*i.scale);r.font=`900 ${l}px Impact, "Arial Black", sans-serif`,r.textAlign="center",r.textBaseline="middle",r.lineWidth=5,r.strokeStyle="rgba(0,0,0,0.9)",r.strokeText(i.text,s,o),r.fillStyle=i.color,r.fillText(i.text,s,o),r.restore()}}}const ue=2600,ge=1,U=2.25,ut=new Map;function N(m,t,r){return m<t?t:m>r?r:m}function gt(m,t,r,e){return m+(t-m)*(1-Math.exp(-r*e))}function at(m,t,r){m.soundQueue.length<32&&m.soundQueue.push(r!==void 0?{type:t,intensity:r}:{type:t})}function rt(m,t){if(m.segments.length===0)return 0;const r=m.findSegment(t),e=r.index*m.segmentLength,n=N((t-e)/m.segmentLength,0,1);return r.p1.world.y+(r.p2.world.y-r.p1.world.y)*n}function me(m){return m.id==="pacific-coast"?.87:m.id==="sierra-nevada"?.95:1.02}function Nt(m){return m==="bat"?"bat-hit":m==="chain"?"chain-hit":m==="crowbar"?"weapon-hit":"punch"}class ct{data;constructor(t){this.data=t}static createPack(t,r){ut.clear();const e=me(t),n=1200,i=[-.62,.6,-.34,.34,-.06,.14,-.5,.48,-.22,.24,.02];return Et.map((a,s)=>{const o=i[s%i.length],l=Math.floor(s/2),h=n+200*(4+l*3+s%2),f=Math.max(9200,Math.min(15400,r.maxSpeed*a.speedFactor*e)),d={id:a.id,name:a.name,isPlayer:!1,isCop:!1,x:o,y:0,vy:0,z:h,speed:0,maxSpeed:f,accel:r.accel*(.85+s%5*.03),handling:2.1+(a.speedFactor-.9)*1.4,lean:0,gear:1,rpm:.16,stamina:100,maxStamina:100,bikeHp:100,nitro:0,weapon:a.weapon,state:"riding",stateTimer:0,invulnTimer:0,attack:null,windupTimer:0,windupSide:s%2===0?"right":"left",windupType:a.weapon!=="none"?"weapon":"punch",crashX:o,crashZ:h,bikeColor:a.bikeColor,jacketColor:a.jacketColor,helmetColor:a.helmetColor,aggression:a.aggression,targetX:o,aiCooldown:1.6+s*.3,finished:!1,finishTime:0,rank:Et.length-s,knockdowns:0};return new ct(d)})}static consumeRecentPlayerHit(t,r,e=2.4){const n=ut.get(t);return n!==void 0&&r-n<=e?(ut.delete(t),!0):!1}chooseSafeTargetX(t,r,e){const n=this.data;let i=N(e,-.82,.82);for(let s=0;s<r.vehicles.length;s++){const o=r.vehicles[s],l=o.z-n.z;if(l>0&&l<2200){const h=(o.width>2?o.width/J:o.width)*.5+.24;Math.abs(i-o.x)<h&&(i=o.x>0?N(o.x-h-.18,-.85,.85):N(o.x+h+.18,-.85,.85))}}const a=t.findSegment(n.z+t.segmentLength*2);for(let s=0;s<a.props.length;s++){const o=a.props[s];o.type==="oil"&&Math.abs(i-o.offset)<.35&&(i=o.offset>0?-.45:.45)}return N(i,-.88,.88)}update(t,r,e,n,i){const a=this.data,s=t.player;if(a.invulnTimer=Math.max(0,a.invulnTimer-i),a.aiCooldown=Math.max(0,a.aiCooldown-i),t.countdown>0){a.speed=0,a.y=rt(r,a.z),a.rpm=.2+Math.sin(t.raceTime*8+a.z)*.08;return}if(a.state==="finished"){a.speed*=Math.exp(-1.2*i),a.z=Math.min(t.trackLength+r.segmentLength*2,a.z+a.speed*i),a.y=rt(r,a.z);return}const o=rt(r,a.z);if(a.state==="crashing"){a.stateTimer-=i,a.speed*=Math.exp(-2.6*i),a.z=N(a.z+a.speed*i,0,t.trackLength-20),a.x=gt(a.x,a.crashX,2,i),a.lean=Math.sin(a.stateTimer*16)*1.1,a.y>o||a.vy>0?(a.vy-=ue*i,a.y+=a.vy*i,a.y<=o&&(a.y=o,a.vy=Math.abs(a.vy)>200?Math.abs(a.vy)*.25:0)):a.y=o,a.stateTimer<=0&&(a.state="running-to-bike",a.stateTimer=1,a.speed=0);return}if(a.state==="running-to-bike"){a.stateTimer-=i,a.x=gt(a.x,a.crashX,4,i),a.z=gt(a.z,a.crashZ,4,i),a.y=rt(r,a.z),a.lean=Math.sin(a.stateTimer*15)*.14,a.stateTimer<=0&&(a.state="riding",a.invulnTimer=2,a.speed=a.maxSpeed*.28,a.lean=0,a.aiCooldown=1.4);return}const l=a.z-s.z;let h=1;l>12500?h=.8:l>5500?h=.91:l<-1e4?h=1.18:l<-4e3&&(h=1.08);const f=Math.abs(a.x)>ge,d=a.maxSpeed*h*(f?.68:1);a.speed<d?a.speed=Math.min(d,a.speed+a.accel*i):a.speed=Math.max(d,a.speed-a.accel*1.1*i),a.z+=a.speed*i,a.y=rt(r,a.z);const c=s.state!=="crashing"&&s.state!=="running-to-bike"&&s.state!=="busted"&&s.state!=="finished"&&!t.finished;let p=a.targetX;if(Math.abs(l)<750&&a.aggression>.5&&c){const y=a.x>=s.x?.28:-.28;p=N(s.x+y,-.82,.82)}else Math.random()<i*.35&&(p=(Math.random()-.5)*1.38);a.targetX=this.chooseSafeTargetX(r,e,p);const u=a.targetX-a.x,g=a.handling*.76;a.x=N(a.x+N(u*3,-g,g)*i,-U,U);const x=r.findSegment(a.z),b=N(u*1.8-x.curve*.05,-.95,.95);if(a.lean=gt(a.lean,b,8,i),a.state==="riding"&&c&&a.aiCooldown<=0){const y=Math.abs(a.z-s.z),k=Math.abs(a.x-s.x);y<310&&k<.56&&(Math.random()<a.aggression?(a.state="winding-up",a.windupTimer=.46,a.windupSide=s.x>=a.x?"right":"left",a.windupType=a.weapon!=="none"?"weapon":Math.random()<.42?"kick":"punch"):a.aiCooldown=1.1)}!a.finished&&a.z>=t.trackLength&&(a.finished=!0,a.finishTime=t.raceTime,a.state="finished")}static awardKnockdown(t,r,e,n,i="KO!"){const a=r.data;a.knockdowns+=1,a.nitro=Math.min(100,a.nitro+18),e.state="crashing",e.stateTimer=1.5,e.attack=null,e.windupTimer=0,e.invulnTimer=0,e.crashX=N(e.x+(e.x>=0?.16:-.16),-2,2),e.crashZ=N(e.z+Math.min(e.speed*.08,340),0,t.trackLength-40),e.speed=Math.max(e.speed*.5,700),e.vy=320,e.stamina=Math.max(e.maxStamina*.65,e.stamina),t.hitStopTimer=Math.max(t.hitStopTimer,.05),t.chaosLevel=Math.min(100,t.chaosLevel+15),t.cameraShake=Math.min(14,Math.max(t.cameraShake,8.2));const s=T.koBonusPerKnockdown;at(t,"ko",1);const o=e.isCop?`COP ${i} +$${s}`:`${i} +$${s}`;n.addFloatingText(t,o,.5,.3,"#ffe066",1.3),t.bannerText=`${e.name.toUpperCase()} DOWN! +$${s}`,t.bannerColor="#ffe066",t.bannerTimer=1.45,n.spawn(t,e.x,e.y+55,e.z,"hit",14,"#ffe066"),n.spawn(t,e.x,e.y+45,e.z,"spark",12,"#ff6b35")}static resolveCombat(t,r,e,n,i,a){const s=r.data,o=[...e.map(d=>d.data),...n.units];if(s.attack){const d=s.attack;if(d.timer+=a,!d.hitApplied&&d.timer>=d.duration*.36){d.hitApplied=!0;const c=d.side==="right"?1:-1,p=X[s.weapon],u=d.type==="weapon"?p.range:d.type==="kick"?.46:.38,g=d.type==="weapon"?p.damage:d.type==="kick"?22:X.none.damage,x=d.type==="weapon"?p.knockback:d.type==="kick"?1.25:.58;for(let b=0;b<o.length;b++){const y=o[b];if(y.state==="crashing"||y.state==="running-to-bike"||y.state==="busted"||y.state==="finished"||y.invulnTimer>0)continue;const k=Math.abs(y.z-s.z),v=y.x-s.x,S=k<340,C=c>0&&v>=-.14&&v<=u+.14||c<0&&v<=.14&&v>=-(u+.14);if(!S||!C)continue;ut.set(y.id,t.raceTime);let I=!1;if((d.type==="punch"||y.state==="winding-up")&&y.weapon!=="none"&&s.weapon!==y.weapon&&(y.state==="winding-up"||Math.abs(v)<.35&&k<225)){const F=y.weapon;s.weapon=F,y.weapon="none",I=!0,at(t,"steal",1),i.spawn(t,y.x,y.y+65,y.z,"spark",12,"#ffe066");const W=X[F].name.toUpperCase();i.addFloatingText(t,`STOLE ${W}!`,.5,.32,"#ffe066",1.25),t.bannerText=`STOLE ${W}!`,t.bannerColor="#2cf3ff",t.bannerTimer=1.25}y.stamina=Math.max(0,y.stamina-g),y.x=N(y.x+c*x,-U,U),y.lean=c*1.15,y.windupTimer=0,y.aiCooldown=Math.max(y.aiCooldown,.9),y.state==="winding-up"&&(y.state="riding");const M=d.type==="weapon"||d.type==="kick";M&&(t.hitStopTimer=Math.max(t.hitStopTimer,.05)),t.chaosLevel=Math.min(100,t.chaosLevel+(M?8:5)),t.cameraShake=Math.min(13,Math.max(t.cameraShake,M?5.2:3));const A=N(.5+(y.x-s.x)*.25,.2,.8);if(i.spawn(t,y.x,y.y+52,y.z,"hit",M?10:7,d.type==="weapon"?p.color:"#ffd166"),!I){const F=d.type==="weapon"?s.weapon==="bat"?"CRACK!":s.weapon==="chain"?"CLANG!":"WHACK!":d.type==="kick"?"BOOT!":"POW!";i.addFloatingText(t,F,A,.4,d.type==="weapon"?"#ff9f1c":"#fff3b0",M?1.15:1)}const G=d.type==="weapon"?Nt(s.weapon):d.type==="kick"?"kick":"punch";at(t,G,.98),y.stamina<=0?this.awardKnockdown(t,r,y,i,"KO!"):Math.abs(y.x)>=U-.12&&this.awardKnockdown(t,r,y,i,"SLAM KO!");break}}d.timer>=d.duration&&(s.attack=null,s.state==="attacking"&&(s.state="riding"))}for(let d=0;d<e.length;d++){const c=e[d].data;if(!(c.state==="crashing"||c.state==="running-to-bike"||c.state==="busted"||c.state==="finished")){if(s.state!=="crashing"&&s.state!=="running-to-bike"&&Math.abs(c.z-s.z)<185&&Math.abs(c.x-s.x)<.27){const p=(c.x+s.x)*.5;i.spawnScrapeSparks(t,p,s.y+32,(c.z+s.z)*.5);const u=c.x>=s.x?1:-1;c.x=N(c.x+u*.45*a,-U,U),s.x=N(s.x-u*.32*a,-U,U)}if(c.state==="winding-up"){if(c.windupTimer-=a,c.windupTimer<=0){c.state="attacking";const p=c.windupType==="weapon"&&c.weapon!=="none"?X[c.weapon].duration:.32;c.attack={type:c.windupType,side:c.windupSide,timer:0,duration:p,hitApplied:!1},Math.abs(c.z-s.z)<900&&at(t,c.windupType==="weapon"?"weapon-swing":c.windupType,.5)}}else c.state==="attacking"&&c.attack&&(c.attack.timer+=a,!c.attack.hitApplied&&c.attack.timer>=c.attack.duration*.42&&(c.attack.hitApplied=!0,this.applyRivalHitOnPlayer(t,r,c,i)),c.attack.timer>=c.attack.duration&&(c.attack=null,c.state="riding",c.aiCooldown=N(2.8-c.aggression*1.5,1.05,2.8)))}}t.chaosLevel>0&&(t.chaosLevel=Math.max(0,t.chaosLevel-1.15*a));const l=[s,...e.map(d=>d.data)];l.sort((d,c)=>d.finished&&c.finished?d.finishTime-c.finishTime:d.finished?-1:c.finished?1:c.z-d.z);for(let d=0;d<l.length;d++)l[d].rank=d+1;let h=null,f=1/0;for(let d=0;d<o.length;d++){const c=o[d];if(c.state==="finished"||c.state==="busted")continue;const p=Math.abs(c.z-s.z),u=Math.abs(c.x-s.x);if(p<1450&&u<1.55){const g=p+u*450;g<f&&(f=g,h=c.id)}}if(t.activeRivalId=h,!t.finished&&!s.finished&&s.z>=t.trackLength){s.finished=!0,s.finishTime=t.raceTime,s.state="finished",t.finished=!0,at(t,"finish",1);const d=s.rank,c=d===1?"1ST!":d===2?"2ND!":d===3?"3RD!":`${d}TH`;t.bannerText=`FINISH! ${c}`,t.bannerColor=d<=3?"#ffe066":"#ffffff",t.bannerTimer=3.5,i.addFloatingText(t,`FINISHED ${c}`,.5,.36,"#ffe066",1.5)}!t.finished&&s.bikeHp<=0&&(t.finished=!0,s.state="crashing",s.speed=0,s.gear=1,s.rpm=.12,at(t,"crash",1),t.bannerText="BIKE WRECKED!",t.bannerColor="#ff3b30",t.bannerTimer=3.5,i.addFloatingText(t,"WRECKED!",.5,.38,"#ff3b30",1.5)),t.bannerTimer>0&&(t.bannerTimer=Math.max(0,t.bannerTimer-a),t.bannerTimer===0&&(t.bannerText=null)),t.cameraShake=Math.max(0,t.cameraShake-a*22)}static applyRivalHitOnPlayer(t,r,e,n){const i=r.data;if(i.state==="crashing"||i.state==="running-to-bike"||i.state==="busted"||i.state==="finished"||i.invulnTimer>0)return;const a=e.attack;if(!a)return;const s=a.side==="right"?1:-1,o=i.x-e.x,l=Math.abs(i.z-e.z),h=a.type==="weapon"&&e.weapon!=="none"?X[e.weapon].range:.38,f=s>0&&o>=-.1&&o<=h+.12||s<0&&o<=.1&&o>=-(h+.12);if(l>300||!f)return;const d=a.type==="weapon"&&e.weapon!=="none"?X[e.weapon].damage*.58:a.type==="kick"?14:11,c=d*r.getDamageMultiplier();i.stamina=Math.max(0,i.stamina-c),i.bikeHp=Math.max(0,i.bikeHp-d*.42),i.x=N(i.x+s*(a.type==="kick"?.42:.25),-U,U),i.lean=s*.9,t.cameraShake=Math.min(12,Math.max(t.cameraShake,5.5)),n.spawn(t,i.x,i.y+48,i.z,"hit",8,"#ff4d4d");const p=a.type==="weapon"?Nt(e.weapon):a.type==="kick"?"kick":"punch";at(t,p,.92),n.addFloatingText(t,"HIT!",.5,.42,"#ff5c5c",1.1),i.stamina<=0&&(r.triggerCrash(t,n,"KNOCKED DOWN!"),i.stamina=Math.max(i.stamina,62))}}function be(m){let t=m>>>0;return()=>(t=t*1664525+1013904223>>>0,t/4294967296)}function ke(m){let t=2166136261;for(let r=0;r<m.length;r++)t^=m.charCodeAt(r),t=Math.imul(t,16777619);return t>>>0}function ye(m,t,r){return m+(t-m)*Math.pow(r,2)}function xe(m,t,r){return m+(t-m)*(1-Math.pow(1-r,2))}function mt(m,t,r){return m+(t-m)*(-Math.cos(r*Math.PI)/2+.5)}function ot(m,t,r,e,n){return{index:m,p1:{world:{x:0,y:r,z:m*t},camera:{x:0,y:0,z:0},screen:{x:0,y:0,w:0,scale:0}},p2:{world:{x:0,y:e,z:(m+1)*t},camera:{x:0,y:0,z:0},screen:{x:0,y:0,w:0,scale:0}},curve:n,clip:0,colorScheme:Math.floor(m/3)%2===0?"light":"dark",props:[]}}function $(m,t){m.props.push(t)}class ve{track;segmentLength;segments;trackLength;constructor(t,r=Ht){this.track=t,this.segmentLength=r,this.segments=this.buildSegments(t,r),this.trackLength=this.segments.length*r}findSegment(t){const r=this.segments.length;if(r===0)return ot(0,this.segmentLength,0,0,0);const n=(Math.floor(t/this.segmentLength)%r+r)%r;return this.segments[n]}buildSegments(t,r){const e=[],n=be(ke(t.id)),i=Math.max(400,t.lengthSegments),a=()=>e.length===0?0:e[e.length-1].p2.world.y,s=(c,p,u,g,x)=>{const b=a(),y=b+x*r,k=Math.max(1,c+p+u);for(let v=0;v<c;v++){if(e.length>=i)return;const S=ye(0,g,v/Math.max(1,c)),C=mt(b,y,v/k);e.push(ot(e.length,r,a(),C,S))}for(let v=0;v<p;v++){if(e.length>=i)return;const S=mt(b,y,(c+v)/k);e.push(ot(e.length,r,a(),S,g))}for(let v=0;v<u;v++){if(e.length>=i)return;const S=xe(g,0,v/Math.max(1,u)),C=mt(b,y,(c+p+v)/k);e.push(ot(e.length,r,a(),C,S))}},o=(c,p=0)=>s(0,c,0,0,p),l=(c,p,u=0)=>{const g=Math.max(8,Math.floor(c*.25)),x=Math.max(8,Math.floor(c*.25)),b=Math.max(4,c-g-x);s(g,b,x,p,u)},h=(c,p,u=0)=>{const g=Math.max(20,Math.floor(c/2));l(g,p,u*.5),l(g,-p*1.05,u*.5)};if(o(38,0),t.id==="pacific-coast")for(s(18,30,18,1.8,18),h(90,-2.6,8),s(16,26,16,0,-24),l(72,3.1,14),o(30,-10),s(18,22,18,-2.4,28),s(18,24,18,2.2,-32),h(110,3.4,12),s(20,32,20,-1.8,24),o(28,-18),l(80,2.9,10),s(14,20,14,-3.5,-20),h(100,-3,22),s(16,26,16,2,-26);e.length<i-55;){const c=Math.floor(n()*4),p=(n()-.5)*38;c===0?l(55+Math.floor(n()*30),(n()>.5?1:-1)*(1.8+n()*1.8),p):c===1?h(80+Math.floor(n()*35),(n()>.5?1:-1)*(2.2+n()*1.4),p):c===2?(s(18,24,18,(n()-.5)*1.2,24+n()*14),s(18,24,18,(n()-.5)*1.2,-(26+n()*14))):o(36+Math.floor(n()*20),p*.5)}else if(t.id==="sierra-nevada")for(s(16,24,16,-2.5,34),s(14,18,14,3.6,-38),h(84,4.1,20),s(16,22,16,0,46),s(16,20,16,-3.8,-48),l(68,4.4,16),h(96,-4.2,-24),s(14,20,14,2.8,42),s(14,20,14,-3,-40),o(26,0),l(76,-4.6,28),s(16,24,16,3.9,-30);e.length<i-55;){const c=Math.floor(n()*4),p=(n()>.5?1:-1)*(28+n()*26);c===0?l(50+Math.floor(n()*28),(n()>.5?1:-1)*(3+n()*2),p):c===1?h(76+Math.floor(n()*34),(n()>.5?1:-1)*(3.4+n()*1.6),p*.8):c===2?(s(16,16,16,(n()-.5)*1.6,44),s(16,16,16,(n()-.5)*1.6,-48)):o(28+Math.floor(n()*16),p*.6)}else for(l(64,3.4,16),h(88,-4.3,-18),s(14,20,14,4.8,22),s(16,24,16,-2.2,-30),l(74,-4.5,24),h(92,4.6,-20),o(28,12),s(14,20,14,5,-34),l(70,-4,26),h(100,-4.8,-14);e.length<i-55;){const c=Math.floor(n()*4),p=(n()-.5)*40;c===0?l(48+Math.floor(n()*30),(n()>.5?1:-1)*(3.2+n()*2.2),p):c===1?h(72+Math.floor(n()*36),(n()>.5?1:-1)*(3.6+n()*1.8),p):c===2?(s(14,18,14,(n()>.5?1:-1)*4.5,30),s(14,18,14,(n()>.5?1:-1)*3.8,-32)):o(24+Math.floor(n()*18),p*.4)}const f=Math.max(0,i-e.length);if(f>0){const c=a();for(let p=0;p<f;p++){const u=(p+1)/f,g=mt(c,0,u);e.push(ot(e.length,r,a(),g,0))}}e.length>i&&(e.length=i);for(let c=0;c<e.length;c++){const p=e[c];c>=1&&c<=6?p.colorScheme="start":c>=e.length-12&&c<=e.length-6?p.colorScheme="finish":p.colorScheme=Math.floor(c/3)%2===0?"light":"dark"}const d=e.length;for(let c=10;c<d-6;c++){const p=e[c],u=Math.abs(p.curve),g=c<42,x=c>d-45;if((g||x)&&c%4===0&&($(p,{type:"crowd",offset:-1.45,scale:1,variant:Math.floor(n()*3)}),$(p,{type:"crowd",offset:1.45,scale:1,variant:Math.floor(n()*3)})),u>2.8&&c%9===0){const k=p.curve>0?-1.32:1.32;$(p,{type:"sign",offset:k,scale:1,variant:p.curve>0?1:2})}if(c>25&&c<d-25&&c%68===0){const k=n()>.5?1:-1;$(p,{type:"billboard",offset:k*(1.85+n()*.35),scale:1.15,variant:Math.floor(n()*5)})}if(t.id==="pacific-coast"){if(c%5===0&&($(p,{type:"palm",offset:-(1.45+n()*1.4),scale:.9+n()*.45,variant:Math.floor(n()*3)}),$(p,{type:"palm",offset:1.45+n()*1.4,scale:.9+n()*.45,variant:Math.floor(n()*3)})),c%13===0){const k=n()>.5?1:-1;$(p,{type:"rock",offset:k*(2.2+n()*1.6),scale:.7+n()*.5,variant:Math.floor(n()*3)})}}else if(t.id==="sierra-nevada"){if(c%6===0){const k=c%18<6;$(p,{type:k?"pine":"cactus",offset:-(1.5+n()*1.7),scale:.85+n()*.5,variant:Math.floor(n()*3)}),$(p,{type:k?"pine":"cactus",offset:1.5+n()*1.7,scale:.85+n()*.5,variant:Math.floor(n()*3)})}c%9===0&&$(p,{type:"rock",offset:(n()>.5?1:-1)*(1.8+n()*1.9),scale:.9+n()*.8,variant:Math.floor(n()*3)})}else{if(c%10===0&&($(p,{type:"lamp",offset:-1.32,scale:1.05,variant:0}),$(p,{type:"lamp",offset:1.32,scale:1.05,variant:1})),c%14===0){const k=n()>.5?1:-1;$(p,{type:"pine",offset:k*(2+n()*1.5),scale:.95+n()*.45,variant:Math.floor(n()*3)})}if(c%45===22){const k=n()>.5?1:-1;$(p,{type:"crowd",offset:k*1.52,scale:1,variant:Math.floor(n()*3)})}}const b=t.id==="sierra-nevada"?95:125;if(c>70&&c<d-70&&u<2.2&&c%b===32){const k=[-.55,0,.55][Math.floor(n()*3)];$(p,{type:"ramp",offset:k,scale:1,variant:0})}const y=t.id==="pacific-coast"?115:t.id==="sierra-nevada"?88:74;if(c>55&&c<d-55&&c%y===17){const k=(n()-.5)*1.25;$(p,{type:"oil",offset:k,scale:.95+n()*.25,variant:Math.floor(n()*2)})}}return e}}const $t=["#e63946","#457b9d","#f4a261","#2a9d8f","#e9c46a","#f1faee","#6c757d","#9b5de5"],Dt=[{kind:"sedan",width:.36,minSpeed:2300,maxSpeed:3100},{kind:"pickup",width:.4,minSpeed:2100,maxSpeed:2900},{kind:"van",width:.44,minSpeed:1850,maxSpeed:2550},{kind:"sports",width:.34,minSpeed:2900,maxSpeed:3800}];function bt(m,t,r){return m<t?t:m>r?r:m}function Se(m){switch(m){case"sports":return"SPORTS CAR CRASH!";case"pickup":return"PICKUP CRASH!";case"van":return"VAN CRASH!";default:return"SEDAN CRASH!"}}class we{vehicles;trackLength;segmentLength;constructor(t,r,e){this.trackLength=r,this.segmentLength=e,this.vehicles=[];const n=Math.max(10,Math.round(t.lengthSegments*.017*(.5+t.trafficDensity))),i=e*50,s=Math.max(e*120,r-i-e*40)/n;for(let o=0;o<n;o++){const l=o%2===0,h=l?[-.62,-.32]:[.32,.62],f=h[(o+Math.floor(Math.random()*2))%h.length],d=Dt[Math.floor(Math.random()*Dt.length)],c=i+o*s+(Math.random()-.5)*s*.55,p=d.minSpeed+Math.random()*(d.maxSpeed-d.minSpeed),u=$t[Math.floor(Math.random()*$t.length)];this.vehicles.push({id:`traffic-${o}`,kind:d.kind,x:f,z:bt(c,i,r-e*20),speed:p,width:d.width,color:u,oncoming:l})}}update(t,r,e,n,i){const a=r.data,s=this.segmentLength,o=this.trackLength;for(let d=0;d<this.vehicles.length;d++){const c=this.vehicles[d];if(c.oncoming?c.z-=c.speed*i:c.z+=c.speed*i,c.z<a.z-1600||c.z<0){const p=a.z+17e3+Math.random()*24e3;if(p<o-s*18){c.z=p;const u=c.oncoming?[-.62,-.32]:[.32,.62];c.x=u[Math.floor(Math.random()*u.length)]}else c.z=Math.max(o+2e3,p)}}if(t.countdown>0||t.finished)return;const l=t.segments.length?t.segments[(Math.floor(a.z/s)%t.segments.length+t.segments.length)%t.segments.length]:null,h=l?l.p1.world.y+(l.p2.world.y-l.p1.world.y)*bt((a.z-l.index*s)/s,0,1):0,f=a.y-h;if(a.invulnTimer<=0&&a.state!=="crashing"&&a.state!=="running-to-bike"&&a.state!=="busted"&&a.state!=="finished"&&f<240)for(let p=0;p<this.vehicles.length;p++){const u=this.vehicles[p];if(Math.abs(a.z-u.z)>175)continue;const g=u.width>2?u.width/J:u.width;if(Math.abs(a.x-u.x)<g*.5+.12){n.spawnExplosion(t,u.x,a.y+42,u.z),t.chaosLevel=Math.min(100,t.chaosLevel+16),r.triggerCrash(t,n,Se(u.kind));break}}for(let d=0;d<e.length;d++){const c=e[d].data;if(!(c.invulnTimer>0||c.state==="crashing"||c.state==="running-to-bike"||c.state==="busted"||c.state==="finished"))for(let p=0;p<this.vehicles.length;p++){const u=this.vehicles[p];if(Math.abs(c.z-u.z)>165)continue;const g=(u.width>2?u.width/J:u.width)*.5+.1;if(Math.abs(c.x-u.x)<g){if(n.spawnExplosion(t,u.x,c.y+42,u.z),ct.consumeRecentPlayerHit(c.id,t.raceTime,2.5)){a.knockdowns+=1,a.nitro=Math.min(100,a.nitro+18),t.hitStopTimer=Math.max(t.hitStopTimer,.05),t.chaosLevel=Math.min(100,t.chaosLevel+18),t.cameraShake=Math.min(14,Math.max(t.cameraShake,8.5)),t.soundQueue.length<32&&t.soundQueue.push({type:"ko",intensity:1});const b=T.koBonusPerKnockdown;n.addFloatingText(t,`TRAFFIC KO! +$${b}`,.5,.3,"#ffe066",1.3),t.bannerText=`${c.name.toUpperCase()} SMASHED! +$${b}`,t.bannerColor="#ffe066",t.bannerTimer=1.5}else Math.abs(c.z-a.z)<1700&&t.soundQueue.length<32&&t.soundQueue.push({type:"crash",intensity:.45});c.state="crashing",c.stateTimer=1.5,c.attack=null,c.windupTimer=0,c.crashX=bt(c.x+(c.x>=0?.18:-.18),-2,2),c.crashZ=bt(c.z+240,0,o-40),c.speed=Math.max(c.speed*.45,700),c.vy=340,c.stamina=Math.max(c.maxStamina*.65,c.stamina-30);break}}}}}const Wt={none:"FISTS",bat:"BASEBALL BAT",chain:"METAL CHAIN",crowbar:"CROWBAR"};function Me(m){const t=Math.max(0,m),r=Math.floor(t/60),e=Math.floor(t%60),n=Math.floor(t*10%10);return`${String(r).padStart(2,"0")}:${String(e).padStart(2,"0")}.${n}`}class Te{render(t,r,e,n,i){t.save(),this.renderEdgeAlerts(t,r,e,n),this.renderMirrors(t,r,e,n),this.renderTopBar(t,r,n,i),this.renderRivalBar(t,r,n),this.renderDashboard(t,r,e,n,i),(n.countdown>0||n.raceTime<.75&&n.countdown<=0&&!n.finished)&&this.renderCountdown(t,r,e,n),n.bannerText&&n.bannerTimer>0&&this.renderBanner(t,r,e,n.bannerText,n.bannerColor,n.bannerTimer),t.restore()}renderEdgeAlerts(t,r,e,n){if(n.copWarning){const s=Math.floor(performance.now()/160)%2===0,o=t.createLinearGradient(0,0,r,0);o.addColorStop(0,s?"rgba(239, 68, 68, 0.24)":"rgba(59, 130, 246, 0.22)"),o.addColorStop(.15,"rgba(0,0,0,0)"),o.addColorStop(.85,"rgba(0,0,0,0)"),o.addColorStop(1,s?"rgba(59, 130, 246, 0.24)":"rgba(239, 68, 68, 0.22)"),t.fillStyle=o,t.fillRect(0,0,r,e)}const i=n.player.bikeHp/100,a=n.player.stamina/Math.max(1,n.player.maxStamina);if(i<.28||a<.25){const s=.14+Math.sin(performance.now()/110)*.08,o=t.createRadialGradient(r/2,e/2,Math.min(r,e)*.3,r/2,e/2,Math.max(r,e)*.65);o.addColorStop(0,"rgba(0,0,0,0)"),o.addColorStop(1,`rgba(220, 38, 38, ${Math.max(.05,s)})`),t.fillStyle=o,t.fillRect(0,0,r,e)}}renderMirrors(t,r,e,n){const i=Math.max(112,Math.min(168,r*.14)),a=Math.max(46,Math.min(64,e*.085)),s=Math.max(14,r*.018),o=12;this.drawSingleMirror(t,s,o,i,a,"left",n),this.drawSingleMirror(t,r-s-i,o,i,a,"right",n)}drawSingleMirror(t,r,e,n,i,a,s){const o=a==="left"?10:-10,l=s.copWarning;t.save(),t.beginPath(),a==="left"?(t.moveTo(r+o,e),t.lineTo(r+n,e),t.lineTo(r+n-4,e+i),t.lineTo(r,e+i)):(t.moveTo(r,e),t.lineTo(r+n+o,e),t.lineTo(r+n,e+i),t.lineTo(r+4,e+i)),t.closePath();const h=t.createLinearGradient(r,e,r,e+i);h.addColorStop(0,l&&Math.floor(performance.now()/170)%2===0?"#ef4444":"#e2e8f0"),h.addColorStop(.5,"#64748b"),h.addColorStop(1,"#1e293b"),t.fillStyle=h,t.fill(),t.lineWidth=2,t.strokeStyle="#0f172a",t.stroke();const f=4;t.beginPath(),a==="left"?(t.moveTo(r+o+f*.6,e+f),t.lineTo(r+n-f,e+f),t.lineTo(r+n-4-f,e+i-f),t.lineTo(r+f,e+i-f)):(t.moveTo(r+f,e+f),t.lineTo(r+n+o-f*.6,e+f),t.lineTo(r+n-f,e+i-f),t.lineTo(r+4+f,e+i-f)),t.closePath(),t.save(),t.clip();const d=e+i*.44,c=t.createLinearGradient(r,e,r,d);c.addColorStop(0,s.track.skyTop),c.addColorStop(1,s.track.horizonColor),t.fillStyle=c,t.fillRect(r-12,e,n+24,i*.46),t.fillStyle=s.track.grassDark,t.fillRect(r-12,d,n+24,i*.6);const p=a==="left"?r+n*.62:r+n*.38;t.fillStyle="#334155",t.beginPath(),t.moveTo(p-n*.08,d),t.lineTo(p+n*.08,d),t.lineTo(p+n*.48,e+i),t.lineTo(p-n*.48,e+i),t.closePath(),t.fill(),t.strokeStyle="rgba(254, 240, 138, 0.7)",t.lineWidth=1.5,t.beginPath(),t.moveTo(p,d+2),t.lineTo(p,e+i),t.stroke();const u=3400,g=[];for(const x of s.rivals){if(x.state==="busted")continue;const b=s.player.z-x.z;b>60&&b<u&&g.push({dist:b,relX:x.x-s.player.x,isCop:!1,isTraffic:!1,color:x.jacketColor||x.bikeColor})}for(const x of s.cops){const b=s.player.z-x.z;b>60&&b<u&&g.push({dist:b,relX:x.x-s.player.x,isCop:!0,isTraffic:!1,color:"#111827"})}for(const x of s.traffic){const b=s.player.z-x.z;b>60&&b<u&&g.push({dist:b,relX:x.x-s.player.x,isCop:!1,isTraffic:!0,color:x.color,kind:x.kind})}g.sort((x,b)=>b.dist-x.dist);for(const x of g){if(!(a==="left"?x.relX<=.35:x.relX>=-.35))continue;const y=1-x.dist/u,k=Math.pow(y,1.45),v=d+k*(i*.48),S=x.relX*(n*.34)*(.45+k*.65),C=p+S,I=.35+k*.95;if(x.isTraffic){const M=16*I,A=10*I;t.fillStyle=x.color,t.fillRect(C-M/2,v-A,M,A),t.fillStyle="#0f172a",t.fillRect(C-M*.38,v-A*.86,M*.76,A*.35),t.fillStyle="#fef08a",t.fillRect(C-M*.42,v-A*.28,M*.2,A*.2),t.fillRect(C+M*.22,v-A*.28,M*.2,A*.2)}else{const M=6*I,A=13*I;if(t.fillStyle=x.color,t.fillRect(C-M*.7,v-A*.8,M*1.4,A*.55),t.fillStyle=x.isCop?"#f8fafc":"#e2e8f0",t.beginPath(),t.arc(C,v-A*.92,M*.5,0,Math.PI*2),t.fill(),t.fillStyle="#fef9c3",t.beginPath(),t.arc(C,v-A*.24,Math.max(1.2,2.2*I),0,Math.PI*2),t.fill(),x.isCop){const G=Math.floor(performance.now()/110)%2===0;t.fillStyle=G?"#ef4444":"#3b82f6",t.beginPath(),t.arc(C-M*.65,v-A*1.05,Math.max(1.6,2.8*I),0,Math.PI*2),t.fill(),t.fillStyle=G?"#3b82f6":"#ef4444",t.beginPath(),t.arc(C+M*.65,v-A*1.05,Math.max(1.6,2.8*I),0,Math.PI*2),t.fill()}}}t.fillStyle="rgba(255,255,255,0.12)",t.beginPath(),t.moveTo(r+n*.12,e),t.lineTo(r+n*.34,e),t.lineTo(r+n*.1,e+i),t.lineTo(r-n*.08,e+i),t.closePath(),t.fill(),t.restore(),t.restore()}renderTopBar(t,r,e,n){const i=e.rivals.length+1,a=Math.min(460,Math.max(250,r-360)),s=(r-a)/2,o=10,l=54;t.save(),t.fillStyle="rgba(10, 14, 26, 0.82)",t.strokeStyle="rgba(248, 250, 252, 0.25)",t.lineWidth=1.5,this.roundRect(t,s,o,a,l,10),t.fill(),t.stroke();const h=e.player.rank===1?"#facc15":e.player.rank===2?"#e2e8f0":e.player.rank===3?"#fb923c":"#f8fafc";t.textBaseline="middle",t.textAlign="left";const f=`${Math.max(1,Math.round(e.player.rank))}`;t.font='900 24px "Impact", "Arial Black", sans-serif',t.fillStyle=h,t.fillText(f,s+12,o+24);const d=t.measureText(f).width;t.font='700 13px "Courier New", monospace',t.fillStyle="#cbd5e1",t.fillText(`/${i}`,s+15+d,o+26),t.textAlign="right",t.font='700 13px "Courier New", monospace',t.fillStyle="#4ade80",t.fillText(`$${n.cash.toLocaleString()}`,s+a-12,o+18),t.textAlign="center",t.font='700 13px "Courier New", monospace',t.fillStyle="#f8fafc",t.fillText(Me(e.raceTime),s+a/2,o+18),e.player.knockdowns>0&&(t.textAlign="right",t.font='800 10px "Arial Black", sans-serif',t.fillStyle="#fb923c",t.fillText(`KO x${e.player.knockdowns}`,s+a-12,o+33));const c=s+14,p=a-28,u=o+43,g=6,x=Math.max(1,e.trackLength);t.fillStyle="rgba(51, 65, 85, 0.9)",this.roundRect(t,c,u,p,g,3),t.fill();const b=Math.max(0,Math.min(1,e.player.z/x));t.fillStyle="#f97316",this.roundRect(t,c,u,Math.max(4,p*b),g,3),t.fill();for(const k of e.rivals){const v=Math.max(0,Math.min(1,k.z/x));t.fillStyle=k.state==="busted"?"#475569":k.jacketColor||"#38bdf8",t.beginPath(),t.arc(c+p*v,u+g/2,3,0,Math.PI*2),t.fill()}const y=Math.floor(performance.now()/160)%2===0;for(const k of e.cops){const v=Math.max(0,Math.min(1,k.z/x));t.fillStyle=y?"#ef4444":"#3b82f6",t.beginPath(),t.arc(c+p*v,u+g/2,3.6,0,Math.PI*2),t.fill()}if(t.fillStyle="#facc15",t.strokeStyle="#0f172a",t.lineWidth=1.5,t.beginPath(),t.arc(c+p*b,u+g/2,5,0,Math.PI*2),t.fill(),t.stroke(),e.copWarning){const v=(r-92)/2,S=o+l+6;t.fillStyle=y?"#dc2626":"#2563eb",this.roundRect(t,v,S,92,18,4),t.fill(),t.textAlign="center",t.textBaseline="middle",t.font='900 11px "Arial Black", sans-serif',t.fillStyle="#ffffff",t.fillText("COP PURSUIT",r/2,S+9)}t.restore()}renderRivalBar(t,r,e){let n;if(e.activeRivalId&&(n=e.rivals.find(g=>g.id===e.activeRivalId)??e.cops.find(g=>g.id===e.activeRivalId)),!n){let g=1700;const x=[...e.rivals,...e.cops];for(const b of x){if(b.state==="busted"||b.finished)continue;const y=Math.abs(b.z-e.player.z);y<g&&(g=y,n=b)}}if(!n)return;const i=230,a=34,s=(r-i)/2,o=e.copWarning?92:72;t.save(),t.fillStyle="rgba(15, 23, 42, 0.82)",t.strokeStyle=n.isCop?"#60a5fa":"#f97316",t.lineWidth=1.5,this.roundRect(t,s,o,i,a,6),t.fill(),t.stroke(),t.textAlign="left",t.textBaseline="middle",t.font='800 11px "Arial Black", sans-serif',t.fillStyle=n.isCop?"#93c5fd":"#fed7aa";const l=n.isCop?`COP: ${n.name.toUpperCase()}`:n.name.toUpperCase();t.fillText(l,s+8,o+11),t.textAlign="right",t.font='700 10px "Courier New", monospace',t.fillStyle="#cbd5e1",t.fillText(Wt[n.weapon],s+i-8,o+11);const h=s+8,f=o+20,d=i-16,c=8;t.fillStyle="#1e293b",this.roundRect(t,h,f,d,c,3),t.fill();const p=Math.max(0,Math.min(1,n.stamina/Math.max(1,n.maxStamina))),u=p>.55?"#22c55e":p>.28?"#facc15":"#ef4444";t.fillStyle=u,this.roundRect(t,h,f,Math.max(0,d*p),c,3),t.fill(),t.restore()}renderDashboard(t,r,e,n,i){const a=Math.min(760,r-20),s=Math.max(76,Math.min(94,e*.145)),o=(r-a)/2,l=e-s-8;t.save();const h=t.createLinearGradient(0,l,0,l+s);h.addColorStop(0,"rgba(30, 41, 59, 0.92)"),h.addColorStop(.18,"rgba(15, 23, 42, 0.94)"),h.addColorStop(1,"rgba(2, 6, 23, 0.97)"),t.fillStyle=h,t.strokeStyle="rgba(203, 213, 225, 0.35)",t.lineWidth=2,this.roundRect(t,o,l,a,s,12),t.fill(),t.stroke(),t.fillStyle="rgba(249, 115, 22, 0.75)",t.fillRect(o+14,l+2,a-28,2);const f=n.player,d=Math.max(0,Math.min(1.25,f.speed/Math.max(1,f.maxSpeed))),c=Math.round(d*155),p=a*.27,u=o+p+10,g=a*.5,x=u+g+10,b=o+a-x-12,y=o+14,k=p-14,v=j.find(E=>E.id===i.equippedBikeId)??j[0],S=Math.max(v.armor+i.armorLevel*25,f.bikeHp,1),C=Math.max(0,Math.min(1,f.stamina/Math.max(1,f.maxStamina))),I=Math.max(0,Math.min(1,f.bikeHp/S)),M=Math.max(0,Math.min(1,f.nitro/100));this.drawMiniBar(t,y,l+13,k,10,"HP",C,C<.3?"#ef4444":"#22c55e"),this.drawMiniBar(t,y,l+36,k,10,"BIKE",I,I<.3?"#ef4444":"#38bdf8");const A=(n.fovZoom??0)>.08;this.drawMiniBar(t,y,l+59,k,10,"NITRO",M,A?"#facc15":M>.2?"#f97316":"#64748b");const G=u+g*.28,F=l+s*.57,W=Math.min(34,s*.42);this.drawSpeedometer(t,G,F,W,c,d);const Z=u+g*.5,B=g*.47;this.drawTachometerAndGear(t,Z,l+16,B,s-28,f.rpm,f.gear),this.drawWeaponSlot(t,x,l+12,b,s-24,f.weapon),t.restore()}drawMiniBar(t,r,e,n,i,a,s,o){t.textAlign="left",t.textBaseline="middle",t.font='800 9px "Courier New", monospace',t.fillStyle="#cbd5e1",t.fillText(a,r,e+i/2);const l=r+36,h=Math.max(28,n-36);t.fillStyle="#0f172a",this.roundRect(t,l,e,h,i,3),t.fill(),s>0&&(t.fillStyle=o,this.roundRect(t,l+1,e+1,Math.max(2,(h-2)*s),i-2,2),t.fill()),t.strokeStyle="rgba(148, 163, 184, 0.35)",t.lineWidth=1,this.roundRect(t,l,e,h,i,3),t.stroke()}drawSpeedometer(t,r,e,n,i,a){const s=Math.PI*.8,o=Math.PI*2.2,l=o-s,h=Math.max(0,Math.min(1.15,a));t.save(),t.beginPath(),t.arc(r,e,n,s,o),t.strokeStyle="#334155",t.lineWidth=6,t.lineCap="round",t.stroke(),t.beginPath(),t.arc(r,e,n,s,s+l*Math.min(1,h/1.15)),t.strokeStyle=h>.9?"#ef4444":h>.65?"#f59e0b":"#38bdf8",t.lineWidth=5,t.lineCap="round",t.stroke();const f=s+l*Math.min(1,h/1.15);t.beginPath(),t.moveTo(r,e),t.lineTo(r+Math.cos(f)*(n-6),e+Math.sin(f)*(n-6)),t.strokeStyle="#f87171",t.lineWidth=2,t.stroke(),t.fillStyle="#e2e8f0",t.beginPath(),t.arc(r,e,3.5,0,Math.PI*2),t.fill(),t.textAlign="center",t.textBaseline="middle",t.font='900 18px "Courier New", monospace',t.fillStyle="#f8fafc",t.fillText(String(i),r,e+n*.42),t.font='700 8px "Arial Black", sans-serif',t.fillStyle="#94a3b8",t.fillText("MPH",r,e+n*.78),t.restore()}drawTachometerAndGear(t,r,e,n,i,a,s){const l=Math.max(0,Math.min(1.05,a)),h=Math.round(l*12),f=n*.7,d=3,c=Math.max(4,(f-d*11)/12);t.textAlign="left",t.textBaseline="top",t.font='800 9px "Courier New", monospace',t.fillStyle="#94a3b8",t.fillText("RPM",r,e+2);for(let b=0;b<12;b++){const y=b<h,k=r+b*(c+d),v=e+18+(11-b)*1.4,S=Math.max(12,i*.46-(11-b)*1.4);y?t.fillStyle=b>=9?"#ef4444":b>=6?"#facc15":"#22c55e":t.fillStyle="rgba(51, 65, 85, 0.55)",t.fillRect(k,v,c,S)}const p=r+f+10,u=Math.max(36,n-f-10),g=Math.min(54,i),x=e+(i-g)/2;t.fillStyle="#0f172a",t.strokeStyle="#f59e0b",t.lineWidth=2,this.roundRect(t,p,x,u,g,6),t.fill(),t.stroke(),t.textAlign="center",t.textBaseline="middle",t.font='700 8px "Arial Black", sans-serif',t.fillStyle="#fbbf24",t.fillText("GEAR",p+u/2,x+11),t.font='900 24px "Impact", "Arial Black", sans-serif',t.fillStyle="#ffffff",t.fillText(s<=0?"N":String(s),p+u/2,x+g*.62)}drawWeaponSlot(t,r,e,n,i,a){t.fillStyle="rgba(15, 23, 42, 0.9)",t.strokeStyle=a==="none"?"rgba(148, 163, 184, 0.35)":"#f97316",t.lineWidth=1.5,this.roundRect(t,r,e,n,i,8),t.fill(),t.stroke();const s=r+n/2,o=e+i*.44;if(t.save(),t.translate(s,o),a==="none")t.fillStyle="#d6a47c",this.roundRect(t,-10,-8,20,16,4),t.fill(),t.strokeStyle="#451a03",t.lineWidth=1.5,t.stroke(),t.fillStyle="#78350f",t.fillRect(-10,-2,20,3);else if(a==="bat")t.rotate(-.45),t.fillStyle="#d99b52",t.beginPath(),t.moveTo(-19,-2),t.lineTo(18,-5.5),t.quadraticCurveTo(21,0,18,5.5),t.lineTo(-19,2),t.closePath(),t.fill(),t.strokeStyle="#78350f",t.lineWidth=1.2,t.stroke(),t.fillStyle="#1e293b",t.fillRect(-19,-2.5,9,5);else if(a==="chain"){t.strokeStyle="#cbd5e1",t.lineWidth=3;for(let l=-2;l<=2;l++)t.beginPath(),t.ellipse(l*7,Math.sin(l)*3,5,3.2,.35,0,Math.PI*2),t.stroke()}else a==="crowbar"&&(t.rotate(-.35),t.strokeStyle="#ef4444",t.lineWidth=5,t.lineCap="round",t.beginPath(),t.moveTo(-18,4),t.lineTo(12,4),t.arc(12,-2,6,Math.PI/2,-Math.PI*.65,!0),t.stroke());t.restore(),t.textAlign="center",t.textBaseline="middle",t.font='800 9px "Arial Black", sans-serif',t.fillStyle=a==="none"?"#94a3b8":"#fed7aa",t.fillText(Wt[a],s,e+i-9)}renderCountdown(t,r,e,n){const i=n.countdown>0?String(Math.ceil(n.countdown)):"GO!",a=n.countdown>0?n.countdown-Math.floor(n.countdown):1-n.raceTime/.75,s=1+Math.max(0,a)*.35,o=n.countdown>0?"#facc15":"#4ade80";t.save(),t.translate(r/2,e*.36),t.scale(s,s),t.textAlign="center",t.textBaseline="middle",t.font='900 84px "Impact", "Arial Black", sans-serif',t.lineWidth=10,t.strokeStyle="#0f172a",t.strokeText(i,0,0),t.fillStyle=o,t.fillText(i,0,0),t.restore()}renderBanner(t,r,e,n,i,a){const s=Math.max(0,Math.min(1,a*2.2));t.save(),t.globalAlpha=s;const o=e*.28;t.fillStyle="rgba(2, 6, 23, 0.72)",t.fillRect(0,o-34,r,68),t.fillStyle=i||"#f97316",t.fillRect(0,o-34,r,4),t.fillRect(0,o+30,r,4),t.textAlign="center",t.textBaseline="middle",t.font='900 44px "Impact", "Arial Black", sans-serif',t.lineWidth=6,t.strokeStyle="#020617",t.strokeText(n.toUpperCase(),r/2,o),t.fillStyle=i||"#facc15",t.fillText(n.toUpperCase(),r/2,o),t.restore()}roundRect(t,r,e,n,i,a){const s=Math.min(a,n/2,i/2);t.beginPath(),t.moveTo(r+s,e),t.lineTo(r+n-s,e),t.quadraticCurveTo(r+n,e,r+n,e+s),t.lineTo(r+n,e+i-s),t.quadraticCurveTo(r+n,e+i,r+n-s,e+i),t.lineTo(r+s,e+i),t.quadraticCurveTo(r,e+i,r,e+i-s),t.lineTo(r,e+s),t.quadraticCurveTo(r,e,r+s,e),t.closePath()}}const Ce=["none","bat","chain","crowbar"],Ae={none:"Fast close-range jabs and kicks.",bat:"Heavy wooden swing with strong knockback.",chain:"Wide whipping arc for rival swarms.",crowbar:"Maximum damage against tough bikes."};function Re(m){const t=tt.indexOf(m);return t===-1||t+1>=tt.length?null:tt[t+1]}function Tt(m){const t=Math.max(1,Math.round(m));if(t%100>=11&&t%100<=13)return`${t}TH`;switch(t%10){case 1:return`${t}ST`;case 2:return`${t}ND`;case 3:return`${t}RD`;default:return`${t}TH`}}function Le(m){const t=Math.max(0,m),r=Math.floor(t/60),e=Math.floor(t%60),n=Math.floor(t*10%10);return`${String(r).padStart(2,"0")}:${String(e).padStart(2,"0")}.${n}`}class Pe{root;callbacks;muted=!1;bgmEnabled=!0;touchEnabled=!1;constructor(t,r){this.root=t,this.callbacks=r,this.ensureStyles()}updateAudioButtons(t,r){this.muted=t,this.bgmEnabled=r,this.root.querySelectorAll('[data-action="toggle-mute"]').forEach(i=>{i.textContent=t?"SFX: OFF":"SFX: ON",i.classList.toggle("rr-btn-muted",t)}),this.root.querySelectorAll('[data-action="toggle-bgm"]').forEach(i=>{i.textContent=r?"BGM: ON":"BGM: OFF",i.classList.toggle("rr-btn-muted",!r)})}updateTouchButton(t){this.touchEnabled=t,this.root.querySelectorAll('[data-action="toggle-touch"]').forEach(e=>{e.textContent=t?"TOUCH: ON":"TOUCH: OFF",e.classList.toggle("rr-btn-on",t),e.classList.toggle("rr-btn-muted",!t)})}renderScreen(t,r,e,n){if(t==="racing"){this.root.innerHTML="",this.root.style.pointerEvents="none";return}switch(this.root.style.pointerEvents="auto",t){case"title":this.renderTitle(r,e);break;case"track-select":this.renderTrackSelect(r,e);break;case"shop":this.renderShop(r);break;case"paused":this.renderPaused();break;case"results":this.renderResults(r,e,n??null);break}this.updateAudioButtons(this.muted,this.bgmEnabled),this.updateTouchButton(this.touchEnabled)}renderTitle(t,r){const e=V[r]??V["pacific-coast"],n=typeof window<"u"&&typeof window.matchMedia=="function"&&window.matchMedia("(pointer: coarse)").matches,i=this.touchEnabled||n;this.root.innerHTML=`
      <div class="rr-overlay rr-title-bg">
        <div class="rr-audio-corner">
          <button type="button" class="rr-chip-btn" data-action="toggle-touch">TOUCH: OFF</button>
          <button type="button" class="rr-chip-btn" data-action="toggle-mute">SFX: ON</button>
          <button type="button" class="rr-chip-btn" data-action="toggle-bgm">BGM: ON</button>
        </div>

        <div class="rr-title-wrap">
          <div class="rr-badge">90S SYNTH-ROCK HIGHWAY BRAWLER</div>
          <h1 class="rr-logo">ROAD <span>RASH</span></h1>
          <div class="rr-subline">Next Run: <strong>${e.name}</strong> (${e.difficulty}) &bull; 12 Racers &bull; Bank: <strong class="rr-cash">$${t.cash.toLocaleString()}</strong></div>

          <div class="rr-main-actions">
            <button type="button" class="rr-btn rr-btn-primary rr-btn-lg" data-action="start-race">START RACE</button>
            <button type="button" class="rr-btn rr-btn-secondary" data-action="goto-tracks">TRACK SELECT</button>
            <button type="button" class="rr-btn rr-btn-secondary" data-action="goto-shop">GARAGE</button>
          </div>

          <div class="rr-controls-card">
            <div class="rr-controls-title">CONTROLS</div>
            ${i?'<div class="rr-touch-hint">Touch Controls ready: slide left pad to steer, Auto-Gas cruises automatically, tap BRAKE / ATK L / ATK R / KICK / NITRO on right.</div>':""}
            <div class="rr-controls-grid">
              <div class="rr-ctrl-item"><kbd>W</kbd>/<kbd>&uarr;</kbd> Accelerate</div>
              <div class="rr-ctrl-item"><kbd>S</kbd>/<kbd>&darr;</kbd> Brake</div>
              <div class="rr-ctrl-item"><kbd>A</kbd>/<kbd>D</kbd> Steer &amp; Lean</div>
              <div class="rr-ctrl-item"><kbd>Space</kbd> Nitro Boost</div>
              <div class="rr-ctrl-item"><kbd>J</kbd>/<kbd>Z</kbd> Attack Left</div>
              <div class="rr-ctrl-item"><kbd>K</kbd>/<kbd>X</kbd> Attack Right</div>
              <div class="rr-ctrl-item"><kbd>L</kbd>/<kbd>C</kbd> Kick</div>
              <div class="rr-ctrl-item"><kbd>Esc</kbd>/<kbd>P</kbd> Pause</div>
            </div>
            <div class="rr-controls-sub">
              <span><kbd>&larr;</kbd>/<kbd>&rarr;</kbd> Arrow steer</span>
              <span><kbd>M</kbd> SFX Mute</span>
              <span><kbd>B</kbd> BGM Toggle</span>
            </div>
          </div>
        </div>
      </div>
    `,this.bindCommonAudio(),this.bindClick('[data-action="start-race"]',()=>this.callbacks.onStartRace(r)),this.bindClick('[data-action="goto-tracks"]',()=>this.callbacks.onNavigate("track-select")),this.bindClick('[data-action="goto-shop"]',()=>this.callbacks.onNavigate("shop"))}renderTrackSelect(t,r){const e=tt.map(n=>{const i=V[n],a=t.unlockedTracks.includes(i.id),s=r===i.id,o=t.bestRanks[i.id],l=o?`Best: ${Tt(o)}`:"Best: None",h=i.difficulty.toLowerCase();return`
        <div class="rr-track-card ${s?"is-selected":""} ${a?"":"is-locked"}" data-track-id="${i.id}">
          <div class="rr-track-preview" style="background: linear-gradient(180deg, ${i.skyTop} 0%, ${i.skyBottom} 62%, ${i.roadDark} 62%, ${i.roadDark} 100%);">
            <span class="rr-diff-tag rr-diff-${h}">${i.difficulty}</span>
            ${a?s?'<span class="rr-selected-pill">SELECTED</span>':"":'<span class="rr-lock-pill">LOCKED</span>'}
          </div>
          <div class="rr-track-body">
            <div class="rr-track-name">${i.name}</div>
            <div class="rr-track-desc">${i.subtitle}</div>
            <div class="rr-track-meta">
              <span>1st Prize: <strong class="rr-cash">$${(i.prizePool[0]??0).toLocaleString()}</strong></span>
              <span>${l}</span>
            </div>
            <div class="rr-track-actions">
              ${a?`<button class="rr-btn ${s?"rr-btn-primary":"rr-btn-secondary"} rr-btn-sm" data-race-track="${i.id}">RACE NOW</button>`:'<div class="rr-unlock-hint">Finish top 3 on previous track to unlock</div>'}
            </div>
          </div>
        </div>
      `}).join("");this.root.innerHTML=`
      <div class="rr-overlay rr-panel-bg">
        <div class="rr-panel-shell">
          <div class="rr-panel-header">
            <button class="rr-btn rr-btn-ghost rr-btn-sm" data-action="back-title">&larr; MENU</button>
            <h2 class="rr-heading">SELECT TRACK</h2>
            <div class="rr-cash-pill">$${t.cash.toLocaleString()}</div>
          </div>

          <div class="rr-track-grid">
            ${e}
          </div>

          <div class="rr-panel-footer">
            <button class="rr-btn rr-btn-secondary" data-action="goto-shop">BIKE SHOP</button>
            <button class="rr-btn rr-btn-primary" data-action="start-selected">START ${V[r].name.toUpperCase()}</button>
          </div>
        </div>
      </div>
    `,this.bindClick('[data-action="back-title"]',()=>this.callbacks.onNavigate("title")),this.bindClick('[data-action="goto-shop"]',()=>this.callbacks.onNavigate("shop")),this.bindClick('[data-action="start-selected"]',()=>this.callbacks.onStartRace(r)),this.root.querySelectorAll("[data-track-id]").forEach(n=>{const i=n.dataset.trackId;t.unlockedTracks.includes(i)&&n.addEventListener("click",a=>{a.target.closest("button")||this.callbacks.onSelectTrack(i)})}),this.root.querySelectorAll("[data-race-track]").forEach(n=>{n.addEventListener("click",()=>{const i=n.dataset.raceTrack;this.callbacks.onSelectTrack(i),this.callbacks.onStartRace(i)})})}renderShop(t){const r=t.topSpeedLevel>=T.maxTopSpeedLevel,e=t.accelLevel>=T.maxAccelLevel,n=t.armorLevel>=T.maxArmorLevel,i=t.nitroLevel>=T.maxNitroLevel,a=r?0:T.topSpeed[t.topSpeedLevel]??T.topSpeed[T.topSpeed.length-1],s=e?0:T.accel[t.accelLevel]??T.accel[T.accel.length-1],o=n?0:T.armor[t.armorLevel]??T.armor[T.armor.length-1],l=i?0:T.nitro[t.nitroLevel]??T.nitro[T.nitro.length-1],h=j.map(d=>{const c=t.ownedBikeIds.includes(d.id),p=t.equippedBikeId===d.id,u=t.cash>=d.price,g=Math.round((d.maxSpeed-8500)/6800*100),x=Math.round((d.accel-2600)/2900*100),b=Math.round((d.handling-1.9)/1*100),y=Math.round(d.armor/180*100);let k="";return p?k='<button class="rr-btn rr-btn-equipped rr-btn-sm" disabled>EQUIPPED</button>':c?k=`<button class="rr-btn rr-btn-secondary rr-btn-sm" data-equip-bike="${d.id}">EQUIP</button>`:k=`<button class="rr-btn rr-btn-primary rr-btn-sm" data-buy-bike="${d.id}" ${u?"":"disabled"}>BUY $${d.price.toLocaleString()}</button>`,`
        <div class="rr-bike-card ${p?"is-equipped":""}">
          <div class="rr-bike-banner" style="background: linear-gradient(125deg, ${d.color} 0%, #0f172a 85%);">
            <div class="rr-bike-stripe" style="background:${d.accentColor};"></div>
            <div class="rr-bike-title">${d.name}</div>
          </div>
          <div class="rr-bike-desc">${d.description}</div>
          <div class="rr-stat-list">
            ${this.renderStatBar("Speed",g)}
            ${this.renderStatBar("Accel",x)}
            ${this.renderStatBar("Handling",b)}
            ${this.renderStatBar("Armor",y)}
          </div>
          <div class="rr-bike-footer">${k}</div>
        </div>
      `}).join(""),f=Ce.map(d=>{const c=X[d],p=t.startingWeapon===c.id,u=t.cash>=c.price,g=p?"ACTIVE":c.price===0?"EQUIP":`$${c.price.toLocaleString()}`;return`
        <button class="rr-weapon-btn ${p?"is-selected":""}" data-select-weapon="${c.id}" ${!p&&!u?"disabled":""}>
          <div class="rr-weapon-name">${c.name}</div>
          <div class="rr-weapon-desc">${Ae[c.id]}</div>
          <div class="rr-weapon-price">${g}</div>
        </button>
      `}).join("");this.root.innerHTML=`
      <div class="rr-overlay rr-panel-bg">
        <div class="rr-panel-shell rr-shop-shell">
          <div class="rr-panel-header">
            <button class="rr-btn rr-btn-ghost rr-btn-sm" data-action="back-title">&larr; MENU</button>
            <h2 class="rr-heading">BIKE SHOP &amp; GARAGE</h2>
            <div class="rr-cash-pill">$${t.cash.toLocaleString()}</div>
          </div>

          <div class="rr-bike-grid">
            ${h}
          </div>

          <div class="rr-section-label">PERFORMANCE UPGRADES</div>
          <div class="rr-upgrades-row rr-upgrades-4">
            <div class="rr-upgrade-card">
              <div>
                <div class="rr-upgrade-title">Top Speed</div>
                <div class="rr-upgrade-sub">Lv ${t.topSpeedLevel} / ${T.maxTopSpeedLevel}</div>
              </div>
              <button class="rr-btn rr-btn-primary rr-btn-sm" data-action="buy-topspeed" ${r||t.cash<a?"disabled":""}>
                ${r?"MAX":`$${a.toLocaleString()}`}
              </button>
            </div>
            <div class="rr-upgrade-card">
              <div>
                <div class="rr-upgrade-title">Acceleration</div>
                <div class="rr-upgrade-sub">Lv ${t.accelLevel} / ${T.maxAccelLevel}</div>
              </div>
              <button class="rr-btn rr-btn-primary rr-btn-sm" data-action="buy-accel" ${e||t.cash<s?"disabled":""}>
                ${e?"MAX":`$${s.toLocaleString()}`}
              </button>
            </div>
            <div class="rr-upgrade-card">
              <div>
                <div class="rr-upgrade-title">Nitro Tank</div>
                <div class="rr-upgrade-sub">Lv ${t.nitroLevel} / ${T.maxNitroLevel}</div>
              </div>
              <button class="rr-btn rr-btn-primary rr-btn-sm" data-action="buy-nitro" ${i||t.cash<l?"disabled":""}>
                ${i?"MAX":`$${l.toLocaleString()}`}
              </button>
            </div>
            <div class="rr-upgrade-card">
              <div>
                <div class="rr-upgrade-title">Chassis Armor</div>
                <div class="rr-upgrade-sub">Lv ${t.armorLevel} / ${T.maxArmorLevel}</div>
              </div>
              <button class="rr-btn rr-btn-primary rr-btn-sm" data-action="buy-armor" ${n||t.cash<o?"disabled":""}>
                ${n?"MAX":`$${o.toLocaleString()}`}
              </button>
            </div>
          </div>

          <div class="rr-section-label">STARTING WEAPON</div>
          <div class="rr-weapon-grid">
            ${f}
          </div>

          <div class="rr-panel-footer">
            <button class="rr-btn rr-btn-ghost rr-btn-sm" data-action="reset-progress">RESET SAVE</button>
            <button class="rr-btn rr-btn-primary" data-action="goto-tracks">CHOOSE TRACK &amp; RACE</button>
          </div>
        </div>
      </div>
    `,this.bindClick('[data-action="back-title"]',()=>this.callbacks.onNavigate("title")),this.bindClick('[data-action="goto-tracks"]',()=>this.callbacks.onNavigate("track-select")),this.bindClick('[data-action="buy-topspeed"]',()=>this.callbacks.onBuyTopSpeedUpgrade()),this.bindClick('[data-action="buy-accel"]',()=>this.callbacks.onBuyAccelUpgrade()),this.bindClick('[data-action="buy-armor"]',()=>this.callbacks.onBuyArmorUpgrade()),this.bindClick('[data-action="buy-nitro"]',()=>this.callbacks.onBuyNitroUpgrade()),this.bindClick('[data-action="reset-progress"]',()=>this.callbacks.onResetProgress()),this.root.querySelectorAll("[data-buy-bike]").forEach(d=>{d.addEventListener("click",()=>this.callbacks.onBuyBike(d.dataset.buyBike))}),this.root.querySelectorAll("[data-equip-bike]").forEach(d=>{d.addEventListener("click",()=>this.callbacks.onEquipBike(d.dataset.equipBike))}),this.root.querySelectorAll("[data-select-weapon]").forEach(d=>{d.addEventListener("click",()=>this.callbacks.onSelectWeapon(d.dataset.selectWeapon))})}renderPaused(){this.root.innerHTML=`
      <div class="rr-overlay rr-modal-bg">
        <div class="rr-modal">
          <h2 class="rr-heading">PAUSED</h2>
          <div class="rr-modal-actions">
            <button class="rr-btn rr-btn-primary" data-action="resume">RESUME</button>
            <button class="rr-btn rr-btn-secondary" data-action="restart">RESTART RACE</button>
            <div class="rr-modal-row">
              <button type="button" class="rr-chip-btn" data-action="toggle-touch">TOUCH: OFF</button>
              <button type="button" class="rr-chip-btn" data-action="toggle-mute">SFX: ON</button>
              <button type="button" class="rr-chip-btn" data-action="toggle-bgm">BGM: ON</button>
            </div>
            <button class="rr-btn rr-btn-ghost" data-action="quit-menu">QUIT TO MENU</button>
          </div>
          <div class="rr-controls-card rr-controls-compact">
            <div class="rr-controls-grid">
              <div class="rr-ctrl-item"><kbd>W</kbd>/<kbd>&uarr;</kbd> Accelerate</div>
              <div class="rr-ctrl-item"><kbd>S</kbd>/<kbd>&darr;</kbd> Brake</div>
              <div class="rr-ctrl-item"><kbd>A</kbd>/<kbd>D</kbd> Steer &amp; Lean</div>
              <div class="rr-ctrl-item"><kbd>Space</kbd> Nitro Boost</div>
              <div class="rr-ctrl-item"><kbd>J</kbd>/<kbd>Z</kbd> Attack Left</div>
              <div class="rr-ctrl-item"><kbd>K</kbd>/<kbd>X</kbd> Attack Right</div>
              <div class="rr-ctrl-item"><kbd>L</kbd>/<kbd>C</kbd> Kick</div>
              <div class="rr-ctrl-item"><kbd>Esc</kbd>/<kbd>P</kbd> Resume</div>
            </div>
            <div class="rr-controls-sub">
              <span><kbd>M</kbd> SFX Mute</span>
              <span><kbd>B</kbd> BGM Toggle</span>
            </div>
          </div>
        </div>
      </div>
    `,this.bindCommonAudio(),this.bindClick('[data-action="resume"]',()=>this.callbacks.onResume()),this.bindClick('[data-action="restart"]',()=>this.callbacks.onRestart()),this.bindClick('[data-action="quit-menu"]',()=>this.callbacks.onNavigate("title"))}renderResults(t,r,e){if(!e){this.renderTitle(t,r);return}const n=V[e.trackId]??V["pacific-coast"],i=e.busted?"BUSTED!":e.wrecked?"WRECKED!":e.rank<=3?`${Tt(e.rank)} PLACE!`:`FINISHED ${Tt(e.rank)}`,a=e.busted||e.wrecked?"is-bad":e.rank===1?"is-gold":"is-good",s=e.unlockedNextTrack??(e.rank<=3?Re(e.trackId):null),o=s?V[s]?.name??s:null;this.root.innerHTML=`
      <div class="rr-overlay rr-modal-bg">
        <div class="rr-modal rr-results-modal">
          <div class="rr-badge">${n.name.toUpperCase()}</div>
          <h2 class="rr-result-title ${a}">${i}</h2>
          <div class="rr-result-sub">Time: <strong>${Le(e.finishTime)}</strong> &bull; Position: <strong>${e.rank} / ${e.totalRacers}</strong> &bull; KOs: <strong>${e.knockdowns}</strong></div>

          ${e.unlockedNextTrack?`<div class="rr-unlock-banner">NEW TRACK UNLOCKED: ${o?.toUpperCase()??e.unlockedNextTrack}</div>`:""}

          <div class="rr-breakdown">
            <div class="rr-row"><span>Prize Money</span><strong class="rr-cash">+$${e.prizeMoney.toLocaleString()}</strong></div>
            <div class="rr-row"><span>KO Bonus (${e.knockdowns})</span><strong class="rr-cash">+$${e.koBonus.toLocaleString()}</strong></div>
            <div class="rr-row"><span>Repair Cost</span><strong class="rr-neg">-$${e.repairCost.toLocaleString()}</strong></div>
            <div class="rr-row"><span>Cop Fine</span><strong class="rr-neg">-$${e.copFine.toLocaleString()}</strong></div>
            <div class="rr-row rr-row-total">
              <span>Net Payout</span>
              <strong class="${e.netCash>=0?"rr-cash":"rr-neg"}">${e.netCash>=0?"+":""}$${e.netCash.toLocaleString()}</strong>
            </div>
            <div class="rr-row rr-row-bank"><span>Total Bank</span><strong>$${t.cash.toLocaleString()}</strong></div>
          </div>

          <div class="rr-modal-actions rr-results-actions">
            <button class="rr-btn rr-btn-primary" data-action="race-again">RACE AGAIN</button>
            ${s&&t.unlockedTracks.includes(s)?`<button class="rr-btn rr-btn-secondary" data-action="next-track">NEXT: ${o?.toUpperCase()}</button>`:""}
            <button class="rr-btn rr-btn-secondary" data-action="goto-shop">BIKE SHOP</button>
            <button class="rr-btn rr-btn-ghost" data-action="goto-title">MENU</button>
          </div>
        </div>
      </div>
    `,this.bindClick('[data-action="race-again"]',()=>this.callbacks.onStartRace(e.trackId)),this.bindClick('[data-action="goto-shop"]',()=>this.callbacks.onNavigate("shop")),this.bindClick('[data-action="goto-title"]',()=>this.callbacks.onNavigate("title")),s&&this.bindClick('[data-action="next-track"]',()=>{this.callbacks.onSelectTrack(s),this.callbacks.onStartRace(s)})}renderStatBar(t,r){const e=Math.max(12,Math.min(100,r));return`
      <div class="rr-stat-row">
        <span>${t}</span>
        <div class="rr-stat-track"><div class="rr-stat-fill" style="width:${e}%;"></div></div>
      </div>
    `}bindCommonAudio(){this.bindClick('[data-action="toggle-mute"]',()=>this.callbacks.onToggleMute()),this.bindClick('[data-action="toggle-bgm"]',()=>this.callbacks.onToggleBgm()),this.bindClick('[data-action="toggle-touch"]',()=>this.callbacks.onToggleTouchControls())}bindClick(t,r){const e=this.root.querySelector(t);e&&e.addEventListener("click",r)}ensureStyles(){if(document.getElementById("rr-menu-styles"))return;const t=document.createElement("style");t.id="rr-menu-styles",t.textContent=`
      .rr-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: max(14px, env(safe-area-inset-top)) max(14px, env(safe-area-inset-right)) max(14px, env(safe-area-inset-bottom)) max(14px, env(safe-area-inset-left));
        box-sizing: border-box;
        font-family: "Trebuchet MS", system-ui, sans-serif;
        color: #f8fafc;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-y;
      }
      .rr-overlay > .rr-title-wrap,
      .rr-overlay > .rr-panel-shell,
      .rr-overlay > .rr-modal {
        margin: auto;
      }
      .rr-title-bg {
        background:
          radial-gradient(circle at 50% 24%, rgba(255, 46, 136, 0.24), rgba(249, 115, 22, 0.14) 36%, rgba(2, 6, 23, 0.86) 72%),
          linear-gradient(180deg, rgba(15, 7, 36, 0.55) 0%, rgba(2, 6, 23, 0.72) 100%);
      }
      .rr-panel-bg {
        background: rgba(2, 6, 23, 0.88);
        backdrop-filter: blur(4px);
      }
      .rr-modal-bg {
        background: rgba(2, 6, 23, 0.78);
        backdrop-filter: blur(3px);
      }
      .rr-audio-corner {
        position: absolute;
        top: max(14px, env(safe-area-inset-top));
        right: max(14px, env(safe-area-inset-right));
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 8px;
        z-index: 2;
      }
      .rr-touch-hint {
        margin-bottom: 10px;
        padding: 7px 10px;
        border-radius: 7px;
        background: rgba(14, 116, 144, 0.25);
        border: 1px solid rgba(56, 189, 248, 0.45);
        font-size: 11px;
        color: #bae6fd;
        line-height: 1.35;
      }
      .rr-title-wrap {
        width: 100%;
        max-width: 680px;
        text-align: center;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 14px;
      }
      .rr-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(249, 115, 22, 0.2);
        border: 1px solid rgba(251, 146, 60, 0.65);
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #fdba74;
      }
      .rr-logo {
        margin: 0;
        font-family: "Impact", "Arial Black", sans-serif;
        font-size: clamp(56px, 10vw, 96px);
        line-height: 0.92;
        letter-spacing: 0.04em;
        font-style: italic;
        background: linear-gradient(180deg, #f8fafc 0%, #cbd5e1 46%, #475569 52%, #e2e8f0 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        filter: drop-shadow(0 6px 0 #7c2d12) drop-shadow(0 12px 24px rgba(0, 0, 0, 0.65));
      }
      .rr-logo span {
        background: linear-gradient(180deg, #fef08a 0%, #f97316 55%, #dc2626 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .rr-subline {
        font-size: 14px;
        color: #cbd5e1;
      }
      .rr-cash {
        color: #4ade80;
      }
      .rr-neg {
        color: #f87171;
      }
      .rr-main-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px;
        margin-top: 6px;
      }
      .rr-btn {
        cursor: pointer;
        border: 2px solid transparent;
        border-radius: 8px;
        padding: 11px 22px;
        font-family: "Arial Black", sans-serif;
        font-size: 13px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        transition: transform 0.1s ease, filter 0.12s ease, border-color 0.12s ease;
      }
      .rr-btn:hover:not(:disabled) {
        transform: translateY(-2px);
        filter: brightness(1.08);
      }
      .rr-btn:active:not(:disabled) {
        transform: translateY(0);
      }
      .rr-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .rr-btn-lg {
        padding: 14px 34px;
        font-size: 16px;
      }
      .rr-btn-sm {
        padding: 7px 14px;
        font-size: 11px;
      }
      .rr-btn-primary {
        background: linear-gradient(180deg, #fb923c 0%, #ea580c 100%);
        border-color: #fed7aa;
        color: #fff;
        box-shadow: 0 4px 0 #7c2d12;
      }
      .rr-btn-secondary {
        background: linear-gradient(180deg, #334155 0%, #1e293b 100%);
        border-color: #94a3b8;
        color: #f8fafc;
        box-shadow: 0 4px 0 #0f172a;
      }
      .rr-btn-equipped {
        background: rgba(34, 197, 94, 0.22);
        border-color: #4ade80;
        color: #86efac;
      }
      .rr-btn-ghost {
        background: rgba(15, 23, 42, 0.5);
        border-color: rgba(148, 163, 184, 0.45);
        color: #cbd5e1;
      }
      .rr-chip-btn {
        cursor: pointer;
        border: 1px solid rgba(148, 163, 184, 0.55);
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.85);
        color: #e2e8f0;
        font-size: 11px;
        font-weight: 800;
        padding: 6px 12px;
        letter-spacing: 0.05em;
        white-space: nowrap;
      }
      .rr-chip-btn.rr-btn-on {
        color: #86efac;
        border-color: rgba(74, 222, 128, 0.65);
        background: rgba(20, 83, 45, 0.45);
      }
      .rr-chip-btn.rr-btn-muted {
        color: #94a3b8;
        border-color: rgba(239, 68, 68, 0.55);
        background: rgba(127, 29, 29, 0.35);
      }
      .rr-controls-card {
        width: 100%;
        max-width: 640px;
        margin-top: 10px;
        padding: 12px 16px;
        border-radius: 10px;
        background: rgba(15, 23, 42, 0.78);
        border: 1px solid rgba(148, 163, 184, 0.35);
      }
      .rr-controls-compact {
        margin-top: 14px;
      }
      .rr-controls-compact .rr-controls-grid {
        grid-template-columns: repeat(2, minmax(0, max-content));
        justify-content: space-around;
      }
      .rr-controls-title {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #fbbf24;
        margin-bottom: 8px;
      }
      .rr-controls-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, max-content));
        justify-content: space-between;
        gap: 8px 14px;
        font-size: 12px;
        color: #e2e8f0;
      }
      .rr-ctrl-item {
        white-space: nowrap;
      }
      .rr-controls-sub {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 6px 16px;
        margin-top: 9px;
        padding-top: 8px;
        border-top: 1px solid rgba(148, 163, 184, 0.22);
        font-size: 11px;
        color: #cbd5e1;
      }
      .rr-controls-sub span {
        white-space: nowrap;
      }
      .rr-controls-grid kbd,
      .rr-controls-sub kbd {
        display: inline-block;
        padding: 1px 5px;
        border-radius: 4px;
        background: #334155;
        border: 1px solid #64748b;
        font-family: "Courier New", monospace;
        font-size: 11px;
        font-weight: 700;
        color: #f8fafc;
      }
      .rr-overlay .rr-panel-shell {
        width: 100%;
        max-width: 980px;
        background: rgba(15, 23, 42, 0.94);
        border: 2px solid rgba(148, 163, 184, 0.4);
        border-radius: 14px;
        padding: 16px 20px;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
      }
      .rr-overlay .rr-panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 12px;
      }
      .rr-overlay .rr-heading {
        margin: 0;
        font-family: "Impact", "Arial Black", sans-serif;
        font-size: 26px;
        font-style: italic;
        letter-spacing: 0.06em;
        color: #facc15;
        text-shadow: 0 2px 0 #020617;
      }
      .rr-overlay .rr-cash-pill {
        display: inline-flex;
        align-items: center;
        padding: 5px 14px;
        border-radius: 999px;
        background: rgba(20, 83, 45, 0.78);
        border: 1px solid #4ade80;
        color: #4ade80;
        font-family: "Courier New", monospace;
        font-weight: 800;
        font-size: 14px;
        box-shadow: none;
      }
      .rr-overlay .rr-btn {
        cursor: pointer;
        border: 2px solid transparent;
        border-radius: 8px;
        padding: 10px 20px;
        font-family: "Arial Black", sans-serif;
        font-size: 12px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        transition: transform 0.1s ease, filter 0.12s ease, border-color 0.12s ease;
      }
      .rr-overlay .rr-btn-lg {
        padding: 13px 32px;
        font-size: 15px;
      }
      .rr-overlay .rr-btn-sm {
        padding: 6px 12px;
        font-size: 11px;
      }
      .rr-overlay .rr-badge {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        background: rgba(249, 115, 22, 0.2);
        border: 1px solid rgba(251, 146, 60, 0.65);
        font-family: "Trebuchet MS", system-ui, sans-serif;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: #fdba74;
      }
      .rr-overlay .rr-stat-row {
        display: grid;
        grid-template-columns: 62px 1fr;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: #cbd5e1;
      }
      .rr-overlay .rr-stat-track {
        height: 6px;
        border-radius: 4px;
        background: #1e293b;
        overflow: hidden;
      }
      .rr-overlay .rr-stat-fill {
        height: 100%;
        border-radius: 4px;
        background: linear-gradient(90deg, #f97316, #facc15);
      }
      .rr-overlay .rr-bike-banner {
        position: relative;
        padding: 12px 12px 10px;
      }
      .rr-overlay .rr-bike-desc {
        padding: 8px 12px 2px;
        font-size: 11px;
        color: #94a3b8;
        min-height: 28px;
      }
      .rr-overlay .rr-panel-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid rgba(148, 163, 184, 0.25);
      }
      .rr-track-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }
      .rr-track-card {
        border-radius: 10px;
        overflow: hidden;
        background: #0f172a;
        border: 2px solid rgba(148, 163, 184, 0.35);
        cursor: pointer;
        display: flex;
        flex-direction: column;
      }
      .rr-track-card.is-selected {
        border-color: #f97316;
        box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.35);
      }
      .rr-track-card.is-locked {
        opacity: 0.65;
        cursor: not-allowed;
      }
      .rr-track-preview {
        height: 92px;
        position: relative;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        padding: 8px;
      }
      .rr-diff-tag {
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 3px 8px;
        border-radius: 4px;
        background: rgba(2, 6, 23, 0.75);
      }
      .rr-diff-easy { color: #4ade80; }
      .rr-diff-medium { color: #facc15; }
      .rr-diff-hard { color: #f87171; }
      .rr-lock-pill, .rr-selected-pill {
        font-size: 10px;
        font-weight: 900;
        padding: 3px 8px;
        border-radius: 4px;
        background: #0f172a;
        color: #f8fafc;
      }
      .rr-selected-pill {
        background: #ea580c;
      }
      .rr-track-body {
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex: 1;
      }
      .rr-track-name {
        font-family: "Arial Black", sans-serif;
        font-size: 16px;
        color: #f8fafc;
      }
      .rr-track-desc {
        font-size: 12px;
        color: #94a3b8;
        min-height: 32px;
      }
      .rr-track-meta {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: #e2e8f0;
      }
      .rr-unlock-hint {
        font-size: 11px;
        color: #f87171;
        font-weight: 700;
      }
      .rr-bike-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
      }
      .rr-bike-card {
        border-radius: 10px;
        background: #0f172a;
        border: 2px solid rgba(148, 163, 184, 0.35);
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .rr-bike-card.is-equipped {
        border-color: #4ade80;
      }
      .rr-bike-banner {
        position: relative;
        padding: 16px 12px 12px;
      }
      .rr-bike-stripe {
        height: 4px;
        width: 48px;
        border-radius: 2px;
        margin-bottom: 6px;
      }
      .rr-bike-title {
        font-family: "Arial Black", sans-serif;
        font-size: 16px;
        color: #ffffff;
      }
      .rr-bike-desc {
        padding: 10px 12px 4px;
        font-size: 12px;
        color: #94a3b8;
        min-height: 32px;
      }
      .rr-stat-list {
        padding: 6px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .rr-stat-row {
        display: grid;
        grid-template-columns: 62px 1fr;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        color: #cbd5e1;
      }
      .rr-stat-track {
        height: 7px;
        border-radius: 4px;
        background: #1e293b;
        overflow: hidden;
      }
      .rr-stat-fill {
        height: 100%;
        background: linear-gradient(90deg, #f97316, #facc15);
      }
      .rr-bike-footer {
        padding: 10px 12px 12px;
        margin-top: auto;
        display: flex;
        justify-content: flex-end;
      }
      .rr-upgrades-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        margin-top: 4px;
      }
      .rr-upgrades-4 {
        grid-template-columns: repeat(4, minmax(0, 1fr));
      }
      .rr-upgrade-card {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 10px;
        background: #0f172a;
        border: 1px solid rgba(148, 163, 184, 0.35);
      }
      .rr-upgrade-title {
        font-weight: 800;
        font-size: 12px;
        white-space: nowrap;
      }
      .rr-upgrade-sub {
        font-size: 11px;
        color: #94a3b8;
      }
      .rr-section-label {
        margin: 10px 0 6px;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.14em;
        color: #fbbf24;
      }
      .rr-weapon-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px;
      }
      .rr-weapon-btn {
        cursor: pointer;
        text-align: left;
        border-radius: 8px;
        padding: 10px;
        background: #0f172a;
        border: 1px solid rgba(148, 163, 184, 0.35);
        color: #f8fafc;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .rr-weapon-btn.is-selected {
        border-color: #f97316;
        background: rgba(124, 45, 18, 0.35);
      }
      .rr-weapon-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .rr-weapon-name {
        font-weight: 800;
        font-size: 13px;
      }
      .rr-weapon-desc {
        font-size: 11px;
        color: #94a3b8;
      }
      .rr-weapon-price {
        margin-top: auto;
        font-size: 12px;
        font-weight: 800;
        color: #4ade80;
      }
      .rr-panel-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-top: 16px;
        padding-top: 12px;
        border-top: 1px solid rgba(148, 163, 184, 0.25);
      }
      .rr-modal {
        width: 100%;
        max-width: 460px;
        background: rgba(15, 23, 42, 0.96);
        border: 2px solid rgba(251, 146, 60, 0.55);
        border-radius: 14px;
        padding: 24px;
        text-align: center;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7);
      }
      .rr-modal-actions {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 16px;
      }
      .rr-modal-row {
        display: flex;
        justify-content: center;
        gap: 10px;
      }
      .rr-results-modal {
        max-width: 500px;
      }
      .rr-result-title {
        margin: 8px 0 4px;
        font-family: "Impact", "Arial Black", sans-serif;
        font-size: 44px;
        letter-spacing: 0.04em;
      }
      .rr-result-title.is-gold { color: #facc15; }
      .rr-result-title.is-good { color: #4ade80; }
      .rr-result-title.is-bad { color: #f87171; }
      .rr-result-sub {
        font-size: 13px;
        color: #cbd5e1;
      }
      .rr-unlock-banner {
        margin-top: 12px;
        padding: 8px 12px;
        border-radius: 8px;
        background: rgba(250, 204, 21, 0.16);
        border: 1px solid #facc15;
        color: #fef08a;
        font-weight: 900;
        font-size: 12px;
        letter-spacing: 0.06em;
      }
      .rr-breakdown {
        margin-top: 16px;
        padding: 12px 14px;
        border-radius: 10px;
        background: #020617;
        border: 1px solid rgba(148, 163, 184, 0.25);
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .rr-row {
        display: flex;
        justify-content: space-between;
        font-size: 13px;
        color: #cbd5e1;
      }
      .rr-row-total {
        padding-top: 8px;
        border-top: 1px solid rgba(148, 163, 184, 0.25);
        font-size: 15px;
        color: #f8fafc;
      }
      .rr-row-bank {
        font-size: 13px;
        color: #e2e8f0;
      }
      .rr-results-actions {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      @media (max-width: 780px) {
        .rr-overlay.rr-title-bg {
          flex-direction: column;
          align-items: stretch;
        }
        .rr-audio-corner {
          position: static;
          justify-content: center;
          margin-bottom: 10px;
        }
        .rr-overlay .rr-panel-shell {
          padding: 12px;
        }
        .rr-overlay .rr-panel-header {
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 8px;
        }
        .rr-overlay .rr-heading {
          font-size: 22px;
        }
        .rr-track-grid,
        .rr-bike-grid,
        .rr-weapon-grid,
        .rr-upgrades-row,
        .rr-upgrades-4 {
          grid-template-columns: 1fr;
        }
        .rr-controls-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          justify-items: start;
          gap: 8px 10px;
        }
        .rr-main-actions {
          width: 100%;
          flex-direction: column;
        }
        .rr-main-actions .rr-btn {
          width: 100%;
        }
        .rr-overlay .rr-btn,
        .rr-overlay .rr-btn-sm,
        .rr-chip-btn,
        .rr-weapon-btn {
          min-height: 44px;
        }
        .rr-results-actions {
          grid-template-columns: 1fr;
        }
        .rr-panel-footer {
          flex-direction: column;
          align-items: stretch;
        }
        .rr-panel-footer .rr-btn {
          width: 100%;
        }
        .rr-modal {
          padding: 16px;
        }
        .rr-modal-row {
          flex-wrap: wrap;
        }
      }
      @media (max-height: 460px) and (orientation: landscape) {
        .rr-overlay {
          padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left));
        }
        .rr-title-wrap {
          gap: 8px;
        }
        .rr-logo {
          font-size: clamp(40px, 11vh, 62px);
        }
        .rr-overlay .rr-panel-shell {
          padding: 10px 14px;
        }
        .rr-overlay .rr-panel-header {
          margin-bottom: 8px;
        }
        .rr-overlay .rr-heading {
          font-size: 20px;
        }
        .rr-track-preview {
          height: 60px;
        }
        .rr-track-grid,
        .rr-bike-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 8px;
        }
        .rr-upgrades-4,
        .rr-weapon-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
        }
        .rr-overlay .rr-btn,
        .rr-overlay .rr-btn-sm,
        .rr-chip-btn {
          min-height: 38px;
        }
        .rr-modal {
          max-width: 560px;
          padding: 14px 16px;
        }
        .rr-controls-compact .rr-controls-grid {
          grid-template-columns: repeat(4, minmax(0, max-content));
        }
      }
    `,document.head.appendChild(t)}}function qt(){return{up:!1,down:!1,left:!1,right:!1,attackLeft:!1,attackRight:!1,kick:!1,nitro:!1}}class Be{root;callbacks;wrapper;steerPad;steerLeftInd;steerRightInd;autoGasBtn;muteBtn;bgmBtn;fullscreenBtn;buttons=new Map;activePointers=new Map;steerPointers=new Set;visible=!1;autoGas=!0;muted=!1;bgmEnabled=!0;isFullscreen=!1;lastInput=qt();cleanupFns=[];constructor(t,r){this.root=t,this.callbacks=r,this.ensureStyles(),this.wrapper=document.createElement("div"),this.wrapper.className="rr-touch-ui",this.wrapper.innerHTML=this.buildMarkup(),this.root.innerHTML="",this.root.appendChild(this.wrapper),this.root.style.display="none",this.bindElements(),this.updateAutoGasUi(),this.updateAudioState(this.muted,this.bgmEnabled),this.updateFullscreenSupport(),this.updateFullscreenState(this.isFullscreen)}setVisible(t){this.visible=t,this.root.style.display=t?"":"none",this.wrapper.classList.toggle("is-visible",t),t?this.emitInput(!0):this.resetInput()}setAutoGas(t){this.autoGas=t,this.updateAutoGasUi(),this.emitInput(!1)}isAutoGas(){return this.autoGas}updateAudioState(t,r){this.muted=t,this.bgmEnabled=r,this.muteBtn&&(this.muteBtn.textContent=t?"SFX OFF":"SFX ON",this.muteBtn.classList.toggle("is-off",t)),this.bgmBtn&&(this.bgmBtn.textContent=r?"BGM ON":"BGM OFF",this.bgmBtn.classList.toggle("is-off",!r))}updateFullscreenState(t){this.isFullscreen=t,this.fullscreenBtn&&(this.fullscreenBtn.textContent=t?"EXIT FULL":"FULL",this.fullscreenBtn.classList.toggle("is-on",t))}resetInput(){this.activePointers.clear(),this.steerPointers.clear(),this.updateVisualStates(),this.lastInput=qt(),this.callbacks.onInputChange({...this.lastInput})}destroy(){this.resetInput();for(const t of this.cleanupFns)t();this.cleanupFns=[],this.root.innerHTML=""}buildMarkup(){return`
      <div class="rr-touch-utils">
        <div class="rr-util-group">
          <button type="button" class="rr-util-btn" data-util="auto-gas">AUTO: ON</button>
          <button type="button" class="rr-util-btn" data-util="mute">SFX ON</button>
          <button type="button" class="rr-util-btn" data-util="bgm">BGM ON</button>
        </div>
        <div class="rr-util-group">
          <button type="button" class="rr-util-btn" data-util="fullscreen">FULL</button>
          <button type="button" class="rr-util-btn rr-util-pause" data-util="pause">PAUSE</button>
        </div>
      </div>

      <div class="rr-touch-deck">
        <div class="rr-touch-left">
          <div class="rr-steer-pad" data-steer-pad="true" aria-label="Steering Pad">
            <div class="rr-steer-half rr-steer-left">
              <span class="rr-steer-arrow">&#9664;</span>
            </div>
            <div class="rr-steer-divider"></div>
            <div class="rr-steer-half rr-steer-right">
              <span class="rr-steer-arrow">&#9654;</span>
            </div>
          </div>
          <div class="rr-pedal-row">
            <button type="button" class="rr-pad-btn rr-btn-brake" data-zone="brake">BRAKE</button>
            <button type="button" class="rr-pad-btn rr-btn-gas" data-zone="gas">GAS</button>
          </div>
        </div>

        <div class="rr-touch-right">
          <div class="rr-combat-grid">
            <button type="button" class="rr-pad-btn rr-btn-atk" data-zone="attackLeft">ATK L</button>
            <button type="button" class="rr-pad-btn rr-btn-atk" data-zone="attackRight">ATK R</button>
            <button type="button" class="rr-pad-btn rr-btn-kick" data-zone="kick">KICK</button>
            <button type="button" class="rr-pad-btn rr-btn-nitro" data-zone="nitro">NITRO</button>
          </div>
        </div>
      </div>
    `}bindElements(){this.steerPad=this.wrapper.querySelector('[data-steer-pad="true"]'),this.steerLeftInd=this.wrapper.querySelector(".rr-steer-left"),this.steerRightInd=this.wrapper.querySelector(".rr-steer-right"),this.autoGasBtn=this.wrapper.querySelector('[data-util="auto-gas"]'),this.muteBtn=this.wrapper.querySelector('[data-util="mute"]'),this.bgmBtn=this.wrapper.querySelector('[data-util="bgm"]'),this.fullscreenBtn=this.wrapper.querySelector('[data-util="fullscreen"]');const t=this.wrapper.querySelector('[data-util="pause"]'),r=(s,o,l,h)=>{s.addEventListener(o,l,h),this.cleanupFns.push(()=>s.removeEventListener(o,l,h))};r(this.wrapper,"contextmenu",s=>s.preventDefault()),r(this.wrapper,"touchstart",()=>{this.callbacks.onUserGesture()},{passive:!0}),r(this.wrapper,"pointerdown",()=>{this.callbacks.onUserGesture()},{passive:!0});const e=s=>{const o=this.steerPad.getBoundingClientRect();return(s-o.left)/Math.max(1,o.width)<.5?"steer-left":"steer-right"};r(this.steerPad,"pointerdown",s=>{const o=s;o.preventDefault();try{this.steerPad.setPointerCapture(o.pointerId)}catch{}this.steerPointers.add(o.pointerId),this.activePointers.set(o.pointerId,e(o.clientX)),this.emitInput(!1)}),r(this.steerPad,"pointermove",s=>{const o=s;if(!this.steerPointers.has(o.pointerId))return;o.preventDefault();const l=e(o.clientX);this.activePointers.get(o.pointerId)!==l&&(this.activePointers.set(o.pointerId,l),this.emitInput(!1))});const n=s=>{const o=this.activePointers.delete(s);this.steerPointers.delete(s),o&&this.emitInput(!1)};r(this.steerPad,"pointerup",s=>n(s.pointerId)),r(this.steerPad,"pointercancel",s=>n(s.pointerId)),r(this.steerPad,"lostpointercapture",s=>n(s.pointerId)),this.wrapper.querySelectorAll("[data-zone]").forEach(s=>{const o=s.dataset.zone;this.buttons.set(o,s),r(s,"pointerdown",l=>{const h=l;h.preventDefault();try{s.setPointerCapture(h.pointerId)}catch{}this.activePointers.set(h.pointerId,o),this.emitInput(!1)}),r(s,"pointerup",l=>n(l.pointerId)),r(s,"pointercancel",l=>n(l.pointerId)),r(s,"lostpointercapture",l=>n(l.pointerId))}),r(window,"pointerup",s=>n(s.pointerId)),r(window,"pointercancel",s=>n(s.pointerId)),r(window,"blur",()=>this.resetInput());const a=(s,o)=>{r(s,"click",l=>{l.preventDefault(),this.callbacks.onUserGesture(),o()})};a(this.autoGasBtn,()=>{this.autoGas=!this.autoGas,this.updateAutoGasUi(),this.emitInput(!1)}),a(this.muteBtn,()=>this.callbacks.onToggleMute()),a(this.bgmBtn,()=>this.callbacks.onToggleBgm()),a(this.fullscreenBtn,()=>this.callbacks.onToggleFullscreen()),a(t,()=>{this.resetInput(),this.callbacks.onPause()})}updateAutoGasUi(){if(!this.autoGasBtn)return;this.autoGasBtn.textContent=this.autoGas?"AUTO: ON":"AUTO: OFF",this.autoGasBtn.classList.toggle("is-on",this.autoGas);const t=this.buttons.get("gas");t&&t.classList.toggle("is-auto",this.autoGas)}updateFullscreenSupport(){!(typeof document.documentElement.requestFullscreen=="function"||typeof document.documentElement.webkitRequestFullscreen=="function")&&this.fullscreenBtn&&(this.fullscreenBtn.style.display="none")}emitInput(t){if(!this.visible)return;let r=!1,e=!1,n=!1,i=!1,a=!1,s=!1,o=!1,l=!1;for(const d of this.activePointers.values())switch(d){case"steer-left":r=!0;break;case"steer-right":e=!0;break;case"gas":n=!0;break;case"brake":i=!0;break;case"attackLeft":a=!0;break;case"attackRight":s=!0;break;case"kick":o=!0;break;case"nitro":l=!0;break}const h={up:!i&&(n||this.autoGas),down:i,left:r,right:e,attackLeft:a,attackRight:s,kick:o,nitro:l};this.updateVisualStates(),(t||h.up!==this.lastInput.up||h.down!==this.lastInput.down||h.left!==this.lastInput.left||h.right!==this.lastInput.right||h.attackLeft!==this.lastInput.attackLeft||h.attackRight!==this.lastInput.attackRight||h.kick!==this.lastInput.kick||h.nitro!==this.lastInput.nitro)&&(this.lastInput=h,this.callbacks.onInputChange({...h}))}updateVisualStates(){const t=new Set(this.activePointers.values());this.steerLeftInd.classList.toggle("is-active",t.has("steer-left")),this.steerRightInd.classList.toggle("is-active",t.has("steer-right")),this.buttons.forEach((r,e)=>{r.classList.toggle("is-active",t.has(e))})}ensureStyles(){if(document.getElementById("rr-touch-styles"))return;const t=document.createElement("style");t.id="rr-touch-styles",t.textContent=`
      .rr-touch-ui {
        position: absolute;
        inset: 0;
        display: none;
        pointer-events: none;
        touch-action: none;
        -webkit-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
        font-family: "Trebuchet MS", system-ui, sans-serif;
        z-index: 30;
      }
      .rr-touch-ui.is-visible {
        display: block;
      }

      /* Utility Strip: corner-split under mirrors in landscape/desktop */
      .rr-touch-utils {
        position: absolute;
        top: max(58px, calc(env(safe-area-inset-top) + 52px));
        left: max(10px, env(safe-area-inset-left));
        right: max(10px, env(safe-area-inset-right));
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        pointer-events: none;
      }
      .rr-util-group {
        display: flex;
        align-items: center;
        gap: 6px;
        pointer-events: auto;
      }
      .rr-util-btn {
        cursor: pointer;
        border: 1px solid rgba(203, 213, 225, 0.45);
        border-radius: 7px;
        background: rgba(15, 23, 42, 0.72);
        color: #f8fafc;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.05em;
        padding: 6px 9px;
        min-height: 30px;
        backdrop-filter: blur(4px);
        touch-action: manipulation;
        white-space: nowrap;
      }
      .rr-util-btn.is-on {
        border-color: #4ade80;
        color: #86efac;
        background: rgba(20, 83, 45, 0.65);
      }
      .rr-util-btn.is-off {
        border-color: rgba(248, 113, 113, 0.55);
        color: #fca5a5;
        background: rgba(127, 29, 29, 0.5);
      }
      .rr-util-pause {
        border-color: rgba(251, 191, 36, 0.75);
        color: #fef08a;
        background: rgba(120, 53, 15, 0.68);
      }

      /* Overlay thumb zones (Landscape & Desktop touch mode) */
      .rr-touch-deck {
        position: absolute;
        inset: auto 0 0 0;
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        padding: 0 max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left));
        pointer-events: none;
      }
      .rr-touch-left,
      .rr-touch-right {
        pointer-events: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .rr-touch-left {
        width: clamp(148px, 22vw, 188px);
      }
      .rr-touch-right {
        width: clamp(148px, 22vw, 188px);
      }

      .rr-steer-pad {
        display: flex;
        align-items: stretch;
        height: clamp(68px, 16vh, 92px);
        border-radius: 16px;
        background: rgba(15, 23, 42, 0.52);
        border: 2px solid rgba(148, 163, 184, 0.5);
        overflow: hidden;
        touch-action: none;
        backdrop-filter: blur(3px);
      }
      .rr-steer-half {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background 0.08s ease, color 0.08s ease;
      }
      .rr-steer-arrow {
        font-size: 26px;
        line-height: 1;
        color: rgba(248, 250, 252, 0.85);
        pointer-events: none;
      }
      .rr-steer-half.is-active {
        background: rgba(56, 189, 248, 0.45);
      }
      .rr-steer-half.is-active .rr-steer-arrow {
        color: #ffffff;
        transform: scale(1.12);
      }
      .rr-steer-divider {
        width: 2px;
        background: rgba(148, 163, 184, 0.35);
      }

      .rr-pedal-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .rr-combat-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }

      .rr-pad-btn {
        cursor: pointer;
        border-radius: 12px;
        border: 2px solid rgba(226, 232, 240, 0.45);
        color: #f8fafc;
        font-family: "Arial Black", "Trebuchet MS", sans-serif;
        font-size: 12px;
        letter-spacing: 0.05em;
        min-height: 46px;
        padding: 6px 4px;
        touch-action: none;
        backdrop-filter: blur(3px);
        transition: transform 0.06s ease, filter 0.06s ease, box-shadow 0.08s ease;
      }
      .rr-pad-btn.is-active {
        transform: scale(0.95);
        filter: brightness(1.32);
      }

      .rr-btn-brake {
        background: rgba(185, 28, 28, 0.56);
        border-color: rgba(252, 165, 165, 0.65);
      }
      .rr-btn-brake.is-active {
        box-shadow: 0 0 18px rgba(239, 68, 68, 0.8);
      }
      .rr-btn-gas {
        background: rgba(21, 128, 61, 0.56);
        border-color: rgba(134, 239, 172, 0.65);
      }
      .rr-btn-gas.is-auto {
        border-color: #4ade80;
        box-shadow: inset 0 0 10px rgba(74, 222, 128, 0.4);
      }
      .rr-btn-gas.is-active {
        box-shadow: 0 0 18px rgba(74, 222, 128, 0.85);
      }

      .rr-btn-atk {
        background: rgba(194, 65, 12, 0.6);
        border-color: rgba(253, 186, 116, 0.72);
      }
      .rr-btn-atk.is-active {
        box-shadow: 0 0 18px rgba(251, 146, 60, 0.85);
      }
      .rr-btn-kick {
        background: rgba(190, 24, 93, 0.6);
        border-color: rgba(249, 168, 212, 0.72);
      }
      .rr-btn-kick.is-active {
        box-shadow: 0 0 18px rgba(244, 114, 182, 0.85);
      }
      .rr-btn-nitro {
        background: linear-gradient(135deg, rgba(14, 116, 144, 0.72), rgba(202, 138, 4, 0.68));
        border-color: rgba(250, 204, 21, 0.85);
        color: #fef9c3;
        box-shadow: 0 0 12px rgba(44, 243, 255, 0.25);
      }
      .rr-btn-nitro.is-active {
        box-shadow: 0 0 22px rgba(250, 204, 21, 0.9), 0 0 10px rgba(44, 243, 255, 0.9);
      }

      /* Mobile Portrait Dedicated Gamepad Deck (underneath 16:9 canvas) */
      @media (max-width: 900px) and (orientation: portrait) {
        .rr-touch-ui.is-visible {
          position: relative;
          inset: auto;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 12px 12px max(14px, env(safe-area-inset-bottom));
          background:
            radial-gradient(circle at 50% 0%, rgba(249, 115, 22, 0.16), transparent 60%),
            linear-gradient(180deg, #12091f 0%, #07040d 100%);
          border-top: 2px solid rgba(251, 146, 60, 0.5);
          pointer-events: auto;
          box-sizing: border-box;
        }
        .rr-touch-utils {
          position: static;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 6px;
        }
        .rr-util-btn {
          min-height: 36px;
          padding: 6px 10px;
          font-size: 11px;
          background: rgba(30, 41, 59, 0.9);
        }
        .rr-touch-deck {
          position: static;
          flex: 1;
          align-items: stretch;
          gap: 12px;
          padding: 14px 0 0;
        }
        .rr-touch-left,
        .rr-touch-right {
          width: auto;
          flex: 1;
          justify-content: center;
          gap: 12px;
        }
        .rr-steer-pad {
          flex: 1;
          min-height: 132px;
          max-height: 220px;
          background: rgba(15, 23, 42, 0.88);
          border-width: 2px;
        }
        .rr-steer-arrow {
          font-size: 34px;
        }
        .rr-combat-grid {
          flex: 1;
          min-height: 196px;
          max-height: 290px;
          gap: 10px;
        }
        .rr-pad-btn {
          min-height: 58px;
          font-size: 14px;
          border-radius: 14px;
        }
        .rr-btn-brake,
        .rr-btn-gas {
          min-height: 62px;
        }
      }

      /* Mobile Landscape ultra-compact tuning */
      @media (max-height: 460px) and (orientation: landscape) {
        .rr-touch-utils {
          top: max(48px, calc(env(safe-area-inset-top) + 44px));
        }
        .rr-util-btn {
          min-height: 28px;
          padding: 4px 8px;
          font-size: 10px;
        }
        .rr-touch-left,
        .rr-touch-right {
          width: clamp(138px, 21vw, 174px);
          gap: 6px;
        }
        .rr-steer-pad {
          height: 64px;
        }
        .rr-pad-btn {
          min-height: 42px;
          font-size: 11px;
        }
      }
    `,document.head.appendChild(t)}}const Xt="road-rash-outlaw-progress-v1",Ie=1280,Ee=720,Oe=.05,Ge=1/120,Fe=new Set(tt),Kt=new Set(["none","bat","chain","crowbar"]);function lt(){return{up:!1,down:!1,left:!1,right:!1,attackLeft:!1,attackRight:!1,kick:!1,nitro:!1}}function Ne(){try{const m=typeof window.matchMedia=="function"&&window.matchMedia("(pointer: coarse)").matches,t="ontouchstart"in window||typeof navigator<"u"&&navigator.maxTouchPoints>0;return m||t}catch{return!1}}function Ct(){return{cash:H.cash,ownedBikeIds:[...H.ownedBikeIds],equippedBikeId:H.equippedBikeId,armorLevel:H.armorLevel,nitroLevel:H.nitroLevel,topSpeedLevel:H.topSpeedLevel,accelLevel:H.accelLevel,startingWeapon:H.startingWeapon,unlockedTracks:[...H.unlockedTracks],bestRanks:{...H.bestRanks}}}function kt(m,t,r,e){return typeof m!="number"||!Number.isFinite(m)?e:Math.max(t,Math.min(r,Math.floor(m)))}function $e(){try{const m=window.localStorage.getItem(Xt);if(!m)return Ct();const t=JSON.parse(m),r=new Set(j.map(o=>o.id)),e=Array.isArray(t.ownedBikeIds)?t.ownedBikeIds.filter(o=>typeof o=="string"&&r.has(o)):[];e.includes(j[0].id)||e.unshift(j[0].id);const n=typeof t.equippedBikeId=="string"&&e.includes(t.equippedBikeId)?t.equippedBikeId:e[0],i=Array.isArray(t.unlockedTracks)?t.unlockedTracks.filter(o=>Fe.has(o)):[];i.includes("pacific-coast")||i.unshift("pacific-coast");const a={};if(t.bestRanks&&typeof t.bestRanks=="object")for(const o of tt){const l=t.bestRanks[o];typeof l=="number"&&Number.isFinite(l)&&l>=1&&(a[o]=Math.floor(l))}let s="none";return t.startingWeapon==="club"?s="bat":typeof t.startingWeapon=="string"&&Kt.has(t.startingWeapon)&&(s=t.startingWeapon),{cash:typeof t.cash=="number"&&Number.isFinite(t.cash)?Math.max(0,Math.floor(t.cash)):H.cash,ownedBikeIds:e,equippedBikeId:n,armorLevel:kt(t.armorLevel,0,T.maxArmorLevel,0),nitroLevel:kt(t.nitroLevel,0,T.maxNitroLevel,0),topSpeedLevel:kt(t.topSpeedLevel,0,T.maxTopSpeedLevel,0),accelLevel:kt(t.accelLevel,0,T.maxAccelLevel,0),startingWeapon:s,unlockedTracks:i,bestRanks:a}}catch{return Ct()}}function Y(m){try{window.localStorage.setItem(Xt,JSON.stringify(m))}catch{}}class De{canvas;ctx;appRoot;width=Ie;height=Ee;renderer;hud;audio;menu;touchControls;screen="title";progress;selectedTrack="pacific-coast";lastResult=null;touchEnabled;raceSession=null;attractSession;attractTime=0;settlementPending=!1;settlementDelay=0;lastCountdownAnnounced=4;lastVibrateMs=0;rafId=0;lastFrameTime=0;running=!1;keyInput=lt();touchInput=lt();effectiveInput=lt();boundKeyDown;boundKeyUp;boundUnlockAudio;boundBlur;boundVisibilityChange;boundFullscreenChange;boundResize;constructor(t,r,e,n){this.canvas=t,this.canvas.width=this.width,this.canvas.height=this.height,this.appRoot=n??document.getElementById("app");const i=t.getContext("2d");if(!i)throw new Error("Could not acquire 2D rendering context");this.ctx=i,this.progress=$e(),this.touchEnabled=Ne(),this.renderer=new fe(this.ctx,this.width,this.height),this.hud=new Te,this.audio=new Jt;const a={onStartRace:o=>{this.audio.unlock();const l=o??this.selectedTrack;this.progress.unlockedTracks.includes(l)&&(this.selectedTrack=l),this.startRace(this.selectedTrack)},onNavigate:o=>{this.audio.unlock(),this.navigateTo(o)},onSelectTrack:o=>{this.audio.unlock(),this.progress.unlockedTracks.includes(o)&&(this.selectedTrack=o,this.attractSession=this.createSession(o,!0),this.renderUi())},onBuyBike:o=>{this.audio.unlock(),this.buyBike(o)},onEquipBike:o=>{this.audio.unlock(),this.equipBike(o)},onBuyArmorUpgrade:()=>{this.audio.unlock(),this.buyArmorUpgrade()},onBuyNitroUpgrade:()=>{this.audio.unlock(),this.buyNitroUpgrade()},onBuyTopSpeedUpgrade:()=>{this.audio.unlock(),this.buyTopSpeedUpgrade()},onBuyAccelUpgrade:()=>{this.audio.unlock(),this.buyAccelUpgrade()},onSelectWeapon:o=>{this.audio.unlock(),this.selectWeapon(o)},onResume:()=>{this.audio.unlock(),this.resumeRace()},onRestart:()=>{this.audio.unlock(),this.startRace(this.selectedTrack)},onToggleMute:()=>{this.audio.unlock(),this.toggleMute()},onToggleBgm:()=>{this.audio.unlock(),this.toggleBgm()},onToggleTouchControls:()=>{this.audio.unlock(),this.toggleTouchControls()},onResetProgress:()=>{this.audio.unlock(),this.resetProgress()}};this.menu=new Pe(r,a);const s=e??document.getElementById("touch-root");this.touchControls=s?new Be(s,{onInputChange:o=>{this.touchInput={...o}},onPause:()=>{this.audio.unlock(),this.pauseRace()},onToggleMute:()=>{this.audio.unlock(),this.toggleMute()},onToggleBgm:()=>{this.audio.unlock(),this.toggleBgm()},onToggleFullscreen:()=>{this.audio.unlock(),this.toggleFullscreen()},onUserGesture:()=>{this.audio.unlock()}}):null,this.attractSession=this.createSession(this.selectedTrack,!0),this.boundKeyDown=o=>this.handleKeyDown(o),this.boundKeyUp=o=>this.handleKeyUp(o),this.boundUnlockAudio=()=>this.audio.unlock(),this.boundBlur=()=>this.clearInput(),this.boundVisibilityChange=()=>{document.hidden&&this.screen==="racing"&&this.pauseRace()},this.boundFullscreenChange=()=>this.syncFullscreenState(),this.boundResize=()=>this.renderer.resize(this.width,this.height)}start(){this.running||(this.running=!0,window.addEventListener("keydown",this.boundKeyDown),window.addEventListener("keyup",this.boundKeyUp),window.addEventListener("pointerdown",this.boundUnlockAudio,{passive:!0}),window.addEventListener("touchstart",this.boundUnlockAudio,{passive:!0}),window.addEventListener("blur",this.boundBlur),document.addEventListener("visibilitychange",this.boundVisibilityChange),document.addEventListener("fullscreenchange",this.boundFullscreenChange),window.addEventListener("resize",this.boundResize),this.syncLayoutState(),this.syncFullscreenState(),this.renderUi(),this.lastFrameTime=performance.now(),this.rafId=requestAnimationFrame(t=>this.loop(t)))}destroy(){this.running=!1,this.rafId&&(cancelAnimationFrame(this.rafId),this.rafId=0),window.removeEventListener("keydown",this.boundKeyDown),window.removeEventListener("keyup",this.boundKeyUp),window.removeEventListener("pointerdown",this.boundUnlockAudio),window.removeEventListener("touchstart",this.boundUnlockAudio),window.removeEventListener("blur",this.boundBlur),document.removeEventListener("visibilitychange",this.boundVisibilityChange),document.removeEventListener("fullscreenchange",this.boundFullscreenChange),window.removeEventListener("resize",this.boundResize),this.touchControls?.destroy(),this.audio.stopAll()}getEquippedBike(){return j.find(t=>t.id===this.progress.equippedBikeId)??j[0]}vibrate(t){if(!this.touchEnabled)return;const r=performance.now();if(!(r-this.lastVibrateMs<90)){this.lastVibrateMs=r;try{typeof navigator<"u"&&typeof navigator.vibrate=="function"&&navigator.vibrate(t)}catch{}}}isFullscreenActive(){try{return!!document.fullscreenElement}catch{return!1}}toggleFullscreen(){try{if(this.isFullscreenActive())typeof document.exitFullscreen=="function"&&document.exitFullscreen().catch(()=>{});else{const t=this.appRoot??document.documentElement;t&&typeof t.requestFullscreen=="function"&&t.requestFullscreen().catch(()=>{})}}catch{}}syncFullscreenState(){this.touchControls?.updateFullscreenState(this.isFullscreenActive())}syncLayoutState(){const t=this.screen==="racing";this.appRoot&&(this.appRoot.classList.toggle("is-racing",t),this.appRoot.classList.toggle("touch-enabled",this.touchEnabled)),this.touchControls?.setVisible(t&&this.touchEnabled),this.touchControls?.updateAudioState(this.audio.isMuted(),this.audio.isBgmEnabled()),this.menu.updateTouchButton(this.touchEnabled)}createSession(t,r){const e=V[t]??V["pacific-coast"],n=new ve(e,Ht),i=new ie,a=this.getEquippedBike(),s=new ce(a,this.progress),o=ct.createPack(e,a),l=new de,h=new we(e,n.trackLength,n.segmentLength);r&&(s.data.z=n.segmentLength*8,s.data.speed=s.data.maxSpeed*.62,s.data.gear=3,s.data.rpm=.62);const f={track:e,segments:n.segments,trackLength:n.trackLength,segmentLength:n.segmentLength,player:s.data,rivals:o.map(d=>d.data),cops:l.units,traffic:h.vehicles,particles:[],floatingTexts:[],soundQueue:[],countdown:r?0:3.2,raceTime:0,cameraShake:0,hitStopTimer:0,fovZoom:0,offroadBump:0,chaosLevel:0,activeRivalId:null,copWarning:!1,speedLinesAlpha:r?.12:0,bannerText:null,bannerColor:"#ffd13b",bannerTimer:0,finished:!1};return{road:n,particles:i,player:s,rivals:o,police:l,traffic:h,state:f}}startRace(t){this.clearInput(),this.lastResult=null,this.settlementPending=!1,this.settlementDelay=0,this.lastCountdownAnnounced=4,this.raceSession=this.createSession(t,!1),this.screen="racing",this.syncLayoutState(),this.renderUi()}navigateTo(t){if(t==="racing"){this.raceSession&&this.screen==="paused"?this.resumeRace():this.startRace(this.selectedTrack);return}this.clearInput(),t!=="paused"&&(this.raceSession=null,this.settlementPending=!1,this.audio.updateEngine(0,0,1,!1,!1,!1,0),this.attractSession=this.createSession(this.selectedTrack,!0)),this.screen=t,this.syncLayoutState(),this.renderUi()}pauseRace(){this.screen!=="racing"||!this.raceSession||this.settlementPending||(this.clearInput(),this.screen="paused",this.audio.updateEngine(0,0,1,!1,!1,!1,0),this.syncLayoutState(),this.renderUi())}resumeRace(){this.screen!=="paused"||!this.raceSession||(this.clearInput(),this.screen="racing",this.lastFrameTime=performance.now(),this.syncLayoutState(),this.renderUi())}toggleMute(){this.audio.setMuted(!this.audio.isMuted()),this.menu.updateAudioButtons(this.audio.isMuted(),this.audio.isBgmEnabled()),this.touchControls?.updateAudioState(this.audio.isMuted(),this.audio.isBgmEnabled())}toggleBgm(){this.audio.setBgmEnabled(!this.audio.isBgmEnabled()),this.menu.updateAudioButtons(this.audio.isMuted(),this.audio.isBgmEnabled()),this.touchControls?.updateAudioState(this.audio.isMuted(),this.audio.isBgmEnabled())}toggleTouchControls(){this.touchEnabled=!this.touchEnabled,this.touchEnabled||(this.touchInput=lt(),this.touchControls?.resetInput()),this.syncLayoutState()}buyBike(t){const r=j.find(e=>e.id===t);if(r){if(this.progress.ownedBikeIds.includes(r.id)){this.equipBike(r.id);return}this.progress.cash<r.price||(this.progress.cash-=r.price,this.progress.ownedBikeIds.push(r.id),this.progress.equippedBikeId=r.id,Y(this.progress),this.attractSession=this.createSession(this.selectedTrack,!0),this.renderUi())}}equipBike(t){this.progress.ownedBikeIds.includes(t)&&(this.progress.equippedBikeId=t,Y(this.progress),this.attractSession=this.createSession(this.selectedTrack,!0),this.renderUi())}buyArmorUpgrade(){const t=this.progress.armorLevel;if(t>=T.maxArmorLevel)return;const r=T.armor[t];this.progress.cash<r||(this.progress.cash-=r,this.progress.armorLevel=t+1,Y(this.progress),this.renderUi())}buyNitroUpgrade(){const t=this.progress.nitroLevel;if(t>=T.maxNitroLevel)return;const r=T.nitro[t];this.progress.cash<r||(this.progress.cash-=r,this.progress.nitroLevel=t+1,Y(this.progress),this.renderUi())}buyTopSpeedUpgrade(){const t=this.progress.topSpeedLevel;if(t>=T.maxTopSpeedLevel)return;const r=T.topSpeed[t];this.progress.cash<r||(this.progress.cash-=r,this.progress.topSpeedLevel=t+1,Y(this.progress),this.renderUi())}buyAccelUpgrade(){const t=this.progress.accelLevel;if(t>=T.maxAccelLevel)return;const r=T.accel[t];this.progress.cash<r||(this.progress.cash-=r,this.progress.accelLevel=t+1,Y(this.progress),this.renderUi())}selectWeapon(t){if(!Kt.has(t)||this.progress.startingWeapon===t)return;const r=t==="none"?0:X[t].price;this.progress.cash<r||(this.progress.cash-=r,this.progress.startingWeapon=t,Y(this.progress),this.renderUi())}resetProgress(){this.progress=Ct(),this.selectedTrack="pacific-coast",this.lastResult=null,Y(this.progress),this.attractSession=this.createSession(this.selectedTrack,!0),this.renderUi()}renderUi(){this.menu.renderScreen(this.screen,this.progress,this.selectedTrack,this.lastResult),this.menu.updateAudioButtons(this.audio.isMuted(),this.audio.isBgmEnabled()),this.menu.updateTouchButton(this.touchEnabled)}clearInput(){this.keyInput.up=!1,this.keyInput.down=!1,this.keyInput.left=!1,this.keyInput.right=!1,this.keyInput.attackLeft=!1,this.keyInput.attackRight=!1,this.keyInput.kick=!1,this.keyInput.nitro=!1,this.touchInput=lt(),this.touchControls?.resetInput()}computeEffectiveInput(){const t=this.touchEnabled?this.touchInput:null,r=this.touchEnabled&&this.touchControls?this.touchControls.isAutoGas():!1,e=this.keyInput.down||!!t?.down,n=e?!1:this.keyInput.up||!!t?.up||r;return this.effectiveInput.up=n,this.effectiveInput.down=e,this.effectiveInput.left=this.keyInput.left||!!t?.left,this.effectiveInput.right=this.keyInput.right||!!t?.right,this.effectiveInput.attackLeft=this.keyInput.attackLeft||!!t?.attackLeft,this.effectiveInput.attackRight=this.keyInput.attackRight||!!t?.attackRight,this.effectiveInput.kick=this.keyInput.kick||!!t?.kick,this.effectiveInput.nitro=this.keyInput.nitro||!!t?.nitro,this.effectiveInput}handleKeyDown(t){this.audio.unlock();const r=t.code;if((r==="ArrowUp"||r==="ArrowDown"||r==="ArrowLeft"||r==="ArrowRight"||r==="Space")&&t.preventDefault(),!t.repeat){if(r==="Escape"||r==="KeyP"){if(this.screen==="racing"){this.pauseRace();return}if(this.screen==="paused"){this.resumeRace();return}}if(r==="KeyM"){this.toggleMute();return}if(r==="KeyB"){this.toggleBgm();return}}this.setKeyState(r,!0)}handleKeyUp(t){this.setKeyState(t.code,!1)}setKeyState(t,r){switch(t){case"ArrowUp":case"KeyW":this.keyInput.up=r;break;case"ArrowDown":case"KeyS":this.keyInput.down=r;break;case"ArrowLeft":case"KeyA":this.keyInput.left=r;break;case"ArrowRight":case"KeyD":this.keyInput.right=r;break;case"KeyJ":case"KeyZ":this.keyInput.attackLeft=r;break;case"KeyK":case"KeyX":this.keyInput.attackRight=r;break;case"KeyL":case"KeyC":this.keyInput.kick=r;break;case"Space":case"ShiftLeft":case"ShiftRight":this.keyInput.nitro=r;break}}loop(t){if(!this.running)return;const r=(t-this.lastFrameTime)/1e3;this.lastFrameTime=t;const e=Math.min(Math.max(r,0),Oe);this.screen==="racing"&&this.raceSession?(this.updateRacing(this.raceSession,e),this.renderer.render(this.raceSession.state),this.hud.render(this.ctx,this.width,this.height,this.raceSession.state,this.progress)):this.screen==="paused"&&this.raceSession?(this.renderer.render(this.raceSession.state),this.hud.render(this.ctx,this.width,this.height,this.raceSession.state,this.progress)):(this.updateAttractMode(e),this.renderer.render(this.attractSession.state)),this.rafId=requestAnimationFrame(n=>this.loop(n))}updateAttractMode(t){const{road:r,state:e}=this.attractSession;this.attractTime+=t;const n=e.player,i=n.maxSpeed*.64;n.speed=i,n.z+=i*t;const a=r.trackLength-r.segmentLength*35;n.z>=a&&(n.z=r.segmentLength*8);const s=r.findSegment(n.z),o=Math.sin(this.attractTime*.55)*.34,l=1-Math.exp(-2.4*t);n.x+=(o-n.x)*l,n.lean=Math.max(-.7,Math.min(.7,-s.curve*.14+(o-n.x)*1.4)),n.y=s.p1.world.y;for(let h=0;h<e.rivals.length;h++){const f=e.rivals[h];f.speed=f.maxSpeed*(.58+h%3*.05),f.z+=f.speed*t,f.z>=a&&(f.z=r.segmentLength*(10+h*5));const d=r.findSegment(f.z);f.y=d.p1.world.y}for(let h=0;h<e.traffic.length;h++){const f=e.traffic[h];f.z+=(f.oncoming?-f.speed:f.speed)*t,f.z<0&&(f.z+=r.trackLength),f.z>=r.trackLength&&(f.z-=r.trackLength)}}drainSoundQueue(t){for(;t.soundQueue.length>0;){const r=t.soundQueue.shift();r&&(this.audio.playEvent(r),(r.type==="crash"||r.type==="ko"||r.type==="busted")&&this.vibrate(50))}}updateRacing(t,r){const{road:e,particles:n,player:i,rivals:a,police:s,traffic:o,state:l}=t,h=this.computeEffectiveInput();if(l.hitStopTimer>0){l.hitStopTimer=Math.max(0,l.hitStopTimer-r),this.drainSoundQueue(l);return}const f=l.hitStopTimer,d=Math.max(1,Math.ceil(r/Ge)),c=r/d;for(let v=0;v<d&&!(l.hitStopTimer>0);v++){if(l.countdown>0){l.countdown=Math.max(0,l.countdown-c);const S=Math.ceil(l.countdown);S<this.lastCountdownAnnounced&&S>0&&(this.lastCountdownAnnounced=S,l.soundQueue.push({type:"countdown",intensity:.75})),l.countdown===0&&this.lastCountdownAnnounced>0&&(this.lastCountdownAnnounced=0,l.soundQueue.push({type:"go",intensity:1}))}else!this.settlementPending&&!l.finished&&(l.raceTime+=c);i.update(l,e,n,h,c);for(let S=0;S<a.length;S++)a[S].update(l,e,o,n,c);s.update(l,e,i,n,c),o.update(l,i,a,n,c),ct.resolveCombat(l,i,a,s,n,c),n.update(l,c)}f<=0&&l.hitStopTimer>0&&this.vibrate(20),this.drainSoundQueue(l);const p=l.player,u=Math.min(1.3,p.speed/Math.max(1,p.maxSpeed)),g=p.state==="crashing"||p.state==="running-to-bike",x=(h.left||h.right)&&u>.35?Math.min(1,Math.abs(p.lean)):0;this.audio.updateEngine(u,p.rpm,p.gear,!this.settlementPending,g,l.copWarning,x);const b=p.state==="busted",y=!b&&p.bikeHp<=0,k=l.finished||p.finished||p.state==="finished"||p.z>=l.trackLength;!this.settlementPending&&(b||y||k)&&(this.settlementPending=!0,this.settlementDelay=1.65,l.finished=!0,b?l.bannerText||(l.bannerText="BUSTED!",l.bannerColor="#ff3556",l.bannerTimer=1.65,this.audio.playEvent({type:"busted",intensity:1}),this.vibrate(50)):y?(p.speed=0,l.bannerText||(l.bannerText="WRECKED!",l.bannerColor="#ff4d2e",l.bannerTimer=1.65,this.audio.playEvent({type:"crash",intensity:1}),this.vibrate(50))):(p.finished=!0,p.state="finished",p.finishTime<=0&&(p.finishTime=l.raceTime),l.bannerText||(l.bannerText="FINISH!",l.bannerColor="#ffd13b",l.bannerTimer=1.65,this.audio.playEvent({type:"finish",intensity:1})))),this.settlementPending&&(this.settlementDelay-=r,this.settlementDelay<=0&&this.finishRaceAndSettle())}finishRaceAndSettle(){const t=this.raceSession;if(!t)return;const{state:r}=t,e=r.player,n=r.track,i=this.getEquippedBike(),a=e.state==="busted",s=!a&&e.bikeHp<=0,o=1+r.rivals.length,l=Math.max(1,Math.min(o,Math.round(e.rank||o))),h=e.finishTime>0?e.finishTime:r.raceTime,f=a||s?0:n.prizePool[l-1]??0,d=Math.max(0,e.knockdowns),c=d*T.koBonusPerKnockdown,p=i.armor+this.progress.armorLevel*25,u=Math.max(0,Math.min(1,1-e.bikeHp/Math.max(1,p))),g=s?T.maxRepairCost:Math.round(u*T.maxRepairCost*.7),x=Math.max(0,tt.indexOf(n.id)),b=a?Math.round(T.copFineBase*(1+x*.4)):0,y=f+c-g-b;if(this.progress.cash=Math.max(0,this.progress.cash+y),!a&&!s){const v=this.progress.bestRanks[n.id];(v===void 0||l<v)&&(this.progress.bestRanks[n.id]=l)}let k=null;if(!a&&!s&&l<=3){const v=tt[x+1];v&&!this.progress.unlockedTracks.includes(v)&&(this.progress.unlockedTracks.push(v),k=v)}Y(this.progress),this.lastResult={trackId:n.id,rank:l,totalRacers:o,finishTime:h,prizeMoney:f,koBonus:c,knockdowns:d,repairCost:g,copFine:b,netCash:y,busted:a,wrecked:s,unlockedNextTrack:k},this.settlementPending=!1,this.raceSession=null,this.clearInput(),this.audio.updateEngine(0,0,1,!1,!1,!1,0),this.attractSession=this.createSession(this.selectedTrack,!0),this.screen="results",this.syncLayoutState(),this.renderUi()}}function Ut(){const m=document.getElementById("game-canvas"),t=document.getElementById("ui-root"),r=document.getElementById("touch-root"),e=document.getElementById("app");if(!m||!t)throw new Error("Missing required #game-canvas or #ui-root elements");new De(m,t,r,e).start()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Ut,{once:!0}):Ut();
//# sourceMappingURL=index-CYt0rNij.js.map
