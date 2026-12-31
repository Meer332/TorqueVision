package com.meernigam.torquevision;

/** Offline car-specific PCM engine synthesis, independent of Android APIs for unit testing. */
public final class EngineSynth {
    public static final int RATE=44100, TABLE=2048;
    private static final double TAU=Math.PI*2;
    public static final class Profile {
        final int cylinders; final String layout,induction;
        final double body,rasp,uneven,resonance,boost,idle,redline;
        final double[] wave=new double[TABLE];
        Profile(int cylinders,String layout,String induction,double body,double rasp,double uneven,double resonance,double boost,double idle,double redline) {
            this.cylinders=Math.max(3,Math.min(16,cylinders));this.layout=layout;this.induction=induction;
            this.body=clip(body,0,1);this.rasp=clip(rasp,0,1);this.uneven=clip(uneven,0,.3);this.resonance=clip(resonance,80,500);this.boost=clip(boost,0,1);
            this.idle=clip(idle,500,1600);this.redline=clip(redline,3000,12000);
            // Per-cylinder pressure pulses across two crank revolutions. Preserve harmonics
            // useful on small speakers instead of relying on barely audible sub-bass.
            double[] re=new double[65],im=new double[65];
            for(int h=1;h<=64;h++){
                double x=0,y=0;
                for(int i=0;i<this.cylinders;i++){
                    double alt=i%4==0?1:i%4==1?-.65:i%4==2?.38:-.27;
                    double phase=TAU*h*(i+alt*this.uneven)/this.cylinders;
                    double gain=1+alt*this.uneven*1.35;
                    x+=gain*Math.cos(phase);y-=gain*Math.sin(phase);
                }
                double envelope=Math.exp(-h*(.020+(1-this.rasp)*.022));
                double low=h<=2?this.body*.08:0;
                double colour=1+.38*Math.sin(h*this.resonance/480);
                re[h]=(x/this.cylinders*envelope+low)*colour;
                im[h]=y/this.cylinders*envelope;
            }
            double peak=.001;
            for(int i=0;i<TABLE;i++){
                double a=TAU*i/TABLE,sum=0;
                for(int h=1;h<=64;h++)sum+=re[h]*Math.cos(h*a)+im[h]*Math.sin(h*a);
                wave[i]=sum;peak=Math.max(peak,Math.abs(sum));
            }
            for(int i=0;i<TABLE;i++)wave[i]/=peak;
        }
    }
    public static final class Frame {
        final double rpm,load,modeVolume,open,whine,pops;
        final boolean muted,shift;
        Frame(double rpm,double load,double modeVolume,double open,double whine,double pops,boolean muted,boolean shift) {
            this.rpm=clip(rpm,0,12000);this.load=clip(load,0,1);this.modeVolume=clip(modeVolume,0,1);this.open=clip(open,0,1);
            this.whine=clip(whine,0,1);this.pops=clip(pops,0,1);this.muted=muted;this.shift=shift;
        }
    }
    private volatile Profile profile;
    private volatile Frame frame;
    private volatile double focusGain=1;
    private double phase=0,mechanicalPhase=0,whinePhase=0,rpm=0,load=0,volume=0,bodyLP=0,dc=0,air=0,pop=0,crank=1,lastLoad=0;
    private int random=9234041;
    private boolean lastShift=false;
    public EngineSynth(Profile p) {setProfile(p);frame=new Frame(p.idle,0,1,1,1,1,false,false);}
    public void setProfile(Profile p){profile=p;}
    public void setFrame(Frame f){frame=f;}
    public void setFocusGain(double v){focusGain=clip(v,0,1);}
    static double clip(double x,double a,double b){return Math.max(a,Math.min(b,x));}
    private double noise(){random=1664525*random+1013904223;return (random/(double)Integer.MAX_VALUE);}
    private double wave(Profile p,double ph) {
        double pos=ph*TABLE;int i=(int)pos;double f=pos-i;
        return p.wave[i%TABLE]*(1-f)+p.wave[(i+1)%TABLE]*f;
    }
    public void render(short[] output) {
        Profile p=profile;Frame f=frame;
        // Smooth block-to-block updates; phase is continuous on revs/gearshifts.
        double targetRpm=Math.max(p.idle*.93,f.rpm),targetLoad=f.load*(f.shift?.33:1);
        double targetVolume=(f.muted?0:focusGain)*(.38+.62*Math.sqrt(f.modeVolume));
        if(lastLoad>.52&&targetLoad<.32&&rpm>p.redline*.35)pop=Math.max(pop,.14*f.pops);
        if(f.shift&&!lastShift)pop=Math.max(pop,.075+.07*p.boost);
        lastLoad=targetLoad;lastShift=f.shift;
        for(int i=0;i<output.length;i++){
            rpm+=(targetRpm-rpm)*.00042;load+=(targetLoad-load)*.0008;volume+=(targetVolume-volume)*.0013;
            crank*=.9997;pop*=.99965;
            double fraction=clip(rpm/p.redline,0,1);
            double uneven=1+Math.sin(phase*TAU)*p.uneven*.15*(1-load);
            phase+=Math.max(2,rpm/120)*uneven/RATE;phase-=Math.floor(phase);
            double firing=rpm*p.cylinders/120;
            mechanicalPhase+=(Math.max(70,firing*2.04)+p.resonance*.1)/RATE;mechanicalPhase-=Math.floor(mechanicalPhase);
            double whineFreq=(p.induction.equals("supercharged")?300:620)+fraction*(p.induction.equals("supercharged")?2500:4200)+load*170;
            whinePhase+=whineFreq/RATE;whinePhase-=Math.floor(whinePhase);
            double raw=wave(p,phase);
            // Dynamic exhaust filtering; a mid-band component deliberately survives
            // small phone speakers. No audio clip or pitch-shifted shared recording.
            double cutoff=500+p.resonance*2+fraction*(1000+2200*p.rasp)*f.open+load*600;
            double a=1-Math.exp(-TAU*cutoff/RATE);
            bodyLP+=a*(raw-bodyLP);dc+=.010*(bodyLP-dc);
            double harmonics=(raw-bodyLP)*(.18+.34*p.rasp);
            double x=bodyLP-dc*.76+harmonics;
            double mech=Math.sin(mechanicalPhase*TAU)*(.022+.034*fraction)*(.4+p.rasp);
            double n=noise();air+=.16*(n-air);
            double breath=(n-air)*(.008+.025*load+.017*fraction)*(.3+p.rasp);
            double turbo=Math.sin(whinePhase*TAU)*p.boost*f.whine*fraction*(p.induction.equals("supercharged")?.10:.043)*(p.induction.equals("supercharged")?Math.max(.2,load):load);
            double starter=(air*.16+Math.sin(phase*TAU*5)*.047)*crank;
            double sample=(x*(.37+.36*load+.16*fraction)*(.78+p.body*.22)+mech+breath+turbo+starter+air*pop)*volume;
            double limited=sample/(1+.28*Math.abs(sample));
            output[i]=(short)Math.round(clip(limited,-.94,.94)*32767);
        }
    }
}
