/* Original, car-inspired cockpit designs. Each profile has its own combination of
   dial/frame geometry, scale treatment, visual layout, colours, and readout style. */
const lookExpansion=typeof module!=="undefined"?require("./expansion").ExpandedLooks:ExpandedLooks;
const ClusterProfiles=Object.freeze({
 ...Object.fromEntries(Object.entries(lookExpansion).map(([name,p])=>[name,p[0]])),
 // title, style, layout, palette, background face, bezel, ticks, number font, decoration
 "Ferrari SF90":["ROSSA · STRADA","instrument","tach","#ff4747","#181315","#a52c32","white","tech","edge"],
 "Bugatti Chiron":["ATLANTIC · GRAND TOUR","heritage","dual","#60b7ff","#172334","#8fabbc","#e5ecff","serif","double"],
 "Koenigsegg Jesko":["AERO · CIRCUIT","track","tach","#77efff","#0b1b22","#579ba9","#edffff","tech","bolts"],
 "McLaren P1":["CARBON · PULSE","arc","tach","#ff9e32","#1e1810","#a76323","#fff3dd","tech","segments"],
 "Porsche 918 Spyder":["HYBRID · TOURING","split","speed","#b9e743","#182017","#8b9d6b","#edf2e8","sans","double"],
 "Lamborghini Huracan":["TORO · VECTOR","hex","tach","#d9ff50","#192014","#879643","#f4ffe3","tech","bolts"],
 "Porsche GT3 RS":["RS · TRACK","track","dual","#efcd44","#1c1b13","#c0a641","#fff5d5","condensed","segments"],
 "Ferrari 488 GTB":["PISTA · CLASSIC","split","tach","#ff4545","#211115","#a94843","#ffe5dc","serif","double"],
 "Lamborghini Aventador SVJ":["V12 · APEX","hex","speed","#9dfa61","#121c14","#6a9153","#f1ffe7","tech","edge"],
 "McLaren 720S":["VELOCITY · SLIM","rectangular","dual","#ff7a29","#20170d","#ad6229","#fff1de","condensed","edge"],
 "Audi R8 V10 Performance":["V10 · MONOCOCK","instrument","dual","#f35a6c","#201315","#8c464f","#fff5f8","sans","segments"],
 "Porsche 911 Turbo S":["TURBO · CHRONO","classic","tach","#b5c5d8","#17202a","#879bad","#f0f8ff","condensed","double"],
 "Chevrolet Corvette C8 Z06":["Z · ATTACK","track","speed","#ffdf58","#1d1a0d","#9c8832","#fff8d6","tech","edge"],
 "Ford GT":["GT · BLUELINE","rectangular","tach","#4a9bff","#101b29","#4074a2","#e4f3ff","tech","segments"],
 "BMW M4 CSL":["CSL · SPRINT","hex","dual","#68c5ff","#121d29","#496c91","#e9f4ff","tech","edge"],
 "BMW M5 Competition":["M · TOUR","classic","dual","#448fff","#132030","#52719a","#e5f1ff","sans","double"],
 "Mercedes-AMG C63 S":["AMG · NIGHT","arc","speed","#b8d0e0","#151c22","#78919e","#eaf2f8","sans","bolts"],
 "Audi RS6 Avant":["RS · TOURER","rectangular","speed","#ff6070","#1f121c","#b14561","#ffe7ef","condensed","segments"],
 "Nissan GT-R R35 Nismo":["NISMO · GRID","instrument","speed","#fd4057","#17191b","#6d7379","#ffffff","tech","double"],
 "Ford Mustang GT":["GT · HERITAGE","heritage","tach","#53a4ff","#151e2c","#7698bb","#def1ff","serif","bolts"],
 "Dodge Challenger Hellcat":["HEMI · MUSCLE","retro","dual","#ff6549","#241410","#aa6549","#ffd9be","condensed","double"],
 "Toyota GR Supra":["GR · DRIVE","arc","tach","#ff5a42","#24160f","#a86440","#fff1e4","tech","edge"],
 "Nissan Skyline GT-R R34":["R34 · ANALOG","retro","speed","#50b8ff","#10202a","#406e8e","#d7f1ff","condensed","bolts"],
 "Honda Civic Type R":["TYPE R · RACE","track","dual","#ff5666","#240f19","#af3f58","#ffe5ef","condensed","edge"],
 "Volkswagen Golf GTI":["GTI · COCKPIT","split","dual","#ff6959","#211619","#a85b55","#fff0ec","sans","segments"],
 "Toyota GR Yaris":["GR · RALLY","hex","tach","#ff7c6e","#231915","#9d5d50","#fff2e9","condensed","double"],
 "MINI Cooper S":["COOPER · ROUND","classic","speed","#63e1bc","#102521","#568e82","#e0fff5","serif","bolts"],
 "Maruti Suzuki Swift":["SWIFT · CITY","classic","dual","#ff8267","#211715","#956155","#fff1e8","sans","edge"],
 "Hyundai i20 N Line":["N LINE · SPORT","instrument","tach","#77b6ff","#131f2e","#527aa9","#eef7ff","condensed","bolts"],
 "Volkswagen Virtus GT":["VIRTUS · DIGITAL","rectangular","dual","#f5cd71","#221c12","#a88748","#fff3d8","sans","double"],
 "Honda City":["CITY · COMFORT","arc","dual","#83c9ff","#15232c","#6898b4","#e9f8ff","sans","double"],
 "Mahindra Thar 2.0 Turbo":["THAR · TERRAIN","retro","tach","#dfb56d","#271f14","#9b7948","#ffebc1","serif","edge"],
 "Tata Nexon Turbo":["NEXON · MODERN","split","speed","#51dfc7","#122820","#418a74","#e0fff4","tech","segments"]
});
/* Each car has its own physical needle, scale sweep and dial face treatment.
   Values describe original simulation artwork, not OEM instrument specifications. */
