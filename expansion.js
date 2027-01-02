/* TorqueVision 2.0 expansion. Existing 33 PDF profiles are not changed.
   Values in new vehicles are reference based where checked, otherwise approximate
   simulation parameters (marked ~ on the specification card).
   Power units PS and hp stay separate. */
const ExpandedVehicles = Object.freeze([
 // name, trim, engine, power, unit, Nm, kg, km/h, 0–100, gears, idle, redline, brake, shift, battery kWh (0 = ICE), verified fields (p,t,w,v,s,g), source, note
 ["Rimac Nevera","2022 · four motor AWD","Four permanent-magnet motors",1914,"PS",2340,2150,412,1.81,1,0,16500,10.5,.12,120,"ptvsg","https://rimac-automobili.com/nevera/","1.81 s includes rollout; 1,408 kW. 150-unit production run."],
 ["Tesla Model S Plaid","Tri motor AWD · track package","Three electric motors",1020,"hp",1420,2162,322,2.1,1,0,20000,9.6,.1,100,"pvsg","https://www.tesla.com/en_sa/models","Top speed requires suitable hardware; acceleration includes rollout."],
 ["Porsche Taycan Turbo GT","Weissach package · 2024","Twin electric motors",1034,"PS",1340,2220,305,2.2,2,0,16200,10.4,.16,105,"pvsg","https://www.porsche.com/international/models/taycan/taycan-models/taycan-turbo-gt-wp/","Peak launch power; two-speed rear transmission."],
 ["Hyundai IONIQ 5 N","84 kWh · N Grin Boost","Twin electric motors",650,"PS",770,2200,260,3.4,1,0,16000,9.5,.1,84,"ptvsg","https://www.hyundai.com/worldwide/en/eco/ioniq5-n-2023/performance","Peak output uses boost; original electric audio, not a simulated petrol engine."],
 ["Lucid Air Sapphire","2024 · three motors","Three permanent-magnet motors",1234,"hp",1940,2420,330,2.0,1,0,18000,10,.1,118,"ptvsg","https://lucidmotors.com/media/document/lucid-air-sapphire-technical-specs-me-260524.pdf","Quoted sprint uses a prepared track."],
 ["BMW i4 M50","2024 xDrive","Dual electric motors",544,"PS",795,2290,225,3.9,1,0,17000,9.2,.1,83.9,"ptsg","https://www.press.bmwgroup.com/global/article/attachment/T0442767EN/617124","Two electric drive units; battery gross capacity."],
 ["MG Cyberster GT","India · dual motor AWD","Twin permanent-magnet motors",510,"PS",725,1985,200,3.2,1,0,15500,9.3,.1,77,"ptvsg","https://www.mgselect.co.in/cyberster","77 kWh pack; 510 PS peak."],
 ["Tata Curvv EV","India · 55 kWh","Single front electric motor",167,"PS",215,1720,160,8.6,1,0,12000,8,.1,55,"ptsg","https://ev.tata.cars/curvv/ev.html","55 kWh configuration."],
 ["McLaren F1","1990s · road car","6.1L naturally aspirated V12",627,"PS",650,1138,386,3.2,6,850,7500,9.4,.3,0,"","","Historic performance values are simulation approximations."],
 ["Ferrari F40","1987 · road car","2.9L twin-turbo V8",478,"PS",577,1100,324,4.1,5,850,7750,9,.32,0,"","","Classic road-car configuration; simulation approximations."],
 ["Ferrari F50","1995 · road car","4.7L naturally aspirated V12",520,"PS",471,1230,325,3.87,6,900,8800,9.3,.32,0,"ptwvsg","https://cdn.ferrari.com/cms/network/media/pdf/CS_Ferrari_F50_Legacy_Tour_2025_gbr.pdf","1,230 kg dry weight."],
 ["Mercedes-Benz CLK GTR","1998 · road version","6.9L naturally aspirated V12",612,"PS",775,1440,321,3.7,6,850,7200,9.7,.25,0,"ptsg","https://media.mbusa.com/news/half-a-century-of-driving-performance","Published top speed above 320 km/h; simulated 321 km/h."],
 ["Lexus LFA","2010 · standard EU","4.8L naturally aspirated V10",560,"PS",480,1480,325,3.7,6,1000,9000,9.7,.22,0,"ptwvsg","https://global.toyota/en/detail/308263","500 built; high-revving V10."],
 ["Porsche Carrera GT","2003 · road car","5.7L naturally aspirated V10",612,"PS",590,1380,330,3.9,6,950,8900,9.8,.32,0,"ptwvsg","https://newsroom.porsche.com/en_PAP/2025/history/porsche-25-years-world-premiere-carrera-gt-40609.html","Kerb mass and manual gearbox."],
 ["Pagani Huayra Roadster BC","2019 · roadster","6.0L twin-turbo V12",800,"PS",1050,1250,380,2.9,7,850,6500,10.0,.20,0,"ptwg","https://www.pagani.com/press/huayra-roadster-bc/","40-unit roadster, 1,250 kg quoted."],
 ["Aston Martin Valkyrie","Road car · ERS boost","6.5L naturally aspirated V12 hybrid",1055,"PS",880,1270,350,2.6,7,1150,11100,10.4,.16,0,"ptg","https://www.astonmartin.com/en/models/valkyrie","Combined peak output with ERS. Other performance values estimated."],
 ["Gordon Murray T.50","Road car · six-speed manual","4.0L naturally aspirated V12",650,"PS",479,997,330,3.2,6,1100,12100,10.0,.25,0,"ptwg","https://www.gordonmurray.com/automotive/t50","Manufacturer technical table used; 12,100 RPM maximum."]
]);
// name, engine cylinders, layout, induction, body, rasp, uneven, tone, boost, displacement, pipe, muffle, intake, overrun, hybrid.
// EV profiles use an electric layout with different inverter harmonics and motor whine parameters.
const ExpandedAcoustics=Object.freeze({
 "Rimac Nevera":[4,"electric","electric",.92,.55,.03,310,.92,0,.8,.35,.52,0,1],
 "Tesla Model S Plaid":[3,"electric","electric",.74,.46,.04,455,.80,0,.9,.54,.45,0,.8],
 "Porsche Taycan Turbo GT":[2,"electric","electric",.83,.72,.025,395,.87,0,.7,.28,.76,0,.95],
 "Hyundai IONIQ 5 N":[2,"electric","electric",.69,.91,.085,280,.76,0,.65,.43,.64,0,.7],
 "Lucid Air Sapphire":[3,"electric","electric",.63,.32,.01,500,.72,0,1.0,.74,.29,0,.68],
 "BMW i4 M50":[2,"electric","electric",.55,.52,.045,350,.60,0,.85,.65,.43,0,.65],
 "MG Cyberster GT":[2,"electric","electric",.68,.65,.035,250,.70,0,1.1,.42,.68,0,.85],
 "Tata Curvv EV":[1,"electric","electric",.37,.27,.025,185,.40,0,1.25,.80,.25,0,.50],
 "McLaren F1":[12,"V","na",.79,.90,.033,350,0,6.1,.72,.28,.94,.64,0],
 "Ferrari F40":[8,"flatV","turbo",.88,.98,.075,220,.96,2.9,.86,.22,.85,.84,0],
 "Ferrari F50":[12,"V","na",.73,.97,.031,410,0,4.7,.61,.20,.98,.80,0],
 "Mercedes-Benz CLK GTR":[12,"V","na",.95,.78,.052,190,0,6.9,1.12,.39,.78,.71,0],
 "Lexus LFA":[10,"V","na",.56,1,.014,465,0,4.8,.58,.16,1,.88,0],
 "Porsche Carrera GT":[10,"V","na",.72,.97,.046,420,0,5.7,.67,.22,.97,.78,0],
 "Pagani Huayra Roadster BC":[12,"V","turbo",.91,.73,.044,205,.86,6,1.02,.29,.80,.88,0],
 "Aston Martin Valkyrie":[12,"V","na",.67,1,.018,480,0,6.5,.48,.12,1,.95,.38],
 "Gordon Murray T.50":[12,"V","na",.52,.99,.011,500,0,4,.49,.14,1,.74,0]
});
// cabin and cluster styling are original interpretations, not OEM artwork.
const ExpandedLooks=Object.freeze({
 // title, style, layout, accent, face, bezel, ink, font, trim; speed sweep, rpm sweep, needle, ticks, finish, speed step, RPM step
 "Rimac Nevera":[["ELECTRIC · QUAD","hex","dual","#3cf4dc","#102724","#458e86","#e1fffa","tech","edge"],[295,285,"split","rail","carbon",60,2000]],
 "Tesla Model S Plaid":[["TRI · SILENT","rectangular","speed","#d0e5fa","#141a22","#687f95","#f0f5ff","sans","edge"],[245,240,"luminous","fine","matte",40,2500]],
 "Porsche Taycan Turbo GT":[["TURBO GT · E-POWER","arc","dual","#b9ffb0","#121e19","#5d956b","#edffef","condensed","double"],[280,266,"baton","rail","silver",40,2000]],
 "Hyundai IONIQ 5 N":[["N · ELECTRIC","track","tach","#84d4ff","#162532","#517eac","#edf7ff","tech","segments"],[275,286,"arrow","blocks","rings",40,2000]],
 "Lucid Air Sapphire":[["SAPPHIRE · AIR","heritage","speed","#7088ff","#151936","#7f85c7","#e6eaff","serif","double"],[265,244,"chrome","fine","sunburst",40,2000]],
 "BMW i4 M50":[["M · eDRIVE","instrument","dual","#a4c8ff","#101c2c","#4771ab","#eff6ff","sans","segments"],[255,267,"split","wedge","radial",30,2000]],
 "MG Cyberster GT":[["CYBER · ROADSTER","split","tach","#ff7171","#2d171a","#ad5358","#fff0ed","tech","bolts"],[272,281,"luminous","blade","silver",25,2000]],
 "Tata Curvv EV":[["CURVV · ACTI","rectangular","dual","#78e7ce","#172924","#569e8c","#e8fff9","sans","double"],[252,249,"baton","blocks","matte",20,1500]],
 "McLaren F1":[["F1 · GOLDEN ERA","heritage","tach","#f6c075","#282116","#a5885e","#fff1d8","serif","bolts"],[288,273,"chrome","blade","ivory",50,1000]],
 "Ferrari F40":[["F40 · BOOST","retro","dual","#ff5b42","#281918","#c45e4b","#ffe8d6","condensed","edge"],[264,286,"spear","blocks","matte",40,1000]],
 "Ferrari F50":[["F50 · V12","instrument","speed","#ffb544","#251d13","#ae7f38","#fff0ca","tech","bolts"],[268,294,"arrow","fine","carbon",40,1000]],
 "Mercedes-Benz CLK GTR":[["GT1 · LEGEND","classic","tach","#dde4f1","#171c24","#adb9c8","#eff5ff","serif","double"],[286,259,"chrome","rail","silver",40,1000]],
 "Lexus LFA":[["LFA · ACOUSTIC","track","tach","#9ce0ff","#1d232a","#8bb1c5","#eaffff","tech","edge"],[242,298,"luminous","wedge","rings",40,1000]],
 "Porsche Carrera GT":[["V10 · PURE","classic","dual","#ffcf95","#211b17","#d6a777","#fff3df","condensed","segments"],[279,293,"spear","fine","silver",40,1000]],
 "Pagani Huayra Roadster BC":[["BC · ARTISAN","heritage","dual","#f2b4a0","#292026","#ae8177","#fff0e4","serif","bolts"],[298,253,"chrome","blade","sunburst",50,1000]],
 "Aston Martin Valkyrie":[["AM · AERO","hex","tach","#b3f868","#1a2818","#719447","#f1ffdf","tech","segments"],[289,296,"split","blocks","carbon",50,2000]],
 "Gordon Murray T.50":[["T.50 · TWELVE","retro","tach","#e2cbff","#211a2a","#947db0","#f7ecff","serif","double"],[274,299,"baton","wedge","ivory",40,2000]]
});
const ExpandedCabins=Object.freeze({
 "Rimac Nevera":["angular","hex",3,"slit","floating","carbon","#162d32","#256657","#7baba9","#3cf4dc","alcantara",.44],
 "Tesla Model S Plaid":["horizon","yoke",2,"slit","tablet","leather","#222730","#333d47","#82909c","#d0e5fa","twoTone",.30],
 "Porsche Taycan Turbo GT":["wrap","flat",3,"blade","dualscreen","alcantara","#242d25","#4e6545","#8ca994","#b9ffb0","alcantara",.34],
 "Hyundai IONIQ 5 N":["horizon","round",3,"rect","dualscreen","fabric","#1e2d3d","#305579","#91b5d3","#84d4ff","leather",.25],
 "Lucid Air Sapphire":["arch","oval",3,"capsule","floating","leather","#24283c","#3d335c","#9c9ccf","#7088ff","twoTone",.29],
 "BMW i4 M50":["wrap","round",3,"hex","tablet","leather","#1e2933","#425f78","#8aa8c5","#a4c8ff","twoTone",.28],
 "MG Cyberster GT":["wrap","squared",3,"vertical","dualscreen","leather","#321e24","#7a3b43","#aa828a","#ff7171","leather",.40],
 "Tata Curvv EV":["utility","flat",2,"rect","tablet","fabric","#20322d","#475c50","#92b6a0","#78e7ce","twoTone",.23],
 "McLaren F1":["pod","round",3,"round","classic","leather","#392d23","#7b5f43","#bd9c6d","#f6c075","twoTone",.47],
 "Ferrari F40":["track","round",3,"rect","classic","fabric","#342322","#7d332b","#a77970","#ff5b42","alcantara",.46],
 "Ferrari F50":["sculpted","round",3,"round","rally","carbon","#2f2419","#8d642d","#ae9a78","#ffb544","leather",.48],
 "Mercedes-Benz CLK GTR":["wing","flat",4,"vertical","classic","leather","#24272c","#4f5966","#c0c8d6","#dde4f1","twoTone",.43],
 "Lexus LFA":["wrap","round",3,"capsule","spine","carbon","#202b35","#456477","#97b8ca","#9ce0ff","alcantara",.36],
 "Porsche Carrera GT":["twin","round",3,"round","spine","leather","#322922","#795c48","#b8a58c","#ffcf95","twoTone",.38],
 "Pagani Huayra Roadster BC":["arch","oval",3,"turbine","spine","carbon","#30232a","#8a5156","#c9a497","#f2b4a0","leather",.45],
 "Aston Martin Valkyrie":["track","yoke",2,"slit","toggle","carbon","#1e2b1b","#476237","#7da56c","#b3f868","alcantara",.49],
 "Gordon Murray T.50":["pod","round",3,"round","classic","alcantara","#2b2332","#654978","#b3a0c3","#e2cbff","alcantara",.42]
});
if(typeof module!=="undefined")module.exports={ExpandedVehicles,ExpandedAcoustics,ExpandedLooks,ExpandedCabins};
