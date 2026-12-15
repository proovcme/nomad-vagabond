// The sky domes copy this canvas immediately, so decode once before their
// first paint. NullEngine tests have no image decoder.
const plate=typeof Image==='function'?new Image():null;
if(plate){
  plate.src=new URL('../../assets/encyclopedia/broken-moon.webp',import.meta.url).href;
  try {await plate.decode()}
  catch(error){console.warn('Lunar relief unavailable',error)}
}

export function drawMoon(canvas){
  if(!plate?.naturalWidth)return;
  const g=canvas.getContext('2d');
  g.save();
  g.imageSmoothingQuality='high';
  g.drawImage(plate,0,0,canvas.width,canvas.height);
  g.restore();
}

export function moonPlate(element){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1536;canvas.setAttribute('aria-hidden','true');
  drawMoon(canvas);element.appendChild(canvas);
}