const AnalogSpecs=Object.freeze({
 ...Object.fromEntries(Object.entries(lookExpansion).map(([name,p])=>[name,p[1]])),
 // speed sweep, RPM sweep, needle, tick treatment, surface, speed label spacing, RPM label spacing
 "Ferrari SF90":[250,290,"spear","blade","sunburst",50,1000],
 "Bugatti Chiron":[270,260,"chrome","fine","ivory",50,1000],
 "Koenigsegg Jesko":[285,300,"arrow","blocks","carbon",60,1000],
 "McLaren P1":[240,280,"luminous","fine","radial",40,1000],
 "Porsche 918 Spyder":[265,285,"baton","rail","rings",40,1000],
 "Lamborghini Huracan":[250,275,"arrow","wedge","carbon",40,1000],
 "Porsche GT3 RS":[265,300,"spear","blade","matte",40,1000],
 "Ferrari 488 GTB":[280,290,"chrome","wedge","sunburst",40,1000],
 "Lamborghini Aventador SVJ":[280,300,"split","blocks","carbon",50,1000],
 "McLaren 720S":[235,260,"spear","fine","radial",40,1000],
 "Audi R8 V10 Performance":[270,280,"baton","rail","rings",40,1000],
 "Porsche 911 Turbo S":[270,290,"luminous","blade","silver",40,1000],
 "Chevrolet Corvette C8 Z06":[285,290,"arrow","rail","carbon",40,1000],
 "Ford GT":[260,280,"split","blade","radial",50,1000],
 "BMW M4 CSL":[250,270,"split","wedge","carbon",40,1000],
 "BMW M5 Competition":[270,270,"baton","fine","silver",40,1000],
 "Mercedes-AMG C63 S":[275,260,"chrome","blade","silver",40,1000],
 "Audi RS6 Avant":[265,275,"luminous","rail","matte",40,1000],
 "Nissan GT-R R35 Nismo":[285,280,"arrow","blocks","rings",40,1000],
 "Ford Mustang GT":[280,270,"chrome","wedge","radial",40,1000],
 "Dodge Challenger Hellcat":[270,250,"spear","blocks","matte",40,1000],
 "Toyota GR Supra":[250,290,"split","blade","carbon",40,1000],
 "Nissan Skyline GT-R R34":[270,280,"baton","fine","radial",40,1000],
 "Honda Civic Type R":[265,280,"arrow","wedge","matte",40,1000],
 "Volkswagen Golf GTI":[270,260,"luminous","rail","silver",40,1000],
 "Toyota GR Yaris":[260,260,"baton","blocks","matte",40,1000],
 "MINI Cooper S":[300,250,"chrome","fine","ivory",40,1000],
 "Maruti Suzuki Swift":[250,245,"spear","rail","matte",20,1000],
 "Hyundai i20 N Line":[270,270,"split","blade","rings",30,1000],
 "Volkswagen Virtus GT":[275,265,"baton","wedge","silver",30,1000],
 "Honda City":[280,245,"luminous","fine","radial",30,1000],
 "Mahindra Thar 2.0 Turbo":[240,240,"chrome","blocks","ivory",20,1000],
 "Tata Nexon Turbo":[260,250,"arrow","rail","rings",30,1000]
});
function analogScale(profile,isRPM,limit){
 const a=AnalogSpecs[profile.name]||AnalogSpecs["Ferrari SF90"];
 const step=a[isRPM?6:5],sweep=a[isRPM?1:0];
 const max=Math.ceil(limit/step)*step;
 return {step,sweep,start:-sweep/2,max,needle:a[2],ticks:a[3],finish:a[4],
         redline:isRPM?limit:null,divisor:isRPM?1000:1};
}
function dialAngle(scale,value){
 return scale.start+Math.max(0,Math.min(1,value/scale.max))*scale.sweep;
}
const ModeLooks=Object.freeze({
 Race:{color:"#ff4154",text:"RACE",meter:"ATTACK"},
 "Sport+":{color:"#ff9949",text:"SPORT+",meter:"DYNAMIC"},
 Sport:{color:"#6bc5ff",text:"SPORT",meter:"BALANCED"},
 Comfort:{color:"#d3d7e2",text:"COMFORT",meter:"SMOOTH"},
 Eco:{color:"#8be890",text:"ECO",meter:"EFFICIENCY"}
});
const fonts={serif:"Georgia,serif",sans:"Arial,sans-serif",tech:"Orbitron,monospace",condensed:"'Arial Narrow',Arial,sans-serif"};
function clusterProfile(name){
 const [title,style,layout,accent,face,bezel,ink,font,decoration]=ClusterProfiles[name]||ClusterProfiles["Ferrari SF90"];
 return {name,title,style,layout,accent,face,bezel,ink,font,decoration,fontFamily:fonts[font],analog:AnalogSpecs[name]||AnalogSpecs["Ferrari SF90"]};
}
let clusterTheme=clusterProfile("Ferrari SF90");
function applyCluster(name){
 clusterTheme=clusterProfile(name);
 const p=clusterTheme, root=document.documentElement,cluster=document.querySelector(".cluster");
 cluster.dataset.instrument=p.style;cluster.dataset.layout=p.layout;cluster.dataset.decoration=p.decoration;
 cluster.dataset.needle=p.analog[2];cluster.dataset.tickStyle=p.analog[3];cluster.dataset.finish=p.analog[4];
 cluster.dataset.car=name.toLowerCase().replace(/[^a-z0-9]+/g,"-");
 for(const [key,value] of [["accent",p.accent],["dial-face",p.face],["dial-bezel",p.bezel],["dial-ink",p.ink],["dial-font",p.fontFamily]])root.style.setProperty("--"+key,value);
 document.getElementById("clusterName").textContent=name;
 document.getElementById("clusterSignature").textContent=p.title;
 if(typeof drawDials==="function")drawDials();
 if(typeof CabinView!=="undefined")CabinView.setCar(name);
}
function applyDriveLook(mode){
 const p=ModeLooks[mode]||ModeLooks.Sport;
 document.documentElement.style.setProperty("--mode-accent",p.color);
 document.querySelector(".cluster").dataset.driveMode=mode.toLowerCase().replace("+","-plus");
 document.querySelector(".modeText").textContent=p.text;
 const el=document.getElementById("modeMeter");
 el.textContent=p.meter;
 if(typeof CabinView!=="undefined")CabinView.setMode(mode);
}
// Called after the existing gauge elements are mounted.
function decorateDial(svg,isRPM,scale){
 const p=clusterTheme,ns="http://www.w3.org/2000/svg";
 svg.querySelector(".customDial")?.remove();
 svg.querySelector(".physicalNeedle")?.remove();
 const g=document.createElementNS(ns,"g");g.setAttribute("class","customDial");
 function shape(tag,attrs,group=g){const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);group.append(node);return node;}
 // The bezel can be circular, angular or rectangular, but every gauge has a real moving pointer.
 if(["hex","track"].includes(p.style)){
    const edges=p.style==="hex"?"M105 38H395L462 135V365L395 462H105L38 365V135Z":"M92 45H408L468 128V372L408 455H92L32 372V128Z";
    shape("path",{d:edges,class:"customFrame"});
    shape("path",{d:edges,class:"customFrameInner",transform:"translate(25 25) scale(.9)"});
 }else if(["instrument","rectangular"].includes(p.style)){
    shape("rect",{x:25,y:25,width:450,height:450,rx:p.style==="instrument"?74:28,class:"customFrame"});
    shape("rect",{x:43,y:43,width:414,height:414,rx:p.style==="instrument"?62:20,class:"customFrameInner"});
 }else if(p.style==="arc"){
    shape("circle",{cx:250,cy:250,r:227,class:"customFrame"});
    shape("path",{d:"M39 283A212 212 0 1 1 461 283",class:"arcFrame"});
 }else{
    shape("circle",{cx:250,cy:250,r:228,class:"customFrame"});
    shape("circle",{cx:250,cy:250,r:216,class:"customFrameInner"});
 }
 shape("circle",{cx:250,cy:250,r:202,class:"analogFace", "data-finish":scale.finish});
 if(scale.finish==="rings" || scale.finish==="silver" || scale.finish==="ivory"){
    [194,116,111].forEach(r=>shape("circle",{cx:250,cy:250,r,class:"finishRing"}));
 }else if(scale.finish==="carbon"){
    for(let i=-4;i<=4;i++)shape("path",{d:"M"+(178+i*15)+" 178l144 144 M"+(178+i*15)+" 322l144 -144",class:"carbonLine", "clip-path":"circle(100px at 250px 250px)"});
 }else if(scale.finish==="sunburst" || scale.finish==="radial"){
    for(let i=0;i<48;i++){
       const a=i*Math.PI/24;
       shape("line",{x1:250+45*Math.cos(a),y1:250+45*Math.sin(a),x2:250+114*Math.cos(a),y2:250+114*Math.sin(a),class:"faceRay"});
    }
 }
 if(p.decoration==="bolts"){
    for(const [x,y] of [[77,95],[423,95],[77,405],[423,405]])shape("circle",{cx:x,cy:y,r:5,class:"clusterBolt"});
 }else if(p.decoration==="double")shape("circle",{cx:250,cy:250,r:207,class:"clusterFineRing"});
 else if(p.decoration==="segments")for(let i=0;i<16;i++){
    let angle=(130+i*280/15)*Math.PI/180;
    shape("circle",{cx:250+215*Math.cos(angle),cy:250+215*Math.sin(angle),r:3,class:"clusterBolt"});
 }
 else shape("path",{d:"M103 424H155M345 424H397",class:"clusterEdge"});
 // Solid perimeter markings and the tachometer's fixed, calibrated red zone.
 shape("path",{class:"scaleRail",d:describeArc(250,250,197,scale.start,scale.start+scale.sweep)});
 if(isRPM){
    const redStart=Math.max(0,scale.redline-500);
    shape("path",{class:"redZone",d:describeArc(250,250,192,dialAngle(scale,redStart),dialAngle(scale,scale.max))});
 }
 const label=shape("text",{x:250,y:331,class:"scaleUnit","text-anchor":"middle"});label.textContent=isRPM?"×1000 r/min":"km/h";
 svg.insertBefore(g,svg.querySelector(isRPM?"#rpmArc":"#speedArc"));
 const n=document.createElementNS(ns,"g");n.setAttribute("class","physicalNeedle");
 n.setAttribute("id",isRPM?"rpmNeedle":"speedNeedle");
 const forms={
    spear:"M250 66L258 233L256 277H244L242 233Z",
    chrome:"M250 69L255 240L260 267H240L245 240Z",
    arrow:"M250 61L264 92L255 97L255 276H245L245 97L236 92Z",
    luminous:"M245 77Q250 62 255 77L257 267H243Z",
    baton:"M244 74H256L255 276H245Z",
    split:"M250 65L261 239L256 274H244L239 239Z"
 };
 shape("path",{d:forms[scale.needle],class:"needlePointer"},n);
 if(scale.needle==="split" || scale.needle==="chrome" || scale.needle==="luminous")
   shape("path",{d:"M250 88V232",class:"pointerInlay"},n);
 shape("circle",{cx:250,cy:250,r:19,class:"needleHub"},n);
 shape("circle",{cx:250,cy:250,r:8,class:"hubCentre"},n);
 // SVG rotate uses exactly the same calibration as the tick positions.
 n.setAttribute("transform","rotate("+scale.start+" 250 250)");svg.append(n);
}
if(typeof module!=="undefined")module.exports={ClusterProfiles,ModeLooks,AnalogSpecs,clusterProfile,analogScale,dialAngle};
