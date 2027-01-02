/* Real-time, offline engine synthesizer. No lifted recordings or music.
   Audio is driven by actual simulated RPM, load and gear state, not playback speed. */
const EngineAudio = (() => {
    let ctx=null, graph=null, profile=null, running=false, previousLoad=0, previousRPM=0, lastPop=0, lastUpdate=0;
    let muted=false, masterLevel=.82, backend="none", lastNative=0, lastError="";
    const native=window.TorqueNativeAudio||null;
    const minmax=(n,a,b)=>Math.max(a,Math.min(b,n));
    const param=(p,v,t=.045)=>p.setTargetAtTime(v,ctx.currentTime,t);
    function nodeFilter(type,f,q=0.7){
        const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n;
    }
    function gain(v=0){const g=ctx.createGain();g.gain.value=v;return g;}
    function oscillator(type="sine"){const o=ctx.createOscillator();o.type=type;o.frequency.value=20;return o;}
    function build(){
        if(ctx&&graph)return true;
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
        }catch(e){lastError=String(e);console.warn("Engine audio unavailable",e);try{ctx?.close();}catch(_){}ctx=null;graph=null;return false;}
    }
    function setCar(name){
        profile=engineProfile(name);previousLoad=0;previousRPM=0;
        if(backend==="native"&&native){try{if(!native.setProfile(...nativeArgs()))fallback();}catch(e){fallback();}return;}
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
    function nativeArgs(){
        const p=profile;
        return [p.cylinders,p.layout,p.induction,p.body,p.rasp,p.uneven,p.resonance,p.boost,car.idle,car.redline,p.litres,p.pipe,p.muffle,p.intake,p.overrun,p.hybrid];
    }
    function syncButton(){
        const button=document.getElementById("muteSound");if(!button)return;
        const needsRetry=!muted&&typeof engineOn!=="undefined"&&engineOn&&(!running||backend==="none"||(backend==="web"&&ctx?.state!=="running"));
        button.textContent=muted?"♪ OFF":needsRetry?"♪ RETRY":"♪ ON";
        button.setAttribute("aria-pressed",String(muted));
        const path=backend==="native"?"Android media audio":backend==="web"?"Web Audio":"Engine audio";
        button.title=needsRetry?"Tap to retry sound":path+" — use your media volume";
        button.setAttribute("aria-label",needsRetry?"Retry engine audio":muted?"Unmute engine sound":"Mute engine sound");
    }
    function startWeb(name){
        if(!build()){running=false;backend="none";syncButton();return false;}
        backend="web";running=true;lastError="";
        try{
            setCar(name);
            const resume=ctx.resume();if(resume&&resume.then)resume.then(syncButton).catch(e=>{lastError=String(e);syncButton();});
            lastUpdate=0;param(graph.master.gain,muted?0:masterLevel,.025);param(graph.engineBus.gain,1,.04);
            // The optional ignition transient must never prevent continuous engine sound.
            try{graph.exhaust.frequency.setValueAtTime(3,ctx.currentTime);
                graph.exhaust.frequency.linearRampToValueAtTime(8,ctx.currentTime+.25);
                if(profile.induction!=="electric")noiseBurst(.32,profile.resonance*5+700,.14+profile.body*.055,.26);
            }catch(e){lastError=String(e);console.warn("Ignition effect unavailable",e);}
            ctx.onstatechange=syncButton;syncButton();return true;
        }catch(e){lastError=String(e);console.warn("Web audio startup failed",e);running=false;backend="none";syncButton();return false;}
    }
    function start(name){
        if(backend==="native")try{native.stopEngine();}catch(e){}
        if(graph){param(graph.engineBus.gain,0,.025);param(graph.master.gain,0,.025);}
        backend="none";profile=engineProfile(name);previousLoad=0;previousRPM=0;
        // Prefer the Android AudioTrack path, which works even if WebView sound is blocked.
        if(native && typeof native.startEngine==="function"){
            try{
                native.setMuted(muted);
                if(native.startEngine(...nativeArgs())){
                    backend="native";running=true;lastNative=0;syncButton();return true;
                }
            }catch(e){console.warn("Native audio unavailable; using Web Audio",e);}
        }
        return startWeb(name);
    }
    function fallback(){
        if(native)try{native.stopEngine();}catch(e){}
        backend="none";return startWeb(profile.name);
    }
    function stop(){
        running=false;
        if(backend==="native"&&native)try{native.stopEngine();}catch(e){}
        if(graph){param(graph.engineBus.gain,0,.08);param(graph.master.gain,0,.08);param(graph.turboG.gain,0,.08);}
        backend="none";previousLoad=0;syncButton();
    }
    function shift(modeName,down=false){
        if(!running||muted||backend!=="web"||!graph||profile.induction==="electric")return;
        const m=SoundModes[modeName]||SoundModes.Sport;
        noiseBurst(.11,down?1600:950,.07*m.shift*(.5+profile.body));
        if(profile.boost>0)noiseBurst(.20,4300,.075*profile.boost*m.whine,.15);
    }
    function update(state,car,modeName,on){
        if(!profile||!running||!on)return;
        if(backend==="native"){
            const now=performance.now();
            if(now-lastNative<30)return;lastNative=now;
            const m=SoundModes[modeName]||SoundModes.Sport;
            try{if(!native.updateEngine(state.rpm,car.ev?Math.max(state.throttle,Math.min(.4,state.regenKW/250)):state.throttle,m.volume,m.open,m.whine,m.pops,state.shift>0,muted))fallback();}
            catch(e){fallback();}
            return;
        }
        if(!graph||!ctx)return;
        const now=ctx.currentTime;
        if(now-lastUpdate<.025)return;
        lastUpdate=now;
        const p=profile,m=SoundModes[modeName]||SoundModes.Sport;
        const fraction=minmax(state.rpm/car.redline,0,1),load=minmax(state.throttle,0,1)*(state.shift>0?.30:1);
        if(p.induction==="electric"){
            const active=minmax(fraction*18,0,1),motorLoad=Math.max(load,Math.min(.4,state.regenKW/250));
            const f=Math.max(18,state.rpm/60*(2.2+p.body*2.1+p.cylinders*.23));
            param(graph.exhaust.frequency,f,.04);
            param(graph.exLP.frequency, Math.min(8000,800+fraction*4000),.05);
            param(graph.resonance.gain,0,.05);
            param(graph.exG.gain,active*(.11+.17*motorLoad+.13*fraction)*m.volume*(1-p.muffle*.38),.05);
            param(graph.inG.gain,0,.05);param(graph.mechG.gain,0,.05);
            param(graph.turbine.frequency,330+p.resonance*.85+fraction*(1300+p.boost*1800),.07);
            param(graph.turboG.gain,active*p.boost*(.012+.07*motorLoad)*m.whine,.07);
            param(graph.noiseBP.frequency,600+fraction*1700,.10);
            param(graph.noiseG.gain,active*(.008+.055*fraction)*p.intake*m.volume,.08);
            previousLoad=motorLoad;previousRPM=state.rpm;return;
        }
        // A crank cycle spans two revolutions. Firing frequency = RPM * cylinders / 120.
        const crank=Math.max(1.7,state.rpm/120);
        const flutter=Math.sin(now*(p.cylinders+11))*p.uneven*(1-load)*.12;
        param(graph.exhaust.frequency,crank*(1+flutter),.025);
        param(graph.intake.frequency,crank*(1+.0015*Math.sin(now*7)),.025);
        param(graph.mechanical.frequency,crank*(p.layout==="crossV"?2:Math.max(2,p.cylinders/2)),.04);
        param(graph.exLP.frequency,Math.min(6500,220+p.resonance*1.65+fraction*(1000+2200*p.rasp)*(1-.55*p.muffle)*m.open+load*1300*m.open),.06);
        param(graph.resonance.gain,2+p.body*5*(.65+load*.35),.08);
        param(graph.inLP.frequency,550+fraction*4000*m.open+load*650,.07);
        param(graph.exG.gain,(.13+.31*load+.18*fraction)*(.64+p.body*.36)*(.42+.58*m.volume)*(1-.20*p.muffle),.06);
        param(graph.inG.gain,(.028+.14*load+.09*fraction)*p.intake*(.45+.55*m.open)*(.4+.6*m.volume),.05);
        param(graph.mechG.gain,(.025+.022*fraction)*p.body*(.4+.6*m.volume),.07);
        const boost=p.boost*(p.induction==="supercharged"?Math.max(.2,load):load)*fraction;
        param(graph.turbine.frequency,(p.induction==="supercharged"?380:740)+fraction*(p.induction==="supercharged"?2200:3900)+load*190,.07);
        param(graph.turboG.gain,boost*(p.induction==="supercharged"?.038:.017)*m.whine,.12);
        param(graph.noiseBP.frequency,650+p.resonance*1.5+fraction*1750,.10);
        param(graph.noiseG.gain,(.006+.025*fraction+.039*load)*p.rasp*m.volume+boost*.025*m.whine,.08);
        if(previousLoad>.58&&load<.40&&previousRPM>car.redline*.36&&now-lastPop>.23&&m.pops>0&&p.overrun>.25){
            lastPop=now;noiseBurst(.115,350+p.resonance*5,.09*m.pops*p.overrun*(.5+p.rasp)); 
            if(p.boost>.3)noiseBurst(.23,4800,.055*p.boost*m.whine,.19);
        }
        previousLoad=load;previousRPM=state.rpm;
    }
    function muteToggle(){
        if(!muted&&typeof engineOn!=="undefined"&&engineOn&&(!running||backend==="none"||(backend==="web"&&ctx?.state!=="running"))){start(car.name);syncButton();return false;}
        muted=!muted;
        if(backend==="native"&&native)try{native.setMuted(muted);const m=SoundModes[driveMode]||SoundModes.Sport;native.updateEngine(sim.rpm,sim.throttle,m.volume,m.open,m.whine,m.pops,sim.shift>0,muted);}catch(e){}
        if(graph&&backend==="web")param(graph.master.gain,muted?0:masterLevel,.05);
        if(!muted&&typeof engineOn!=="undefined"&&engineOn&&backend==="web"&&ctx?.state!=="running")ctx.resume().then(syncButton).catch(syncButton);
        syncButton();return muted;
    }
    return {start,stop,setCar,shift,update,muteToggle,get profile(){return profile;},get context(){return ctx;},get running(){return running;},get backend(){return backend;},get muted(){return muted;},get error(){return lastError;}};
})();
function startEngineSounds(){EngineAudio.start(car.name);}
function stopEngineSounds(){EngineAudio.stop();}
function updateEngineSound(){EngineAudio.update(sim,car,driveMode,engineOn);}
