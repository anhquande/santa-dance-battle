export type DanceGesture='SHAKE'|'TILT_LEFT'|'TILT_RIGHT'|'RAISE'|'LOWER'|'ROTATE_CW'|'ROTATE_CCW';

type OrientationSample={alpha:number;beta:number;gamma:number;at:number};
type AccelerationSample={x:number;y:number;z:number;at:number};
type MotionPermissionConstructor={requestPermission?:()=>Promise<string>};
type Baseline={alpha:number;beta:number;gamma:number;accelMagnitude:number;linearAcceleration:boolean};

const CALIBRATION_MS=1800;
const CALIBRATION_TIMEOUT_MS=6500;
const MAX_CALIBRATION_JITTER_DEG=8;
const ACTIVATION_COOLDOWN_MS=650;

const angleDelta=(angle:number,origin:number)=>((angle-origin+540)%360)-180;
const average=(values:number[])=>values.reduce((sum,value)=>sum+value,0)/values.length;
const deviation=(values:number[])=>{const mean=average(values);return Math.sqrt(average(values.map(value=>(value-mean)**2)))};

function circularMean(values:number[]){const radians=values.map(value=>value*Math.PI/180);return (Math.atan2(average(radians.map(Math.sin)),average(radians.map(Math.cos)))*180/Math.PI+360)%360}

