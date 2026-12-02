(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
 const config=window.WRB||{static:true};
 const menu=$('.menu-button'), nav=$('#primary-nav');
 function closeMenu(){nav?.classList.remove('is-open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','Открыть меню');}
 menu?.addEventListener('click',()=>{
  const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
 document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))closeMenu();});
 window.matchMedia('(min-width:951px)').addEventListener('change',e=>{if(e.matches)closeMenu();});

 const CK_KEY='welcome-rb:cookie-consent', CK_TTL=365*24*60*60*1000, panel=$('#cookie');
 function applyChoice(choice){
  window.SiteConsent=choice;document.documentElement.dataset.consent=choice;
  document.dispatchEvent(new CustomEvent('site:consent',{detail:choice}));
  // Единственное место для запуска аналитики при choice === 'all'. Счётчики не подключены.
 }
 function showCookies(focus=false){if(panel){panel.hidden=false;if(focus)$('[data-cookie-choice]',panel)?.focus();}}
 let consent;
 try{consent=JSON.parse(localStorage.getItem(CK_KEY)||'null');}catch{}
 if(consent&&['all','necessary'].includes(consent.choice)&&Date.now()-consent.at<CK_TTL)applyChoice(consent.choice);
 else setTimeout(()=>showCookies(),750);
 $$('[data-cookie-choice]').forEach(b=>b.addEventListener('click',()=>{
  const choice=b.dataset.cookieChoice;try{localStorage.setItem(CK_KEY,JSON.stringify({choice,at:Date.now(),v:1}));}catch{}
  applyChoice(choice);panel.hidden=true;
 }));
 $$('[data-cookie-settings]').forEach(b=>b.addEventListener('click',()=>showCookies(true)));

 const videoDialog=$('#travel-film'), video=$('video',videoDialog||document);
 let videoOpener;
 $$('[data-open-video]').forEach(b=>b.addEventListener('click',()=>{videoOpener=b;videoDialog.showModal();document.body.classList.add('modal-open');video?.play().catch(()=>{});}));
 function closeVideo(){video?.pause();videoDialog?.close();document.body.classList.remove('modal-open');videoOpener?.focus();}
 $('[data-close-video]')?.addEventListener('click',closeVideo);
 videoDialog?.addEventListener('cancel',()=>{video?.pause();document.body.classList.remove('modal-open');});
 videoDialog?.addEventListener('click',e=>{if(e.target===videoDialog){const r=videoDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeVideo();}});

 const catalog=$('[data-catalog]');
 if(catalog){
  const form=$('[data-filter-form]',catalog), grid=$('[data-tour-grid]',catalog), cards=$$('[data-tour-card]',grid), params=new URLSearchParams(location.search);
  const field=name=>form.elements.namedItem(name);
  for(const key of ['destination','from','to','budget'])if(params.has(key))field(key).value=params.get(key);
  const month=params.get('month')||'';
  if(/^\d{4}-\d{2}$/.test(month)){
   const [y,m]=month.split('-').map(Number);field('from').value=month+'-01';
   field('to').value=month+'-'+new Date(y,m,0).getDate();
  }
  let country=params.get('country')||'';
  const number=n=>new Intl.NumberFormat('ru-RU').format(n);
  function filter(updateURL=true){
   const d=field('destination').value,from=field('from').value,to=field('to').value,budget=Number(field('budget').value);
   field('to').setCustomValidity(from&&to&&to<from?'Дата окончания должна быть не раньше начала.':'');
   if(!form.reportValidity())return;
   let visible=0;
   for(const card of cards){
    const dates=card.dataset.dates.split(',');
    const matchDate=dates.some(date=>(!from||date>=from)&&(!to||date<=to));
    const c=card.dataset.country;
    const matchCountry=!country||(country==='СНГ'?c!=='Россия':c===country);
    card.hidden=!!((d&&card.dataset.region!==d)||!matchDate||(budget&&Number(card.dataset.price)>budget)||!matchCountry);
    if(!card.hidden)visible++;
   }
   $('[data-result-count]',catalog).textContent=visible;
   $('[data-result-label]',catalog).textContent=visible===1?'путешествие':visible>1&&visible<5?'путешествия':'путешествий';
   $('[data-empty]',catalog).hidden=visible>0;
   $$('[data-reset-filters]',catalog).forEach(b=>b.hidden=!(d||from||to||budget||country));
   const chips=$('[data-active-filters]',catalog);chips.replaceChildren();
   [d,country,from?'С '+from.split('-').reverse().join('.'):'',to?'По '+to.split('-').reverse().join('.'):'',budget?'До '+number(budget)+' ₽':''].filter(Boolean).forEach(t=>{const s=document.createElement('span');s.textContent=t;chips.append(s);});
   if(updateURL){
    const p=new URLSearchParams();for(const k of ['destination','from','to','budget'])if(field(k).value)p.set(k,field(k).value);
    if(country)p.set('country',country);history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));
   }
  }
  form.addEventListener('submit',e=>{e.preventDefault();filter();});
  $$('[data-reset-filters]',catalog).forEach(b=>b.addEventListener('click',()=>{form.reset();country='';filter();}));
  $('[data-sort]',catalog).addEventListener('change',e=>{
   const sorted=[...cards].sort((a,b)=>{
    if(e.target.value==='price-asc')return Number(a.dataset.price)-Number(b.dataset.price);
    if(e.target.value==='price-desc')return Number(b.dataset.price)-Number(a.dataset.price);
    return a.dataset.dates.localeCompare(b.dataset.dates);
   });sorted.forEach(c=>grid.append(c));
  });
  $$('[data-view]',catalog).forEach(b=>b.addEventListener('click',()=>{
   grid.classList.toggle('is-list',b.dataset.view==='list');
   $$('[data-view]',catalog).forEach(x=>{x.classList.toggle('is-active',x===b);x.setAttribute('aria-pressed',String(x===b));});
  }));
  filter(false);
 }

 $$('[data-request-form]').forEach(form=>{
  const error=$('.form-error',form),submit=$('.form-submit',form),success=$('.form-success',form),originalLabel=$('span',submit).textContent;
  const controls=[...form.children].filter(c=>c!==success);
  function showError(message,field){
   error.textContent=message;error.hidden=false;form.dataset.state='error';
   if(field){field.setAttribute('aria-invalid','true');field.focus();}else error.focus();
  }
  form.addEventListener('input',e=>{e.target.removeAttribute('aria-invalid');if(!error.hidden){error.hidden=true;error.textContent='';}});
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(form.dataset.state==='loading')return;
   $$('[aria-invalid]',form).forEach(x=>x.removeAttribute('aria-invalid'));
   const f=form.elements, name=f.namedItem('name'),phone=f.namedItem('phone'),date=f.namedItem('date'),consent=f.namedItem('consent'),group=f.namedItem('group');
   if(name.value.trim().length<2)return showError('Подскажите, как к вам обращаться — минимум 2 символа.',name);
   if(phone.value.replace(/\D/g,'').length<10)return showError('Укажите телефон с кодом города или страны.',phone);
   if(date&&!date.value)return showError('Выберите удобную дату поездки.',date);
   if(group&&(!group.value||Number(group.value)<1||Number(group.value)>200))return showError('Укажите количество участников от 1 до 200.',group);
   if(!consent.checked)return showError('Для заявки нужно согласие на обработку персональных данных.',consent);
   if(config.static||!config.endpoint)return showError('Отправка через сайт пока недоступна. Свяжитесь с организатором по телефону или в мессенджере.');
   const data=Object.fromEntries(new FormData(form));data.consent=consent.checked;
   submit.disabled=true;form.dataset.state='loading';$('span',submit).textContent='Сохраняем заявку…';error.hidden=true;
   try{
    const response=await fetch(config.endpoint,{method:'POST',headers:{'Content-Type':'application/json','X-WRB-Nonce':config.nonce},body:JSON.stringify(data)});
    const result=await response.json();
    if(!response.ok||!result.ok)throw new Error(result.message||'Не удалось отправить заявку. Попробуйте ещё раз.');
    $('[data-result-message]',success).textContent=result.message;
    controls.forEach(c=>c.hidden=true);success.hidden=false;form.dataset.state='success';success.focus();
   }catch(err){showError(err.message||'Не удалось связаться с сайтом. Проверьте подключение и попробуйте ещё раз.');}
   finally{submit.disabled=false;$('span',submit).textContent=originalLabel;}
  });
  $('[data-form-reset]',form)?.addEventListener('click',()=>{
   controls.forEach(c=>c.hidden=false);$('.form-trap',form).hidden=false;error.hidden=true;
   success.hidden=true;form.reset();form.dataset.state='idle';form.elements.namedItem('name').focus();
  });
 });
})();
