/* TorqueVision — single time-based simulation loop. */
const keys={};
const startStop=document.getElementById("startStop");
const modeButtons=document.querySelectorAll(".mode");
const carSelect=document.getElementById("carSelect");
const throttleFill=document.getElementById("throttleFill");
const brakeFill=document.getElementById("brakeFill");
const clutchFill=document.getElementById("clutchFill");
const tempFill=document.getElementById("tempFill");
const tempValue=document.getElementById("tempValue");
const brakeTempValue=document.getElementById("brakeTempValue");
const brakeTempGauge=document.getElementById("brakeTempGauge");
const fuelValue=document.getElementById("fuelValue");
const oilValue=document.getElementById("oilValue");
const voltValue=document.getElementById("voltValue");
const odoText=document.querySelector(".odo span");
const gearDetail=document.getElementById("gearDetail");
let engineOn=false, driveMode="Race", gear="N";
let car= cars["Ferrari SF90"];
let sim=TorquePhysics.fresh(car);
let speed=0,rpm=0,throttle=0,brake=0,coolantTemp=20,brakeTemp=20,fuelLevel=100,oilPressure=0,batteryVoltage=12.4;
let currentTopSpeed=car.topSpeed,idleRPM=car.idle,maxRPM=car.redline,currentGear=1;
let lastFrame=null;
let previousShift=0;
let bootSweep=false;

function populateCars(){
    carSelect.replaceChildren();
    let previousGroup="",group;
    for(const entry of catalogue) {
        if(entry[0]!==previousGroup){group=document.createElement("optgroup");group.label=entry[0];carSelect.append(group);previousGroup=entry[0];}
        const opt=document.createElement("option");opt.value=entry[1];opt.textContent=cars[entry[1]].manufacturer.displayName;group.append(opt);
    }
}
function loadCar(name){
    const manual=sim.manual;
    car=cars[name] || cars["Ferrari SF90"];
    sim=TorquePhysics.fresh(car,engineOn);TorquePhysics.setManual(sim,manual);
    gear="N";currentGear=1;previousShift=0;
    speed=0;rpm=engineOn?car.idle:0;
    currentTopSpeed=car.topSpeed;idleRPM=car.idle;maxRPM=car.redline;
    const spec=car.manufacturer;
    document.getElementById("hp").textContent=spec.powerText;
    document.getElementById("torque").textContent=spec.torqueText;
    document.getElementById("weight").textContent=spec.weightText??"Not verified";
    document.getElementById("topSpeed").textContent=spec.speedText??"Not verified";
    document.getElementById("sprint").textContent=spec.sprint===null?"Not verified":spec.sprint.toFixed(1)+" s";
    document.getElementById("specTrim").textContent=spec.trim;
    document.getElementById("specEngine").textContent=spec.engine;
    document.getElementById("specTransmission").textContent=spec.transmission;
    document.getElementById("specRPM").textContent=spec.redline===null?"RPM limit: simulation estimate "+car.redline:"Max engine RPM: "+spec.redline.toLocaleString("en-US");
    document.getElementById("specNotes").textContent=spec.notes;
    const estimates=document.getElementById("specEstimates");
    estimates.hidden=!car.estimates.length;
    estimates.textContent=car.estimates.length?"Sim estimates only: "+car.estimates.join(" · "):"";
    applyCluster(car.name);document.getElementById("clusterName").textContent=spec.displayName;applyDriveLook(driveMode);EngineAudio.setCar(car.name);
    if(typeof releasePedals==="function")releasePedals();
    renderTransmission();
    renderEngine();
}
populateCars();
carSelect.addEventListener("change",()=>loadCar(carSelect.value));

