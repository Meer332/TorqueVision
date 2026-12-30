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


modeButtons.forEach(button=>{
    button.onclick=()=>{
        modeButtons.forEach(b=>b.classList.toggle("active",b===button));
        driveMode=button.textContent.trim();
        currentMode=driveMode;
        applyDriveLook(driveMode);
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
 MAIN LOOP
--------------------------*/

function uiLoop(){

    updateUI();

    requestAnimationFrame(uiLoop);

}

uiLoop();   