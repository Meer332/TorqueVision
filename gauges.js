/*=========================================
        REVHEADZ SVG GAUGES
=========================================*/

const SVG_NS = "http://www.w3.org/2000/svg";

const CENTER = 250;
const OUTER = 205;

/*=========================================
            DISPLAY VALUES
=========================================*/

let displayedSpeed = 0;
let displayedRPM = 0;

let speedVelocity = 0;
let rpmVelocity = 0;

/*=========================================
            SVG ELEMENTS
=========================================*/

const speedTicks = document.getElementById("speedTicks");
const rpmTicks = document.getElementById("rpmTicks");

const speedNumbers = document.getElementById("speedNumbers");
const rpmNumbers = document.getElementById("rpmNumbers");

const speedText = document.getElementById("speedText");
const rpmText = document.getElementById("rpmText");
let speedScale,rpmScale;
let speedNeedle,rpmNeedle;

/*=========================================
            UPDATE GAUGES
=========================================*/

let lastGaugeTime = null;
function updateGauges(now){

    if(typeof speed !== "number") return;
    if(typeof rpm !== "number") return;
    if(typeof maxRPM !== "number") return;
    if(typeof currentTopSpeed !== "number") currentTopSpeed = 340;

    /*=========================
        NEEDLE PHYSICS
    =========================*/

    let speedTarget = bootSweep ? speedScale.max : speed;
    let rpmTarget = bootSweep ? rpmScale.max : rpm;
    const dt = lastGaugeTime === null ? 1/60 : Math.min(.1,(now-lastGaugeTime)/1000);
    lastGaugeTime = now;

    // Time-based damping, independent of the display refresh rate.
    displayedSpeed += (speedTarget - displayedSpeed) * (1 - Math.exp(-dt / .18));
    displayedRPM += (rpmTarget - displayedRPM) * (1 - Math.exp(-dt / .12));
    displayedSpeed = Math.max(0, Math.min(speedScale.max, displayedSpeed));
    displayedRPM = Math.max(0, Math.min(rpmScale.max, displayedRPM));

    /*=========================
        NEEDLE ANGLES
    =========================*/

    speedNeedle.setAttribute("transform",`rotate(${dialAngle(speedScale,displayedSpeed)} 250 250)`);
    rpmNeedle.setAttribute("transform",`rotate(${dialAngle(rpmScale,displayedRPM)} 250 250)`);
    speedText.textContent = Math.round(displayedSpeed);
    rpmText.textContent = Math.round(displayedRPM);
    for(const [id,scale,value] of [["speed",speedScale,displayedSpeed],["rpm",rpmScale,displayedRPM]]){
        const arc=document.getElementById(id+"Arc");
        arc.setAttribute("d",describeArc(250,250,207,scale.start,dialAngle(scale,value)));
    }

}

/*=========================================
            SHIFT LIGHTS
=========================================*/

function updateShiftLights(force=false){

    const percent = force ? 1 : car.ev?Math.max(0,sim.powerKW)/(car.hp*.7457):rpm / maxRPM;
    document.querySelectorAll(".shiftLights .led").forEach((light,i,all)=>{
        const threshold = .48 + i / Math.max(1, all.length-1) * .49;
        const on = percent >= threshold;
        light.classList.toggle("active", on && i < all.length * .58);
        light.classList.toggle("orange", on && i >= all.length * .58 && i < all.length * .82);
        light.classList.toggle("red", on && i >= all.length * .82);
    });
}

/*=========================================
            ANIMATION LOOP
=========================================*/

function animate(now){

    updateGauges(now);

    updateMiniArc("fuelArc",fuelLevel);

updateMiniArc(
    "tempArcMini",
    ((coolantTemp-20)/(car.ev?55:100))*100
);

updateMiniArc(
    "oilArc",
    oilPressure/7*100
);

updateMiniArc(
    "voltArc",
    car.ev?Math.min(100,sim.regenKW/(car.hp*.7457*.26)*100):((batteryVoltage-12)/3)*100
);

updateMiniNeedle("fuelNeedle", fuelLevel);

updateMiniNeedle(
    "tempNeedle",
    ((coolantTemp - 20) / (car.ev?55:100)) * 100
);

updateMiniNeedle(
    "oilNeedle",
    (oilPressure / 7) * 100
);

updateMiniNeedle(
    "voltNeedle",
    car.ev?Math.min(100,sim.regenKW/(car.hp*.7457*.26)*100):((batteryVoltage - 12) / 3) * 100
);

    // 20–1200 °C: live calibrated brake temperature meter with a fixed high-temperature band.
    const heat=Math.max(0,Math.min(1,(brakeTemp-20)/1180));
    document.getElementById("brakeTempArc").setAttribute("d",describeArc(110,110,72,-120,-120+240*heat));
    document.getElementById("brakeTempNeedle").style.transform=`rotate(${-120+240*heat}deg)`;
    updateShiftLights();

    requestAnimationFrame(animate);

}

requestAnimationFrame(animate);

/*=========================================
            SVG ARC HELPERS
=========================================*/

