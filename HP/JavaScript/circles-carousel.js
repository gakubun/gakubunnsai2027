// Swipe and keyboard navigation for participant photos.
function initializeCircleSlides(){
 document.querySelectorAll('.circle-slider').forEach(slider=>{
  const track=slider.querySelector('.slides');if(!track)return;
  const images=[...track.querySelectorAll('img')];if(!images.length)return;
  slider.style.touchAction='pan-y';
  slider.querySelectorAll('input[type=radio],.controls').forEach(n=>{n.hidden=true;n.style.display='none';});
  const controls=document.createElement('div');controls.className='circle-swipe-controls';
  let index=0,start=null;
  const count=document.createElement('span');count.setAttribute('aria-live','polite');
  function show(next){index=(next+images.length)%images.length;track.style.transform='translateX(-'+index*100+'%)';count.textContent=(index+1)+' / '+images.length;}
  for(const [label,delta] of [['前の写真',-1],['次の写真',1]]){const b=document.createElement('button');b.type='button';b.textContent=delta<0?'‹':'›';b.setAttribute('aria-label',label);b.onclick=()=>show(index+delta);controls.append(b);if(delta<0)controls.append(count);}
  slider.append(controls);slider.tabIndex=0;slider.setAttribute('aria-label','団体の写真。左右キーまたはスワイプで切替');
  slider.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;start={x:e.clientX,y:e.clientY};slider.setPointerCapture(e.pointerId);});
  slider.addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(index+(dx<0?1:-1));});
  slider.addEventListener('pointercancel',()=>{start=null;});
  slider.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));}});
  images.forEach(img=>img.draggable=false);show(0);
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializeCircleSlides);else initializeCircleSlides();
