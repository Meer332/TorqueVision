const assert=require("node:assert/strict");
const P=require("../physics");
const {cars}=require("../cars");
const tick=(s,c,u,t,hz=60)=>{for(let i=0;i<Math.round(t*hz);i++)P.step(s,c,u,1/hz);};
const brake={engineOn:true,mode:"Race",brake:true};
for(const c of Object.values(cars)){
 let s=P.fresh(c,true);P.select(s,"D");tick(s,c,brake,10);assert.equal(s.brakeTemp,20,c.name+" stationary heat");
 let coast=P.fresh(c,true);P.select(coast,"D");coast.v=Math.min(35,c.vmax);tick(coast,c,{engineOn:true,mode:"Race"},3);assert.equal(coast.brakeTemp,20,c.name+" coast heat");
 function stop(v,hz=60){let x=P.fresh(c,true);P.select(x,"D");x.v=v;for(let i=0;i<8*hz&&x.v>0;i++)P.step(x,c,brake,1/hz);return x;}
 let normal=stop(100/P.KMH),fast=stop(Math.min(200/P.KMH,c.vmax));
 assert(normal.brakeTemp>35&&normal.brakeTemp<150,c.name+" cold-to-hot "+normal.brakeTemp);
 assert(fast.brakeTemp>normal.brakeTemp,c.name+" greater energy");
 let warm=fast.brakeTemp;tick(fast,c,{engineOn:false,mode:"Race"},60);assert(fast.brakeTemp<warm&&fast.brakeTemp>=20,c.name+" cool");
 assert(Math.abs(stop(100/P.KMH,30).brakeTemp-stop(100/P.KMH,120).brakeTemp)<1,c.name+" dt");
 console.log(c.name,normal.brakeTemp.toFixed(1)+"°C after 100–0",warm.toFixed(1)+"°C after faster stop");
}
console.log("PASS: brake heat, cooling, stationary and coasting checks for all 33 cars.");
