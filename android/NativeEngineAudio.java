package com.meernigam.torquevision;

import android.content.Context;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioTrack;
import android.os.Process;
import android.util.Log;
import android.webkit.JavascriptInterface;

/** Android media-stream engine output, independent of WebView AudioContext/autoplay. */
public final class NativeEngineAudio {
    private final AudioManager manager;
    private volatile EngineSynth synth;
    private volatile AudioTrack track;
    private volatile Thread worker;
    private volatile boolean live;
    private volatile boolean muted;
    private volatile double focusGain=1;
    private final AudioManager.OnAudioFocusChangeListener focus = change -> {
        focusGain=change==AudioManager.AUDIOFOCUS_GAIN?1:change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK?.25:0;
        EngineSynth s=synth;if(s!=null)s.setFocusGain(focusGain);
    };
    public NativeEngineAudio(Context c){manager=(AudioManager)c.getSystemService(Context.AUDIO_SERVICE);}
    private EngineSynth.Profile profile(int cylinders,String layout,String induction,double body,double rasp,double uneven,double resonance,double boost,double idle,double redline,double litres,double pipe,double muffle,double intake,double overrun,double hybrid){
        return new EngineSynth.Profile(cylinders,layout,induction,body,rasp,uneven,resonance,boost,idle,redline,litres,pipe,muffle,intake,overrun,hybrid);
    }
    @JavascriptInterface public synchronized boolean startEngine(int cylinders,String layout,String induction,double body,double rasp,double uneven,double resonance,double boost,double idle,double redline,double litres,double pipe,double muffle,double intake,double overrun,double hybrid){
        stopEngine();
        AudioTrack candidate=null;
        try{
            if(manager==null)return false;
            int min=AudioTrack.getMinBufferSize(EngineSynth.RATE,AudioFormat.CHANNEL_OUT_MONO,AudioFormat.ENCODING_PCM_16BIT);
            if(min<=0)return false;
            EngineSynth s=new EngineSynth(profile(cylinders,layout,induction,body,rasp,uneven,resonance,boost,idle,redline,litres,pipe,muffle,intake,overrun,hybrid));
            focusGain=1;
            if(manager.requestAudioFocus(focus,AudioManager.STREAM_MUSIC,AudioManager.AUDIOFOCUS_GAIN)!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED)return false;
            s.setFocusGain(focusGain);s.setFrame(new EngineSynth.Frame(idle,0,1,1,1,1,muted,false));
            candidate=new AudioTrack.Builder().setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                .setAudioFormat(new AudioFormat.Builder().setSampleRate(EngineSynth.RATE).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).setEncoding(AudioFormat.ENCODING_PCM_16BIT).build())
                .setTransferMode(AudioTrack.MODE_STREAM).setBufferSizeInBytes(Math.max(min*2,4096)).build();
            if(candidate.getState()!=AudioTrack.STATE_INITIALIZED){candidate.release();manager.abandonAudioFocus(focus);return false;}
            candidate.setVolume(1f);candidate.play();
            final AudioTrack t=candidate;synth=s;track=t;live=true;
            Thread thread=new Thread(()->{
                try{
                    try{Process.setThreadPriority(Process.THREAD_PRIORITY_AUDIO);}catch(Exception ignored){}
                    short[] buffer=new short[512];
                    while(live&&track==t){
                        s.render(buffer);
                        int offset=0;
                        while(offset<buffer.length&&live&&track==t){
                            int written=t.write(buffer,offset,buffer.length-offset,AudioTrack.WRITE_BLOCKING);
                            if(written<=0)throw new IllegalStateException("AudioTrack write "+written);
                            offset+=written;
                        }
                    }
                }catch(Exception e){Log.w("TorqueVision","Native sound stopped",e);}
                finally{
                    try{t.stop();}catch(Exception ignored){}
                    try{t.release();}catch(Exception ignored){}
                    if(track==t)live=false;
                }
            },"TorqueVision-EngineAudio");
            worker=thread;thread.start();return true;
        }catch(Exception e){
            Log.w("TorqueVision","Native sound initialization failed",e);
            live=false;track=null;synth=null;
            if(candidate!=null)try{candidate.release();}catch(Exception ignored){}
            if(manager!=null)manager.abandonAudioFocus(focus);
            return false;
        }
    }
    @JavascriptInterface public boolean setProfile(int cylinders,String layout,String induction,double body,double rasp,double uneven,double resonance,double boost,double idle,double redline,double litres,double pipe,double muffle,double intake,double overrun,double hybrid){
        EngineSynth s=synth;if(!live||s==null)return false;
        try{s.setProfile(profile(cylinders,layout,induction,body,rasp,uneven,resonance,boost,idle,redline,litres,pipe,muffle,intake,overrun,hybrid));return true;}catch(Exception e){return false;}
    }
    @JavascriptInterface public boolean updateEngine(double rpm,double load,double volume,double open,double whine,double pops,boolean shift,boolean isMuted){
        EngineSynth s=synth;if(!live||s==null)return false;
        muted=isMuted;s.setFrame(new EngineSynth.Frame(rpm,load,volume,open,whine,pops,isMuted,shift));return true;
    }
    @JavascriptInterface public void setMuted(boolean value){muted=value;}
    @JavascriptInterface public boolean isPlaying(){return live;}
    @JavascriptInterface public synchronized void stopEngine(){
        live=false;AudioTrack t=track;track=null;Thread old=worker;worker=null;synth=null;
        if(t!=null)try{t.pause();}catch(Exception ignored){}
        if(old!=null&&old!=Thread.currentThread())try{old.join(300);}catch(InterruptedException e){Thread.currentThread().interrupt();}
        if(manager!=null)manager.abandonAudioFocus(focus);
    }
}
