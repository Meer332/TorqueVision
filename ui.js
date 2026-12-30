/*=========================================
            REVHEADZ UI
=========================================*/

const Buttons = document.querySelectorAll(".mode");
const modeText = document.querySelector(".modeText");

const dashboard = document.getElementById("dashboard");
const warningIcons = document.querySelectorAll(".warningBar > div:not(.shiftLights)");

let currentMode = "Race";

/*--------------------------
        DRIVE MODES
--------------------------*/

const modeColors={Race:"#ff3030","Sport+":"#ff6600",Sport:"#00c6ff",Comfort:"#00ff8c",Eco:"#66ff00"};
modeButtons.forEach(button=>{
    button.onclick=()=>{
        modeButtons.forEach(b=>b.classList.toggle("active",b===button));
        driveMode=button.textContent.trim();
        currentMode=driveMode;
        modeText.textContent=driveMode.toUpperCase();
        document.documentElement.style.setProperty("--accent",modeColors[driveMode]);
    };
});
/*--------------------------
     START BUTTON GLOW
--------------------------*/

function updateUI(){

    if(engineOn){

        startStop.classList.add("engineOn");

    }

    else{

        startStop.classList.remove("engineOn");

    }

}

/*--------------------------
 TURN SIGNALS
--------------------------*/

let left=false;
let right=false;

document.addEventListener("keydown",(e)=>{

    if(e.code==="KeyZ"){

        left=!left;

    }

    if(e.code==="KeyX"){

        right=!right;

    }

});

setInterval(()=>{

    document.getElementById("leftIndicator")
    .style.opacity=left?
    (
        document.getElementById("leftIndicator")
        .style.opacity=="1" ? ".15":"1"
    )
    :"1";

    document.getElementById("rightIndicator")
    .style.opacity=right?
    (
        document.getElementById("rightIndicator")
        .style.opacity=="1" ? ".15":"1"
    )
    :"1";

},350);

/*--------------------------
 RANDOM WARNING TEST
--------------------------*/

setInterval(()=>{

    warningIcons.forEach(i=>i.classList.remove("active"));

    if(Math.random()<0.08){

        warningIcons[
            Math.floor(Math.random()*warningIcons.length)
        ].classList.add("active");

    }

},2500);

/*--------------------------
 MAIN LOOP
--------------------------*/

function uiLoop(){

    updateUI();

    requestAnimationFrame(uiLoop);

}

uiLoop();   