/** Processes device motion locally; only a discrete gesture callback leaves the phone. */
export async function calibrateMotion(onGesture:(gesture:DanceGesture,at:number)=>void,onStatus:(message:string)=>void):Promise<()=>void>{
  if(!window.isSecureContext)throw new Error('Motion sensors require a trusted HTTPS page. Touch controls remain available.');
  if(!('DeviceMotionEvent'in window)||!('DeviceOrientationEvent'in window))throw new Error('This browser does not expose phone motion sensors. Touch controls remain available.');

  const motion=window.DeviceMotionEvent as unknown as MotionPermissionConstructor;
  const orientation=window.DeviceOrientationEvent as unknown as MotionPermissionConstructor;
  if(motion.requestPermission&&await motion.requestPermission()!=='granted')throw new Error('Motion permission was denied. Touch controls remain available.');
  if(orientation.requestPermission&&await orientation.requestPermission()!=='granted')throw new Error('Orientation permission was denied. Touch controls remain available.');

  onStatus('Hold your phone securely at chest or waist level. Keep still while sensors calibrate…');
  const orientationSamples:OrientationSample[]=[],accelerationSamples:AccelerationSample[]=[];
  let baseline:Baseline|undefined,disposed=false,orientationChanged=false,lastGestureAt=0,armed=true,hasLinearAcceleration=false,currentAlpha=0;
  let smoothBeta=0,smoothGamma=0;

  const dispose=()=>{
    if(disposed)return;
    disposed=true;
    window.removeEventListener('deviceorientation',onOrientation);
    window.removeEventListener('devicemotion',onMotion);
    window.removeEventListener('orientationchange',onOrientationChange);
  };

  const onOrientation=(event:DeviceOrientationEvent)=>{
    if(event.alpha===null||event.beta===null||event.gamma===null)return;
    const sample={alpha:event.alpha,beta:event.beta,gamma:event.gamma,at:performance.now()};
    if(!baseline){orientationSamples.push(sample);return}
    currentAlpha=sample.alpha;
    smoothBeta+=(sample.beta-smoothBeta)*0.28;
    smoothGamma+=(sample.gamma-smoothGamma)*0.28;
  };

  const onMotion=(event:DeviceMotionEvent)=>{
    const linear=event.acceleration;
    if(linear&&linear.x!==null&&linear.y!==null&&linear.z!==null)hasLinearAcceleration=true;
    const gravity=event.accelerationIncludingGravity;
    const source=linear&&linear.x!==null&&linear.y!==null&&linear.z!==null?linear:gravity;
    if(!source||source.x===null||source.y===null||source.z===null)return;
    const sample={x:source.x,y:source.y,z:source.z,at:performance.now()};
    if(!baseline){accelerationSamples.push(sample);return}
    if(disposed||orientationChanged)return;
    const dx=angleDelta(smoothGamma,baseline.gamma);
    const dy=angleDelta(smoothBeta,baseline.beta);
    const magnitude=Math.hypot(sample.x,sample.y,sample.z);
    const accelerationDelta=Math.abs(magnitude-baseline.accelMagnitude);
    const rotationRate=event.rotationRate?.alpha??0;
    const alpha=currentAlpha;
    const dz=angleDelta(alpha,baseline.alpha);
    let gesture:DanceGesture|undefined;

    if(accelerationDelta>(baseline.linearAcceleration?2.2:3.5))gesture='SHAKE';
    else if(dx>16)gesture='TILT_RIGHT';
    else if(dx< -16)gesture='TILT_LEFT';
    else if(dy>20)gesture='LOWER';
    else if(dy< -20)gesture='RAISE';
    else if(rotationRate>150||dz>32)gesture='ROTATE_CW';
    else if(rotationRate< -150||dz< -32)gesture='ROTATE_CCW';

    const neutral=Math.abs(dx)<8&&Math.abs(dy)<9&&Math.abs(dz)<14&&accelerationDelta<1.6;
    if(neutral)armed=true;
    if(gesture&&armed&&Date.now()-lastGestureAt>=ACTIVATION_COOLDOWN_MS){
      armed=false;
      lastGestureAt=Date.now();
      onGesture(gesture,lastGestureAt);
    }
  };

  const onOrientationChange=()=>{
    if(!baseline)return;
    orientationChanged=true;
    onStatus('Phone orientation changed. Stop motion input and recalibrate before the next round. Touch controls remain available.');
  };

  window.addEventListener('deviceorientation',onOrientation,{passive:true});
  window.addEventListener('devicemotion',onMotion,{passive:true});
  window.addEventListener('orientationchange',onOrientationChange);

  const started=performance.now();
  try{
    await new Promise<void>((resolve,reject)=>{
      const poll=window.setInterval(()=>{
        const elapsed=performance.now()-started;
        const freshOrientation=orientationSamples.filter(sample=>performance.now()-sample.at<=CALIBRATION_MS);
        const freshMotion=accelerationSamples.filter(sample=>performance.now()-sample.at<=CALIBRATION_MS);
        if(elapsed>=CALIBRATION_MS&&freshOrientation.length>=12&&freshMotion.length>=8){
          const betaJitter=deviation(freshOrientation.map(sample=>sample.beta));
          const gammaJitter=deviation(freshOrientation.map(sample=>sample.gamma));
          if(betaJitter<=MAX_CALIBRATION_JITTER_DEG&&gammaJitter<=MAX_CALIBRATION_JITTER_DEG){
            baseline={alpha:circularMean(freshOrientation.map(sample=>sample.alpha)),beta:average(freshOrientation.map(sample=>sample.beta)),gamma:average(freshOrientation.map(sample=>sample.gamma)),accelMagnitude:average(freshMotion.map(sample=>Math.hypot(sample.x,sample.y,sample.z))),linearAcceleration:hasLinearAcceleration};
            smoothBeta=baseline.beta;smoothGamma=baseline.gamma;currentAlpha=baseline.alpha;
            orientationSamples.length=0;accelerationSamples.length=0;
            window.clearInterval(poll);
            onStatus('Motion calibrated. Make small guided moves and return to neutral between prompts.');
            resolve();
          }else if(elapsed>CALIBRATION_TIMEOUT_MS){window.clearInterval(poll);reject(new Error('Calibration was not steady enough. Hold still and try again, or use touch controls.'))}
        }else if(elapsed>CALIBRATION_TIMEOUT_MS){window.clearInterval(poll);reject(new Error('Motion sensor data was unavailable. Touch controls remain available.'))}
      },100);
    });
  }catch(error){dispose();throw error}
  return dispose;
}
