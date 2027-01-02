/* Regression: a GainNode is not an AudioParam; the gain property is. */
const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm"),path=require("path");
const root=path.resolve(__dirname,"..");
const param=()=>({value:0,setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>({frequency:param(),Q:param(),gain:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){},start(){},stop(){},setPeriodicWave(){},disconnect(){}});
class MockContext{
 constructor(){this.state="suspended";this.currentTime=0;this.sampleRate=22050;this.destination={};}
 createGain(){return node();}createDynamicsCompressor(){return node();}createOscillator(){return node();}
 createBiquadFilter(){return node();}createBuffer(){return{getChannelData:()=>new Float32Array(44100)};}
 createBufferSource(){return node();}createPeriodicWave(){return{};}
 resume(){this.state="running";return Promise.resolve();}
}
const button={textContent:"",title:"",setAttribute(){}};
const context=vm.createContext({window:{AudioContext:MockContext},document:{getElementById:()=>button},console,performance});
const source=fs.readFileSync(path.join(root,"expansion.js"),"utf8")+fs.readFileSync(path.join(root,"audio-profiles.js"),"utf8")+fs.readFileSync(path.join(root,"sounds.js"),"utf8");
vm.runInContext(source+"\nlet engineOn=true;let car={name:'Ferrari SF90',idle:900,redline:8500};let sim={rpm:900,throttle:0,shift:0};let driveMode='Race';",context);
assert(vm.runInContext("EngineAudio.start(car.name)",context));
assert(vm.runInContext("EngineAudio.running && EngineAudio.backend==='web' && !EngineAudio.error",context));
vm.runInContext("EngineAudio.context.currentTime=1;EngineAudio.update(sim,car,driveMode,true);EngineAudio.muteToggle();EngineAudio.muteToggle();EngineAudio.stop();",context);
assert(vm.runInContext("!EngineAudio.running",context));
vm.runInContext("car={name:'Rimac Nevera',idle:0,redline:16500,ev:true};sim={rpm:8000,throttle:.8,shift:0,regenKW:0};EngineAudio.start(car.name);EngineAudio.context.currentTime=2;EngineAudio.update(sim,car,driveMode,true);",context);
assert(vm.runInContext("EngineAudio.running && EngineAudio.profile.induction==='electric' && !EngineAudio.error",context));
console.log("PASS: Web Audio gain-node startup, engine updates, mute and stop.");
