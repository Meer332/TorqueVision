package com.meernigam.torquevision;

/** Original pressure-pulse/pipe-resonance synthesis. Tuned for in-game engine
 * character and phone playback; never represents OEM recordings. */
public final class EngineSynth {
    public static final int RATE=44100, TABLE=2048;
    private static final double TAU=Math.PI*2;
    public static final class Profile {
        final int cylinders; final String layout,induction;
        final double body,rasp,uneven,resonance,boost,idle,redline,litres,pipe,muffle,intake,overrun,hybrid;
        final double[] bankA=new double[TABLE],bankB=new double[TABLE],inlet=new double[TABLE];
        final int delayA,delayB;
        Profile(int cylinders,String layout,String induction,double body,double rasp,double uneven,double resonance,double boost,double idle,double redline,
                double litres,double pipe,double muffle,double intake,double overrun,double hybrid) {
            this.cylinders=Math.max(layout.equals("electric")?1:3,Math.min(16,cylinders));this.layout=layout;this.induction=induction;
            this.body=clip(body,0,1);this.rasp=clip(rasp,0,1);this.uneven=clip(uneven,0,.3);this.resonance=clip(resonance,80,500);this.boost=clip(boost,0,1);
            this.idle=clip(idle,layout.equals("electric")?0:500,1600);this.redline=clip(redline,3000,24000);
            this.litres=clip(litres,.6,9);this.pipe=clip(pipe,.4,2);this.muffle=clip(muffle,0,1);this.intake=clip(intake,0,1);this.overrun=clip(overrun,0,1);this.hybrid=clip(hybrid,0,1);
            delayA=(int)(this.pipe*RATE*2/343);delayB=(int)(delayA*(1.22+this.uneven*.5));
            // Separate pressure pulse trains: cross-plane V8 banks have unequal
            // firing intervals, flat-plane/V10/V12/boxer alternate, inline has one bank.
            final boolean single=layout.equals("inline");
            final int[] cross={0,1,1,0,1,0,0,1};
            double[] ar=new double[65],ai=new double[65],br=new double[65],bi=new double[65],ir=new double[65],ii=new double[65];
            for(int h=1;h<=64;h++){
                for(int i=0;i<this.cylinders;i++){
                    int bank=single?0:layout.equals("crossV")?cross[i%8]:layout.equals("W")?(i/2)%2:i%2;
                    double alt=i%4==0?1:i%4==1?-.64:i%4==2?.36:-.26;
                    // Slight combustion/pulse strength differences, not arbitrary pitch offsets.
                    double phase=TAU*h*(i+alt*this.uneven*.21)/this.cylinders;
                    double weight=(1+alt*this.uneven*.48)/this.cylinders;
                    double envelope=Math.exp(-h*(.016+(1-this.rasp)*.020+this.muffle*.008));
                    double attackPhase=Math.atan(h*(.031+.019*this.body));
                    double x=Math.cos(phase+attackPhase)*weight*envelope,y=-Math.sin(phase+attackPhase)*weight*envelope;
                    if(bank==0){ar[h]+=x;ai[h]+=y;}else{br[h]+=x;bi[h]+=y;}
                    double inhale=phase+TAU*h*.29/this.cylinders;
                    ir[h]+=Math.cos(inhale)*weight*Math.exp(-h*.042);
                    ii[h]-=Math.sin(inhale)*weight*Math.exp(-h*.042);
                }
            }
            double peak=.001,ip=.001;
            for(int i=0;i<TABLE;i++){
                double angle=TAU*i/TABLE,a=0,b=0,in=0;
                for(int h=1;h<=64;h++){double co=Math.cos(h*angle),si=Math.sin(h*angle);
                    a+=ar[h]*co+ai[h]*si;b+=br[h]*co+bi[h]*si;in+=ir[h]*co+ii[h]*si;}
                bankA[i]=a;bankB[i]=b;inlet[i]=in;peak=Math.max(peak,Math.abs(a+b));ip=Math.max(ip,Math.abs(in));
            }
            for(int i=0;i<TABLE;i++){bankA[i]/=peak;bankB[i]/=peak;inlet[i]/=ip;}
        }
    }
    public static final class Frame {
        final double rpm,load,modeVolume,open,whine,pops;
        final boolean muted,shift;
        Frame(double rpm,double load,double modeVolume,double open,double whine,double pops,boolean muted,boolean shift) {
            this.rpm=clip(rpm,0,24000);this.load=clip(load,0,1);this.modeVolume=clip(modeVolume,0,1);this.open=clip(open,0,1);
            this.whine=clip(whine,0,1);this.pops=clip(pops,0,1);this.muted=muted;this.shift=shift;
        }
    }
    /** Two damped resonators approximate exhaust/cabin formants at fixed frequencies. */
    private static final class Resonator {
        double b0,b2,a1,a2,z1,z2;
        void tune(double hz,double q){
            double w=TAU*hz/RATE,alpha=Math.sin(w)/(2*q),a0=1+alpha;
            b0=alpha/a0;b2=-b0;a1=-2*Math.cos(w)/a0;a2=(1-alpha)/a0;z1=z2=0;
        }
        double next(double x){double y=b0*x+z1;z1=-a1*y+z2;z2=b2*x-a2*y;return y;}
    }
    private volatile Profile profile;
    private volatile Frame frame;
    private volatile double focusGain=1;
    private Profile current;
    private double phase,mechanicalPhase,whinePhase,motorPhase,rpm,load,volume,exhaustLP,dc,inletLP,inletDC,airLP,airSlow,pop,crank=1,lastLoad,spool,blowoff,idleNoise;
    private final double[] pipeA=new double[2048],pipeB=new double[2048];
    private final Resonator chest=new Resonator(),formant=new Resonator(),tail=new Resonator();
    private int write=0,random=9234041;
    private boolean lastShift=false;
    public EngineSynth(Profile p){setProfile(p);frame=new Frame(p.idle,0,1,1,1,1,false,false);}
    public void setProfile(Profile p){profile=p;}
    public void setFrame(Frame f){frame=f;}
    public void setFocusGain(double v){focusGain=clip(v,0,1);}
    static double clip(double x,double a,double b){return Math.max(a,Math.min(b,x));}
    private double noise(){random=1664525*random+1013904223;return random/(double)Integer.MAX_VALUE;}
    private double wave(double[] a,double ph){double pos=ph*TABLE;int i=(int)pos;double f=pos-i;return a[i%TABLE]*(1-f)+a[(i+1)%TABLE]*f;}
    private void configure(Profile p){
        current=p;rpm=0;load=0;java.util.Arrays.fill(pipeA,0);java.util.Arrays.fill(pipeB,0);
        double fundamental=343/(4*p.pipe);
        chest.tune(clip(fundamental*2.0,110,420),.72+p.body*.9);
        formant.tune(clip(p.resonance*(1.25+p.rasp*.4),180,1000),1.0+p.rasp*.8);
        tail.tune(clip(fundamental*5.1+120,300,1300),1.15);
        exhaustLP=dc=inletLP=inletDC=0;
    }
    // Independent EV audio path: motor rotation/electromagnetic orders and
    // inverter harmonics. No firing pulses, combustion idle, shift pops or exhaust.
    private void renderElectric(Profile p,Frame f,short[] output){
        double targetVolume=(f.muted?0:focusGain)*Math.sqrt(f.modeVolume);
        double targetRPM=f.rpm,targetLoad=f.load;
        for(int i=0;i<output.length;i++){
            rpm+=(targetRPM-rpm)*.0007;load+=(targetLoad-load)*.00085;
            volume+=(targetVolume-volume)*.0018;
            double n=noise(),fraction=clip(rpm/p.redline,0,1);
            airLP+=.012*(n-airLP);airSlow+=.006*(airLP-airSlow);
            double activation=clip(fraction*18,0,1);
            // Different motor count, inverter frequency and harmonics for each EV.
            double orderHz=Math.max(18,rpm/60*(2.2+p.body*2.1+p.cylinders*.23));
            phase+=orderHz/RATE;phase-=Math.floor(phase);
            whinePhase+=(330+p.resonance*.85+fraction*(1300+p.boost*1800))/RATE;whinePhase-=Math.floor(whinePhase);
            motorPhase+=(orderHz*1.503+p.resonance*.18)/RATE;motorPhase-=Math.floor(motorPhase);
            double order=TAU*phase,inv=TAU*whinePhase;
            double motor=(Math.sin(order)+(.16+p.rasp*.30)*Math.sin(order*2)+(.09+p.body*.17)*Math.sin(order*3))*(.11+.18*load+.13*fraction)*(1-p.muffle*.38);
            double harmonic=(Math.sin(inv)+.16*Math.sin(inv*2))*p.boost*(.014+.072*load+.02*fraction)*f.whine;
            double gearbox=Math.sin(motorPhase*TAU)*(.017+p.body*.025)*fraction;
            double road=(airLP-airSlow)*(.05+.19*fraction)*p.intake+n*.007*fraction;
            double sample=(motor+harmonic+gearbox+road)*activation*volume;
            output[i]=(short)Math.round(clip(sample/(1+.30*Math.abs(sample)),-.94,.94)*32767);
        }
    }
    public void render(short[] output){
        Profile p=profile;Frame f=frame;if(p!=current)configure(p);
        if(p.layout.equals("electric")){renderElectric(p,f,output);return;}
        double targetRpm=Math.max(p.idle*.9,f.rpm),targetLoad=f.load*(f.shift?.22:1);
        double targetVolume=(f.muted?0:focusGain)*(.32+.68*Math.sqrt(f.modeVolume));
        boolean supercharged=p.induction.equals("supercharged"),turbocharged=p.induction.equals("turbo");
        if(lastLoad>.55&&targetLoad<.36&&rpm>p.redline*.37){
            pop=Math.max(pop,.20*f.pops*p.overrun);if(turbocharged)blowoff=Math.max(blowoff,spool*.16);
        }
        if(f.shift&&!lastShift){pop=Math.max(pop,.13*f.pops*p.overrun);if(turbocharged)blowoff=Math.max(blowoff,spool*.14);}
        lastLoad=targetLoad;lastShift=f.shift;
        // Filter coefficients are derived per block to keep real-time CPU cost low.
        double targetFraction=clip(targetRpm/p.redline,0,1);
        double exhaustCut=650+p.resonance*1.6+(targetFraction*2600+targetLoad*950)*(1-p.muffle*.52)*(.45+.55*f.open);
        double exA=1-Math.exp(-TAU*exhaustCut/RATE);
        double inletA=1-Math.exp(-TAU*(1200+2400*targetFraction+900*targetLoad)/RATE);
        double airA=1-Math.exp(-TAU*(780+2500*targetFraction)/RATE);
        double displacement=clip(Math.sqrt(p.litres/p.cylinders*2),.55,1.3);
        for(int i=0;i<output.length;i++){
            rpm+=(targetRpm-rpm)*.00039;load+=(targetLoad-load)*.00072;volume+=(targetVolume-volume)*.0015;
            crank*=.99976;pop*=.99970;blowoff*=.99977;
            double fraction=clip(rpm/p.redline,0,1);
            double n=noise();
            idleNoise+=.003*(n-idleNoise);
            double idleWobble=(Math.sin(phase*TAU)*p.uneven*.09+idleNoise*.13)*Math.max(0,1-fraction*2.1)*(1-load*.62);
            phase+=Math.max(2,rpm/120)*(1+idleWobble)/RATE;phase-=Math.floor(phase);
            double pulseA=wave(p.bankA,phase),pulseB=wave(p.bankB,phase),suction=wave(p.inlet,phase);
            // Two pipe paths and a decaying reflection turn pressure pulses into
            // different exhaust notes even between engines of the same cylinder count.
            int aIndex=(write-p.delayA+pipeA.length)%pipeA.length,bIndex=(write-p.delayB+pipeB.length)%pipeB.length;
            double reflectedA=pipeA[aIndex],reflectedB=pipeB[bIndex];
            pipeA[write]=pulseA+reflectedA*.19;pipeB[write]=pulseB+reflectedB*.17;write=(write+1)%pipeA.length;
            double pressure=.74*(pulseA+pulseB)+(.19+.15*p.body)*reflectedA+(.17+.13*p.body)*reflectedB;
            exhaustLP+=exA*(pressure-exhaustLP);dc+=.006*(exhaustLP-dc);
            double base=exhaustLP-dc;
            double chestTone=chest.next(pressure),voice=formant.next(pressure),metal=tail.next(pressure);
            double exhaust=base*(.72-p.muffle*.24)+chestTone*(.38+.17*p.body)+voice*(.19+.22*p.rasp)+metal*.13*(1-p.muffle);
            // Broad intake roar with a pressure pulse envelope, not a fixed sine loop.
            inletLP+=inletA*(suction-inletLP);inletDC+=.022*(inletLP-inletDC);
            airLP+=airA*(n-airLP);airSlow+=.035*(airLP-airSlow);
            double breath=(airLP-airSlow)*(.026+.08*load+.035*fraction)*(.4+p.intake)+n*.012*load*p.rasp;
            double intake=(inletLP-inletDC)*(.045+.13*load+.085*fraction)*p.intake*(.48+.52*f.open)+breath;
            double firing=rpm*p.cylinders/120;
            mechanicalPhase+=(Math.max(65,firing*2.01)+p.resonance*.11)/RATE;mechanicalPhase-=Math.floor(mechanicalPhase);
            double mechanical=(Math.sin(mechanicalPhase*TAU)+.24*Math.sin(mechanicalPhase*TAU*2))*(.013+.016*fraction)*p.rasp;
            double boostTarget=supercharged?Math.max(.22,load)*fraction:turbocharged?Math.pow(load,1.35)*clip((fraction-.12)/.75,0,1):0;
            spool+=(boostTarget-spool)*(boostTarget>spool?.000078:.00016);
            double whineFreq=supercharged?380+fraction*3200:680+spool*2600+fraction*1050;
            whinePhase+=whineFreq/RATE;whinePhase-=Math.floor(whinePhase);
            double whistle=(Math.sin(whinePhase*TAU)+.23*Math.sin(whinePhase*TAU*2))*p.boost*spool*f.whine*(supercharged?.145:.062);
            double compressor=turbocharged?(airLP-airSlow)*spool*p.boost*.065:0;
            motorPhase+=(185+fraction*1800)/RATE;motorPhase-=Math.floor(motorPhase);
            double motor=Math.sin(motorPhase*TAU)*p.hybrid*.036*load*(1-fraction*.5);
            double starter=(airLP*.11+Math.sin(phase*TAU*5)*.04)*crank;
            double transientSound=(n-airSlow)*blowoff+metal*pop*1.8+n*pop*.4;
            double combustionGain=(.40+.47*load+.18*fraction)*displacement*(.82+p.body*.18);
            // Near redline, the limiter briefly cuts pulses; direct fuel cut during shifts.
            if(fraction>.976&&load>.70&&((int)(phase*12)%4==0))combustionGain*=.32;
            double sample=(exhaust*combustionGain+intake+mechanical+whistle+compressor+motor+starter+transientSound)*volume;
            double limited=sample/(1+.33*Math.abs(sample));
            output[i]=(short)Math.round(clip(limited,-.94,.94)*32767);
        }
    }
}
