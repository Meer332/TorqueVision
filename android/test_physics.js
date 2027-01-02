const assert=require("node:assert/strict");
const P=require("../physics");
const {cars,catalogue}=require("../cars");
const tick=(s,c,u,seconds,hz=60)=>{for(let i=0;i<Math.round(seconds*hz);i++)P.step(s,c,u,1/hz);return s;};
const race={engineOn:true,mode:"Race",throttle:true};
function sprint(c,hz=60){
    const s=P.fresh(c,true);P.select(s,"D");
    let t=0;
    while(s.v*3.6<100&&t<45){P.step(s,c,race,1/hz);t+=1/hz;}
    assert(s.v*3.6>=100,c.name+" failed to reach 100");
    return {t,s};
}
assert.equal(catalogue.length,50);
for(const c of Object.values(cars)){
    const {t,s}=sprint(c);
    assert(t>=c.seconds100*.80 && t<=c.seconds100*1.25,c.name+" sprint "+t);
    assert(s.gear>=1&&s.gear<=c.gears);
    const coastStart=s.v;
    tick(s,c,{engineOn:true,mode:"Race"},5);
    assert(s.v>coastStart*.60&&s.v<coastStart,c.name+" coast");
    s.v=100/3.6;let braking=0;
    while(s.v>0&&braking<8){P.step(s,c,{engineOn:true,mode:"Race",brake:true},1/60);braking+=1/60;}
    assert(braking>2&&braking<4.5,c.name+" brakes "+braking);
    console.log(c.name,"0–100",t.toFixed(2)+"s","braking",braking.toFixed(2)+"s");
    const full=P.fresh(c,true);P.select(full,"D");tick(full,c,race,90);
    assert(full.v<=c.vmax+1e-8 && full.v>=c.vmax*.84,c.name+" max speed");
    assert(full.rpm<=c.redline && full.distance>0);
    assert.equal(P.select(full,"R"),false);
    assert.equal(P.select(full,"P"),false);
    const stopped=P.fresh(c,true);
    tick(stopped,c,race,2);assert.equal(stopped.v,0);assert(c.ev?stopped.rpm===0:stopped.rpm>c.idle);
    P.select(stopped,"R");tick(stopped,c,race,15);assert(stopped.v*3.6<=36.01 && stopped.v>2);
    const clutch=P.fresh(c,true);P.select(clutch,"D");tick(clutch,c,{engineOn:true,mode:"Race",clutch:true},1);
    tick(clutch,c,{...race,clutch:true},3);assert(c.ev?clutch.v>0:clutch.v===0);
    assert(Math.abs(sprint(c,30).t-sprint(c,120).t)<.06,c.name+" frame-rate variance");
}
const f=cars["Ferrari SF90"], swift=cars["Maruti Suzuki Swift"];
assert(sprint(f).t<4&&sprint(swift).t>10);
const eco=P.fresh(f,true);P.select(eco,"D");tick(eco,f,{...race,mode:"Eco"},2);
const hard=P.fresh(f,true);P.select(hard,"D");tick(hard,f,race,2);assert(eco.v<hard.v);
console.log("PASS — all 50 vehicle profiles, coasting, braking, reverse/park interlock, clutch, top speed and 30/120 Hz consistency.");
