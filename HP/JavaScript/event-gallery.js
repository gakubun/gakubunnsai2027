// Click or tap toggles each event gallery independently.
function initializeEventGallery(){
 document.querySelectorAll('.slider').forEach(slider=>{
  const track=slider.querySelector('.slider-inner');if(!track)return;
  let paused=false;
  slider.tabIndex=0;slider.setAttribute('role','button');
  function render(){track.style.animationPlayState=paused?'paused':'running';slider.setAttribute('aria-pressed',String(paused));slider.setAttribute('aria-label',paused?'写真の自動スクロールを再開':'写真の自動スクロールを一時停止');}
  const toggle=()=>{paused=!paused;render();};
  slider.addEventListener('click',e=>{if(e.target.closest('a,button'))return;toggle();});
  slider.addEventListener('keydown',e=>{if(e.target!==slider)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle();}});
  render();
 });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializeEventGallery);else initializeEventGallery();
