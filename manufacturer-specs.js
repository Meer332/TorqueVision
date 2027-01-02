/* Source: supplied TorqueVision_33_Cars_Manufacturer_Specifications.pdf, pp. 2–9.
   Null means the PDF did not verify that figure. Ranges/inequalities remain visible,
   and numbers chosen for gameplay are not presented as manufacturer-certified. */
const ManufacturerSpecs=Object.freeze({
 // name, trim, engine, power unit/value, displayed torque, numeric torque,
 // displayed weight, chosen kg (null unknown), displayed speed, chosen km/h,
 // published 0–100, transmission, gear count, verified max RPM (if supplied).
 "Ferrari SF90": ["Ferrari SF90 Stradale","2019 Stradale","4.0L twin-turbo V8 + electric motors",1000,"PS","800 Nm (ICE)",800,"1,570 kg (dry, lightweight options)",1570,"340 km/h",340,2.5,"8-speed DCT",8,8000],
 "Bugatti Chiron": ["Bugatti Chiron","2016 standard Chiron","8.0L quad-turbo W16",1500,"PS","1,600 Nm",1600,"1,995 kg",1995,"420 km/h",420,2.4,"7-speed DCT",7,null],
 "Koenigsegg Jesko": ["Koenigsegg Jesko Attack","Attack · gasoline / E85","5.0L twin-turbo V8",1280,"hp","1,500 Nm max.",1500,"1,420 kg",1420,null,null,null,"9-speed LST",9,null],
 "McLaren P1": ["McLaren P1","2013–2015","3.8L twin-turbo V8 hybrid",916,"PS","900 Nm",900,"1,490 kg",1490,"350 km/h",350,2.8,"7-speed DCT",7,null],
 "Porsche 918 Spyder": ["Porsche 918 Spyder","Standard (not Weissach)","4.6L naturally aspirated V8 hybrid",887,"PS","Up to 1,280 Nm",1280,"1,675 kg",1675,"345 km/h",345,2.6,"7-speed PDK",7,null],
 "Lamborghini Huracan": ["Lamborghini Huracán EVO","2019 AWD coupé","5.2L naturally aspirated V10",640,"PS","600 Nm",600,"1,422 kg (dry)",1422,">325 km/h",326,2.9,"7-speed DCT",7,null],
 "Porsche GT3 RS": ["Porsche 911 GT3 RS","992 · 2022 launch","4.0L naturally aspirated flat-6",525,"PS","465 Nm",465,"1,450 kg",1450,"296 km/h",296,3.2,"7-speed PDK",7,null],
 "Ferrari 488 GTB": ["Ferrari 488 GTB","2015 GTB","3.9L twin-turbo V8",670,"PS","760 Nm",760,"1,475 kg",1475,">330 km/h",331,3.0,"7-speed DCT",7,null],
 "Lamborghini Aventador SVJ": ["Lamborghini Aventador SVJ","2018 SVJ coupé","6.5L naturally aspirated V12",770,"PS","720 Nm",720,"1,525 kg (dry)",1525,">350 km/h",351,2.8,"7-speed ISR",7,null],
 "McLaren 720S": ["McLaren 720S","2017 coupé","4.0L twin-turbo V8",720,"PS","770 Nm",770,"1,419 kg",1419,"341 km/h",341,2.9,"7-speed DCT",7,null],
 "Audi R8 V10 Performance": ["Audi R8 V10 Performance","2019 quattro coupé (EU)","5.2L naturally aspirated V10",620,"PS","580 Nm",580,"1,595 kg",1595,"331 km/h",331,3.1,"7-speed S tronic",7,null],
 "Porsche 911 Turbo S": ["Porsche 911 Turbo S","992.1 · 2020–2025 coupé","3.8L twin-turbo flat-6",650,"PS","800 Nm",800,"1,640 kg",1640,"330 km/h",330,2.7,"8-speed PDK",8,null],
 "Chevrolet Corvette C8 Z06": ["Chevrolet Corvette C8 Z06","C8 Z06 coupé","5.5L naturally aspirated V8",670,"hp","623 Nm",623,"1,585 kg (dry)",1585,"313 km/h",313,null,"8-speed DCT",8,null],
 "Ford GT": ["Ford GT","2017 second generation","3.5L twin-turbo V6",647,"hp","746 Nm",746,"1,385 kg (dry)",1385,"347 km/h",347,null,"7-speed DCT",7,null],
 "BMW M4 CSL": ["BMW M4 CSL","2022 G82 CSL","3.0L twin-turbo inline-6",550,"PS","650 Nm",650,"1,625 kg",1625,"307 km/h",307,3.7,"8-speed automatic",8,null],
 "BMW M5 Competition": ["BMW M5 Competition","2020 F90 LCI","4.4L twin-turbo V8",625,"PS","750 Nm",750,"1,895 kg (DIN)",1895,"250–305 km/h",305,3.3,"8-speed automatic",8,null],
 "Mercedes-AMG C63 S": ["Mercedes-AMG C63 S","W205 · 2019 saloon","4.0L twin-turbo V8",510,"PS","700 Nm",700,"1,755 kg (EU)",1755,"290 km/h",290,4.0,"9-speed MCT",9,null],
 "Audi RS6 Avant": ["Audi RS6 Avant","C8 standard 600 PS","4.0L twin-turbo V8",600,"PS","800 Nm",800,"2,100 kg",2100,"250–305 km/h",305,3.6,"8-speed automatic",8,null],
 "Nissan GT-R R35 Nismo": ["Nissan GT-R R35 NISMO","2020 US-spec NISMO","3.8L twin-turbo V6",600,"hp","652 Nm",652,"1,753 kg",1753,null,null,null,"6-speed DCT",6,null],
 "Ford Mustang GT": ["Ford Mustang GT","2024 US fastback, automatic","5.0L naturally aspirated V8",480,"hp","563 Nm",563,"1,702 kg (preliminary)",1702,null,null,null,"10-speed automatic",10,null],
 "Dodge Challenger Hellcat": ["Dodge Challenger SRT Hellcat","2023 standard Hellcat","6.2L supercharged V8",717,"hp","889 Nm",889,"2,005 kg",2005,null,null,null,"8-speed automatic",8,null],
 "Toyota GR Supra": ["Toyota GR Supra","2021 A90 3.0 (US)","3.0L turbo inline-6",382,"hp","499 Nm",499,"1,542 kg",1542,"249 km/h",249,null,"8-speed automatic",8,null],
 "Nissan Skyline GT-R R34": ["Nissan Skyline GT-R R34","2000 V-Spec II","2.6L twin-turbo inline-6",280,"PS","392 Nm",392,"1,560 kg",1560,null,null,null,"6-speed manual",6,null],
 "Honda Civic Type R": ["Honda Civic Type R","2023 FL5 (EU)","2.0L turbo inline-4",329,"PS","420 Nm",420,"1,405–1,448 kg",1448,"275 km/h",275,5.4,"6-speed manual",6,null],
 "Volkswagen Golf GTI": ["Volkswagen Golf GTI","2020 Mk8 DSG","2.0L turbo inline-4",245,"PS","370 Nm",370,null,null,"250 km/h",250,6.3,"7-speed DSG",7,null],
 "Toyota GR Yaris": ["Toyota GR Yaris","2020 Japanese RZ High Performance","1.6L turbo inline-3",272,"PS","370 Nm",370,"1,280 kg",1280,null,null,null,"6-speed manual",6,null],
 "MINI Cooper S": ["MINI Cooper S","2018 3-door automatic","2.0L turbo inline-4",192,"PS","280 Nm",280,"1,175 kg (DIN)",1175,"233 km/h",233,6.7,"Automatic",null,null],
 "Maruti Suzuki Swift": ["Maruti Suzuki Swift","2024 India petrol","1.2L Z-series inline-3",81.58,"PS","111.7 Nm",111.7,"Up to 925 kg",925,null,null,null,"5MT / 5AMT",5,null],
 "Hyundai i20 N Line": ["Hyundai i20 N Line","India 1.0 Turbo DCT","1.0L turbo inline-3",120,"PS","172 Nm",172,null,null,null,null,null,"7-speed DCT",7,null],
 "Volkswagen Virtus GT": ["Volkswagen Virtus GT Plus","India 1.5 TSI DSG","1.5L turbo inline-4",150,"PS","250 Nm",250,"1,275 kg",1275,null,null,null,"7-speed DSG",7,null],
 "Honda City": ["Honda City","India fifth-gen petrol","1.5L naturally aspirated inline-4",121,"PS","145 Nm",145,"1,110–1,153 kg",1110,null,null,null,"6MT / CVT",6,null],
 "Mahindra Thar 2.0 Turbo": ["Mahindra Thar 2.0 Turbo","India mStallion petrol AT","2.0L turbo inline-4",150,"hp","320 Nm (AT)",320,null,null,null,null,null,"6-speed automatic",6,null],
 "Tata Nexon Turbo": ["Tata Nexon Turbo","India petrol","1.2L turbo inline-3",120,"PS","170 Nm",170,null,null,null,null,null,"6-speed manual",6,null]
});
const SPEC_NOTES=Object.freeze({
 "Koenigsegg Jesko":"1,280 hp gasoline; 1,600 hp E85. Gasoline simulation; top speed and sprint unverified.",
 "Lamborghini Huracan":"Published >325 km/h; simulated 326 km/h lower-bound approximation.",
 "Ferrari 488 GTB":"Published >330 km/h; simulated 331 km/h lower-bound approximation.",
 "Lamborghini Aventador SVJ":"Published >350 km/h; simulated 351 km/h lower-bound approximation.",
 "BMW M5 Competition":"305 km/h with M Driver’s Package; sim uses optional limit.",
 "Audi RS6 Avant":"305 km/h with Dynamic Plus; sim uses optional limit.",
 "Chevrolet Corvette C8 Z06":"313 km/h with cited equipment/year; 0–100 not verified.",
 "Ford GT":"Published 0–60 mph: under 3 s; 0–100 is not verified.",
 "Toyota GR Supra":"Published 0–60 mph: 3.9 s; 0–100 is not verified.",
 "Honda Civic Type R":"Weight range 1,405–1,448 kg; sim uses 1,448 kg.",
 "MINI Cooper S":"Automatic gear count not verified in PDF; sim uses 6 gears.",
 "Maruti Suzuki Swift":"925 kg AMT; 920 kg MT. Sim uses AMT weight.",
 "Honda City":"Sim uses 1,110 kg and 6MT; CVT also listed.",
 "Mahindra Thar 2.0 Turbo":"AT 320 Nm; manual 300 Nm. Sim uses AT."
});
const PS_TO_HP=735.49875/745.6998715822702;
function manufacturerProfile(name){
 const row=ManufacturerSpecs[name];
 if(!row)throw Error("Missing PDF specification for "+name);
 const [displayName,trim,engine,power,unit,torqueText,torque,weightText,kg,speedText,kph,sprint,transmission,gears,redline]=row;
 return {displayName,trim,engine,power,unit,powerText:name==="Koenigsegg Jesko"?"1,280–1,600 hp":power.toLocaleString("en-US",{maximumFractionDigits:2})+" "+unit, torqueText,torque,weightText,kg,speedText,kph,sprint,transmission,gears,redline,notes:SPEC_NOTES[name]||"",hp:unit==="PS"?power*PS_TO_HP:power};
}
if(typeof module!=="undefined")module.exports={ManufacturerSpecs,manufacturerProfile,PS_TO_HP};
