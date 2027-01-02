/* Car-specific procedural engine acoustics. Representative/inspired, not recordings.
   [cylinders, layout, induction, exhaust body, rasp, uneven pulses, resonance Hz, turbo/whine] */
const acousticExpansion=typeof module!=="undefined"?require("./expansion").ExpandedAcoustics:ExpandedAcoustics;
const EngineProfiles = Object.freeze({
 ...Object.fromEntries(Object.entries(acousticExpansion).map(([name,p])=>[name,p.slice(0,8)])),
 "Ferrari SF90":                 [8,"flatV","turbo",.66,.86,.035,340,.64],
 "Bugatti Chiron":               [16,"W","turbo",.98,.40,.07,165,.90],
 "Koenigsegg Jesko":             [8,"flatV","turbo",.80,.94,.055,265,.95],
 "McLaren P1":                   [8,"flatV","turbo",.72,.77,.05,245,.79],
 "Porsche 918 Spyder":           [8,"flatV","na",.58,.95,.025,430,0],
 "Lamborghini Huracan":          [10,"V","na",.67,.91,.022,350,0],
 "Porsche GT3 RS":               [6,"boxer","na",.58,.94,.032,405,0],
 "Ferrari 488 GTB":              [8,"flatV","turbo",.63,.81,.038,305,.57],
 "Lamborghini Aventador SVJ":    [12,"V","na",.82,.80,.031,295,0],
 "McLaren 720S":                 [8,"flatV","turbo",.71,.70,.043,280,.87],
 "Audi R8 V10 Performance":      [10,"V","na",.79,.67,.027,255,0],
 "Porsche 911 Turbo S":          [6,"boxer","turbo",.74,.53,.048,170,.80],
 "Chevrolet Corvette C8 Z06":    [8,"flatV","na",.83,.98,.047,320,0],
 "Ford GT":                      [6,"V","turbo",.62,.89,.065,285,.84],
 "BMW M4 CSL":                   [6,"inline","turbo",.71,.73,.026,225,.69],
 "BMW M5 Competition":           [8,"crossV","turbo",.91,.56,.13,160,.65],
 "Mercedes-AMG C63 S":           [8,"crossV","turbo",1,.68,.19,135,.52],
 "Audi RS6 Avant":               [8,"crossV","turbo",.88,.45,.115,125,.59],
 "Nissan GT-R R35 Nismo":         [6,"V","turbo",.83,.64,.058,195,.96],
 "Ford Mustang GT":              [8,"crossV","na",1,.87,.21,145,0],
 "Dodge Challenger Hellcat":      [8,"crossV","supercharged",1,.78,.19,105,1],
 "Toyota GR Supra":              [6,"inline","turbo",.69,.67,.021,205,.76],
 "Nissan Skyline GT-R R34":       [6,"inline","turbo",.72,.91,.036,245,1],
 "Honda Civic Type R":           [4,"inline","turbo",.46,.91,.04,285,.50],
 "Volkswagen Golf GTI":           [4,"inline","turbo",.64,.56,.052,175,.62],
 "Toyota GR Yaris":              [3,"inline","turbo",.71,.74,.085,205,.72],
 "MINI Cooper S":                [4,"inline","turbo",.56,.80,.065,240,.47],
 "Maruti Suzuki Swift":          [3,"inline","na",.33,.39,.065,230,0],
 "Hyundai i20 N Line":           [3,"inline","turbo",.47,.57,.070,210,.49],
 "Volkswagen Virtus GT":         [4,"inline","turbo",.48,.51,.036,185,.43],
 "Honda City":                   [4,"inline","na",.36,.54,.024,270,0],
 "Mahindra Thar 2.0 Turbo":      [4,"inline","turbo",.77,.41,.083,115,.39],
 "Tata Nexon Turbo":             [3,"inline","turbo",.49,.48,.09,160,.35]
});
// Original per-car acoustic tuning. Engine displacement and induction are taken
// from the supplied reference; pipe, muffler, intake and overrun coefficients
// are intentionally estimated sound-design parameters, not measured OEM audio.
const AcousticProfiles=Object.freeze({
 ...Object.fromEntries(Object.entries(acousticExpansion).map(([name,p])=>[name,p.slice(8)])),
 // displacement L, effective exhaust path m, muffling 0–1, intake presence,
 // overrun/exhaust character, hybrid motor presence
 "Ferrari SF90":[4.0,.81,.32,.74,.83,.38],
 "Bugatti Chiron":[8.0,1.68,.54,.38,.30,0],
 "Koenigsegg Jesko":[5.0,.69,.21,.91,.86,0],
 "McLaren P1":[3.8,.91,.37,.68,.67,.32],
 "Porsche 918 Spyder":[4.6,.57,.25,.93,.68,.28],
 "Lamborghini Huracan":[5.2,.64,.23,.98,.88,0],
 "Porsche GT3 RS":[4.0,.71,.19,1,.82,0],
 "Ferrari 488 GTB":[3.9,.88,.34,.71,.69,0],
 "Lamborghini Aventador SVJ":[6.5,.74,.22,.95,.92,0],
 "McLaren 720S":[4.0,.97,.39,.66,.60,0],
 "Audi R8 V10 Performance":[5.2,.82,.34,.85,.58,0],
 "Porsche 911 Turbo S":[3.8,1.12,.58,.49,.35,0],
 "Chevrolet Corvette C8 Z06":[5.5,.80,.22,.94,.78,0],
 "Ford GT":[3.5,.96,.31,.84,.72,0],
 "BMW M4 CSL":[3.0,1.17,.44,.66,.72,0],
 "BMW M5 Competition":[4.4,1.41,.52,.48,.52,0],
 "Mercedes-AMG C63 S":[4.0,1.52,.36,.52,.83,0],
 "Audi RS6 Avant":[4.0,1.57,.58,.43,.64,0],
 "Nissan GT-R R35 Nismo":[3.8,1.06,.42,.72,.72,0],
 "Ford Mustang GT":[5.0,1.60,.27,.76,.71,0],
 "Dodge Challenger Hellcat":[6.2,1.82,.24,.83,.74,0],
 "Toyota GR Supra":[3.0,1.19,.47,.64,.59,0],
 "Nissan Skyline GT-R R34":[2.6,1.04,.35,.81,.83,0],
 "Honda Civic Type R":[2.0,1.16,.53,.78,.49,0],
 "Volkswagen Golf GTI":[2.0,1.27,.66,.49,.39,0],
 "Toyota GR Yaris":[1.6,.99,.41,.84,.65,0],
 "MINI Cooper S":[2.0,1.12,.58,.68,.51,0],
 "Maruti Suzuki Swift":[1.2,1.20,.84,.37,.07,0],
 "Hyundai i20 N Line":[1.0,1.06,.73,.54,.28,0],
 "Volkswagen Virtus GT":[1.5,1.31,.78,.38,.20,0],
 "Honda City":[1.5,1.29,.83,.61,.09,0],
 "Mahindra Thar 2.0 Turbo":[2.0,1.57,.69,.41,.13,0],
 "Tata Nexon Turbo":[1.2,1.17,.79,.46,.17,0]
});
const SoundModes=Object.freeze({
 Race:{volume:1,open:1,pops:1,whine:1,shift:1},
 "Sport+":{volume:.86,open:.86,pops:.70,whine:.88,shift:.83},
 Sport:{volume:.70,open:.68,pops:.36,whine:.70,shift:.63},
 Comfort:{volume:.47,open:.43,pops:0,whine:.44,shift:.28},
 Eco:{volume:.31,open:.25,pops:0,whine:.25,shift:.13}
});
function engineProfile(name){
    const [cylinders,layout,induction,body,rasp,uneven,resonance,boost]=EngineProfiles[name]||EngineProfiles["Ferrari SF90"];
    const [litres,pipe,muffle,intake,overrun,hybrid]=AcousticProfiles[name]||AcousticProfiles["Ferrari SF90"];
    return {name,cylinders,layout,induction,body,rasp,uneven,resonance,boost,litres,pipe,muffle,intake,overrun,hybrid};
}
// Fourier coefficients of a full four-stroke firing cycle. Each cylinder contributes a
// narrow pressure pulse, with a subtly different strength and phase. Separate exhaust
// and intake waveforms prevent a single sine wave / generic pitch-shifted loop sound.
function firingWave(p,layer="exhaust",count=64){
    const real=new Float32Array(count+1),imag=new Float32Array(count+1);
    if(p.induction==="electric"){
      real[1]=.65;real[2]=.12+p.body*.19;imag[3]=.06+p.rasp*.23;real[4]=p.boost*.14;imag[5]=p.resonance/5000;real[7]=p.muffle*.09;
      return {real,imag};
    }
    const width=layer==="intake"?.044:.024+(1-p.rasp)*.022+p.muffle*.009;
    for(let h=1;h<=count;h++){
        const pulseWidth=Math.exp(-h*width);
        let x=0,y=0;
        for(let i=0;i<p.cylinders;i++){
            const alt=(i%4===0?1:i%4===1?-.65:i%4===2?.38:-.27);
            const phase=i/p.cylinders+alt*p.uneven/p.cylinders;
            const gain=1+alt*p.uneven*1.35+(layer==="intake"?.10*Math.cos(i*2.12):0);
            x+=gain*Math.cos(phase*2*Math.PI*h);
            y-=gain*Math.sin(phase*2*Math.PI*h);
        }
        const low=(h===1||h===2)?p.body*.12:0;
        // A bank-order component preserves the lope of cross-plane engines and
        // the smoother harmonics of flat-plane, boxer and inline layouts.
        const bank=p.layout==="crossV"&&h%2===1?.13*p.body:0;
        const resonant=1+.30*Math.sin(h*(p.resonance/260)*.55)+bank;
        real[h]=(x/p.cylinders*pulseWidth+low)*resonant;
        imag[h]=y/p.cylinders*pulseWidth;
    }
    return {real,imag};
}
if(typeof module!=="undefined")module.exports={EngineProfiles,AcousticProfiles,SoundModes,engineProfile,firingWave};
