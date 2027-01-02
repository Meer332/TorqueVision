const assert=require("node:assert/strict");
const crypto=require("node:crypto");
const P=require("../physics");
const {cars,catalogue}=require("../cars");
const {EngineProfiles,SoundModes,engineProfile,firingWave}=require("../audio-profiles");
const {ClusterProfiles,ModeLooks,clusterProfile,AnalogSpecs,analogScale,dialAngle}=require("../clusters");
const step=(s,c,input,seconds)=>{for(let i=0;i<Math.round(seconds*120);i++)P.step(s,c,input,1/120);return s;};
const names=catalogue.map(c=>c[1]);
const waveHashes=new Set(),cockpitHashes=new Set(),analogHashes=new Set();
for(const name of names){
 assert(EngineProfiles[name],name+" audio");assert(ClusterProfiles[name],name+" cockpit");
 const p=engineProfile(name),c=cars[name],theme=clusterProfile(name);
 assert(AnalogSpecs[name],name+" analogue profile");
 const scales=[analogScale(theme,false,c.topSpeed),analogScale(theme,true,c.redline)];
 for(const [i,sc] of scales.entries()){
   assert(sc.sweep>=235&&sc.sweep<=300);
   assert(sc.max>=(i?c.redline:c.topSpeed)&&sc.max%(sc.step)===0);
   assert(dialAngle(sc,0)===sc.start);
   assert(dialAngle(sc,sc.max)===sc.start+sc.sweep);
   assert(dialAngle(sc,sc.max/2)===0);
 }
 analogHashes.add(JSON.stringify([theme.style,...AnalogSpecs[name].slice(0,5)]));
 const a=firingWave(p,"exhaust"),b=firingWave(p,"intake");
 assert(a.real.some(x=>Math.abs(x)>.01)&&b.real.some(x=>Math.abs(x)>.01));
 waveHashes.add(crypto.createHash("sha256").update(Buffer.from(a.real.buffer)).update(Buffer.from(a.imag.buffer)).digest("hex"));
 cockpitHashes.add(JSON.stringify([theme.style,theme.layout,theme.accent,theme.face,theme.bezel,theme.ink,theme.font,theme.decoration]));
 const speeds=Object.keys(P.modes).map(mode=>{
   const s=P.fresh(c,true);P.select(s,"D");step(s,c,{engineOn:true,mode,throttle:true},2);return s.v*3.6;
 });
 for(let i=1;i<speeds.length;i++)assert(speeds[i]<speeds[i-1],name+" drive modes "+speeds);
 if(c.ev){
  const ev=P.fresh(c,true);P.select(ev,"D");assert.equal(P.setManual(ev,true),false);assert.equal(P.shiftManual(ev,c,1),false);assert(c.ratios.length<=2);continue;
 }
 const s=P.fresh(c,true);P.select(s,"D");P.setManual(s,true);
 const drive={engineOn:true,mode:"Race",throttle:true};
 step(s,c,drive,15);
 assert.equal(s.gear,1,name+" auto shifted in manual");
 assert(s.v>0&&s.v <= c.gearSpeeds[0]+.1,name+" first gear limiter");
 const first=s.v;assert(P.shiftManual(s,c,1,"Race"),name+" upshift");
 step(s,c,drive,15);assert.equal(s.gear,2);assert(s.v>first);
 if(s.v>c.gearSpeeds[0]*.985)assert.equal(P.shiftManual(s,c,-1,"Race"),false);
 P.setManual(s,false);step(s,c,drive,15);assert(s.gear>=2);
 const lug=P.fresh(c,true);P.select(lug,"D");P.setManual(lug,true);
 while(lug.gear<c.ratios.length){assert(P.shiftManual(lug,c,1));step(lug,c,{engineOn:true,mode:"Comfort"},1);}
 const normal=P.fresh(c,true);P.select(normal,"D");P.setManual(normal,true);
 step(lug,c,drive,2);step(normal,c,drive,2);assert(lug.v<normal.v,name+" gear torque effect");
 console.log(name,speeds.map(x=>x.toFixed(1)).join(" / "),theme.style,theme.layout,p.cylinders,p.induction);
}
assert.equal(waveHashes.size,50);
assert.equal(cockpitHashes.size,50);
assert.equal(analogHashes.size,50);
console.log("PASS: 50 distinct analogue designs, 100 calibrated scales.");
assert.equal(Object.keys(SoundModes).length,5);
assert.equal(new Set(Object.values(SoundModes).map(x=>x.volume)).size,5);
assert.equal(new Set(Object.values(ModeLooks).map(x=>x.color)).size,5);
console.log("PASS: 50 unique engine/motor waveforms, 50 unique cockpit combinations, all 250 car/drive-mode combinations and manual transmission.");
