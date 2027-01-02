const assert=require("node:assert/strict");
const P=require("../physics");
const {cars}=require("../cars");
const {ManufacturerSpecs,PS_TO_HP}=require("../manufacturer-specs");
const {engineProfile}=require("../audio-profiles");
const expected=[
[1000,"PS",800,1570,340,2.5,8,8],[1500,"PS",1600,1995,420,2.4,7,16],[1280,"hp",1500,1420,null,null,9,8],
[916,"PS",900,1490,350,2.8,7,8],[887,"PS",1280,1675,345,2.6,7,8],[640,"PS",600,1422,326,2.9,7,10],
[525,"PS",465,1450,296,3.2,7,6],[670,"PS",760,1475,331,3,7,8],[770,"PS",720,1525,351,2.8,7,12],
[720,"PS",770,1419,341,2.9,7,8],[620,"PS",580,1595,331,3.1,7,10],[650,"PS",800,1640,330,2.7,8,6],
[670,"hp",623,1585,313,null,8,8],[647,"hp",746,1385,347,null,7,6],[550,"PS",650,1625,307,3.7,8,6],
[625,"PS",750,1895,305,3.3,8,8],[510,"PS",700,1755,290,4,9,8],[600,"PS",800,2100,305,3.6,8,8],
[600,"hp",652,1753,null,null,6,6],[480,"hp",563,1702,null,null,10,8],[717,"hp",889,2005,null,null,8,8],
[382,"hp",499,1542,249,null,8,6],[280,"PS",392,1560,null,null,6,6],[329,"PS",420,1448,275,5.4,6,4],
[245,"PS",370,null,250,6.3,7,4],[272,"PS",370,1280,null,null,6,3],[192,"PS",280,1175,233,6.7,null,4],
[81.58,"PS",111.7,925,null,null,5,3],[120,"PS",172,null,null,null,7,3],[150,"PS",250,1275,null,null,7,4],
[121,"PS",145,1110,null,null,6,4],[150,"hp",320,null,null,null,6,4],[120,"PS",170,null,null,null,6,3]];
const displacement=[4,8,5,3.8,4.6,5.2,4,3.9,6.5,4,5.2,3.8,5.5,3.5,3,4.4,4,4,3.8,5,6.2,3,2.6,2,2,1.6,2,1.2,1,1.5,1.5,2,1.2];
const modes=["Race","Sport+","Sport","Comfort","Eco"];
const names=Object.keys(ManufacturerSpecs);
assert.equal(names.length,33);
const step=(state,c,inputs,seconds)=>{for(let i=0;i<seconds*120;i++)P.step(state,c,{engineOn:true,...inputs},1/120);return state;};
names.forEach((name,i)=>{
 const c=cars[name],s=c.manufacturer,p=engineProfile(name),[power,unit,torque,kg,kph,sprint,gears,cylinders]=expected[i];
 assert.deepEqual([s.power,s.unit,s.torque,s.kg,s.kph,s.sprint,s.gears,p.cylinders],expected[i],name);
 assert.equal(p.litres,displacement[i],name);
 assert.equal(c.hp,unit==="PS"?power*PS_TO_HP:power,name);
 assert.equal(c.torque,torque);if(kg!==null)assert.equal(c.weight,kg);else assert(c.estimates.some(t=>t.startsWith("weight")));
 if(kph!==null)assert.equal(c.topSpeed,kph);else assert(c.estimates.some(t=>t.startsWith("speed")));
 if(gears!==null)assert.equal(c.gears,gears);
 if(sprint!==null){const state=P.fresh(c,true);P.select(state,"D");let t=0;while(state.v*3.6<100&&t<50){P.step(state,c,{engineOn:true,mode:"Race",throttle:1},1/120);t+=1/120;}assert(Math.abs(t-sprint)<.075,name+" sprint "+t);}
 else assert(c.estimates.some(t=>t.startsWith("0–100")));
 for(const mode of modes){
  const levels=[.2,.5,1].map(throttle=>{const state=P.fresh(c,true);P.select(state,"D");step(state,c,{mode,throttle},2);assert(Math.abs(state.throttle-throttle)<1e-8);return state.v;});
  assert(levels[0]<levels[1]&&levels[1]<levels[2],name+" "+mode+" progressive accelerator "+levels);
  const braking=[0,.2,.5,1].map(brake=>{const state=P.fresh(c,true);P.select(state,"D");state.v=80/3.6;step(state,c,{mode,brake},1);assert(Math.abs(state.brake-brake)<1e-8);return state.v;});
  assert(braking[0]>braking[1]&&braking[1]>braking[2]&&braking[2]>braking[3],name+" "+mode+" progressive brake "+braking);
 }
});
assert.equal(cars["Ferrari SF90"].redline,8000);
assert.equal(cars["Koenigsegg Jesko"].manufacturer.powerText,"1,280–1,600 hp");
assert.equal(cars["Lamborghini Huracan"].manufacturer.speedText,">325 km/h");
assert.equal(cars["Maruti Suzuki Swift"].manufacturer.powerText,"81.58 PS");
console.log("PASS: 33 PDF specification profiles, 33 acoustic displacements, verified sprint targets and progressive accelerator/brake across all five modes.");
