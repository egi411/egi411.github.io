(()=>{
 const landing=document.querySelector('.tour-landing');if(!landing)return;
 const form=landing.querySelector('[data-request-form]'),select=form?.querySelector('[name=date]');
 const dates=[...landing.querySelectorAll('[data-trip-date]')];
 const syncDates=()=>dates.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.tripDate===select?.value)));
 dates.forEach(button=>button.addEventListener('click',()=>{
  if(!select)return;
  select.value=button.dataset.tripDate;select.dispatchEvent(new Event('change',{bubbles:true}));select.dispatchEvent(new Event('input',{bubbles:true}));
  // A successful submission may have hidden the fields. Restore the form before selecting a new date.
  if(form.dataset.state==='success'){
   form.querySelector('[data-form-reset]')?.click();select.value=button.dataset.tripDate;syncDates();
  }
  document.querySelector('#request').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  select.focus({preventScroll:true});
 }));
 select?.addEventListener('change',syncDates);form?.addEventListener('reset',()=>requestAnimationFrame(syncDates));syncDates();
 const steps=[...landing.querySelectorAll('.trip-step')],expand=landing.querySelector('[data-trip-expand]');
 function syncExpand(){if(!expand)return;const all=steps.every(step=>step.open);expand.setAttribute('aria-expanded',String(all));expand.innerHTML=(all?'Свернуть всё':'Развернуть всё')+' <span aria-hidden="true">'+(all?'−':'+')+'</span>';}
 expand?.addEventListener('click',()=>{const open=!steps.every(step=>step.open);steps.forEach(step=>step.open=open);syncExpand();});
 steps.forEach(step=>step.addEventListener('toggle',syncExpand));syncExpand();
 const links=[...landing.querySelectorAll('.trip-jumplinks a')];
 if('IntersectionObserver' in window){
  const visible=new Set();const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>entry.isIntersecting?visible.add(entry.target.id):visible.delete(entry.target.id));
   const active=links.find(link=>visible.has(link.hash.slice(1)));
   links.forEach(link=>active===link?link.setAttribute('aria-current','true'):link.removeAttribute('aria-current'));
  },{rootMargin:'-170px 0px -50% 0px',threshold:0});
  links.forEach(link=>{const section=document.querySelector(link.hash);if(section)observer.observe(section);});
 }
})();

// Programme lightbox: native focus trap, Escape, arrows and focus return.
(()=>{
 const photos=[...document.querySelectorAll('[data-trip-photo]')],dialog=document.querySelector('#trip-photo-dialog');
 if(!dialog||!photos.length)return;
 const frame=dialog.querySelector('[data-photo-frame]'),title=dialog.querySelector('#trip-photo-title'),counter=dialog.querySelector('[data-photo-counter]'),credits=dialog.querySelector('[data-photo-credits]');let index=0,opener;
 function renderPhoto(next){
  index=(next+photos.length)%photos.length;
  const source=photos[index].querySelector('img'),img=new Image();
  frame.style.setProperty('--photo-ratio',source.naturalWidth&&source.naturalHeight?source.naturalWidth/source.naturalHeight:1.5);
  frame.classList.add('is-loading');img.alt=source.alt;img.decoding='async';
  img.addEventListener('load',()=>{if(frame.contains(img))frame.classList.remove('is-loading');},{once:true});
  img.addEventListener('error',()=>{if(!frame.contains(img))return;frame.classList.remove('is-loading');const error=document.createElement('p');error.className='trip-photo-error';error.setAttribute('role','alert');error.textContent='Не удалось загрузить фото. Попробуйте открыть соседний кадр.';frame.replaceChildren(error);},{once:true});
  img.src=source.currentSrc||source.src;frame.replaceChildren(img);title.textContent=source.alt;counter.textContent=(index+1)+' / '+photos.length;
  const sourceCredit=photos[index].closest('figure').querySelector('.trip-photo-source');credits.replaceChildren();if(sourceCredit)credits.append(sourceCredit.cloneNode(true));
 }
 photos.forEach((button,i)=>button.addEventListener('click',()=>{opener=button;renderPhoto(i);dialog.showModal();document.body.classList.add('modal-open');dialog.querySelector('[data-photo-close]').focus({preventScroll:true});}));
 function restoreFocus(){if(dialog.open)return;if(!document.querySelector('dialog[open]'))document.body.classList.remove('modal-open');opener?.focus({preventScroll:true});}
 function closePhoto(){dialog.close();restoreFocus();}
 dialog.querySelector('[data-photo-close]').addEventListener('click',closePhoto);
 dialog.addEventListener('cancel',event=>{event.preventDefault();closePhoto();});
 dialog.querySelector('[data-photo-prev]').addEventListener('click',()=>renderPhoto(index-1));dialog.querySelector('[data-photo-next]').addEventListener('click',()=>renderPhoto(index+1));
 dialog.addEventListener('keydown',event=>{
  if(event.key==='Tab'){const focusable=[...dialog.querySelectorAll('button:not([disabled]),a[href]')].filter(el=>el.getClientRects().length),first=focusable[0],last=focusable.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();renderPhoto(index+(event.key==='ArrowRight'?1:-1));}});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closePhoto();});
 dialog.addEventListener('close',restoreFocus);
})();

// Small reading indicator keeps long itineraries easy to navigate.
(()=>{
 const nav=document.querySelector('.trip-jumpbar'),main=document.querySelector('.tour-landing');if(!nav||!main)return;let scheduled=false;
 const update=()=>{const start=document.querySelector('#departures').getBoundingClientRect().top+scrollY-nav.offsetHeight,end=main.offsetTop+main.offsetHeight-innerHeight;const progress=Math.max(0,Math.min(1,(scrollY-start)/Math.max(1,end-start)));nav.style.setProperty('--trip-read',progress);scheduled=false;};
 addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}},{passive:true});addEventListener('resize',update);document.querySelectorAll('.trip-step').forEach(step=>step.addEventListener('toggle',update));update();
})();
