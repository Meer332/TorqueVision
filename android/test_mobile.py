"""Headless Chrome smoke test for desktop and phone-size bundled dashboard."""
import json, os, pathlib, subprocess, time, urllib.request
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
        execute("document.getElementById('startStop').click();document.querySelector('.gearButtons button:last-child').click();document.querySelector('[data-pedal=throttle]').scrollIntoView({block:'nearest'});")
        box=execute("let r=document.querySelector('[data-pedal=throttle]').getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}")
        request(pre+"/goog/cdp/execute",{"cmd":"Input.dispatchTouchEvent","params":{"type":"touchStart","touchPoints":[box]}})
        time.sleep(.7)
        riding=execute("return {throttle,speed,rpm,gear}")
        print("  hold:",riding,flush=True)
        assert riding["throttle"]>50 and 1<riding["speed"]<55 and riding["gear"]=="D",riding
        request(pre+"/goog/cdp/execute",{"cmd":"Input.dispatchTouchEvent","params":{"type":"touchEnd","touchPoints":[]}})
        for i in range(30):
            release=execute("return {throttle, key:!!keys.KeyW,pointers:activePointers.size}")
            if release["throttle"] == 0: break
            time.sleep(.1)
        print("  release:",release,flush=True)
        assert release["throttle"] == 0 and not release["key"] and release["pointers"] == 0,release
        # Garage must include 33 working selections; changing car resets simulation state.
        count=execute("return document.querySelectorAll('#carSelect option').length")
        assert count==33,count
        execute("const el=document.getElementById('carSelect');el.value='Maruti Suzuki Swift';el.dispatchEvent(new Event('change'));")
        assert execute("return currentTopSpeed===165 && speed===0 && gear==='N' && car.name==='Maruti Suzuki Swift'")
        execute("document.getElementById('startStop').click()")
    request(pre,method="DELETE")
finally:
    service.terminate()
