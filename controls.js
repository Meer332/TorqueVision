// Momentary analogue touch pedals. Each touch sets a pressure by its vertical
// position (bottom = 0%, top = 100%) and can move independently, so two fingers can brake and accelerate.
const pedalInput={throttle:0,brake:0,clutch:0};
const activePointers=new Map();
const keyboardPedals={throttle:0,brake:0,clutch:0};
function pedalLevel(button,y){
    if(button.dataset.pedal==="clutch")return 1;
    const r=button.querySelector(".progress").getBoundingClientRect();
    return Math.max(0,Math.min(1,(r.bottom-y)/Math.max(1,r.height)));
}
function refreshPedals(){
    for(const name of Object.keys(pedalInput)){
        let value=keyboardPedals[name]||0;
        for(const item of activePointers.values())if(item.name===name)value=Math.max(value,item.level);
        pedalInput[name]=value;
        const el=document.querySelector('[data-pedal="'+name+'"]');
        el.classList.toggle("held",value>0);
        if(name!=="clutch")el.setAttribute("aria-valuenow",String(Math.round(value*100)));
    }
}
function releasePedals(){
    activePointers.clear();
    Object.keys(keys).forEach(k=>keys[k]=false);
    Object.keys(keyboardPedals).forEach(k=>keyboardPedals[k]=0);
    refreshPedals();
}
function releasePointer(event){
    if(activePointers.delete(event.pointerId))refreshPedals();
}
document.querySelectorAll(".pedalButton").forEach(button=>{
    const name=button.dataset.pedal;
    button.addEventListener("pointerdown",event=>{
        if(event.pointerType==="mouse"&&event.button!==0)return;
        event.preventDefault();
        try{button.setPointerCapture(event.pointerId);}catch(_){}
        activePointers.set(event.pointerId,{name,level:pedalLevel(button,event.clientY)});
        refreshPedals();
    });
    button.addEventListener("pointermove",event=>{
        const item=activePointers.get(event.pointerId);
        if(!item||item.name!==name)return;
        item.level=pedalLevel(button,event.clientY);refreshPedals();
    });
    ["pointerup","pointercancel","lostpointercapture"].forEach(type=>button.addEventListener(type,releasePointer));
    button.addEventListener("contextmenu",e=>e.preventDefault());
    // Space/Enter holds the focused pedal; arrow keys provide pressure steps
    // without relying on touch or on a particular phone's pressure sensor.
    button.addEventListener("keydown",e=>{
        if(["Space","Enter","ArrowUp","ArrowDown"].includes(e.code)){
            e.preventDefault();e.stopPropagation();
            if(e.code==="Space"||e.code==="Enter"||name==="clutch")keyboardPedals[name]=1;
            else keyboardPedals[name]=Math.max(0,Math.min(1,(keyboardPedals[name]||0)+(e.code==="ArrowUp"?.1:-.1)));
            refreshPedals();
        }
    });
    button.addEventListener("keyup",e=>{
        if(["Space","Enter","ArrowUp","ArrowDown"].includes(e.code)){
            e.preventDefault();e.stopPropagation();keyboardPedals[name]=0;refreshPedals();
        }
    });
    button.addEventListener("blur",()=>{keyboardPedals[name]=0;refreshPedals();});
});
// Browser gestures or interrupted touches must never leave a pedal held.
window.addEventListener("pointerup",releasePointer,true);
window.addEventListener("pointercancel",releasePointer,true);
window.addEventListener("touchend",e=>{if(e.touches.length===0&&activePointers.size)releasePedals();},{passive:true});
window.addEventListener("touchcancel",e=>{if(e.touches.length===0&&activePointers.size)releasePedals();},{passive:true});
window.addEventListener("blur",releasePedals);
document.addEventListener("visibilitychange",()=>{
    if(document.hidden){releasePedals();if(engineOn)startStop.click();}
});
document.addEventListener("keydown",e=>{
    if(["ArrowUp","ArrowDown"].includes(e.code)&&!["SELECT","INPUT"].includes(document.activeElement.tagName))e.preventDefault();
});
document.getElementById("leftIndicator").addEventListener("click",()=>left=!left);
document.getElementById("rightIndicator").addEventListener("click",()=>right=!right);
