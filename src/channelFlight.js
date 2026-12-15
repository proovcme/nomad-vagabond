// The spectator uses real time, independent of the port clock and its pause.
export function channelFlight(host,camera,signal){
  const B=BABYLON,V=B.Vector3,keys=new Set(),target=new V(),stick={x:0,z:0};
  const pad=document.createElement('div');
  pad.id='obsPad';
  pad.innerHTML='<div aria-label="Движение"><i></i></div><button data-lift="1" aria-label="Вверх">▲</button><button data-lift="-1" aria-label="Вниз">▼</button>';
  host.append(pad);
  let yaw=0,pitch=0,active=false,dolly=0,lift=0,pointer=null;
  function reset(){
    keys.clear();stick.x=stick.z=dolly=lift=0;pointer=null;
    pad.querySelector('i').style.transform='';
  }
  window.addEventListener('blur',reset,{signal});
  window.addEventListener('keyup',e=>keys.delete(e.code),{signal,capture:true});
  const disc=pad.firstChild;
  function steer(e){
    if(pointer!==e.pointerId)return;
    const r=disc.getBoundingClientRect();
    const x=(e.clientX-r.left)*2/r.width-1,y=(e.clientY-r.top)*2/r.height-1;
    const l=Math.max(1,Math.hypot(x,y));
    stick.x=x/l;stick.z=-y/l;
    disc.firstChild.style.transform='translate('+stick.x*25+'px,'+(-stick.z*25)+'px)';
  }
  disc.onpointerdown=e=>{pointer=e.pointerId;disc.setPointerCapture(pointer);steer(e)};
  disc.onpointermove=steer;
  disc.onlostpointercapture=e=>{if(pointer===e.pointerId){pointer=null;stick.x=stick.z=0;disc.firstChild.style.transform=''}};
  for(const b of pad.querySelectorAll('button')){
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);lift=+b.dataset.lift};
    b.onlostpointercapture=()=>{lift=0};
  }
  const down=k=>Number(keys.has(k));
  return {
    get active(){return active},
    set(on){
      reset();active=on;
      host.classList.toggle('flying',on);
      const button=host.querySelector('#obsFly');
      button.setAttribute('aria-pressed',String(on));
      button.textContent=on?'↩ К объекту · F':'Свободный облёт · F';
      if(on){
        const d=camera.getForwardRay().direction;
        yaw=Math.atan2(d.x,d.z);pitch=Math.asin(d.y);
      }
    },
    key(e){
      if(!active||!['KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ShiftLeft','ShiftRight','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code))return false;
      keys.add(e.code);return true;
    },
    turn(x,y){yaw+=x*.004;pitch=Math.max(-1.54,Math.min(1.54,pitch-y*.004))},
    push(delta){dolly+=Math.max(-8,Math.min(8,delta))},
    reset,
    update(dt,focus){
      this.turn((down('ArrowRight')-down('ArrowLeft'))*dt*330,(down('ArrowDown')-down('ArrowUp'))*dt*330);
      const x=down('KeyD')-down('KeyA')+stick.x,z=down('KeyW')-down('KeyS')+stick.z,h=down('KeyE')-down('KeyQ')+lift;
      const speed=(down('ShiftLeft')||down('ShiftRight')?160:stick.z||stick.x?32:12)*dt/Math.max(1,Math.hypot(x,z,h));
      const dy=Math.sin(pitch),dx=Math.sin(yaw)*Math.cos(pitch),dz=Math.cos(yaw)*Math.cos(pitch);
      const f=z*speed+dolly*(1-Math.exp(-14*dt));
      dolly*=Math.exp(-14*dt);
      const p=camera.position;
      p.addInPlaceFromFloats(dx*f+Math.cos(yaw)*x*speed,dy*f+h*speed,dz*f-Math.sin(yaw)*x*speed);
      target.copyFrom(p).addInPlaceFromFloats(dx*25,dy*25,dz*25);
      camera.setTarget(target);focus.copyFrom(p);
      return !!(f||x||h);
    }
  };
}
