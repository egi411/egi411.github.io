jQuery(function($){
 $(document).on('click','[data-wrb-media]',function(){
  const input=document.getElementById(this.dataset.wrbMedia);
  const frame=wp.media({title:'Выберите материал для сайта',button:{text:'Использовать файл'},multiple:false});
  frame.on('select',function(){input.value=frame.state().get('selection').first().toJSON().url;input.dispatchEvent(new Event('change',{bubbles:true}));});
  frame.open();
 });
});
jQuery(function($){
 $(document).on('click','[data-wrb-program-photo]',function(){
  const input=document.getElementById('wrb-program_photos'),stage=Math.min(50,Math.max(1,Number(document.getElementById('wrb-photo-stage').value)||1));
  const frame=wp.media({title:'Фото для этапа '+stage,button:{text:'Добавить в программу'},multiple:false});
  frame.on('select',function(){
   const image=frame.state().get('selection').first().toJSON(),caption=(image.alt||image.title||'Фото маршрута').replace(/[|\r\n]/g,' ');
   const lines=input.value.split(/\r?\n/).filter(line=>line.trim()&&Number(line.split('|')[0].trim())!==stage);lines.push(stage+' | '+image.url+' | '+caption);lines.sort((a,b)=>Number(a.split('|')[0])-Number(b.split('|')[0]));input.value=lines.join('\n');input.dispatchEvent(new Event('change',{bubbles:true}));
  });frame.open();
 });
});
