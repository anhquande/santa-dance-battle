export type DanceGesture='SHAKE'|'TILT_LEFT'|'TILT_RIGHT'|'RAISE'|'LOWER'|'ROTATE_CW'|'ROTATE_CCW';
type Vector={x:number;y:number;z:number;alpha:number;beta:number;gamma:number};

/** Processes motion locally; only the resulting gesture callback leaves the device. */
export async function calibrateMotion(onGesture:(gesture:DanceGesture,at:number)=>void,onStatus:(message:string)=>void):Promise<()=>void>{
  const motion=DeviceMotionEvent as typeof DeviceMotionEvent&{requestPermission?:()=>Promise<string>};
  const orientation=DeviceOrientationEvent as typeof DeviceOrientationEvent&{requestPermission?:()=>Promise<string>};
  if(!('DeviceMotionEvent'in window)||!('DeviceOrientationEvent'in window))throw new Error('This browser does not expose phone motion sensors. Touch controls remain available.');
  if(motion.requestPermission&&await motion.requestPermission()!=='granted')throw new Error('Motion permission was denied. Touch controls remain available.');
  if(orientation.requestPermission&&await orientation.requestPermission()!=='granted')throw new Error('Orientation permission was denied. Touch controls remain available.');
  onStatus('Hold still at chest or waist level. Calibrating for 2 seconds…');
  const samples:Vector[]=[];let baseline:Vector|undefined,lastGestureAt=0,lastOrientation:Vector|undefined,disposed=false;
  const mean=(key:keyof Vector)=>samples.reduce((sum,v)=>sum+v[key],0)/samples.length;
  const onOrientation=(e:DeviceOrientationEvent)=>{if(e.alpha===null||e.beta===null||e.gamma===null)return;const v:Vector={x:0,y:0,z:0,alpha:e.alpha,beta:e.beta,gamma:e.gamma};if(samples.length<30){samples.push(v);if(samples.length>=25&&!baseline){baseline={x:0,y:0,z:0,alpha:mean('alpha'),beta:mean('beta'),gamma:mean('gamma')};onStatus('Calibrated. Make small guided moves to the beat.')}}if(baseline)lastOrientation=v;};
  const onMotion=(e:DeviceMotionEvent)=>{if(!baseline||disposed)return;const a=e.accelerationIncludingGravity;if(!a)return;const v:Vector={x:a.x??0,y:a.y??0,z:a.z??0,alpha:lastOrientation?.alpha??baseline.alpha,beta:lastOrientation?.beta??baseline.beta,gamma:lastOrientation?.gamma??baseline.gamma};const dx=v.gamma-baseline.gamma,dy=v.beta-baseline.beta,dz=v.alpha-baseline.alpha,m=Math.sqrt(v.x*v.x+v.y*v.y+v.z*v.z);let g:DanceGesture|undefined;if(m>15)g='SHAKE';else if(dx>18)g='TILT_RIGHT';else if(dx< -18)g='TILT_LEFT';else if(dy>22)g='LOWER';else if(dy< -22)g='RAISE';else if(dz>28)g='ROTATE_CW';else if(dz< -28)g='ROTATE_CCW';if(g&&Date.now()-lastGestureAt>800){lastGestureAt=Date.now();onGesture(g,Date.now())}};
  const onChange=()=>{if(!baseline)return;onStatus('Phone orientation changed. Recalibrate before the next round.')};
  window.addEventListener('deviceorientation',onOrientation,{passive:true});window.addEventListener('devicemotion',onMotion,{passive:true});window.addEventListener('orientationchange',onChange);
  return()=>{disposed=true;window.removeEventListener('deviceorientation',onOrientation);window.removeEventListener('devicemotion',onMotion);window.removeEventListener('orientationchange',onChange)};
}
