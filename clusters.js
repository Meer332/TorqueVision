/* Original, car-inspired cockpit designs. Each profile has its own combination of
   dial/frame geometry, scale treatment, visual layout, colours, and readout style. */
const ClusterProfiles=Object.freeze({
 // title, style, layout, palette, background face, bezel, ticks, number font, decoration
 "Ferrari SF90":["ROSSA · STRADA","digital","tach","#ff4747","#181315","#a52c32","white","tech","edge"],
 "Bugatti Chiron":["ATLANTIC · GRAND TOUR","heritage","dual","#60b7ff","#172334","#8fabbc","#e5ecff","serif","double"],
 "Koenigsegg Jesko":["AERO · CIRCUIT","track","tach","#77efff","#0b1b22","#579ba9","#edffff","tech","bolts"],
 "McLaren P1":["CARBON · PULSE","arc","tach","#ff9e32","#1e1810","#a76323","#fff3dd","tech","segments"],
 "Porsche 918 Spyder":["HYBRID · TOURING","split","speed","#b9e743","#182017","#8b9d6b","#edf2e8","sans","double"],
 "Lamborghini Huracan":["TORO · VECTOR","hex","tach","#d9ff50","#192014","#879643","#f4ffe3","tech","bolts"],
 "Porsche GT3 RS":["RS · TRACK","track","dual","#efcd44","#1c1b13","#c0a641","#fff5d5","condensed","segments"],
 "Ferrari 488 GTB":["PISTA · CLASSIC","split","tach","#ff4545","#211115","#a94843","#ffe5dc","serif","double"],
 "Lamborghini Aventador SVJ":["V12 · APEX","hex","speed","#9dfa61","#121c14","#6a9153","#f1ffe7","tech","edge"],
 "McLaren 720S":["VELOCITY · SLIM","ribbon","dual","#ff7a29","#20170d","#ad6229","#fff1de","condensed","edge"],
 "Audi R8 V10 Performance":["V10 · MONOCOCK","digital","dual","#f35a6c","#201315","#8c464f","#fff5f8","sans","segments"],
 "Porsche 911 Turbo S":["TURBO · CHRONO","classic","tach","#b5c5d8","#17202a","#879bad","#f0f8ff","condensed","double"],
 "Chevrolet Corvette C8 Z06":["Z · ATTACK","track","speed","#ffdf58","#1d1a0d","#9c8832","#fff8d6","tech","edge"],
 "Ford GT":["GT · BLUELINE","ribbon","tach","#4a9bff","#101b29","#4074a2","#e4f3ff","tech","segments"],
 "BMW M4 CSL":["CSL · SPRINT","hex","dual","#68c5ff","#121d29","#496c91","#e9f4ff","tech","edge"],
 "BMW M5 Competition":["M · TOUR","classic","dual","#448fff","#132030","#52719a","#e5f1ff","sans","double"],
 "Mercedes-AMG C63 S":["AMG · NIGHT","arc","speed","#b8d0e0","#151c22","#78919e","#eaf2f8","sans","bolts"],
 "Audi RS6 Avant":["RS · TOURER","ribbon","speed","#ff6070","#1f121c","#b14561","#ffe7ef","condensed","segments"],
 "Nissan GT-R R35 Nismo":["NISMO · GRID","digital","speed","#fd4057","#17191b","#6d7379","#ffffff","tech","double"],
 "Ford Mustang GT":["GT · HERITAGE","heritage","tach","#53a4ff","#151e2c","#7698bb","#def1ff","serif","bolts"],
 "Dodge Challenger Hellcat":["HEMI · MUSCLE","retro","dual","#ff6549","#241410","#aa6549","#ffd9be","condensed","double"],
 "Toyota GR Supra":["GR · DRIVE","arc","tach","#ff5a42","#24160f","#a86440","#fff1e4","tech","edge"],
 "Nissan Skyline GT-R R34":["R34 · ANALOG","retro","speed","#50b8ff","#10202a","#406e8e","#d7f1ff","condensed","bolts"],
 "Honda Civic Type R":["TYPE R · RACE","track","dual","#ff5666","#240f19","#af3f58","#ffe5ef","condensed","edge"],
 "Volkswagen Golf GTI":["GTI · COCKPIT","split","dual","#ff6959","#211619","#a85b55","#fff0ec","sans","segments"],
 "Toyota GR Yaris":["GR · RALLY","hex","tach","#ff7c6e","#231915","#9d5d50","#fff2e9","condensed","double"],
 "MINI Cooper S":["COOPER · ROUND","classic","speed","#63e1bc","#102521","#568e82","#e0fff5","serif","bolts"],
 "Maruti Suzuki Swift":["SWIFT · CITY","classic","dual","#ff8267","#211715","#956155","#fff1e8","sans","edge"],
 "Hyundai i20 N Line":["N LINE · SPORT","digital","tach","#77b6ff","#131f2e","#527aa9","#eef7ff","condensed","bolts"],
 "Volkswagen Virtus GT":["VIRTUS · DIGITAL","ribbon","dual","#f5cd71","#221c12","#a88748","#fff3d8","sans","double"],
 "Honda City":["CITY · COMFORT","arc","dual","#83c9ff","#15232c","#6898b4","#e9f8ff","sans","double"],
 "Mahindra Thar 2.0 Turbo":["THAR · TERRAIN","retro","tach","#dfb56d","#271f14","#9b7948","#ffebc1","serif","edge"],
 "Tata Nexon Turbo":["NEXON · MODERN","split","speed","#51dfc7","#122820","#418a74","#e0fff4","tech","segments"]
});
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
 return {name,title,style,layout,accent,face,bezel,ink,font,decoration,fontFamily:fonts[font]};
}
let clusterTheme=clusterProfile("Ferrari SF90");
function applyCluster(name){
 clusterTheme=clusterProfile(name);
 const p=clusterTheme, root=document.documentElement,cluster=document.querySelector(".cluster");
 cluster.dataset.instrument=p.style;cluster.dataset.layout=p.layout;cluster.dataset.decoration=p.decoration;
 cluster.dataset.car=name.toLowerCase().replace(/[^a-z0-9]+/g,"-");
 for(const [key,value] of [["accent",p.accent],["dial-face",p.face],["dial-bezel",p.bezel],["dial-ink",p.ink],["dial-font",p.fontFamily]])root.style.setProperty("--"+key,value);
 document.getElementById("clusterName").textContent=name;
 document.getElementById("clusterSignature").textContent=p.title;
 if(typeof drawDials==="function")drawDials();
}
function applyDriveLook(mode){
 const p=ModeLooks[mode]||ModeLooks.Sport;
 document.documentElement.style.setProperty("--mode-accent",p.color);
 document.querySelector(".cluster").dataset.driveMode=mode.toLowerCase().replace("+","-plus");
 document.querySelector(".modeText").textContent=p.text;
 const el=document.getElementById("modeMeter");
 el.textContent=p.meter;
}
// Called after the existing gauge elements are mounted.
function decorateDial(svg,isRPM){
 const p=clusterTheme,ns="http://www.w3.org/2000/svg";
 svg.querySelector(".customDial")?.remove();
 const g=document.createElementNS(ns,"g");g.setAttribute("class","customDial");
 function shape(tag,attrs){const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);g.append(node);return node;}
 if(["hex","track"].includes(p.style)){
    const edges=p.style==="hex"?"M105 45H395L462 135V365L395 455H105L38 365V135Z":"M92 55H408L460 128V350L392 442H108L40 350V128Z";
    shape("path",{d:edges,class:"customFrame"});
    shape("path",{d:edges,class:"customFrameInner",transform:"translate(25 25) scale(.9)"});
 }else if(["digital","ribbon"].includes(p.style)){
    shape("rect",{x:25,y:62,width:450,height:376,rx:p.style==="digital"?38:16,class:"customFrame"});
    shape("rect",{x:46,y:84,width:408,height:332,rx:14,class:"customFrameInner"});
    for(let i=0;i<14;i++)shape("rect",{x:54+i*28.5,y:356,width:22,height:14,rx:2,class:"digitalSegment","data-segment":i});
 }else if(p.style==="arc"){
    shape("path",{d:"M36 310V210Q36 45 250 45Q464 45 464 210V310",class:"arcFrame"});
 }else{
    shape("circle",{cx:250,cy:250,r:228,class:"customFrameRing"});
    if(p.style==="heritage")shape("circle",{cx:250,cy:250,r:112,class:"heritageCore"});
 }
 if(p.decoration==="bolts"){
    for(const [x,y] of [[77,95],[423,95],[77,405],[423,405]])shape("circle",{cx:x,cy:y,r:5,class:"clusterBolt"});
 }else if(p.decoration==="double")shape("circle",{cx:250,cy:250,r:192,class:"clusterFineRing"});
 else if(p.decoration==="segments")for(let i=0;i<16;i++){
    let angle=(130+i*280/15)*Math.PI/180;
    shape("circle",{cx:250+215*Math.cos(angle),cy:250+215*Math.sin(angle),r:3,class:"clusterBolt"});
 }
 else shape("path",{d:"M103 424H155M345 424H397",class:"clusterEdge"});
 svg.insertBefore(g,svg.querySelector(isRPM?"#rpmArc":"#speedArc"));
}
if(typeof module!=="undefined")module.exports={ClusterProfiles,ModeLooks,clusterProfile};
