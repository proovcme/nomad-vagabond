// Planar crank-rocker. Local origin at the walking beam bearing, metres.
// Intersect the beam end circle with the pitman circle at the crank pin.
export const crankX=5.6, crankY=-4.35, throwRadius=1.28, arm=5.6, pitman=4.35, headRadius=6.7;
export function pumpPose(phase){
  const x=crankX+throwRadius*Math.cos(phase), y=crankY+throwRadius*Math.sin(phase);
  const d=Math.hypot(x,y);
  const angle=Math.atan2(y,x)+Math.acos((d*d+arm*arm-pitman*pitman)/(2*d*arm));
  const link=Math.atan2(x-arm*Math.cos(angle),arm*Math.sin(angle)-y);
  // Bridle unwinds from a circular horsehead, keeping the polished rod plumb.
  return {x,y,angle,link,height:4.16-headRadius*angle};
}
export function ferryDrive(u,loaded,moored,elapsed){
  const smooth=x=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)};
  const airborne=smooth(u/.15)*smooth((1-u)/.15);
  const thrust=smooth((u-.17)/.12)*smooth((.83-u)/.12);
  const lift=airborne*(loaded?1:.86);
  const diesel=(moored?smooth((elapsed-20)/4)*.24: .24+.54*lift+.22*thrust);
  return {lift,thrust,diesel,rpm:Math.round((270+diesel*450)*Math.min(1,diesel/.24))};
}
