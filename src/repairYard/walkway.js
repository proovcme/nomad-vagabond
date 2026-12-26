// Port-Aval walkway coordinates in metres, relative to the repair mole.
export const gangway={x:-4,start:19.2,end:27.5,width:1.55,deck:-.59,centre:31.7};
const inside=(x,z,x0,x1,z0,z1)=>x>=x0&&x<=x1&&z>=z0&&z<=z1;

export function repairFloor(x,z,{gangwayOpen,walls,pump}){
  const g=gangway;
  if(gangwayOpen&&inside(x,z,g.x-.56,g.x+.56,g.start,g.end))
    return g.deck*(z-g.start)/(g.end-g.start);
  if(gangwayOpen&&inside(x,z,-17.35,9.0,27.05,29.35)){
    // The lane runs alongside the cargo, clear of the rotor outriggers.
    if(inside(x,z,-17.35,-10.65,28.22,29.35))return null;
    return g.deck;
  }
  if(!inside(x,z,-31.85,31.55,-18.48,18.95)&&
    !inside(x,z,g.x-.56,g.x+.56,18.95,g.start))return null;
  if(inside(x,z,-22.96,.96,-15.86,1.94)){
    if(walls&&(inside(x,z,-22.98,-22.42,-15.9,1.94)||inside(x,z,.42,1,-15.9,1.94)||
      inside(x,z,-22.8,.8,-15.93,-15.37)||
      (z>1.3&&Math.abs(x+11)>2.12)))return null;
    if(pump&&(inside(x,z,-11.43,-10.57,-11.64,-.02)||
      inside(x,z,-20,-2,-7.2,-6.02)||inside(x,z,-9.33,-7.25,-3.77,-3.18)||
      inside(x,z,-6.06,-.6,-.49,1.06)))return null;
    return .48;
  }
  if(walls&&inside(x,z,-23.1,1.1,1.94,2.1)&&Math.abs(x+11)>2.12)return null;
  if(inside(x,z,-13.1,-8.9,1.94,2.99))return .48*(2.99-z)/1.05;
  if(inside(x,z,-11.48,-10.52,2.99,17.4)||inside(x,z,5.25,18.6,-1.7,8.52)||
    inside(x,z,18.93,19.86,9.96,11.01)||inside(x,z,24.14,25.06,9.96,11.01)||
    inside(x,z,18.93,19.86,16.33,17.39)||inside(x,z,24.14,25.06,16.33,17.39))return null;
  return 0;
}
