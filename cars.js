if(typeof module!=="undefined")globalThis.TorquePhysics=require("./physics.js");
/* Legacy gameplay estimates are retained only for fields not verified in the attached PDF.
 * Authoritative display values and verified simulation values come from manufacturer-specs.js. */
const fallbackCatalogue = [
 // group, name, hp, Nm, kg, km/h, idle, redline, 0–100 s, gears, brake m/s², shift s, colour
 ["Hypercars","Ferrari SF90",986,800,1570,340,900,8500,2.5,8,10.2,.14,"#ff3030"],
 ["Hypercars","Bugatti Chiron",1479,1600,1995,420,750,6700,2.5,7,10.0,.18,"#ff8800"],
 ["Hypercars","Koenigsegg Jesko",1280,1500,1420,450,900,8500,2.7,9,10.3,.12,"#61e9ff"],
 ["Hypercars","McLaren P1",903,900,1490,350,900,8500,2.8,7,10.0,.16,"#ff9600"],
 ["Hypercars","Porsche 918 Spyder",887,1280,1675,345,850,9150,2.6,7,10.1,.16,"#dadada"],
 ["Supercars","Lamborghini Huracan",631,601,1422,325,850,8700,2.9,7,10.1,.15,"#e3ff00"],
 ["Supercars","Porsche GT3 RS",518,465,1450,296,900,9000,3.2,7,10.7,.14,"#00d0ff"],
 ["Supercars","Ferrari 488 GTB",661,760,1475,330,850,8000,3.0,7,9.8,.15,"#ff3535"],
 ["Supercars","Lamborghini Aventador SVJ",759,720,1525,350,900,8700,2.8,7,10.0,.22,"#a0ee35"],
 ["Supercars","McLaren 720S",710,770,1419,341,850,8200,2.9,7,10.1,.15,"#ff8300"],
 ["Supercars","Audi R8 V10 Performance",602,560,1595,331,850,8700,3.1,7,9.8,.16,"#ff4747"],
 ["Supercars","Porsche 911 Turbo S",640,800,1640,330,800,7200,2.7,8,10.0,.13,"#d2d2d2"],
 ["Supercars","Chevrolet Corvette C8 Z06",670,624,1670,314,850,8600,2.8,8,9.8,.16,"#ffcc00"],
 ["Supercars","Ford GT",647,746,1520,347,850,7000,3.0,7,10.0,.17,"#338bff"],
 ["Performance","BMW M4 CSL",543,650,1625,307,800,7200,3.7,8,9.7,.18,"#00a2ff"],
 ["Performance","BMW M5 Competition",617,750,1945,305,750,7200,3.3,8,9.6,.18,"#4ba4ff"],
 ["Performance","Mercedes-AMG C63 S",503,700,1730,290,750,7000,4.0,9,9.3,.22,"#c7c7c7"],
 ["Performance","Audi RS6 Avant",591,800,2075,305,750,6800,3.6,8,9.2,.20,"#ff3c50"],
 ["Performance","Nissan GT-R R35 Nismo",600,652,1720,315,850,7100,2.9,6,9.7,.18,"#f1f1f1"],
 ["Performance","Ford Mustang GT",480,562,1760,250,750,7500,4.5,10,9.1,.24,"#2878ff"],
 ["Performance","Dodge Challenger Hellcat",717,881,2020,320,750,6200,3.8,8,8.9,.22,"#d5102d"],
 ["Performance","Toyota GR Supra",382,500,1540,250,750,7000,4.1,8,9.3,.20,"#ff422a"],
 ["Performance","Nissan Skyline GT-R R34",276,392,1560,250,850,8000,5.2,6,8.8,.28,"#2688ff"],
 ["Hot hatches","Honda Civic Type R",315,420,1430,275,800,7000,5.4,6,9.3,.27,"#f5f5f5"],
 ["Hot hatches","Volkswagen Golf GTI",241,370,1460,250,750,6500,6.3,7,8.8,.20,"#ff453b"],
 ["Hot hatches","Toyota GR Yaris",268,370,1280,230,800,7000,5.5,6,8.9,.28,"#ff3131"],
 ["Hot hatches","MINI Cooper S",189,280,1280,235,750,6500,6.8,7,8.5,.25,"#4dc7a3"],
 ["Everyday cars","Maruti Suzuki Swift",80,112,925,165,800,6200,13.3,5,7.4,.38,"#e93e35"],
 ["Everyday cars","Hyundai i20 N Line",118,172,1200,190,800,6500,10.5,7,8.0,.25,"#52aaff"],
 ["Everyday cars","Volkswagen Virtus GT",148,250,1320,200,800,6500,8.7,7,8.2,.24,"#dfb738"],
 ["Everyday cars","Honda City",119,145,1155,190,750,6600,10.6,6,7.9,.32,"#d5d5d5"],
 ["Everyday cars","Mahindra Thar 2.0 Turbo",150,320,1780,155,750,5500,11.5,6,7.3,.33,"#c0936b"],
 ["Everyday cars","Tata Nexon Turbo",118,170,1280,180,800,6000,10.7,6,7.8,.33,"#1eafa7"]
];
const getManufacturer=typeof module!=="undefined"?require("./manufacturer-specs").manufacturerProfile:manufacturerProfile;
const cars=Object.fromEntries(fallbackCatalogue.map(([group,name,oldHP,oldTorque,oldWeight,oldSpeed,idle,oldRedline,oldSprint,oldGears,brake,shiftTime,color])=>{
    const spec=getManufacturer(name);
    const estimates=[];
    if(spec.kg===null)estimates.push("weight ~"+oldWeight+" kg");
    if(spec.kph===null)estimates.push("speed ~"+oldSpeed+" km/h");
    if(spec.sprint===null)estimates.push("0–100 ~"+oldSprint.toFixed(1)+" s");
    if(spec.gears===null)estimates.push("gear count "+oldGears);
    const raw={group,name,hp:spec.hp,torque:spec.torque,weight:spec.kg??oldWeight,
      topSpeed:spec.kph??oldSpeed,idle,redline:spec.redline??oldRedline,
      seconds100:spec.sprint??oldSprint,gears:spec.gears??oldGears,brake,shiftTime,color,
      manufacturer:spec,estimates};
    return [name,TorquePhysics.configure(raw)];
}));
const expansionData=typeof module!=="undefined"?require("./expansion").ExpandedVehicles:ExpandedVehicles;
const expansionColors=typeof module!=="undefined"?require("./expansion").ExpandedLooks:ExpandedLooks;
for(const row of expansionData){
 const [name,trim,engine,power,unit,torque,kg,kph,sprint,gears,idle,redline,brake,shiftTime,battery,verified,source,note]=row;
 const fmt=(n)=>n.toLocaleString("en-US",{maximumFractionDigits:2});
 const mark=(key,value)=>verified.includes(key)?value:"~"+value;
 const hp=unit==="PS"?power*735.49875/745.6998715822702:power;
 const estimates=["p","t","w","v","s","g"].filter(key=>!verified.includes(key)).map(key=>({p:"power",t:"torque",w:"weight",v:"speed",s:"0–100",g:"gear count"})[key]);
 const transmission=battery?(gears===2?"2-speed rear drive":"Single-speed electric drive"):name==="Lexus LFA"?"6-speed ASG":name==="Pagani Huayra Roadster BC"?"7-speed AMT":name==="Aston Martin Valkyrie"||name==="Mercedes-Benz CLK GTR"?gears+"-speed sequential":gears+"-speed manual";
 const manufacturer={displayName:name,trim,engine,power,unit,powerText:mark("p",fmt(power)+" "+unit),torqueText:mark("t",fmt(torque)+" Nm"),torque,weightText:mark("w",fmt(kg)+" kg"),kg,speedText:mark("v",fmt(kph)+" km/h"),kph,sprint,gears,transmission,redline:name==="Gordon Murray T.50"||name==="Lexus LFA"||name==="Porsche Carrera GT"?redline:null,notes:note+(battery?" Battery: "+battery+" kWh (simulation capacity).":""),source,estimatedSprint:!verified.includes("s"),expansion:true};
 const raw={group:battery?"Electric vehicles":"Rare & classic",name,hp,torque,weight:kg,topSpeed:kph,idle,redline,seconds100:sprint,gears,brake,shiftTime,color:expansionColors[name][0][3],manufacturer,estimates:estimates.map(v=>v+" (estimated)"),ev:battery>0,batteryKWh:battery};
 cars[name]=TorquePhysics.configure(raw);
}
const catalogue=Object.values(cars).map(c=>[c.group,c.name,c.hp,c.torque,c.weight,c.topSpeed,c.idle,c.redline,c.seconds100,c.gears,c.brake,c.shiftTime,c.color]);
if(typeof module!=="undefined")module.exports={catalogue,cars};
