/* Car-specific procedural engine acoustics. Representative/inspired, not recordings.
   [cylinders, layout, induction, exhaust body, rasp, uneven pulses, resonance Hz, turbo/whine] */
const EngineProfiles = Object.freeze({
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
 "Maruti Suzuki Swift":          [4,"inline","na",.33,.39,.028,230,0],
 "Hyundai i20 N Line":           [3,"inline","turbo",.47,.57,.070,210,.49],
 "Volkswagen Virtus GT":         [4,"inline","turbo",.48,.51,.036,185,.43],
 "Honda City":                   [4,"inline","na",.36,.54,.024,270,0],
 "Mahindra Thar 2.0 Turbo":      [4,"inline","turbo",.77,.41,.083,115,.39],
 "Tata Nexon Turbo":             [3,"inline","turbo",.49,.48,.09,160,.35]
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
    return {name,cylinders,layout,induction,body,rasp,uneven,resonance,boost};
}
// Fourier coefficients of a full four-stroke firing cycle. Each cylinder contributes a
// narrow pressure pulse, with a subtly different strength and phase. Separate exhaust
// and intake waveforms prevent a single sine wave / generic pitch-shifted loop sound.
function firingWave(p,layer="exhaust",count=64){
    const real=new Float32Array(count+1),imag=new Float32Array(count+1);
    const width=layer==="intake"?.042:.026+(1-p.rasp)*.026;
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
        const low=(h===1||h===2)?p.body*.18:0;
        const resonant=1+.32*Math.sin(h*(p.resonance/260)*.55);
        real[h]=(x/p.cylinders*pulseWidth+low)*resonant;
        imag[h]=y/p.cylinders*pulseWidth;
    }
    return {real,imag};
}
if(typeof module!=="undefined")module.exports={EngineProfiles,SoundModes,engineProfile,firingWave};
