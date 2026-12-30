/* Real-time, offline engine synthesizer. No lifted recordings or music.
   Audio is driven by actual simulated RPM, load and gear state, not playback speed. */
const EngineAudio = (() => {
    let ctx=null, graph=null, profile=null, running=false, previousLoad=0, previousRPM=0, lastPop=0, lastUpdate=0;
    let muted=false, masterLevel=.62;
    const minmax=(n,a,b)=>Math.max(a,Math.min(b,n));
    const param=(p,v,t=.045)=>p.setTargetAtTime(v,ctx.currentTime,t);
    function nodeFilter(type,f,q=0.7){
        const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n;
    }
    function gain(v=0){const g=ctx.createGain();g.gain.value=v;return g;}
    function oscillator(type="sine"){const o=ctx.createOscillator();o.type=type;o.frequency.value=20;return o;}
    function build(){
        if(ctx)return true;
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return false;
        try{
            ctx=new Audio();
            const master=gain(0),engineBus=gain(0),soft=ctx.createDynamicsCompressor();
            soft.threshold.value=-15;soft.knee.value=18;soft.ratio.value=5;soft.attack.value=.004;soft.release.value=.18;
            engineBus.connect(master);master.connect(soft);soft.connect(ctx.destination);
            const exhaust=oscillator(), intake=oscillator(), mechanical=oscillator("triangle"), turbine=oscillator("sine");
            const exLP=nodeFilter("lowpass",800,.8),resonance=nodeFilter("peaking",220,.85);resonance.gain.value=4;
            const inHP=nodeFilter("highpass",150,.7), inLP=nodeFilter("lowpass",3400,.9);
            const exG=gain(),inG=gain(),mechG=gain(),turboG=gain();
            exhaust.connect(exLP);exLP.connect(resonance);resonance.connect(exG);exG.connect(engineBus);
            intake.connect(inHP);inHP.connect(inLP);inLP.connect(inG);inG.connect(engineBus);
            mechanical.connect(mechG);mechG.connect(engineBus);
            turbine.connect(turboG);turboG.connect(engineBus);
            // A quiet loop of shaped air and mechanical noise, never a shared engine sample.
            const noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const data=noiseBuf.getChannelData(0);
            let seed=914023;for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648)-1;}
            const noise=ctx.createBufferSource();noise.buffer=noiseBuf;noise.loop=true;
            const noiseBP=nodeFilter("bandpass",900,.7),noiseLP=nodeFilter("lowpass",3300),noiseG=gain();
            noise.connect(noiseBP);noiseBP.connect(noiseLP);noiseLP.connect(noiseG);noiseG.connect(engineBus);
            [exhaust,intake,mechanical,turbine,noise].forEach(n=>n.start());
            graph={master,engineBus,exhaust,intake,mechanical,turbine,exLP,resonance,inHP,inLP,exG,inG,mechG,turboG,noiseBP,noiseLP,noiseG,noiseBuf};
            return true;
        }catch(e){console.warn("Engine audio unavailable",e);return false;}
    }
    function setCar(name){
        profile=engineProfile(name);previousLoad=0;previousRPM=0;
        if(!graph)return;
        for(const [osc,layer] of [[graph.exhaust,"exhaust"],[graph.intake,"intake"]]){
            const w=firingWave(profile,layer);
            osc.setPeriodicWave(ctx.createPeriodicWave(w.real,w.imag));
        }
        param(graph.resonance.frequency,profile.resonance,.08);
    }
    function noiseBurst(duration,frequency,volume,fall=.09){
        if(!ctx||!graph)return;
        const n=ctx.createBufferSource();n.buffer=graph.noiseBuf;
        const lp=nodeFilter("lowpass",frequency,.7),g=gain();
        const time=ctx.currentTime;n.connect(lp);lp.connect(g);g.connect(graph.master);
        g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(volume,time+.008);
        g.gain.exponentialRampToValueAtTime(.0001,time+duration);
        lp.frequency.exponentialRampToValueAtTime(Math.max(80,frequency*.28),time+fall);
        n.start(time,Math.random()*.8);n.stop(time+duration+.03);
        n.onended=()=>{n.disconnect();lp.disconnect();g.disconnect();};
    }
    function start(name){
        if(!build())return false;
        ctx.resume().catch(()=>{});
        setCar(name);running=true;
        lastUpdate=0;param(graph.master,muted?0:masterLevel,.03);param(graph.engineBus,1,.06);
        // Starter motor / ignition: a low, rattling crank followed by a brief catch.
        graph.exhaust.frequency.setValueAtTime(1.5,ctx.currentTime);
        graph.exhaust.frequency.linearRampToValueAtTime(8,ctx.currentTime+.33);
        noiseBurst(.32,profile.resonance*5+700,.13+profile.body*.055,.26);
        return true;
    }
    function stop(){
        running=false;
        if(graph){param(graph.engineBus,0,.16);param(graph.turboG,0,.08);noiseBurst(.15,profile?profile.resonance*2:400,.045);}
        previousLoad=0;
    }
    function shift(modeName,down=false){
        if(!running||muted||!graph)return;
        const m=SoundModes[modeName]||SoundModes.Sport;
        noiseBurst(.11,down?1600:950,.07*m.shift*(.5+profile.body));
        if(profile.boost>0)noiseBurst(.20,4300,.075*profile.boost*m.whine,.15);
    }
    function update(state,car,modeName,on){
        if(!graph||!profile||!running||!on)return;
        const now=ctx.currentTime;
        if(now-lastUpdate<.025)return;
        lastUpdate=now;
        const p=profile,m=SoundModes[modeName]||SoundModes.Sport;
        const fraction=minmax(state.rpm/car.redline,0,1),load=minmax(state.throttle,0,1)*(state.shift>0?.30:1);
        // A crank cycle spans two revolutions. Firing frequency = RPM * cylinders / 120.
        const crank=Math.max(1.7,state.rpm/120);
        const flutter=Math.sin(now*(p.cylinders+11))*p.uneven*(1-load)*.12;
        param(graph.exhaust.frequency,crank*(1+flutter),.025);
        param(graph.intake.frequency,crank*(1+.0015*Math.sin(now*7)),.025);
        param(graph.mechanical.frequency,crank*(p.layout==="crossV"?2:Math.max(2,p.cylinders/2)),.04);
        param(graph.exLP.frequency,Math.min(6500,230+p.resonance*1.55+fraction*(1400+2300*p.rasp)*m.open+load*950*m.open),.06);
        param(graph.resonance.gain,2+p.body*5*(.65+load*.35),.08);
        param(graph.inLP.frequency,550+fraction*4000*m.open+load*650,.07);
        param(graph.exG.gain,(.075+.22*load+.10*fraction)*(.58+p.body*.42)*m.volume,.06);
        param(graph.inG.gain,(.013+.085*load+.063*fraction)*p.rasp*m.open*m.volume,.05);
        param(graph.mechG.gain,(.012+.014*fraction)*p.body*m.volume,.07);
        const boost=p.boost*(p.induction==="supercharged"?Math.max(.2,load):load)*fraction;
        param(graph.turbine.frequency,(p.induction==="supercharged"?380:740)+fraction*(p.induction==="supercharged"?2200:3900)+load*190,.07);
        param(graph.turboG.gain,boost*(p.induction==="supercharged"?.038:.017)*m.whine,.12);
        param(graph.noiseBP.frequency,650+p.resonance*1.5+fraction*1750,.10);
        param(graph.noiseG.gain,(.006+.025*fraction+.039*load)*p.rasp*m.volume+boost*.025*m.whine,.08);
        if(previousLoad>.58&&load<.40&&previousRPM>car.redline*.36&&now-lastPop>.23&&m.pops>0){
            lastPop=now;noiseBurst(.115,350+p.resonance*5,.09*m.pops*(.5+p.rasp)); 
            if(p.boost>.3)noiseBurst(.23,4800,.055*p.boost*m.whine,.19);
        }
        previousLoad=load;previousRPM=state.rpm;
    }
    function muteToggle(){
        muted=!muted;if(graph)param(graph.master,muted?0:masterLevel,.05);
        return muted;
    }
    return {start,stop,setCar,shift,update,muteToggle,get profile(){return profile;},get context(){return ctx;},get running(){return running;}};
})();
function startEngineSounds(){EngineAudio.start(car.name);}
function stopEngineSounds(){EngineAudio.stop();}
function updateEngineSound(){EngineAudio.update(sim,car,driveMode,engineOn);}
