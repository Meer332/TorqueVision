// The selector delegates to the physics model; incompatible direction changes
// do not teleport the simulated vehicle to zero velocity.
document.querySelectorAll(".gearButtons button").forEach(button=>{
    button.addEventListener("click",()=>setSelector(button.textContent.trim()));
});
