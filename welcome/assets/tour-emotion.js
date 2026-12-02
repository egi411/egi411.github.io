(()=>{
 const hero=document.querySelector('.trip-hero');if(!hero)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let scheduled=false;
 function update(){
  const rect=hero.getBoundingClientRect();
  hero.style.setProperty('--trip-parallax',reduced.matches?'0px':Math.max(-28,Math.min(28,-rect.top*.065))+'px');
  scheduled=false;
 }
 addEventListener('scroll',()=>{if(!reduced.matches&&!scheduled){scheduled=true;requestAnimationFrame(update);}},{passive:true});
 reduced.addEventListener('change',update);addEventListener('resize',update);update();
})();
