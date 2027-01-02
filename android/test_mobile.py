"""Headless Chrome smoke test for desktop and phone-size bundled dashboard."""
import json, os, pathlib, subprocess, time, urllib.request, base64
root=pathlib.Path(__file__).resolve().parent.parent
assets=root/"android/build/assets"
url=(assets/"index.html").as_uri()
driver=os.environ.get("CHROMEWEBDRIVER","")
exe=str(pathlib.Path(driver)/"chromedriver") if driver and pathlib.Path(driver).is_dir() else driver or "chromedriver"
service=subprocess.Popen([exe,"--port=9515"],stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
base="http://localhost:9515"
def request(path,body=None,method=None):
    data=None if body is None else json.dumps(body).encode()
    req=urllib.request.Request(base+path,data=data,headers={"Content-Type":"application/json"},method=method)
    with urllib.request.urlopen(req,timeout=30) as r:
        return json.load(r)["value"]
try:
    for i in range(40):
        try: request("/status"); break
        except Exception: time.sleep(.25)
    session=request("/session",{"capabilities":{"alwaysMatch":{"browserName":"chrome","goog:chromeOptions":{"args":["--headless=new","--no-sandbox","--disable-dev-shm-usage","--allow-file-access-from-files","--autoplay-policy=no-user-gesture-required"]}}}})["sessionId"]
    pre="/session/"+session
    def execute(js): return request(pre+"/execute/sync",{"script":js,"args":[]})
    for w,h in [(360,640),(393,873),(640,360),(873,393),(1366,768)]:
        request(pre+"/goog/cdp/execute",{"cmd":"Emulation.setDeviceMetricsOverride","params":{"width":w,"height":h,"deviceScaleFactor":1,"mobile":w<1000}})
        request(pre+"/url",{"url":url})
        for i in range(50):
            if execute("return !document.getElementById('bootScreen')"): break
            time.sleep(.1)
        info=execute("""return {width:innerWidth,height:innerHeight, scrollWidth:document.documentElement.scrollWidth, controlBottom:document.querySelector('.right-panel').getBoundingClientRect().bottom, gaugeWidths:[...document.querySelectorAll('.gauge')].map(g=>g.getBoundingClientRect().width)}""")
        print(f"{w}x{h}: {info}",flush=True)
        assert info["width"]==w and info["scrollWidth"]<=w+1, f"Horizontal overflow: {info}"
        assert min(info["gaugeWidths"])>90, f"Gauge too small: {info}"
        assert info["controlBottom"]<=h+1, f"Controls below viewport: {info}"
        request(pre+"/goog/cdp/execute",{"cmd":"Runtime.evaluate","params":{"expression":"document.getElementById('startStop').click()","userGesture":True}})
        execute("document.querySelector('.gearButtons button:last-child').click();document.querySelector('[data-pedal=throttle]').scrollIntoView({block:'nearest'});")
        def pedal_point(name,level,hpos=.5):
            return execute("const r=document.querySelector('[data-pedal="+name+"] .progress').getBoundingClientRect();return {x:Math.round(r.left+r.width*"+str(hpos)+"),y:Math.round(r.bottom-r.height*"+str(level)+")}")
        def touch(event,points):
            request(pre+"/goog/cdp/execute",{"cmd":"Input.dispatchTouchEvent","params":{"type":event,"touchPoints":points}})
        geometry=execute("""return ['brake','throttle'].map(name=>{
          const b=document.querySelector('[data-pedal='+name+']'),r=b.querySelector('.progress').getBoundingClientRect();
          return {name,height:r.height,left:r.left,orientation:b.getAttribute('aria-orientation'),low:pedalLevel(b,r.bottom),high:pedalLevel(b,r.top),outside:pedalLevel(b,r.top-30)};
        });""")
        assert all(g["height"]>=70 and g["orientation"]=="vertical" and g["low"]==0 and g["high"]==1 and g["outside"]==1 for g in geometry) and geometry[0]["left"]<geometry[1]["left"],geometry
        touch("touchStart",[pedal_point("throttle",.25)])
        time.sleep(.35)
        low=execute("return {throttle,speed,pressure:pedalInput.throttle}")
        assert .20<low["pressure"]<.30 and 20<low["throttle"]<30,low
        touch("touchMove",[pedal_point("throttle",.25,.8)])
        time.sleep(.1)
        assert abs(execute("return pedalInput.throttle")-low["pressure"])<.02, "Horizontal motion changed pressure"
        touch("touchMove",[pedal_point("throttle",.75)])
        time.sleep(.4)
        riding=execute("return {throttle,speed,rpm,gear,pressure:pedalInput.throttle}")
        print("  progressive accelerator:",low,riding,flush=True)
        assert .70<riding["pressure"]<.80 and 70<riding["throttle"]<80 and riding["speed"]>low["speed"] and riding["gear"]=="D",riding
        fill=execute("""const f=throttleFill.getBoundingClientRect(),r=throttleFill.parentElement.getBoundingClientRect();return {ratio:f.height/r.height,bottom:Math.abs(f.bottom-r.bottom),width:f.width/r.width}""")
        assert .70<fill["ratio"]<.80 and fill["bottom"]<1 and fill["width"]>.95,fill
        touch("touchMove",[pedal_point("throttle",.40)])
        time.sleep(.15)
        assert .35<execute("return pedalInput.throttle")<.45, "Downward slide did not reduce pressure"
        touch("touchEnd",[])
        for i in range(30):
            release=execute("return {throttle, key:!!keys.KeyW,pointers:activePointers.size,pressure:pedalInput.throttle}")
            if release["throttle"] == 0: break
            time.sleep(.1)
        assert release["throttle"] == 0 and release["pressure"]==0 and not release["key"] and release["pointers"] == 0,release
        touch("touchStart",[pedal_point("brake",.25)])
        time.sleep(.27)
        light=execute("return {brake,pressure:pedalInput.brake,speed}")
        touch("touchMove",[pedal_point("brake",.75)])
        time.sleep(.3)
        heavy=execute("return {brake,pressure:pedalInput.brake,speed}")
        touch("touchEnd",[])
        print("  progressive brake:",light,heavy,flush=True)
        assert .20<light["pressure"]<.30 and .70<heavy["pressure"]<.80 and heavy["brake"]>light["brake"] and heavy["speed"]<=light["speed"],(light,heavy)
        time.sleep(.3)
        assert execute("return pedalInput.brake===0 && activePointers.size===0")
        # Select manual, test actual sequential shift and preserve compact fit.
        execute("document.getElementById('transmissionMode').click()")
        assert execute("return sim.manual && !document.getElementById('shiftControls').hidden")
        dimensions=execute("return {width:document.documentElement.scrollWidth,bottom:document.querySelector('.right-panel').getBoundingClientRect().bottom}")
        print("  manual fit:",dimensions,flush=True)
        assert dimensions["width"]<=w+1 and dimensions["bottom"]<=h+1,dimensions
        # Releasing the accelerator may already have caused an automatic upshift.
        # Test the manual paddle relative to whichever gear is actually engaged.
        time.sleep(.55)
        before=execute("return sim.gear")
        after=execute("document.getElementById('shiftUp').click();return {gear:sim.gear,display:document.getElementById('gear').textContent,shift:sim.shift}")
        print("  manual upshift:",before,after,flush=True)
        assert after["gear"]==before+1 and after["display"]==str(before+1),after
        time.sleep(.55)
        execute("document.getElementById('shiftDown').click()")
        assert execute("return sim.gear")==before
        execute("document.getElementById('transmissionMode').click()")
        assert execute("return !sim.manual && document.getElementById('shiftControls').hidden")
        audio=execute("return {running:EngineAudio.running,backend:EngineAudio.backend,state:EngineAudio.context?.state,name:EngineAudio.profile?.name,error:EngineAudio.error,on:engineOn}")
        if audio["backend"]=="web" and audio.get("state")!="running":
            # A real gesture is required by some Chrome/WebView audio policies.
            request(pre+"/goog/cdp/execute",{"cmd":"Runtime.evaluate","params":{"expression":"document.getElementById('muteSound').click()","userGesture":True}})
            time.sleep(.35)
            audio=execute("return {running:EngineAudio.running,backend:EngineAudio.backend,state:EngineAudio.context?.state,name:EngineAudio.profile?.name,error:EngineAudio.error,on:engineOn}")
        assert audio["running"] and audio["backend"]=="web" and audio['state']=="running" and audio["name"]=="Ferrari SF90",audio
        # Test each car's active cluster; different layouts still fit this display.
        themes=execute("""const names=Object.keys(cars);function hashCanvas(c){let hash=2166136261;const data=c.getContext("2d").getImageData(0,0,c.width,c.height).data;for(let i=0;i<data.length;i+=17)hash=Math.imul(hash^data[i],16777619);return hash>>>0;}return names.map(name=>{
          const el=document.getElementById('carSelect');el.value=name;el.dispatchEvent(new Event('change'));
          const c=document.querySelector('.cluster'),g=[...c.querySelectorAll('.gauge')].map(n=>n.getBoundingClientRect().width);
          toggleManual();const bottom=document.querySelector('.right-panel').getBoundingClientRect().bottom;toggleManual();
          const needles=[...c.querySelectorAll('.physicalNeedle')];
          const calibration=[speedScale,rpmScale].every((sc,i)=>{
            const vals=[...c.querySelectorAll(i?'#rpmNumbers text':'#speedNumbers text')].map(t=>Number(t.dataset.value));
            return vals[0]===0 && vals.at(-1)===sc.max && Math.abs(dialAngle(sc,0)-sc.start)<1e-9 && Math.abs(dialAngle(sc,sc.max)-(sc.start+sc.sweep))<1e-9;
          });
          CabinView.render();const canvas=document.getElementById("cabinCanvas"),wheel=document.getElementById("cabinWheel");
          return {spec:document.getElementById("hp").textContent===cars[name].manufacturer.powerText&&document.getElementById("topSpeed").textContent===(cars[name].manufacturer.speedText??"Not verified"),interior:CabinView.profile.name,art:canvas.width>0&&canvas.height>0&&wheel.width>0&&wheel.height>0, wheelHash:(innerWidth===873?hashCanvas(wheel):null), sceneHash:(innerWidth===873?hashCanvas(canvas):null),name,car:c.dataset.car,instrument:c.dataset.instrument,width:document.documentElement.scrollWidth,minGauge:Math.min(...g),bottom,audio:EngineAudio.profile.name,
            pointer:needles.length===2&&needles.every(n=>getComputedStyle(n).display!=='none'&&n.getBoundingClientRect().height>5),
            calibration,style:[c.dataset.instrument,c.dataset.needle,c.dataset.tickStyle,c.dataset.finish,speedScale.sweep,rpmScale.sweep].join(':')}
        });""")
        assert len(themes)==50 and len(set(t["car"] for t in themes))==50 and len(set(t["style"] for t in themes))==50,themes
        assert all(t["spec"] and t["pointer"] and t["calibration"] and t["interior"]==t["name"] and t["art"] for t in themes),[(t["name"],t["interior"],t["art"]) for t in themes]
        if w==873:
            assert len(set(t["wheelHash"] for t in themes))==50 and len(set(t["sceneHash"] for t in themes))==50, "Interiors not individually rendered"
        # Test the interior view switch without changing the simulation state.
        execute("document.getElementById('cabinToggle').click()")
        assert execute("return !CabinView.enabled && document.getElementById('cabinWheelFrame').hidden && document.getElementById('cabinCanvas').hidden")
        execute("document.getElementById('cabinToggle').click()")
        assert execute("return CabinView.enabled && !document.getElementById('cabinWheelFrame').hidden")
        assert all(t["width"]<=w+1 and t["minGauge"]>90 and t["bottom"]<=h+1 and t["name"]==t["audio"] for t in themes),themes
        # Verify mode menu changes both simulator and active cluster, preserving car theme.
        for mode in ["Race","Sport+","Sport","Comfort","Eco"]:
            result=execute("const m="+json.dumps(mode)+";[...document.querySelectorAll('.mode')].find(b=>b.textContent.trim()===m).click();return {mode:driveMode,cabin:CabinView.mode,label:document.querySelector('.modeText').textContent,car:document.querySelector('.cluster').dataset.car}")
            assert result["mode"]==mode and result["cabin"]==mode and result["car"]=="gordon-murray-t-50",result
        # Test the real needle transform for known values, with the simulation not advancing.
        check=execute("""const s=speedScale,r=rpmScale;const old=[speed,rpm,displayedSpeed,displayedRPM];
          speed=displayedSpeed=s.max*.45;rpm=displayedRPM=r.max*.67;updateGauges(performance.now());
          const result=[speedNeedle,rpmNeedle].every((n,i)=>Math.abs(n.transform.baseVal.getItem(0).angle-dialAngle(i?r:s,i?rpm:speed))<.01);
          [speed,rpm,displayedSpeed,displayedRPM]=old;return result;""")
        assert check
        if (w,h)==(873,393):
            # Cosmetic steering recenter and touch capture safety.
            execute("document.getElementById('cabinWheel').focus();document.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowLeft'}))")
            time.sleep(.32)
            assert execute("return CabinView.steering < -10")
            execute("document.dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowLeft'}))")
            time.sleep(.55)
            assert execute("return Math.abs(CabinView.steering)<2")
            preview=root/"android/build/previews";preview.mkdir(exist_ok=True)
            for name in ["Ferrari SF90","Porsche GT3 RS","Ford Mustang GT","Lamborghini Huracan","McLaren 720S","BMW M4 CSL","Maruti Suzuki Swift","Tata Nexon Turbo","Rimac Nevera","Lexus LFA","Gordon Murray T.50"]:
                execute("const el=document.getElementById('carSelect');el.value="+json.dumps(name)+";el.dispatchEvent(new Event('change'));")
                time.sleep(.15)
                png=request(pre+"/screenshot")
                (preview/(name.replace(" ","-")+".png")).write_bytes(base64.b64decode(png))
        # Brake temperature readout and calibrated needle must remain visible.
        result=execute("""const old=sim.brakeTemp;sim.brakeTemp=800;renderEngine();
            const gauge=document.getElementById("brakeTempGauge"), rect=gauge.getBoundingClientRect();
            const result={value:document.getElementById("brakeTempValue").textContent,warning:gauge.dataset.heat,
              width:rect.width,height:rect.height,bottom:rect.bottom};
            sim.brakeTemp=old;renderEngine();return result;""")
        assert result["value"]=="800°C" and result["warning"]=="hot" and result["width"]>25 and result["bottom"]<=h+1,result
        # Verify new EV powertrain UI and simulated pit service.
        execute("const el=document.getElementById('carSelect');el.value='Rimac Nevera';el.dispatchEvent(new Event('change'));")
        assert execute("return car.ev && document.getElementById('transmissionMode').disabled && document.getElementById('clutchPedal').hidden && !document.getElementById('regenButton').hidden && document.getElementById('fuelLabel').textContent==='Charge'")
        execute("document.getElementById('regenButton').click();sim.fuel=63;updateTelemetry(true);document.getElementById('pitService').click();")
        assert execute("return sim.regenLevel===3 && sim.fuel===100 && document.getElementById('pitService').textContent==='Recharge'")
        execute("sim.run={active:false,t:9,m:402.336,sprint:2.5,quarter:9,mode:driveMode,mixed:false};updateTelemetry(true);")
        assert execute("return document.getElementById('run100').textContent==='2.50 s' && Number.isFinite(personalBests[car.name+'|'+driveMode].quarter)")
        execute("const g=document.getElementById('garageSearch');g.value='Lexus';g.dispatchEvent(new Event('input'));")
        assert execute("return [...document.getElementById('carSelect').options].some(o=>o.value==='Lexus LFA') && document.getElementById('carSelect').options.length<50")
        execute("const g=document.getElementById('garageSearch');g.value='';g.dispatchEvent(new Event('input'));")
        # Garage must include 50 working selections; changing car resets simulation state.
        count=execute("return document.querySelectorAll('#carSelect option').length")
        assert count==50,count
        execute("const el=document.getElementById('carSelect');el.value='Maruti Suzuki Swift';el.dispatchEvent(new Event('change'));")
        assert execute("return currentTopSpeed===165 && speed===0 && gear==='N' && car.name==='Maruti Suzuki Swift'")
        execute("document.getElementById('startStop').click()")
    rendered=request(pre+"/execute/async",{"script":"""const done=arguments[arguments.length-1];
      (async()=>{let stats=[];for(const name of Object.keys(cars)){
        const context=new OfflineAudioContext(1,8192,22050),o=context.createOscillator(),p=engineProfile(name),w=firingWave(p);
        o.setPeriodicWave(context.createPeriodicWave(w.real,w.imag));o.frequency.value=32;o.connect(context.destination);o.start();
        const out=(await context.startRendering()).getChannelData(0);
        let hash=2166136261,rms=0;for(let i=0;i<out.length;i++){rms+=out[i]*out[i];hash=Math.imul(hash^Math.round(out[i]*32767),16777619);}
        stats.push({name,rms:Math.sqrt(rms/out.length),hash:hash>>>0});
      }done(stats);})().catch(e=>done({error:String(e)}));""","args":[]})
    assert isinstance(rendered,list) and len(rendered)==50,rendered
    assert len(set(a["hash"] for a in rendered))==50 and all(.02<a["rms"]<1 for a in rendered),rendered
    print("PASS: all 50 audio waveforms rendered with Web Audio.",flush=True)
    # Validate the exact JavaScript bridge selection and parameter flow without assuming
    # a desktop browser can instantiate Android's AudioTrack. Native PCM is tested on JVM.
    request(pre+"/goog/cdp/execute",{"cmd":"Page.addScriptToEvaluateOnNewDocument","params":{"source":"""
      window.bridgeCalls={start:[],profile:[],update:[],mute:[],stop:0,fail:false};
      window.TorqueNativeAudio={
       startEngine(...a){bridgeCalls.start.push(a);return !bridgeCalls.fail;},
       setProfile(...a){bridgeCalls.profile.push(a);return true;},
       updateEngine(...a){bridgeCalls.update.push(a);return true;},
       setMuted(v){bridgeCalls.mute.push(v);},
       stopEngine(){bridgeCalls.stop++;}
      };"""}})
    request(pre+"/url",{"url":url})
    for i in range(50):
        if execute("return !document.getElementById('bootScreen')"): break
        time.sleep(.1)
    execute("document.getElementById('startStop').click()")
    time.sleep(.35)
    native=execute("return {backend:EngineAudio.backend,start:bridgeCalls.start[0],updates:bridgeCalls.update.length}")
    assert native["backend"]=="native" and native["start"][0]==8 and len(native["start"])==16 and native["updates"]>0,native
    execute("const el=document.getElementById('carSelect');el.value='Dodge Challenger Hellcat';el.dispatchEvent(new Event('change'));[...document.querySelectorAll('.mode')].find(b=>b.textContent.trim()==='Eco').click()")
    time.sleep(.15)
    result=execute("return {p:bridgeCalls.profile.at(-1),u:bridgeCalls.update.at(-1)}")
    assert result["p"][2]=="supercharged" and abs(result["u"][2]-.31)<.001,result
    execute("document.getElementById('muteSound').click()")
    assert execute("return EngineAudio.muted && bridgeCalls.mute.at(-1) && bridgeCalls.update.at(-1).at(-1)")
    execute("document.getElementById('muteSound').click();document.getElementById('startStop').click();bridgeCalls.fail=true;document.getElementById('startStop').click()")
    time.sleep(.3)
    audio=execute("return {backend:EngineAudio.backend,state:EngineAudio.context?.state,error:EngineAudio.error,stop:bridgeCalls.stop}")
    if audio["backend"]=="web" and audio.get("state")!="running":
        request(pre+"/goog/cdp/execute",{"cmd":"Runtime.evaluate","params":{"expression":"document.getElementById('muteSound').click()","userGesture":True}})
        time.sleep(.35)
        audio=execute("return {backend:EngineAudio.backend,state:EngineAudio.context?.state,error:EngineAudio.error,stop:bridgeCalls.stop}")
    assert audio["backend"]=="web" and audio.get("state")=="running" and audio["stop"]>0,audio
    print("PASS: Android audio bridge preference, per-car/mode parameters, mute, and Web Audio fallback.",flush=True)
    request(pre,method="DELETE")
finally:
    service.terminate()
