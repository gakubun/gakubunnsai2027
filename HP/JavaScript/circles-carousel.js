// Preserve dot navigation, with swipe and five-second automatic switching.
function initializeCircleSlides(){
 document.querySelectorAll('.circle-slider').forEach(slider=>{
  const track=slider.querySelector('.slides');if(!track)return;
  const images=[...track.querySelectorAll('img')];if(!images.length)return;
  let controls=slider.querySelector('.controls');if(!controls){controls=document.createElement('div');controls.className='controls';slider.append(controls);}
  let dots=[...controls.querySelectorAll('label')];
  while(dots.length<images.length){const dot=document.createElement('label');controls.append(dot);dots.push(dot);}
  const radios=[...slider.querySelectorAll('input[type=radio]')];
  const loop=images.length>1;
  if(loop){
   for(const [image,prepend] of [[images[images.length-1],true],[images[0],false]]){
    const copy=image.cloneNode(true);copy.removeAttribute('id');copy.setAttribute('aria-hidden','true');copy.alt='';copy.draggable=false;
    if(prepend)track.prepend(copy);else track.append(copy);
   }
  }
  let index=0,start=null,timer,moving=false,settleTimer;
  function position(slot,animate){track.style.transition=animate?'transform 0.5s ease-in-out':'none';track.style.transform='translateX(-'+slot*100+'%)';}
  function settle(){if(!moving)return;clearTimeout(settleTimer);position(index+(loop?1:0),false);moving=false;}
  track.addEventListener('transitionend',e=>{if(e.target===track&&e.propertyName==='transform')settle();});
  function schedule(){clearTimeout(timer);if(images.length>1&&!document.hidden)timer=setTimeout(()=>{show(index+1);schedule();},5000);}
  function show(next,animate=true){
   if(moving)return;
   index=(next+images.length)%images.length;
   const slot=loop?(next<0?0:next>=images.length?images.length+1:index+1):index;
   if(animate&&loop){void track.offsetWidth;moving=true;position(slot,true);settleTimer=setTimeout(settle,650);}else position(slot,false);
   radios.forEach((r,i)=>r.checked=i===index);dots.forEach((d,i)=>{d.classList.toggle('is-current',i===index);d.setAttribute('aria-current',i===index?'true':'false');});
  }
  dots.forEach((dot,i)=>{dot.setAttribute('role','button');dot.tabIndex=0;dot.setAttribute('aria-label',(i+1)+'枚目の写真');const choose=e=>{e.preventDefault();show(i);schedule();};dot.addEventListener('click',choose);dot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')choose(e);});});
  slider.style.touchAction='pan-y';slider.tabIndex=0;slider.setAttribute('aria-label','団体の写真。左右にスワイプして切替');
  slider.addEventListener('pointerdown',e=>{if(e.target.closest('.controls'))return;clearTimeout(timer);start={x:e.clientX,y:e.clientY};slider.setPointerCapture(e.pointerId);});
  slider.addEventListener('pointerup',e=>{if(start){const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(index+(dx<0?1:-1));}start=null;schedule();});
  slider.addEventListener('pointercancel',()=>{start=null;schedule();});
  slider.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));schedule();}});
  document.addEventListener('visibilitychange',schedule);images.forEach(img=>img.draggable=false);show(0,false);schedule();
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializeCircleSlides);else initializeCircleSlides();
