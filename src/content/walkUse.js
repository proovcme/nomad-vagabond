// Screen-space controls follow the moving handles. Keep them separate from the
// canvas pointer capture, so that turning a wheel never turns the camera.
export function walkUse(ui){
  const B=BABYLON;
  const layer=document.createElement('div'),action=document.createElement('button');
  layer.className='walkTargets';action.className='walkUse';
  action.hidden=true;
  ui.append(layer,action);
  let entries=[],nearest,held,hover,sound;
  function click(tone){
    if(!window.AudioContext)return;
    sound??=new AudioContext();
    if(sound.state==='suspended')sound.resume().catch(()=>{});
    const osc=sound.createOscillator(),gain=sound.createGain(),now=sound.currentTime;
    osc.type='triangle';osc.frequency.setValueAtTime(tone,now);
    osc.frequency.exponentialRampToValueAtTime(82,now+.071);
    gain.gain.setValueAtTime(.108,now);gain.gain.exponentialRampToValueAtTime(.001,now+.075);
    osc.connect(gain);gain.connect(sound.destination);
    osc.start(now);osc.stop(now+.08);
  }
  function use(entry=nearest){
    if(!entry||entry.button.hidden)return;
    entry.item.use();click(entry.item.drag?430:720);
  }
  action.onclick=()=>use();
  function reset(){
    nearest=hover=held=null;entries=[];
    layer.replaceChildren();action.hidden=true;
  }
  function mount(items){
    reset();
    entries=items.map(item=>{
      const button=document.createElement('button');
      button.type='button';button.dataset.control=item.id;button.hidden=true;
      const entry={item,button};
      button.onpointerenter=()=>hover=entry;
      button.onpointerleave=()=>{if(hover===entry)hover=null};
      button.onpointerdown=e=>{
        if(held||e.button!==0)return;
        button.setPointerCapture(e.pointerId);
        held={entry,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
      };
      button.onpointermove=e=>{
        if(held?.id!==e.pointerId||!item.drag)return;
        const dx=e.clientX-held.x,dy=e.clientY-held.y;
        if(!held.moved&&Math.hypot(dx,dy)<5)return;
        if(!held.moved)click(360);
        held.moved=true;
        item.drag(dx,dy);
        held.x=e.clientX;held.y=e.clientY;
      };
      button.onpointerup=e=>{
        if(held?.id!==e.pointerId)return;
        if(!held.moved)use(entry);
        held=null;
        if(e.pointerType==='touch')hover=null;
      };
      button.onlostpointercapture=()=>{if(held?.entry===entry)held=null};
      button.onclick=e=>{if(e.detail===0)use(entry)};
      layer.append(button);return entry;
    });
  }
  function draw(scene,camera){
    let best=Infinity;
    nearest=null;
    const w=innerWidth,h=innerHeight;
    const viewport=camera.viewport.toGlobal(w,h);
    for(const entry of entries){
      const {item,button}=entry;
      const p=item.node.getAbsolutePosition();
      const distance=B.Vector3.Distance(p,camera.position);
      const screen=B.Vector3.Project(p,B.Matrix.IdentityReadOnly,scene.getTransformMatrix(),viewport);
      const {x,y,z}=screen;
      button.hidden=distance>4.1||z<=0||z>=1||x<0||x>w||y<0||y>h;
      if(button.hidden)continue;
      button.style.left=x+'px';button.style.top=y+'px';
      const reach=item.id==='helm' ? .49:item.id==='inlet'||item.id==='tap' ? .22:.104;
      const size=Math.max(36,Math.min(142,reach*h/(distance*Math.tan(camera.fov/2))));
      button.style.width=size+'px';button.style.height=size+'px';
      const label=item.label();
      if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
      const rank=held?.entry===entry?-2:hover===entry?-1:Math.hypot(x-w/2,y-h/2);
      if(rank<best){nearest=entry;best=rank}
    }
    for(const entry of entries)entry.button.classList.toggle('aimed',entry===nearest);
    action.hidden=!nearest;
    if(!nearest)return;
    const item=nearest.item;
    const vertical=['derrick','gantry','hoist'].includes(item.id);
    const caption='F  ·  '+item.label()+(item.drag?(vertical?'  ↕':'  ↔'):'');
    if(action.textContent!==caption)action.textContent=caption;
  }
  return {mount,reset,use,draw};
}
