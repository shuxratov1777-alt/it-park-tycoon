// First-person exploration of the supplied sixth-floor photographs.
(()=>{
 const views=[['01','Lift lobby'],['03','Ring lights'],['02','Glass offices'],['08','Meeting suite'],['07','Conference room'],['11','Work area'],['04','East corridor'],['12','Green lounge']];
 const view=document.createElement('div'),toggle=document.createElement('button');
 view.id='officeView';view.hidden=true;toggle.id='viewMode';
 $('cv').after(view);$('stage').append(toggle);
 let index=2;
 view.innerHTML='<div><button aria-label="Previous room">‹</button><span></span><button aria-label="Next room">›</button></div>';
 function paint(){
  const [photo,name]=views[index];
  view.style.backgroundImage='url("assets/photo-'+photo+'.jpg")';
  view.querySelector('span').textContent='F6 · '+name+' · '+(index+1)+'/8';
 }
 view.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{index=(index+(i?1:-1)+views.length)%views.length;paint()});
 function refresh(){
  const show=tab==='story'&&live()&&S.story.ph!=='go'&&S.floor===home();
  toggle.hidden=!show;
  const on=show&&S.photoMode;
  view.hidden=!on;
  document.body.classList.toggle('photomode',!!on);
  toggle.textContent=on?'Tower view':'Office view';
  if(on)paint();
 }
 toggle.onclick=()=>{S.photoMode=!S.photoMode;refresh();save()};
 new MutationObserver(refresh).observe($('tower'),{childList:true});
 refresh();
})();