function setSelector(next){
    if(!TorquePhysics.select(sim,next))return false;
    gear=sim.selector;renderTransmission();return true;
}
function renderTransmission(){
    gear=sim.selector;currentGear=sim.gear;
    document.getElementById("gear").textContent=sim.manual&&gear==="D"?currentGear:gear;
    gearDetail.textContent=gear==="D"?(sim.manual?`M / ${car.ratios.length}`:`${currentGear} / ${car.ratios.length}`):"";
    const button=document.getElementById("transmissionMode");
    button.textContent=sim.manual?"MANUAL":"AUTO";button.setAttribute("aria-pressed",String(sim.manual));
    document.getElementById("shiftControls").hidden=!sim.manual;
    document.querySelector(".right-panel").classList.toggle("manualMode",sim.manual);
    document.getElementById("shiftDown").disabled=!sim.manual||gear!=="D"||currentGear<=1;
    document.getElementById("shiftUp").disabled=!sim.manual||gear!=="D"||currentGear>=car.ratios.length;
    document.querySelectorAll(".gearButtons button").forEach(b=>b.classList.toggle("active",b.textContent.trim()===gear));
}
function toggleManual(){
    TorquePhysics.setManual(sim,!sim.manual);renderTransmission();
}
function manualShift(delta){
    if(!engineOn||!TorquePhysics.shiftManual(sim,car,delta,driveMode))return false;
    renderTransmission();EngineAudio.shift(driveMode,delta<0);return true;
}
function renderEngine(){
    speed=sim.v*TorquePhysics.KMH;rpm=sim.rpm;throttle=sim.throttle*100;brake=sim.brake*100;
    coolantTemp=sim.temp;brakeTemp=sim.brakeTemp;fuelLevel=sim.fuel;oilPressure=sim.oil;batteryVoltage=sim.volts;
    throttleFill.style.height=throttle+"%";brakeFill.style.height=brake+"%";clutchFill.style.width=(sim.clutch*100)+"%";
    document.getElementById("throttlePercent").textContent=Math.round(throttle)+"%";
    document.getElementById("brakePercent").textContent=Math.round(brake)+"%";
    tempFill.style.width=100*Math.max(0,Math.min(1,(sim.temp-20)/100))+"%";
    tempValue.textContent=Math.round(sim.temp)+"°C";
    brakeTempValue.textContent=Math.round(sim.brakeTemp)+"°C";
    brakeTempGauge.dataset.heat=sim.brakeTemp>=car.brakeWarn?"hot":sim.brakeTemp>=car.brakeWarn*.65?"warm":"normal";
    fuelValue.textContent=Math.round(sim.fuel)+"%";
    oilValue.textContent=sim.oil.toFixed(1);
    voltValue.textContent=sim.volts.toFixed(1)+"V";
    odoText.textContent=sim.distance.toFixed(1).padStart(6,"0");
}
startStop.onclick=()=>{
    if(!engineOn && sim.fuel<=0)return;
    engineOn=!engineOn;
    if(engineOn){startEngineSounds();startStop.innerHTML="ENGINE<br>ON";startStop.style.borderColor="#00ff66";}
    else{stopEngineSounds();startStop.innerHTML="ENGINE<br>START";startStop.style.borderColor="#666";if(typeof releasePedals==="function")releasePedals();}
};
document.addEventListener("keydown",e=>keys[e.code]=true);
document.addEventListener("keyup",e=>keys[e.code]=false);

function engineLoop(now){
    const elapsed=lastFrame===null?0:Math.min(.25,(now-lastFrame)/1000);
    lastFrame=now;
    if(!document.hidden){
        const input={engineOn,mode:driveMode,throttle:Math.max(keys.KeyW||keys.ArrowUp?1:0,typeof pedalInput==="undefined"?0:pedalInput.throttle),brake:Math.max(keys.KeyS||keys.ArrowDown?1:0,typeof pedalInput==="undefined"?0:pedalInput.brake),clutch:Math.max(keys.ShiftLeft||keys.ShiftRight?1:0,typeof pedalInput==="undefined"?0:pedalInput.clutch)};
        TorquePhysics.step(sim,car,input,elapsed);
        if(sim.gear!==currentGear){const down=sim.gear<currentGear;renderTransmission();if(engineOn)EngineAudio.shift(driveMode,down);}
        if(engineOn&&sim.fuel<=0)startStop.click();
        renderEngine();
        updateEngineSound();
    }
    requestAnimationFrame(engineLoop);
}
loadCar(carSelect.value);
requestAnimationFrame(engineLoop);
