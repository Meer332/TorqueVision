const assert=require("node:assert/strict");
const {catalogue}=require("../cars");
const {InteriorProfiles,CabinModes,interiorProfile}=require("../interiors");
const signatures=new Set();
for(const [,name] of catalogue){
 assert(InteriorProfiles[name],name+" missing interior");
 const p=interiorProfile(name);
 assert(p.name===name&&p.rake>=.15&&p.rake<=.5);
 signatures.add(JSON.stringify(InteriorProfiles[name]));
 for(const color of [p.upper,p.lower,p.metal,p.stitch])assert(/^#[0-9a-f]{6}$/i.test(color),name+" color invalid");
 assert([2,3,4].includes(p.spokes));
}
assert.equal(signatures.size,33);
assert.equal(Object.keys(CabinModes).length,5);
assert.equal(new Set(Object.values(CabinModes).map(x=>x.color)).size,5);
console.log("PASS: 33 dedicated interior profiles and five distinct ambient lighting modes.");
