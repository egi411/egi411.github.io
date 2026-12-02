(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const selectors=['.section-heading','.trip-impressions-intro','.trip-highlights article','.trip-section-heading','.trip-date','.trip-step summary','.trip-included .included-grid>div','.trip-practical dl>div','.trip-final','.destination','.about-band-copy','.school-copy','.review','.article-card','.organizer-section>div:last-child','[data-reveal]'];
 const targets=[...new Set(document.querySelectorAll(selectors.join(',')))];let observer;
 function showAll(){observer?.disconnect();targets.forEach(el=>{el.classList.remove('is-pending');el.classList.add('is-visible');});}
 if(!reduced.matches&&'IntersectionObserver' in window){
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;entry.target.classList.remove('is-pending');entry.target.classList.add('is-visible');observer.unobserve(entry.target);
  }),{rootMargin:'0px 0px -35px 0px',threshold:.08});
  targets.forEach(el=>{
   // Hidden accordion content is observed when it opens; the rest remains readable without JS.
   el.dataset.motion=el.classList.contains('trip-route-photo')?'photo':'rise';
   const siblings=[...el.parentElement.children].filter(s=>s.matches('.trip-date,.trip-highlights article'));
   el.style.setProperty('--reveal-delay',Math.min(3,Math.max(0,siblings.indexOf(el)))*70+'ms');
   el.classList.add('is-pending');observer.observe(el);
  });
  document.addEventListener('focusin',event=>{const target=event.target.closest('[data-motion]');if(target){target.classList.remove('is-pending');target.classList.add('is-visible');observer.unobserve(target);}});
 }
 reduced.addEventListener('change',event=>{if(event.matches)showAll();});
})();