function polar(cx,cy,r,a){

    a=(a-90)*Math.PI/180;

    return{

        x:cx+r*Math.cos(a),
        y:cy+r*Math.sin(a)

    };

}

function describeArc(cx,cy,r,start,end){

    const s=polar(cx,cy,r,end);
    const e=polar(cx,cy,r,start);

    const large=end-start<=180?0:1;

    return `
M ${s.x} ${s.y}
A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y}
`;

}

/*=========================================
            DRAW RED ARCS
=========================================*/

document
.getElementById("speedArc")
.setAttribute(
"d",
describeArc(
250,
250,
188,
210,
330
)
);

document
.getElementById("rpmArc")
.setAttribute(
"d",
describeArc(
250,
250,
188,
290,
330
)
);


/*=========================================
        MINI GAUGES
=========================================*/

function createMiniArc(id){

    const arc=document.getElementById(id);

    arc.setAttribute(

        "d",

        describeArc(
            110,
            110,
            70,
            210,
            330
        )

    );

}

createMiniArc("fuelArc");
createMiniArc("tempArcMini");
createMiniArc("oilArc");
createMiniArc("voltArc");
function drawBrakeScale(){
    const ticks=document.getElementById("brakeTempTicks");
    ticks.replaceChildren();
    const warning=Math.max(0,Math.min(1,(car.brakeWarn-20)/1180));
    document.getElementById("brakeTempRed").setAttribute("d",describeArc(110,110,78,-120+240*warning,120));
    document.getElementById("brakeTempRail").setAttribute("d",describeArc(110,110,78,-120,120));
    for(const value of [20,250,500,750,1000,1200]){
        const angle=-120+240*(value-20)/1180;
        const a=polar(110,110,57,angle),b=polar(110,110,68,angle);
        const line=document.createElementNS(SVG_NS,"line");
        for(const [key,num] of Object.entries({x1:a.x,y1:a.y,x2:b.x,y2:b.y}))line.setAttribute(key,num);
        line.setAttribute("class","brakeTick");ticks.append(line);
    }
}


/*=========================================
        UPDATE MINI GAUGES
=========================================*/

function updateMiniArc(id,percent){

    percent=Math.max(0,Math.min(100,percent));

    const start=210;
    const end=start+(percent*120/100);

    document
    .getElementById(id)
    .setAttribute(

        "d",

        describeArc(
            110,
            110,
            70,
            start,
            end

        )

    );

}

function updateMiniNeedle(id, percent){

    percent = Math.max(0, Math.min(100, percent));

    const angle = -150 + (percent / 100) * 120;

    document.getElementById(id).style.transform =
        `rotate(${angle}deg)`;

}
// Tick positions, red zone and pointer angle share one calibration.
function drawDial(ticks,numbers,scale) {
    ticks.replaceChildren(); numbers.replaceChildren();
    const divisions=scale.ticks==="fine"?5:scale.ticks==="blocks"?2:4;
    const count=Math.round(scale.max/scale.step);
    const marker={
      blade:{major:165,minor:181,width:5},
      fine:{major:171,minor:184,width:3},
      blocks:{major:166,minor:181,width:8},
      rail:{major:171,minor:183,width:4},
      wedge:{major:165,minor:181,width:7}
    }[scale.ticks];
    for(let i=0;i<=count*divisions;i++){
      const value=i*scale.step/divisions,major=i%divisions===0;
      const angle=(dialAngle(scale,value)-90)*Math.PI/180;
      const x=r=>250+r*Math.cos(angle), y=r=>250+r*Math.sin(angle);
      const red=scale.redline!==null&&value>=scale.redline-500;
      const line=document.createElementNS(SVG_NS,"line");
      const inner=major?marker.major:marker.minor;
      line.setAttribute("x1",x(inner));line.setAttribute("y1",y(inner));
      line.setAttribute("x2",x(187));line.setAttribute("y2",y(187));
      line.setAttribute("stroke-width",major?marker.width:scale.ticks==="fine"?1.5:2.3);
      line.setAttribute("class",(major?"majorTick":"minorTick")+(red?" redTick":""));
      line.setAttribute("data-value",value);
      ticks.append(line);
      if(major){
        const text=document.createElementNS(SVG_NS,"text");
        text.setAttribute("x",x(141));text.setAttribute("y",y(141));
        text.setAttribute("data-value",value);
        text.textContent=value/scale.divisor;
        if(red)text.setAttribute("class","redNumber");
        numbers.append(text);
      }
    }
}
function drawDials(){
    speedScale=analogScale(clusterTheme,false,currentTopSpeed);
    rpmScale=analogScale(clusterTheme,true,maxRPM);
    decorateDial(document.getElementById("speedSvg"),false,speedScale);
    decorateDial(document.getElementById("rpmSvg"),true,rpmScale);
    drawBrakeScale();
    speedNeedle=document.getElementById("speedNeedle");rpmNeedle=document.getElementById("rpmNeedle");
    drawDial(speedTicks,speedNumbers,speedScale);drawDial(rpmTicks,rpmNumbers,rpmScale);
    displayedSpeed=speed;displayedRPM=rpm;
}
drawDials();
