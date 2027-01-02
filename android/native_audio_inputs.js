const {cars}=require("../cars");
const {engineProfile}=require("../audio-profiles");
for(const c of Object.values(cars)){const p=engineProfile(c.name);
 console.log([c.name,p.cylinders,p.layout,p.induction,p.body,p.rasp,p.uneven,p.resonance,p.boost,c.idle,c.redline,p.litres,p.pipe,p.muffle,p.intake,p.overrun,p.hybrid].join("\t"));}
