import {mountHyperboloid} from '../props/navalFittings.js';
import {fittings} from '../props/shipInteriors.js';

// Experimental auxiliary boiler on the rolling mill roof. The receiver
// feeds the common accumulator, even when the rollers are out of gear.
export function roofBoiler(mill,state){
  const B=BABYLON,scene=mill.getScene(),root=new B.TransformNode('Котёл № 2',scene);
  root.parent=mill;root.position.set(4.6,6.06,-12.3);
  const rig=mountHyperboloid(root,[2.43,0,0]);
  const dark='#253e4a',teal='#21727c',red='#b14328',gold='#e69637',cream='#ffe8b6';
  const base=fittings(scene,root,'Паросборник'),lid=fittings(scene,root,'Съёмная рубашка');
  base.box(-2.51,.21,0,3.54,.42,3.42,dark);
  for(const z of [-1.53,1.53]){
    base.box(-2.5,.51,z,3.33,.18,.16,red);
    for(let i=0;i<5;i++)base.box(-3.9+i*.7,.9,z,.066,1.1,.066,cream);
    base.pipe([-4,1.46,z],[-.99,1.46,z],.05,gold);
  }
  for(const x of [-3.34,-1.69]){
    base.box(x,1,0,.24,1.46,1.62,teal);
    base.pipe([x-.12,2.05,0],[x+.12,2.05,0],1.09,dark);
    base.hoop(x,2.05,0,2.2,.115,gold);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      base.oval(x+.137,2.05+.931*Math.sin(a),.931*Math.cos(a),.081,.11,.11,cream);
    }
  }
  lid.pipe([-3.22,2.05,0],[-1.81,2.05,0],1.01,teal);
  for(let i=0;i<8;i++)base.hoop(-3.11+i*.17,2.05,0,1.38,.12,gold);
  base.pipe([-1.59,2.05,0],[-1.22,2.05,0],.49,red);
  base.hoop(-1.2,2.05,0,.92,.11,cream);
  for(const x of [-3.7,-3.96]){
    base.pipe([x,2.05,0],[x,2.05,-3.97],.1,gold);
    base.pipe([x,2.05,-3.97],[x,-.06,-3.97],.1,red);
    base.pipe([-3.45,2.05,0],[x,2.05,0],.105,gold);
    base.hoop(x,2.05,-2.36,.42,.043,red,'z');
  }
  for(const z of [-1,1]){
    base.bar([-4.4,0,z*2.35],[4.4,0,z*2.35],.105,dark);
    for(let i=-4;i<=4;i++)base.bar([i,0,z*2.35],[i,.95,z*2.35],.035,red);
    base.pipe([-4,.95,z*2.35],[4,.95,z*2.35],.037,cream);
  }
  base.finish();const shell=lid.finish();
  const pane=fittings(scene,root,'Стекло Г-2 из Сент-Клера');
  pane.hoop(1.05,2.05,0,2.16,.093,gold);
  pane.pipe([1.03,2.05,0],[1.07,2.05,0],1.061,'#92eadb');
  const filter=pane.finish();filter.material.alpha=.53;
  const lamp=rig.light;
  const ray=B.MeshBuilder.CreateCylinder('Тепловой луч',{height:2.28,diameter:.057,tessellation:8},scene);
  ray.parent=root;ray.rotation.z=Math.PI/2;ray.position.set(-.067,2.05,0);ray.material=lamp;
  const core=B.MeshBuilder.CreateCylinder('Жаровая труба',{height:2.1,diameter:.51},scene);
  core.parent=root;core.rotation.z=Math.PI/2;core.position.set(-2.27,2.05,0);core.material=lamp;
  const flare=B.MeshBuilder.CreateSphere('Фокус',{diameter:.77,segments:12},scene);
  flare.parent=root;flare.position.set(-1.19,2.05,0);flare.scaling.x=.26;flare.material=lamp;
  return {root,cut(open){shell.setEnabled(!open)},update(t){
    filter.setEnabled(!!state.filters||(state.burn>0&&state.charge===18));
    ray.setEnabled(state.heating);
    const power=state.heating?1+.08*Math.sin(t*8):.045;
    lamp.emissiveColor.set(power*3,power*.85,power*.15);
  }};
}
