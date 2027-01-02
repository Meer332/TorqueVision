/* TorqueVision 1.5: original, individually configured cockpit artwork.
   Canvas-rendered offline; no OEM photographs, logos or dashboard replicas. */
const InteriorProfiles=Object.freeze({
 ...(typeof module!=="undefined"?require("./expansion").ExpandedCabins:ExpandedCabins),
 // dash architecture, wheel, spokes, vent form, console, skin, main leather, lower trim, metal, stitch, wheel wrap, windshield rake
 "Ferrari SF90":["sculpted","flat",3,"blade","bridge","carbon","#271b1c","#6b2528","#99989b","#ed4044","alcantara",.40],
 "Bugatti Chiron":["arch","round",4,"capsule","spine","leather","#2b3036","#a17754","#c4ad8c","#e1bb90","twoTone",.32],
 "Koenigsegg Jesko":["track","yoke",2,"slit","floating","carbon","#172a31","#294653","#8caeb6","#77efff","alcantara",.46],
 "McLaren P1":["wing","flat",3,"vertical","bridge","carbon","#2d2923","#704821","#b39b7b","#ffa23b","alcantara",.44],
 "Porsche 918 Spyder":["twin","round",3,"round","tablet","carbon","#252624","#544d3d","#c0bcb1","#bfd955","leather",.36],
 "Lamborghini Huracan":["angular","hex",3,"hex","toggle","alcantara","#292e1b","#4c5727","#979f76","#d6ff5c","alcantara",.42],
 "Porsche GT3 RS":["twin","round",3,"stack","rally","alcantara","#292826","#3c3425","#a7a4a0","#f3cc35","alcantara",.35],
 "Ferrari 488 GTB":["sculpted","flat",3,"round","bridge","leather","#2b1d1b","#8c3429","#b2a19a","#ee5448","twoTone",.39],
 "Lamborghini Aventador SVJ":["angular","hex",3,"blade","spine","carbon","#171e1b","#3f6040","#9daea2","#89f85a","alcantara",.47],
 "McLaren 720S":["wing","oval",3,"slit","floating","leather","#2a2420","#865021","#b2a69b","#ff8840","leather",.45],
 "Audi R8 V10 Performance":["wrap","flat",3,"turbine","dualscreen","carbon","#202128","#512b34","#aeafb9","#ff5469","leather",.36],
 "Porsche 911 Turbo S":["horizon","round",3,"capsule","tablet","leather","#252a32","#785744","#c0c3ce","#bdd4ef","twoTone",.34],
 "Chevrolet Corvette C8 Z06":["wing","squared",2,"blade","spine","leather","#28261e","#595027","#b4a782","#ffd74d","leather",.43],
 "Ford GT":["track","yoke",2,"vertical","rally","carbon","#172331","#293f62","#7797be","#4f9cff","alcantara",.46],
 "BMW M4 CSL":["wrap","flat",3,"hex","floating","carbon","#202836","#314c6b","#a0aec2","#6ecbff","alcantara",.33],
 "BMW M5 Competition":["horizon","round",3,"blade","dualscreen","leather","#252b37","#7e5a42","#b9c9e1","#529cff","twoTone",.29],
 "Mercedes-AMG C63 S":["wrap","squared",3,"turbine","tablet","aluminium","#20282c","#5a504b","#c8cbd2","#d1e4f0","leather",.31],
 "Audi RS6 Avant":["horizon","flat",3,"slit","dualscreen","carbon","#2a232c","#593443","#b1a4b5","#ff697c","leather",.29],
 "Nissan GT-R R35 Nismo":["angular","round",3,"vertical","rally","carbon","#26272b","#512d35","#acadb7","#eb3f57","alcantara",.34],
 "Ford Mustang GT":["twin","round",3,"round","classic","aluminium","#252b34","#293e56","#a6b7cb","#65a7ff","leather",.31],
 "Dodge Challenger Hellcat":["twin","squared",4,"rect","classic","leather","#30211f","#794537","#aea4a0","#ff6549","twoTone",.28],
 "Toyota GR Supra":["sculpted","flat",3,"slit","floating","alcantara","#2d2625","#82483c","#b6a6a1","#ff6956","leather",.37],
 "Nissan Skyline GT-R R34":["pod","round",3,"rect","classic","aluminium","#1b2832","#355068","#b1b9c2","#6bbdff","leather",.26],
 "Honda Civic Type R":["angular","flat",3,"hex","rally","alcantara","#302329","#752839","#b7a5af","#ff4768","alcantara",.32],
 "Volkswagen Golf GTI":["horizon","flat",3,"blade","floating","plaid","#28282e","#593837","#b6abb1","#ff6959","twoTone",.28],
 "Toyota GR Yaris":["pod","round",3,"turbine","rally","alcantara","#30271f","#71453c","#bab1a4","#ef7c66","alcantara",.29],
 "MINI Cooper S":["arch","round",3,"round","classic","leather","#1d322e","#6c927b","#b5c9bd","#6de2b6","twoTone",.25],
 "Maruti Suzuki Swift":["pod","round",3,"round","classic","fabric","#332c2b","#51423e","#aaa7a1","#fa8c70","rubber",.23],
 "Hyundai i20 N Line":["wrap","flat",3,"blade","tablet","fabric","#202e41","#3f566b","#a6b9c7","#76b6ff","leather",.24],
 "Volkswagen Virtus GT":["horizon","flat",3,"rect","dualscreen","leather","#312926","#765e3e","#c7bba9","#f3c970","twoTone",.24],
 "Honda City":["horizon","round",3,"capsule","tablet","leather","#28353c","#8a7766","#b1c1c7","#83c9ff","leather",.22],
 "Mahindra Thar 2.0 Turbo":["utility","round",4,"round","utility","rubber","#42392b","#786144","#b4a083","#dfb56d","rubber",.17],
 "Tata Nexon Turbo":["angular","squared",2,"rect","floating","fabric","#213632","#456f64","#a8c4bc","#51dfc7","twoTone",.22]
});
const CabinModes=Object.freeze({
 Race:{color:"#ff4154",strength:.95},
 "Sport+":{color:"#ff9949",strength:.8},
 Sport:{color:"#6bc5ff",strength:.65},
 Comfort:{color:"#d3d7e2",strength:.42},
 Eco:{color:"#8be890",strength:.33}
});
function interiorProfile(name){
 const [dash,wheel,spokes,vents,console,material,upper,lower,metal,stitch,wrap,rake]=InteriorProfiles[name]||InteriorProfiles["Ferrari SF90"];
 return {name,dash,wheel,spokes,vents,console,material,upper,lower,metal,stitch,wrap,rake};
}
if(typeof module!=="undefined")module.exports={InteriorProfiles,CabinModes,interiorProfile};
if(typeof document!=="undefined"){
window.CabinView=(()=>{
 const dashboard=document.getElementById("dashboard");
 const canvas=document.getElementById("cabinCanvas");
 const wheel=document.getElementById("cabinWheel");
 const toggle=document.getElementById("cabinToggle");
 const wheelFrame=document.getElementById("cabinWheelFrame");
 const label=document.getElementById("cabinMaterial");
 let profile=interiorProfile("Ferrari SF90"),mode="Race",enabled=true,queued=false,steering=0,target=0,drag=null,animation=0;
 const labelNames={carbon:"Carbon fibre",alcantara:"Alcantara-style",leather:"Leather",aluminium:"Brushed metal",fabric:"Fabric",plaid:"Plaid",rubber:"Textured utility"};
 const styles={sculpted:[.78,.12,.48],arch:[.96,.28,.32],track:[.67,.04,.67],wing:[.72,.1,.45],twin:[.80,.21,.38],angular:[.70,.05,.64],wrap:[.88,.16,.40],horizon:[.78,.02,.28],pod:[.93,.24,.36],utility:[.99,.02,.76]};
 function shade(hex,f){
   const h=hex.replace("#",""),v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
   return "#"+v.map(x=>Math.max(0,Math.min(255,Math.round(x*f))).toString(16).padStart(2,"0")).join("");
 }
 function path(c,points,fill,stroke,width=1){
   c.beginPath();for(const p of points){
     if(p[0]==="M")c.moveTo(p[1],p[2]);
     if(p[0]==="L")c.lineTo(p[1],p[2]);
     if(p[0]==="Q")c.quadraticCurveTo(...p.slice(1));
     if(p[0]==="C")c.bezierCurveTo(...p.slice(1));
     if(p[0]==="Z")c.closePath();
   }
   if(fill){c.fillStyle=fill;c.fill();}
   if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
 }
 function rr(c,x,y,w,h,r,fill,stroke,width=1){
   r=Math.max(0,Math.min(r,w/2,h/2));
   path(c,[["M",x+r,y],["L",x+w-r,y],["Q",x+w,y,x+w,y+r],["L",x+w,y+h-r],["Q",x+w,y+h,x+w-r,y+h],["L",x+r,y+h],["Q",x,y+h,x,y+h-r],["L",x,y+r],["Q",x,y,x+r,y],["Z"]],fill,stroke,width);
 }
 function line(c,x1,y1,x2,y2,color,width=1){
   path(c,[["M",x1,y1],["L",x2,y2]],null,color,width);
 }
 function ellipse(c,x,y,rx,ry,fill,stroke,width=1){
   c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);
   if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
 }
 function grad(c,x1,y1,x2,y2,stops){
   const g=c.createLinearGradient(x1,y1,x2,y2);for(const [p,col] of stops)g.addColorStop(p,col);return g;
 }
 function fit(el){
   const r=el.getBoundingClientRect();
   if(r.width<1||r.height<1)return null;
   const d=Math.min(window.devicePixelRatio||1,1.6);
   const bw=Math.max(1,Math.round(r.width*d)),bh=Math.max(1,Math.round(r.height*d));
   if(el.width!==bw)el.width=bw;if(el.height!==bh)el.height=bh;
   const c=el.getContext("2d");if(!c)return null;
   c.setTransform(bw/r.width,0,0,bh/r.height,0,0);c.clearRect(0,0,r.width,r.height);
   return {c,w:r.width,h:r.height,r};
 }
 function texture(c,x,y,w,h,type,colour){
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   c.fillStyle=colour;c.fillRect(x,y,w,h);
   const step=type==="carbon"?9:type==="plaid"?14:type==="aluminium"?3:5;
   if(type==="carbon"){
     for(let j=0;j<h/step+1;j++)for(let i=0;i<w/step+1;i++){
       let xx=x+i*step,yy=y+j*step;
       c.fillStyle=(i+j)%2?"rgba(0,0,0,.19)":"rgba(255,255,255,.075)";c.fillRect(xx,yy,step-1,step-1);
       line(c,xx,yy+2,xx+step-1,yy+2,"#ffffff09",1);
     }
   }else if(type==="plaid"){
     for(let i=0;i<w;i+=step){c.fillStyle="#ffffff16";c.fillRect(x+i,y,3,h);c.fillStyle="#9e474b55";c.fillRect(x+i+6,y,1,h);}
     for(let i=0;i<h;i+=step){c.fillStyle="#ffffff18";c.fillRect(x,y+i,w,3);}
   }else if(type==="aluminium"){
     for(let i=0;i<h;i+=step)line(c,x,y+i,x+w,y+i,i%7?"#ffffff0b":"#ffffff1b",1);
   }else{
     // Deterministic micrograin; not random per frame.
     for(let i=0;i<Math.min(3000,w*h/26);i++){
       const xx=x+((Math.sin(i*12.9898)*43758.5453)%1+1)%1*w;
       const yy=y+((Math.sin(i*78.233+23)*8192.12)%1+1)%1*h;
       c.fillStyle=i%2?"#ffffff0a":"#0000001c";c.fillRect(xx,yy,1.4,type==="alcantara"?.7:1.5);
     }
   }
   c.restore();
 }
 function vent(c,x,y,w,h,p){
   const round=["round","turbine"].includes(p.vents),vertical=p.vents==="vertical";
   c.save();const edge=shade(p.metal,.72),inside="#07090b";
   if(round){ellipse(c,x+w/2,y+h/2,w*.46,h*.46,grad(c,x,y,x+w,y+h,[[0,p.metal],[.4,"#303236"],[1,"#060709"]]),"#030507",2);
      ellipse(c,x+w/2,y+h/2,w*.36,h*.36,inside,edge,1.25);
      for(let i=0;i<(p.vents==="turbine"?10:6);i++){
        const a=i*Math.PI*2/(p.vents==="turbine"?10:6);c.save();c.translate(x+w/2,y+h/2);c.rotate(a);
        line(c,0,-h*.12,w*.27,-h*.2,shade(p.metal,.53),2.2);c.restore();
      }
      ellipse(c,x+w/2,y+h/2,w*.09,h*.09,edge,"#161719",1);
   }else if(p.vents==="hex"){
     const shape=[["M",x+w*.16,y],["L",x+w*.84,y],["L",x+w,y+h*.5],["L",x+w*.84,y+h],["L",x+w*.16,y+h],["L",x,y+h*.5],["Z"]];
     path(c,shape,inside,edge,2);for(let k=1;k<=4;k++)line(c,x+w*.18,y+k*h/5,x+w*.82,y+k*h/5,shade(p.metal,.48),1.5);
   }else{
     const r=p.vents==="capsule"?h*.48:p.vents==="slit"?h*.1:3;
     rr(c,x,y,w,h,r,inside,edge,1.5);
     const n=p.vents==="slit"?2:p.vents==="stack"?6:4;
     for(let i=1;i<=n;i++)if(vertical)line(c,x+i*w/(n+1),y+4,x+i*w/(n+1),y+h-4,edge,1.3);
       else line(c,x+5,y+i*h/(n+1),x+w-5,y+i*h/(n+1),shade(p.metal,.56),1.5);
     rr(c,x+w*.43,y+h*.42,w*.14,h*.16,1,p.metal);
   }
   c.restore();
 }
 function drawConsole(c,x,y,w,h,p,light){
   if(w<26||h<37)return;
   c.save();
   const tone=grad(c,x,y,x+w,y+h,[[0,shade(p.metal,.48)],[.12,shade(p.upper,.62)],[.54,"#0b0d10"],[1,shade(p.lower,.65)]]);
   const kind=p.console,r=kind==="spine"?w*.35:kind==="classic"?5:12;
   rr(c,x,y,w,h,r,tone,shade(p.metal,.64),1.5);
   const margin=Math.max(4,w*.12),xx=x+margin,ww=w-2*margin;
   if(["tablet","dualscreen","floating"].includes(kind)){
     rr(c,xx,y+h*.08,ww,h*.36,4,"#080e13",p.metal,1);
     const gl=grad(c,xx,y,xx,y+h*.36,[[0,"#26434b"],[1,"#0e181b"]]);
     rr(c,xx+3,y+h*.09+3,ww-6,h*.33-6,3,gl);
     for(let k=0;k<3;k++)line(c,xx+ww*.19,y+h*(.17+k*.055),xx+ww*(k===1?.82:.69),y+h*(.17+k*.055),light,k===1?1.7:1);
     if(kind==="dualscreen")rr(c,xx,y+h*.52,ww,h*.21,3,"#11171a",shade(p.metal,.5),1);
   }else if(kind==="classic"||kind==="utility"){
     vent(c,xx,y+h*.08,ww,h*.18,p);
     rr(c,xx,y+h*.31,ww,h*.17,1,"#090b0e",shade(p.metal,.6),1);
     for(let k=0;k<3;k++)ellipse(c,xx+ww*(.2+k*.3),y+h*.62,ww*.105,ww*.105,shade(p.upper,.4),p.metal,1.3);
   }else{
     vent(c,xx,y+h*.06,ww,h*.19,p);
     for(let k=0;k<4;k++){rr(c,xx,y+h*(.3+k*.105),ww,h*.055,2,"#090b0e",shade(p.metal,.4),.8);line(c,xx+ww*.34,y+h*(.33+k*.105),xx+ww*.65,y+h*(.33+k*.105),light,1);}
   }
   if(kind!=="dualscreen"){rr(c,x+w*.37,y+h*.76,w*.26,h*.18,4,"#090b0e",shade(p.metal,.8),1.4);rr(c,x+w*.40,y+h*.755,w*.20,h*.07,3,shade(p.metal,.83));}
   c.restore();
 }
 function renderBackdrop(){
   if(!enabled)return;
   const f=fit(canvas);if(!f)return;
   const {c,w,h,r}=f,p=profile,m=CabinModes[mode]||CabinModes.Sport;
   const cluster=document.querySelector(".cluster").getBoundingClientRect();
   const gauges=document.querySelector(".gauges").getBoundingClientRect(), head=document.querySelector(".clusterHeading").getBoundingClientRect();
   const mobile=w<h, cx=cluster.left-r.left+cluster.width/2, cw=cluster.width;
   const front=Math.max(h*.19,Math.min(h*.48,gauges.top-r.top-9)), dashY=mobile?Math.max(34,head.top-r.top+16):front;
   const bottom=Math.min(h,Math.max(dashY+50,cluster.bottom-r.top-18)), dim=styles[p.dash], windTop=mobile?0:h*.035;
   const base=grad(c,0,0,0,h,[[0,"#172d3b"],[.19,"#243d4a"],[.45,shade(p.upper,.85)],[.77,shade(p.lower,.56)],[1,"#08090c"]]);c.fillStyle=base;c.fillRect(0,0,w,h);
   // Windshield: a subdued, neutral circuit vista behind the instruments.
   c.fillStyle=grad(c,0,0,0,Math.max(40,dashY),[[0,"#101d2a"],[.7,"#566975"],[1,"#8b9a9e"]]);c.fillRect(0,0,w,dashY);
   const hor=dashY*.68;
   path(c,[["M",0,hor],["L",w*.13,hor*.77],["L",w*.27,hor*.94],["L",w*.39,hor*.66],["L",w*.57,hor*.97],["L",w*.72,hor*.75],["L",w,hor],["L",w,dashY],["L",0,dashY],["Z"]],"#30474c");
   path(c,[["M",cx-w*.04,hor],["L",cx+w*.04,hor],["L",cx+w*.29,dashY],["L",cx-w*.29,dashY],["Z"]],"#343a3e");
   line(c,cx,hor,cx,dashY,"#ddddc15c",1.6);
   const pil=w*(.055+p.rake*.09);
   path(c,[["M",0,0],["L",pil*.8,0],["L",pil*2.0,dashY],["L",0,dashY*1.08],["Z"]],grad(c,0,0,pil*2,0,[[0,"#06080a"],[.55,shade(p.upper,1.35)],[1,"#111419"]]),"#080a0b",1);
   path(c,[["M",w,0],["L",w-pil*.8,0],["L",w-pil*2,dashY],["L",w,dashY*1.08],["Z"]],grad(c,w,0,w-pil*2,0,[[0,"#06080a"],[.55,shade(p.upper,1.35)],[1,"#111419"]]),"#080a0b",1);
   if(!mobile){
     rr(c,cx-w*.05,windTop,w*.1,Math.max(10,h*.04),5,"#0a0d11",shade(p.metal,.45),1);
     rr(c,cx-w*.043,windTop+2,w*.086,Math.max(6,h*.026),3,"#344751");
   }
   // Main dashboard shell, layered upholstery and a shadowed instrument hood.
   const beamY=dashY+(bottom-dashY)*dim[2]*.57;
   const dashPath=[["M",0,dashY+6],["Q",w*.15,dashY-9,cx-cw*.48,dashY+5],["Q",cx,dashY-(bottom-dashY)*dim[1]*.65,cx+cw*.48,dashY+5],["Q",w*.85,dashY-8,w,dashY+8],["L",w,h],["L",0,h],["Z"]];
   path(c,dashPath,grad(c,0,dashY,0,h,[[0,shade(p.upper,1.48)],[.17,p.upper],[.45,shade(p.upper,.72)],[.72,p.lower],[1,shade(p.lower,.42)]]),"#030405",2);
   const leftX= Math.max(0,cx-cw*.5), rightX=Math.min(w,cx+cw*.5);
   const panelTop=Math.max(0,head.top-r.top-10), panelBot=Math.min(h,bottom+12), shoulder=cw*dim[0]/2;
   const hood=[["M",leftX,panelBot],["L",leftX+cw*.04,panelTop+26],["Q",cx-shoulder,panelTop-8,cx-cw*.23,panelTop-8],["L",cx+cw*.23,panelTop-8],["Q",cx+shoulder,panelTop-8,rightX-cw*.04,panelTop+26],["L",rightX,panelBot],["Z"]];
   path(c,hood,grad(c,0,panelTop,0,panelBot,[[0,shade(p.upper,1.5)],[.10,"#12171b"],[.22,"#07090b"],[.78,"#101317"],[1,shade(p.upper,.9)]]),shade(p.metal,.55),2);
   // Two-tone trim and stitched upholstery bands extending beside the cluster.
   const stripH=Math.max(8,(bottom-dashY)*.11);
   const strip=grad(c,0,beamY,0,beamY+stripH,[[0,shade(p.lower,1.38)],[.5,p.lower],[1,shade(p.lower,.55)]]);
   path(c,[["M",0,beamY-7],["Q",leftX*.55,beamY-11,leftX,beamY+4],["L",leftX,panelBot],["L",0,panelBot+18],["Z"]],strip);
   path(c,[["M",rightX,beamY+4],["Q",(rightX+w)/2,beamY-11,w,beamY-5],["L",w,panelBot+18],["L",rightX,panelBot],["Z"]],strip);
   const trimY=beamY+stripH*.6;
   texture(c,0,trimY,leftX,stripH,p.material,shade(p.lower,.85));
   texture(c,rightX,trimY,w-rightX,stripH,p.material,shade(p.lower,.85));
   c.save();c.globalAlpha=m.strength;c.shadowBlur=9;c.shadowColor=m.color;
   line(c,0,trimY,leftX,trimY,m.color,2.2);line(c,rightX,trimY,w,trimY,m.color,2.2);
   line(c,leftX+3,panelBot,rightX-3,panelBot,m.color,1.7);c.restore();
   c.setLineDash([3,4]);line(c,1,trimY+stripH+3,leftX,trimY+stripH+3,p.stitch,1.1);line(c,rightX,trimY+stripH+3,w,trimY+stripH+3,p.stitch,1.1);c.setLineDash([]);
   // Door vents, centre stack, and layered console. Responsive positioning keeps the UI on top.
   const side=Math.min(leftX,w-rightX);
   if(side>36){
     const vw=Math.max(25,Math.min(side*.49,w*.083)),vh=p.vents==="vertical"?vw*1.20:["round","turbine"].includes(p.vents)?vw:vw*.53;
     vent(c,Math.max(7,leftX-vw-10),Math.max(dashY+7,trimY-vh-6),vw,vh,p);
     vent(c,Math.min(w-vw-7,rightX+10),Math.max(dashY+7,trimY-vh-6),vw,vh,p);
     const x=Math.min(w-10, rightX+side*.12),conW=Math.min(side*.76,w-x-6);
     drawConsole(c,x,trimY+stripH+12,conW,Math.max(35,h-trimY-stripH-23),p,m.color);
   }else{
     const vw=Math.max(18,Math.min(49,w*.095)),vh=Math.min(30,vw*.58);
     vent(c,3,Math.max(2,panelBot-vh-3),vw,vh,p);
     vent(c,w-vw-3,Math.max(2,panelBot-vh-3),vw,vh,p);
   }
   // Door cards, side bolsters, lower centre rails and metal highlights.
   const y0=Math.min(h*.82,trimY+stripH+8);
   for(const sideId of [-1,1]){
     c.save();if(sideId===1){c.translate(w,0);c.scale(-1,1);}
     const ww=mobile?w*.055:Math.min(w*.13,Math.max(25,leftX*.65));
     path(c,[["M",0,y0],["Q",ww,y0+5,ww*1.1,h*.9],["L",ww*1.7,h],["L",0,h],["Z"]],grad(c,0,y0,ww,h,[[0,shade(p.lower,1.25)],[.5,shade(p.lower,.72)],[1,"#08090a"]]),"#111416",1);
     rr(c,ww*.10,y0+8,ww*.73,Math.max(7,h*.021),3,shade(p.metal,.67),"#151719",1);
     c.restore();
   }
   if(!mobile){const conW=cw*.23;
     path(c,[["M",cx-conW*.28,bottom-8],["L",cx+conW*.28,bottom-8],["L",cx+conW*.55,h],["L",cx-conW*.55,h],["Z"]],grad(c,0,bottom,0,h,[[0,shade(p.upper,.64)],[1,"#08090b"]]),shade(p.metal,.44),1.4);}
   const vignette=c.createRadialGradient(cx,h*.37,Math.min(w,h)*.16,cx,h*.44,Math.max(w,h)*.8);
   vignette.addColorStop(0,"#00000000");vignette.addColorStop(1,"#000000a0");c.fillStyle=vignette;c.fillRect(0,0,w,h);
 }
 function wheelPath(c,kind){
   // A different rim silhouette for each family; points are local to the hub.
   c.beginPath();
   if(kind==="yoke"){
     c.moveTo(-61,-32);c.quadraticCurveTo(-77,-2,-62,32);c.quadraticCurveTo(-45,57,0,57);c.quadraticCurveTo(45,57,62,32);c.quadraticCurveTo(77,-2,61,-32);
   }else if(kind==="hex"){
     c.moveTo(-40,-53);c.lineTo(40,-53);c.quadraticCurveTo(63,-42,67,-16);c.lineTo(60,28);c.quadraticCurveTo(59,45,38,54);c.lineTo(-38,54);c.quadraticCurveTo(-59,45,-60,28);c.lineTo(-67,-16);c.quadraticCurveTo(-63,-42,-40,-53);c.closePath();
   }else if(kind==="flat"){
     c.moveTo(-40,55);c.bezierCurveTo(-96,20,-78,-58,0,-60);c.bezierCurveTo(78,-58,96,20,40,55);c.quadraticCurveTo(0,60,-40,55);c.closePath();
   }else if(kind==="squared"){
     c.moveTo(-40,-56);c.quadraticCurveTo(-73,-56,-73,-20);c.lineTo(-73,23);c.quadraticCurveTo(-70,57,-38,57);c.lineTo(38,57);c.quadraticCurveTo(70,57,73,23);c.lineTo(73,-20);c.quadraticCurveTo(73,-56,40,-56);c.closePath();
   }else c.ellipse(0,0,kind==="oval"?77:67,kind==="oval"?52:63,0,0,Math.PI*2);
 }
 function renderWheel(){
   if(!enabled)return;
   const f=fit(wheel);if(!f)return;
   const {c,w,h}=f,p=profile,m=CabinModes[mode]||CabinModes.Sport;
   const s=Math.min(w/186,h/158);
   c.save();c.translate(w/2,h/2);c.scale(s,s);
   // Steering column and two physical-style paddle stalks.
   ellipse(c,0,4,58,47,"#07090ab0");
   rr(c,-25,18,50,58,7,grad(c,-25,20,25,70,[[0,"#050608"],[.5,shade(p.upper,.7)],[1,"#08090a"]]),shade(p.metal,.32),1.5);
   if(p.console!=="utility"&&p.console!=="classic"){
     for(const side of [-1,1]){c.save();c.scale(side,1);rr(c,40,-30,13,44,4,grad(c,40,-30,53,14,[[0,p.metal],[.4,shade(p.metal,.47)],[1,"#161719"]]),"#06090a",1.4);c.restore();}
   }
   c.rotate(steering*Math.PI/180);
   const rim=p.wrap==="twoTone"?p.lower:shade(p.upper,1.4);
   c.lineCap="round";c.lineJoin="round";
   wheelPath(c,p.wheel);c.strokeStyle="#020405";c.lineWidth=24;c.shadowColor="#000";c.shadowBlur=8;c.stroke();c.shadowBlur=0;
   wheelPath(c,p.wheel);c.strokeStyle=grad(c,-64,-68,68,62,[[0,shade(rim,1.75)],[.35,rim],[.65,shade(rim,.5)],[1,shade(rim,1.2)]]);c.lineWidth=19;c.stroke();
   wheelPath(c,p.wheel);c.strokeStyle="#ffffff23";c.lineWidth=2.5;c.stroke();
   wheelPath(c,p.wheel);c.setLineDash(p.wrap==="alcantara"?[1.4,4.8]:[3,5]);c.strokeStyle=p.stitch;c.lineWidth=1.3;c.stroke();c.setLineDash([]);
   // Detailed multi-spoke frame.
   for(const side of [-1,1]){
     c.save();c.scale(side,1);
     path(c,[["M",13,-13],["L",55,-23],["Q",69,-18,66,-2],["L",23,15],["Z"]],grad(c,10,-20,60,13,[[0,shade(p.metal,.5)],[.48,p.metal],[.53,shade(p.metal,.7)],[1,shade(p.upper,.65)]]),"#080a0b",2);
     rr(c,26,-15,27,18,4,"#0b0e12",shade(p.metal,.55),1);
     for(let i=0;i<3;i++)ellipse(c,31+i*8,-7,2.5,2.5,i===1?m.color:shade(p.metal,.63));
     if(p.spokes===4)path(c,[["M",10,15],["L",32,56],["L",44,50],["L",26,12],["Z"]],shade(p.metal,.72),"#0a0c0e",1.5);
     c.restore();
   }
   if(p.spokes===3)path(c,[["M",-16,11],["L",-12,55],["L",12,55],["L",16,11],["Z"]],grad(c,-16,10,12,55,[[0,shade(p.metal,.4)],[.54,p.metal],[1,shade(p.metal,.54)]]),"#07090b",2.1);
   const isSport=p.wheel==="yoke"||p.wheel==="hex"||p.wheel==="squared"||p.wheel==="flat";
   if(isSport)rr(c,-28,-22,56,44,12,grad(c,0,-22,0,22,[[0,shade(p.upper,1.7)],[.45,p.upper],[1,"#101417"]]),shade(p.metal,.67),1.5);
   else ellipse(c,0,0,32,24,grad(c,-18,-18,22,25,[[0,shade(p.upper,1.6)],[.45,p.upper],[1,"#0c1013"]]),shade(p.metal,.72),1.5);
   // Original badge / horn pad, not a manufacturer's logo.
   ellipse(c,0,-2,11,9,shade(p.upper,.65),p.metal,1.2);
   line(c,-5,-2,5,-2,p.stitch,2.4);line(c,-2,-5,-2,1,p.stitch,1.4);
   if(isSport){const y=p.wheel==="yoke"?null:-58;if(y!==null)rr(c,-5,y-7,10,13,2,p.stitch,"#050607",.7);}
   c.save();c.globalAlpha=m.strength;rr(c,-11,12,22,3,1,m.color);c.restore();
   c.restore();
 }
 function render(){queued=false;if(enabled){renderBackdrop();renderWheel();}}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
 function setCar(name){profile=interiorProfile(name);steering=target=0;dashboard.dataset.interior=profile.name;dashboard.dataset.cabinMaterial=profile.material;dashboard.dataset.cabinDash=profile.dash;label.textContent=labelNames[profile.material];document.documentElement.style.setProperty("--cabin-upper",profile.upper);document.documentElement.style.setProperty("--cabin-lower",profile.lower);document.documentElement.style.setProperty("--cabin-metal",profile.metal);document.documentElement.style.setProperty("--cabin-stitch",profile.stitch);schedule();}
 function setMode(next){mode=CabinModes[next]?next:"Race";dashboard.dataset.cabinMode=mode;dashboard.style.setProperty("--cabin-light",CabinModes[mode].color);schedule();}
 function setEnabled(value){
   enabled=!!value;dashboard.classList.toggle("cabinEnabled",enabled);toggle.setAttribute("aria-pressed",String(enabled));
   toggle.textContent=enabled?"CABIN":"GAUGES";wheelFrame.hidden=!enabled;canvas.hidden=!enabled;label.hidden=!enabled;
   document.getElementById("clusterSignature").hidden=enabled;steering=target=0;if(enabled)schedule();
 }
 function tick(){if(!enabled){animation=0;return;}steering+=(target-steering)*.23;if(Math.abs(target-steering)<.15)steering=target;renderWheel();if(steering!==target)animation=requestAnimationFrame(tick);else animation=0;}
 function turn(v){target=Math.max(-43,Math.min(43,v));if(enabled&&!animation)animation=requestAnimationFrame(tick);}
 wheel.addEventListener("pointerdown",e=>{if(!enabled||drag!==null||(e.pointerType==="mouse"&&e.button!==0))return;e.preventDefault();drag={id:e.pointerId,x:e.clientX};wheel.setPointerCapture(e.pointerId);});
 wheel.addEventListener("pointermove",e=>{if(drag&&e.pointerId===drag.id)turn((e.clientX-drag.x)*1.1);});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])wheel.addEventListener(ev,e=>{if(drag&&drag.id===e.pointerId){drag=null;turn(0);}});
 document.addEventListener("keydown",e=>{if(!enabled||["INPUT","SELECT","BUTTON"].includes(document.activeElement.tagName))return;if(["ArrowLeft","ArrowRight"].includes(e.code)){e.preventDefault();turn(e.code==="ArrowLeft"?-38:38);}});
 document.addEventListener("keyup",e=>{if(["ArrowLeft","ArrowRight"].includes(e.code))turn(0);});
 window.addEventListener("blur",()=>{drag=null;turn(0);});
 toggle.addEventListener("click",()=>setEnabled(!enabled));
 window.addEventListener("resize",schedule);
 if(typeof ResizeObserver!=="undefined"){const obs=new ResizeObserver(schedule);obs.observe(dashboard);obs.observe(wheelFrame);}
 setCar(profile.name);setMode(mode);setEnabled(true);
 return {setCar,setMode,setEnabled,render,get profile(){return profile;},get mode(){return mode;},get enabled(){return enabled;},get steering(){return steering;}};
})();
}
