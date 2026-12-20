function follow(view,seat){
  if(parent!==window)parent.postMessage({type:'nomad:follow',view,seat},location.origin);
  else{
    const url=new URL('./',document.baseURI);
    url.searchParams.set('observe','1');url.searchParams.set('view',view);
    if(seat)url.searchParams.set('seat','1');
    location.href=url.href;
  }
}
export function boardButton(view){
  const b=document.createElement('button');
  b.textContent='От первого лица ↗';b.dataset.board='';
  b.onclick=()=>follow(view,true);
  return b;
}
export function worldLink(current){
  const button=document.createElement('button');
  button.id='inWorld';button.textContent='В мир ↗';
  button.onclick=()=>follow(current(),false);
  document.querySelector('header').insertBefore(button,document.querySelector('#exit'));
}
