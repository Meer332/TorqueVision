// The selector delegates to the physics model; incompatible direction changes
// do not teleport the simulated vehicle to zero velocity.
document.querySelectorAll(".gearButtons button").forEach(button=>{
    button.addEventListener("click",()=>setSelector(button.textContent.trim()));
});

document.getElementById("transmissionMode").addEventListener("click",toggleManual);
document.getElementById("shiftDown").addEventListener("click",()=>manualShift(-1));
document.getElementById("shiftUp").addEventListener("click",()=>manualShift(1));
document.addEventListener("keydown",e=>{
 if(e.repeat||["SELECT","INPUT"].includes(document.activeElement.tagName))return;
 if(e.code==="KeyQ"){e.preventDefault();manualShift(-1);}
 if(e.code==="KeyE"){e.preventDefault();manualShift(1);}
});
document.getElementById("muteSound").addEventListener("click",e=>{
 const mute=EngineAudio.muteToggle();e.currentTarget.textContent=mute?"♪ OFF":"♪ ON";
 e.currentTarget.setAttribute("aria-pressed",String(mute));e.currentTarget.setAttribute("aria-label",mute?"Unmute engine sound":"Mute engine sound");
});
