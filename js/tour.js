// Four stops from the floor 6 walkthrough. Coordinates are fractions of each photograph.
(()=>{
 const stops=[
  ['01','Lift lobby','Find the wall map.',[.60,.13,.14,.42],'Between the glass doors and the dark sign.','The map hangs beside the lifts.'],
  ['02','Glass corridor','Find the open doorway.',[.44,.15,.30,.72],'Look for the gap in the frosted stripes.','Two clear stripes run across the frosted panels.'],
  ['07','Meeting room','Find the long meeting table.',[0,.49,.74,.23],'Look between the chairs.','The oak wall and pendant lights run parallel to the table.'],
  ['12','Green lounge','Find the green sofa.',[.45,.45,.40,.18],'Look at the far end of the hall.','The lime wall leads you straight to the lounge.']
 ];
 const stage=$('stage'),btn=document.createElement('button'),dlg=document.createElement('dialog');
 btn.id='explore';dlg.id='tour';dlg.setAttribute('aria-labelledby','stopName');
 stage.append(btn);document.body.append(dlg);
 let i=0,solved=false;
 function label(){btn.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 7h5l2-3h6l2 3h5v14H2Z"/><circle cx="12" cy="13" r="4"/></svg> Office hunt <span>'+(S.tourWon?'✓':'F6')+'</span>'}
 function render(){
  solved=false;
  const [id,title,goal,area,hint,detail]=stops[i];
  dlg.innerHTML=`<div class="tourTop"><div><small>FLOOR 6 &nbsp; / &nbsp; STOP ${i+1} OF 4</small><h2 id="stopName">${title}</h2></div><button id="closeTour" aria-label="Close tour">×</button></div>
  <div class="photo"><img draggable="false" src="assets/photo-${id}.jpg" alt="${title}"><button id="spot" aria-label="${goal}" style="left:${area[0]*100}%;top:${area[1]*100}%;width:${area[2]*100}%;height:${area[3]*100}%"></button></div>
  <div class="tourBottom"><div aria-live="polite"><b id="goalText">${goal}</b><p id="guide">${S.tourWon?'Practice round':'Find all four for 120 credits.'}</p></div><button id="hintTour">Hint</button></div>`;
  $('closeTour').onclick=()=>dlg.close();
  const action=$('hintTour'),spot=$('spot');
  dlg.querySelector('img').onclick=()=>{if(!solved)$('guide').textContent='Try again. '+hint};
  action.onclick=()=>{spot.classList.add('hinted');$('guide').textContent=hint;spot.focus()};
  spot.onclick=()=>{
   if(solved)return;
   solved=true;spot.classList.add('found');spot.textContent='✓';
   const last=i===3, award=last&&!S.tourWon;
   if(award){S.tourWon=true;S.cash+=120;save();hud();label()}
   $('goalText').textContent=last?(award?'Tour complete · +120 credits':'Tour complete'):'Found it!';
   $('guide').textContent=detail;
   action.textContent=last?'Done':'Next →';action.focus();
   action.onclick=()=>{if(last){i=0;dlg.close()}else{i++;render();$('closeTour').focus()}};
  };
 }
 btn.onclick=()=>{render();dlg.showModal()};
 document.addEventListener('click',e=>{
   if(e.target.closest('#reset')&&!S.tourWon){i=0;label()}
 });
 label();
})();
