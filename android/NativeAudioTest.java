package com.meernigam.torquevision;
import java.util.*;
import java.io.*;
/** JVM-only audio regression test: same synthesis class shipped in the APK. */
public final class NativeAudioTest {
    private static final double[] MODE={1,.86,.70,.47,.31};
    private static double sample(EngineSynth s,EngineSynth.Frame f,Set<Integer> hashes,boolean hash) {
        s.setFrame(f);short[] data=new short[512];
        double square=0;int sig=1,count=0;
        for(int block=0;block<50;block++){s.render(data);if(block<15)continue;
            for(short x:data){double v=x/32768.0;square+=v*v;count++;sig=31*sig+x;if(Math.abs((int)x)>31000)throw new AssertionError("Clipping");}}
        if(hash)hashes.add(sig);
        return Math.sqrt(square/count);
    }
    public static void main(String[] args)throws Exception{
        BufferedReader r=new BufferedReader(new InputStreamReader(System.in));String row;
        Set<Integer> hashes=new HashSet<>();int count=0;
        while((row=r.readLine())!=null){
            String[] a=row.split("\t");
            EngineSynth.Profile p=new EngineSynth.Profile(Integer.parseInt(a[1]),a[2],a[3],Double.parseDouble(a[4]),Double.parseDouble(a[5]),Double.parseDouble(a[6]),Double.parseDouble(a[7]),Double.parseDouble(a[8]),Double.parseDouble(a[9]),Double.parseDouble(a[10]),Double.parseDouble(a[11]),Double.parseDouble(a[12]),Double.parseDouble(a[13]),Double.parseDouble(a[14]),Double.parseDouble(a[15]),Double.parseDouble(a[16]));
            boolean electric=p.layout.equals("electric");
            double previous=1.0;
            for(int i=0;i<MODE.length;i++){
                EngineSynth s=new EngineSynth(p);
                double idle=sample(s,new EngineSynth.Frame(p.idle,0,MODE[i],MODE[i],MODE[i],MODE[i],false,false),hashes,i==0&&!electric);
                if(electric?idle>.002:(idle<.019||idle>.45))throw new AssertionError(a[0]+" Idle RMS "+idle);
                double rev=sample(s,new EngineSynth.Frame(p.redline*.68,.8,MODE[i],MODE[i],MODE[i],MODE[i],false,false),hashes,electric&&i==0);
                if(rev<.025||rev<=idle||rev>=.75||rev>=previous)throw new AssertionError(a[0]+" Mode RMS "+rev+" prev "+previous);
                previous=rev;
                double muted=sample(s,new EngineSynth.Frame(p.idle,0,MODE[i],MODE[i],MODE[i],MODE[i],true,false),hashes,false);
                if(muted>.002)throw new AssertionError(a[0]+" mute "+muted);
            }
            count++;System.out.println(a[0]+" native idle/rev/modes/mute OK");
        }
        if(count!=50||hashes.size()!=50)throw new AssertionError("Native profiles "+count+" unique "+hashes.size());
        System.out.println("PASS: 50 distinct native PCM profiles, combustion idle and EV silence at rest, audible revs, five modes and mute.");
    }
}
