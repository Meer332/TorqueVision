const assert=require("node:assert/strict");
const {cars}=require("../cars");
const P=require("../physics");
const {ExpandedVehicles}=require("../expansion");
assert.equal(Object.keys(cars).length,50);
assert.equal(ExpandedVehicles.length,17);
const evs=Object.values(cars).filter(c=>c.ev);assert.equal(evs.length,8);
const step=(s,c,input,t)=>{for(let i=0;i<Math.round(t*120);i++)P.step(s,c,{engineOn:true,mode:"Race",...input},1/120);return s;};
for(const c of Object.values(cars).slice(-17)){
 const s=P.fresh(c,true);P.select(s,"D");step(s,c,{throttle:1},25);
 assert(s.run.sprint>0&&Math.abs(s.run.sprint-c.seconds100)<.24,c.name+" sprint "+s.run.sprint);
 assert(s.run.quarter>s.run.sprint&&s.run.quarter<25,c.name+" quarter "+s.run.quarter);
 assert(s.peakSpeed>=100,c.name+" peak");
 assert(s.v<=c.vmax,c.name+" max speed");
 if(c.ev){
  assert(s.fuel<100&&s.energyUsed>0&&s.rpm>0&&s.powerKW>=0,c.name+" drive energy");
  const fresh=P.fresh(c,true);step(fresh,c,{throttle:1},2);assert.equal(fresh.rpm,0,c.name+" no free-rev");
  assert.equal(P.setManual(fresh,true),false);
  const coast0=P.fresh(c,true),regen=P.fresh(c,true);
  for(const v of [coast0,regen]){v.fuel=70;v.v=80/3.6;P.select(v,"D");}
  step(coast0,c,{regen:0},3);step(regen,c,{regen:3},3);
  assert(regen.v<coast0.v&&regen.fuel>70&&regen.energyRecovered>0,c.name+" regen");
  const high=P.fresh(c,true);high.v=80/3.6;P.select(high,"D");step(high,c,{regen:3,brake:1},2);assert(high.fuel<=100);
  const friction=P.fresh(c,true),blended=P.fresh(c,true);
  for(const v of [friction,blended]){v.fuel=50;v.v=100/3.6;P.select(v,"D");}
  step(friction,c,{brake:.5,regen:0},2);step(blended,c,{brake:.5,regen:3},2);
  assert(blended.brakeTemp<friction.brakeTemp&&blended.energyRecovered>0,c.name+" blended brakes");
 }
 console.log(c.name,"0–100:",s.run.sprint.toFixed(2),"quarter:",s.run.quarter.toFixed(2));
}
console.log("PASS: 17 expansion cars, performance timer, 8 EVs, SOC/discharge, regen, blended brake heat, zero motor idle, EV transmission.");
