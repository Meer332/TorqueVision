// All simulation values are SI units: metres/second, seconds and m/s².
// The catalogue uses approximate gameplay parameters, not certified vehicle data.
const TorquePhysics = (() => {
    const KMH = 3.6;
    const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
    const approach = (value,target,rate,dt) => value < target
        ? Math.min(target,value + rate*dt) : Math.max(target,value-rate*dt);
    const smooth = (value,target,time,dt) => target+(value-target)*Math.exp(-dt/time);
    const transmissions = {
        5:[3.55,1.95,1.31,.97,.76],
        6:[3.65,2.15,1.52,1.18,.96,.78],
        7:[3.85,2.45,1.75,1.35,1.08,.88,.72],
        8:[4.70,3.05,2.12,1.67,1.29,1.00,.84,.67],
        9:[4.90,3.30,2.25,1.75,1.38,1.14,.95,.79,.65],
        10:[4.70,2.99,2.15,1.80,1.52,1.28,1.00,.85,.69,.64]
    };
    // Distinct accelerator maps, shift schedules, overrun and shift durations.
    const modes = {
        Race:{power:1,response:6,curve:.85,shift:.96,brakeEngine:.72,shiftMultiplier:1,brakeResponse:5.5},
        "Sport+":{power:.91,response:4.8,curve:.96,shift:.90,brakeEngine:.61,shiftMultiplier:1.12,brakeResponse:5.0},
        Sport:{power:.79,response:3.8,curve:1.07,shift:.82,brakeEngine:.48,shiftMultiplier:1.30,brakeResponse:4.6},
        Comfort:{power:.63,response:2.6,curve:1.23,shift:.69,brakeEngine:.32,shiftMultiplier:1.62,brakeResponse:4.0},
        Eco:{power:.46,response:1.7,curve:1.45,shift:.60,brakeEngine:.18,shiftMultiplier:1.90,brakeResponse:3.8}
    };
    function configure(raw) {
        const car={...raw, ratios:raw.ev?(raw.gears===2?[2.2,1]:[1]):(transmissions[raw.gears] || transmissions[6])};
        car.vmax=car.topSpeed/KMH;
        car.powerPerKg=car.hp*745.7*.86/car.weight;
        car.roll=.12;
        // Fit aerodynamic drag to the nominated maximum speed.
        car.drag=Math.max(.00002,(car.powerPerKg/car.vmax-car.roll)/(car.vmax*car.vmax));
        // Calibrate low-speed wheel force to the approximate target 0–100 time.
        // Full-power acceleration becomes power-limited as speed rises.
        function sprint(launch){
            let v=0,t=0;
            while(v<100/KMH && t<40){
                const a=Math.min(launch,car.powerPerKg/Math.max(2,v))-car.roll-car.drag*v*v;
                v+=Math.max(.01,a)*.02;t+=.02;
            }
            return t;
        }
        let low=.9,high=14;
        const target=Math.max(1.8,car.seconds100-.30);
        for(let i=0;i<23;i++){
            const middle=(low+high)/2;
            if(sprint(middle)>target)low=middle;else high=middle;
        }
        car.launch=(low+high)/2;
        car.brake=raw.brake || 8.5;
        // Approximate front-disc thermal capacity (J/K) and fading thresholds.
        // Larger performance brakes have more thermal capacity and ventilation.
        const performance=clamp((car.hp/car.weight-.06)/.55,0,1);
        car.brakeHeatCapacity=car.weight*(4.4+2.2*performance);
        car.brakeCooling=1+performance*.34;
        car.brakeWarn=600+100*performance;
        car.shiftTime=raw.shiftTime || .18;
        car.gearSpeeds=car.ratios.map(r=>car.vmax*1.05*car.ratios[car.ratios.length-1]/r);
        // Calibrate against the actual time-stepped launch including throttle ramp and shifts.
        // PDF sprint figures are targets in Race; unknown figures remain estimates.
        let l=.7,h=car.ev?24:18;
        for(let i=0;i<15;i++){
            car.launch=(l+h)/2;
            const trial=fresh(car,true);select(trial,"D");
            let elapsed=0;
            while(trial.v<100/KMH&&elapsed<40){tick(trial,car,{engineOn:true,mode:"Race",throttle:1},1/120);elapsed+=1/120;}
            if(elapsed>car.seconds100)l=car.launch;else h=car.launch;
        }
        car.launch=(l+h)/2;
        return car;
    }
    function fresh(car,engineOn=false) {
        return {ev:!!car.ev,regenLevel:2,regenKW:0,powerKW:0,energyUsed:0,energyRecovered:0,peakSpeed:0,run:{active:false,t:0,m:0,sprint:null,quarter:null},v:0,rpm:engineOn?car.idle:0,throttle:0,brake:0,clutch:0,gear:1,selector:"N",manual:false,shift:0,cooldown:0,direction:0,distance:0,fuel:100,temp:20,brakeTemp:20,oil:0,volts:12.4};
    }
    function select(state,next) {
        if(!["P","R","N","D"].includes(next))return false;
        if(state.v>1.4 && (next==="P" || (next==="R"&&state.direction===1) || (next==="D"&&state.direction===-1)))return false;
        if(next!==state.selector && state.v<.2){state.gear=1;state.shift=0;state.cooldown=0;state.direction=0;}
        state.selector=next;
        return true;
    }
    function setManual(s,enabled){s.manual=!!enabled&&!s.ev;return s.manual;}
    function shiftManual(s,car,delta,modeName="Sport") {
        if(car.ev||!s.manual||s.selector!=="D"||s.shift>0||![1,-1].includes(delta))return false;
        const next=s.gear+delta;
        if(next<1||next>car.ratios.length)return false;
        if(delta<0 && s.v>car.gearSpeeds[next-1]*.985)return false;
        const mode=modes[modeName]||modes.Sport;
        s.gear=next;
        s.shift=Math.max(.12,car.shiftTime*mode.shiftMultiplier);
        s.cooldown=s.shift+.35;
        return true;
    }
    function tick(s,car,input,dt) {
        const active=!!input.engineOn && s.fuel>0;
        if(car.ev&&Number.isFinite(input.regen))s.regenLevel=clamp(Math.round(input.regen),0,3);
        const mode=modes[input.mode] || modes.Sport;
        const pressure=v=>typeof v==="number"&&Number.isFinite(v)?clamp(v,0,1):v?1:0;
        const th=active?pressure(input.throttle):0,br=pressure(input.brake);
        s.throttle=approach(s.throttle,th,th>s.throttle?mode.response:5,dt);
        s.brake=approach(s.brake,br,br>s.brake?mode.brakeResponse:6,dt);
        s.clutch=car.ev?0:approach(s.clutch,pressure(input.clutch),8,dt);
        s.shift=Math.max(0,s.shift-dt);
        s.cooldown=Math.max(0,s.cooldown-dt);
        const forward=s.selector==="D", reverse=s.selector==="R", connected=forward||reverse;
        const engaged=connected && s.clutch<.95;
        const gearIndex=clamp(s.gear-1,0,car.gearSpeeds.length-1);
        const shiftPoint=car.redline*(.56+(mode.shift-.56)*s.throttle);
        if(active && forward && engaged && !s.manual && s.cooldown===0){
            const inputRPM=s.v/car.gearSpeeds[gearIndex]*car.redline;
            if(s.gear<car.ratios.length && inputRPM>shiftPoint){
                s.gear++;s.shift=car.shiftTime*mode.shiftMultiplier;s.cooldown=s.shift+.45;
            }else if(s.gear>1 && s.v/car.gearSpeeds[gearIndex-1]*car.redline<shiftPoint-car.redline*.15){
                s.gear--;s.shift=car.shiftTime*mode.shiftMultiplier;s.cooldown=s.shift+.45;
            }
        }
        const maxV=reverse?Math.min(car.vmax,36/KMH):car.vmax;
        const gearV=reverse?maxV*1.10:car.gearSpeeds[s.gear-1];
        const wheelRPM=s.v/gearV*car.redline;
        const freeRPM=car.idle+(car.redline-car.idle)*s.throttle*.985;
        // Torque converter / clutch slip allows engine RPM to rise away from rest.
        const stallRPM=car.idle+(car.redline-car.idle)*s.throttle*.31;
        let targetRPM=car.ev?(connected?wheelRPM:0):(engaged ? Math.max(car.idle,wheelRPM,stallRPM) : freeRPM);
        if(s.shift>0)targetRPM=Math.max(car.idle,wheelRPM);
        if(engaged && s.clutch>.02)targetRPM+= (freeRPM-targetRPM)*s.clutch;
        s.rpm=smooth(s.rpm,active?clamp(targetRPM,car.idle,car.redline):0,car.ev?.075:(active?(engaged?.16:.28):.22),dt);

        const previous=s.v;
        const onRoad=s.v>.02;
        const rolling=onRoad?car.roll:0;
        const aero=car.drag*s.v*s.v;
        const engineDrag=!car.ev && active && engaged && onRoad
            ? mode.brakeEngine*(1-s.throttle)*(1-s.clutch)*Math.min(1,s.v/5) : 0;
        const powerLimit=car.powerPerKg/Math.max(s.v,2);
        const shiftCut=s.shift>0 ? .22:1;
        const pedalTorque=Math.pow(s.throttle,mode.curve);
        // Published torque-to-mass influences part-load pulling power; exact torque curves
        // are not supplied, so interpolate a conservative response rather than invent one.
        const blend=car.ev?1:clamp(.80+car.torque/car.weight*.35,.82,1.08);
        const mapped=pedalTorque*(1+(blend-1)*(1-s.throttle));
        let drive=active && connected
            ? Math.min(car.launch,powerLimit)*mapped*mode.power*(1-s.clutch)*shiftCut*(1-s.brake) : 0;
        // Low battery or sustained high pack temperature reduces available motor power.
        if(car.ev)drive*=clamp(s.fuel/7,.18,1)*clamp((76-s.temp)/22,.45,1);
        if(s.manual && forward){
            // In manual mode, gears actually limit acceleration and maximum wheel speed.
            // High gears at low RPM lug; individual ratios matter, not just the display.
            const gearForce=Math.min(1,car.ratios[s.gear-1]/car.ratios[0]*2.25);
            const lowRpm=s.gear===1 ? 1 : clamp(.16+wheelRPM/(car.redline*.40),.16,1);
            const revLimiter=clamp((gearV-s.v)/Math.max(.6,gearV*.025),0,1);
            drive*=gearForce*lowRpm*revLimiter;
        }
        // Reverse is intentionally low-speed; near maximum speed the limiter cuts torque.
        if(reverse)drive=Math.min(2.2,drive)*clamp((maxV-s.v)/1.4,0,1);
        if(forward)drive*=clamp((car.vmax-s.v)/.35,0,1);
        const park=s.selector==="P" ? (s.v>.01?car.brake:0):0;
        const fade=clamp(1-Math.max(0,s.brakeTemp-car.brakeWarn)*.00062,.57,1);
        const serviceBrake=car.brake*Math.pow(s.brake,1.13)*fade;
        let liftRegen=0,brakeRegen=0;
        if(car.ev&&active&&connected&&onRoad&&s.fuel<99.95&&s.regenLevel>0){
            // Maximum recoverable energy is limited by motor power, speed, SOC and battery temperature.
            const batteryAccept=clamp((100-s.fuel)/4,0,1)*clamp((70-s.temp)/28,.1,1);
            const cap=Math.min(3.1,car.hp*745.7*.26/(car.weight*Math.max(2,s.v)))*batteryAccept*Math.min(1,s.v/5);
            liftRegen=Math.min(cap,[0,.28,.74,1.35][s.regenLevel]*(1-s.throttle));
            brakeRegen=Math.min(Math.max(0,cap-liftRegen),serviceBrake*.60);
        }
        const decel=rolling+aero+engineDrag+liftRegen+serviceBrake+park;
        s.v=clamp(s.v+(drive-decel)*dt,0,car.vmax);
        if(reverse && previous<=maxV)s.v=Math.min(maxV,s.v);
        if(s.v<.025 && drive<.12)s.v=0;
        // Front brake discs absorb ~68% of the mechanical work removed by the service brakes.
        // At rest there is no frictional energy, even if the pedal remains held.
        const meanV=(previous+s.v)*.5;
        const frictionWork=car.weight*Math.max(0,serviceBrake-brakeRegen)*meanV*dt;
        const available=car.weight*(.5*previous*previous+drive*meanV*dt);
        const heatJ=.68*Math.max(0,Math.min(frictionWork,available));
        const cooled=smooth(s.brakeTemp,20,Math.max(28,125/(1+meanV*.065)/car.brakeCooling),dt);
        s.brakeTemp=clamp(cooled+heatJ/car.brakeHeatCapacity,20,1250);
        if(s.v===0)s.direction=0;
        else if(!s.direction)s.direction=reverse?-1:1;
        s.distance+=meanV*dt/1000;
        const run=s.run;
        if(forward&&previous<.025&&s.v>=.025&&!run.active){
            run.active=true;run.t=0;run.m=0;run.sprint=null;run.quarter=null;run.mode=input.mode||"Sport";run.mixed=false;
        }
        if(run.active){
            if(run.mode!==(input.mode||"Sport"))run.mixed=true;
            const m0=run.m,t0=run.t;
            run.t+=dt;run.m+=meanV*dt;
            const goal=100/KMH;
            if(run.sprint===null&&previous<goal&&s.v>=goal)run.sprint=t0+dt*(goal-previous)/Math.max(.0001,s.v-previous);
            const q=402.336;
            if(run.quarter===null&&m0<q&&run.m>=q)run.quarter=t0+dt*(q-m0)/Math.max(.0001,run.m-m0);
            if(!forward||s.v===0||(run.sprint!==null&&run.quarter!==null))run.active=false;
        }
        s.peakSpeed=Math.max(s.peakSpeed,s.v*KMH);
        const mechanicalKW=car.weight*drive*meanV/1000;
        if(car.ev){
            const drawKW=active?mechanicalKW/.88+.65:0;
            const recoveredKW=car.weight*(liftRegen+brakeRegen)*meanV/1000*.76;
            s.regenKW=recoveredKW;s.powerKW=drawKW-recoveredKW;
            s.energyUsed+=drawKW*dt/3600;s.energyRecovered+=recoveredKW*dt/3600;
            s.fuel=clamp(s.fuel-s.powerKW*dt/(3600*car.batteryKWh)*100,0,100);
            s.temp=smooth(s.temp,active?29+35*clamp(drawKW/(car.hp*.7457),0,1)+6*clamp(recoveredKW/160,0,1):20,active?95:220,dt);
            s.oil=clamp(s.powerKW/(car.hp*.7457)*7,0,7);
            s.volts=12.4+2.0*clamp(s.fuel/100,0,1);
        }else{
            s.powerKW=mechanicalKW;s.regenKW=0;
            s.fuel=clamp(s.fuel-(active?(.00055+.0025*s.throttle*Math.max(.15,s.rpm/car.redline))*dt:0),0,100);
            s.temp=smooth(s.temp,active?84+17*s.throttle-6*(s.v/car.vmax):20,active?160:300,dt);
            s.oil=active?1.3+4.5*s.rpm/car.redline:0;
            s.volts=active?13.8+.5*s.rpm/car.redline:12.4;
        }
    }
    // Small integration steps keep performance nearly identical on 30/60/120 Hz displays.
    function step(state,car,input,elapsed){
        let remaining=clamp(elapsed,0,.25);
        while(remaining>1e-8){const dt=Math.min(remaining,1/120);tick(state,car,input,dt);remaining-=dt;}
        return state;
    }
    return {configure,fresh,select,setManual,shiftManual,step,modes,KMH};
})();
if(typeof module!=="undefined")module.exports=TorquePhysics;
