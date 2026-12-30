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

const speedNeedle = document.getElementById("speedNeedle");
const rpmNeedle = document.getElementById("rpmNeedle");

const speedText = document.getElementById("speedText");
const rpmText = document.getElementById("rpmText");

/*=========================================
            CREATE TICKS
=========================================*/

function createTicks(group,total,redStart=false){

    group.innerHTML="";

    for(let i=0;i<=total;i++){

        const angle = 140-(280/total)*i;

        const rad = angle*Math.PI/180;

        let inner = 175;
        let width = 2;

        if(i%5===0){

            inner = 145;
            width = 4;

        }

        if(i%10===0){

            inner = 132;
            width = 5;

        }

        const x1 = CENTER + Math.cos(rad)*inner;
        const y1 = CENTER + Math.sin(rad)*inner;

        const x2 = CENTER + Math.cos(rad)*205;
        const y2 = CENTER + Math.sin(rad)*205;

        const tick = document.createElementNS(SVG_NS,"line");

        tick.setAttribute("x1",x1);
        tick.setAttribute("y1",y1);

        tick.setAttribute("x2",x2);
        tick.setAttribute("y2",y2);

        tick.setAttribute("stroke-width",width);

        if(redStart && i>=50){

            tick.setAttribute("stroke","#ff3030");

        }else{

            tick.setAttribute("stroke","white");

        }

        group.appendChild(tick);

    }

}

/*=========================================
            CREATE NUMBERS
=========================================*/



/*=========================================
        DRAW TICKS & NUMBERS
=========================================*/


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

    let speedTarget = bootSweep ? currentTopSpeed : speed;
    let rpmTarget = bootSweep ? maxRPM : rpm;
    const dt = lastGaugeTime === null ? 1/60 : Math.min(.1,(now-lastGaugeTime)/1000);
    lastGaugeTime = now;

    // Time-based damping, independent of the display refresh rate.
    displayedSpeed += (speedTarget - displayedSpeed) * (1 - Math.exp(-dt / .18));
    displayedRPM += (rpmTarget - displayedRPM) * (1 - Math.exp(-dt / .12));
    displayedSpeed = Math.max(0, Math.min(currentTopSpeed, displayedSpeed));
    displayedRPM = Math.max(0, Math.min(maxRPM, displayedRPM));

    /*=========================
        NEEDLE ANGLES
    =========================*/

    const speedAngle =
        -140 + (displayedSpeed / currentTopSpeed) * 280;

    const rpmAngle =
        -140 + (displayedRPM / maxRPM) * 280;

    speedNeedle.style.transform =
        `translate(-50%,-100%) rotate(${speedAngle}deg)`;

    rpmNeedle.style.transform =
        `translate(-50%,-100%) rotate(${rpmAngle}deg)`;

    speedText.textContent =
        Math.round(displayedSpeed);

    rpmText.textContent =
        Math.round(displayedRPM);
    const levels=[displayedSpeed/currentTopSpeed,displayedRPM/maxRPM];
    ["speed","rpm"].forEach((id,index)=>{
        const amount=Math.max(0,Math.min(1,levels[index]));
        document.getElementById(id+"Arc").setAttribute("d",describeArc(250,250,203,220,220+amount*280));
        document.querySelectorAll("#"+id+"Svg .digitalSegment").forEach((segment,i)=>segment.classList.toggle("lit",amount>(i+.18)/14));
    });


}

/*=========================================
            SHIFT LIGHTS
=========================================*/

function updateShiftLights(force=false){

    const percent = force ? 1 : rpm / maxRPM;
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
    ((coolantTemp-20)/100)*100
);

updateMiniArc(
    "oilArc",
    oilPressure/7*100
);

updateMiniArc(
    "voltArc",
    ((batteryVoltage-12)/3)*100
);

updateMiniNeedle("fuelNeedle", fuelLevel);

updateMiniNeedle(
    "tempNeedle",
    ((coolantTemp - 20) / 100) * 100
);

updateMiniNeedle(
    "oilNeedle",
    (oilPressure / 7) * 100
);

updateMiniNeedle(
    "voltNeedle",
    ((batteryVoltage - 12) / 3) * 100
);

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
function drawDial(ticks,numbers,max,step,divisor=1) {
    ticks.replaceChildren(); numbers.replaceChildren();
    const count=Math.ceil(max/step);
    const tickStyle=clusterTheme.decoration;
    for(let i=0;i<=count;i++){
        const value=i===count?max:i*step;
        if(i===count-1 && max-value<step*.45)continue;
        const angle=(130+value/max*280)*Math.PI/180;
        const x=r=>250+r*Math.cos(angle), y=r=>250+r*Math.sin(angle);
        const line=document.createElementNS(SVG_NS,"line");
        line.setAttribute("x1",x(tickStyle==="segments"?163:tickStyle==="double"?150:158)); line.setAttribute("y1",y(tickStyle==="segments"?163:tickStyle==="double"?150:158));
        line.setAttribute("x2",x(185)); line.setAttribute("y2",y(185));
        line.setAttribute("stroke-width",tickStyle==="bolts"?"6":tickStyle==="edge"?"3":"4"); ticks.append(line);
        const text=document.createElementNS(SVG_NS,"text");
        text.setAttribute("x",x(132)); text.setAttribute("y",y(132));
        text.textContent=Math.round(value/divisor*10)/10; numbers.append(text);
    }
}
function drawDials(){
    decorateDial(document.getElementById("speedSvg"),false);decorateDial(document.getElementById("rpmSvg"),true);
    drawDial(speedTicks,speedNumbers,currentTopSpeed,currentTopSpeed>360?60:currentTopSpeed>230?40:30);
    drawDial(rpmTicks,rpmNumbers,maxRPM,1000,1000);
}
drawDials();
// loadCar redraws dials through applyCluster.
