package com.meernigam.torquevision;

import android.app.Activity;
import android.os.Bundle;
import android.content.pm.ActivityInfo;
import android.media.AudioManager;
import android.graphics.Color;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;

public class MainActivity extends Activity {
    private WebView web;
    private NativeEngineAudio nativeAudio;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().getDecorView().setSystemUiVisibility(5894);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        nativeAudio = new NativeEngineAudio(this);
        web.addJavascriptInterface(nativeAudio, "TorqueNativeAudio");
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(true);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return !request.getUrl().toString().startsWith("file:///android_asset/");
            }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if(focused) getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override protected void onPause() {
        if(nativeAudio != null) nativeAudio.stopEngine();
        if(web != null) {
            web.evaluateJavascript("if(typeof releasePedals==='function')releasePedals();if(typeof engineOn!=='undefined'&&engineOn)startStop.click();", null);
            web.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if(web != null) web.onResume();
    }
    @Override public void onBackPressed() {
        if(web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
    @Override protected void onDestroy() {
        if(nativeAudio != null) { nativeAudio.stopEngine(); nativeAudio = null; }
        if(web != null) { web.removeJavascriptInterface("TorqueNativeAudio"); web.destroy(); web = null; }
        super.onDestroy();
    }
}
