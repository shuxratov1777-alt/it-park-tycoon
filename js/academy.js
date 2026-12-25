// Training progress is independent of the tycoon economy and story save.
(()=>{
 const dialog=$('academy'),key='itpark-academy-1';
 let state={lang:0,skills:{},days:{},round:0,shift:0,founders:{},history:[]};
 try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
 if(ENGLISH_ONLY)state.lang=0;
 const tr=s=>s.includes('|')?byLang(s.split('|'),state.lang):s;
 const text=(i,n)=>tr(missions[i].text[n]);
 const names=['Madina','Aziz','Laylo','Kamol','Nilufar','Timur','Saida','Malika','Sardor'];
 const labels={
  first:'First Day at IT-Park|IT-Parkdagi ilk kun|Первый день в IT-Park',
  practice:'Practice shift|Mashg‘ulot|Практика',
  work:'Workday|Ish kuni|Рабочий день',
  revise:'Revision|Takrorlash|Повторение',
  daily:'Case of the day|Kun savoli|Задача дня',
  guide:'Department guide|Bo‘limlar katalogi|Справочник отделов',
  home:'Training|Ta’lim|Обучение',
  continue:'Continue|Davom etish|Продолжить',
  back:'Back|Orqaga|Назад',
  help:'Ask a mentor|Ustozdan so‘rash|Спросить наставника',
  firstTry:'Independent first attempts|Mustaqil birinchi urinishlar|Самостоятельно с первой попытки',
  source:'Source · original in Uzbek|Manba · asl matn|Источник · оригинал на узбекском',
  review:'Training material · Nizom approval and translated terms need legal review.|O‘quv materiali · Nizomlarning tasdiqlanganligi va tarjima atamalarini yurist tekshirishi kerak.|Учебный материал. Статус положений и перевод терминов требуют проверки юристом.',
  share:'Share result|Natijani ulashish|Поделиться результатом',
  questions:'Clarify the request|Murojaatni aniqlang|Уточните запрос',
  team:'Choose the lead team|Mas’ul bo‘limni tanlang|Выберите ответственный отдел',
  action:'Explain the next step|Keyingi qadamni tushuntiring|Объясните следующий шаг',
  lost:'Shift failed|Smena muvaffaqiyatsiz tugadi|Смена не пройдена',
  won:'All three founders helped|Uchala asoschiga ham yordam berildi|Все три основателя получили помощь',
  trust:'Trust|Ishonch|Доверие',
  delay:'Days lost|Yo‘qotilgan kunlar|Дни задержки',
  morning:'Morning briefing|Ertalabki yig‘ilish|Утренний инструктаж',
  start:'Start shift|Smenani boshlash|Начать смену',
  why:'Why this team?|Nega shu bo‘lim?|Почему этот отдел?',
  again:'Practise again|Yana mashq qilish|Повторить',
  visit:'Meet the adviser in 3D|3D rejimida maslahatchi bilan uchrashish|Встреча с консультантом в 3D',
  ready:'Handoff complete|Murojaat topshirildi|Запрос передан'
 };
 const l=k=>tr(labels[k]||k);
 const steps=['questions','team','action'];
 const title=()=>l('home');
 const btn=(cmd,label,kind='')=>'<button class="'+kind+'" data-training="'+cmd+'">'+label+'</button>';
 const today=()=>new Date(Date.now()+5*3600000).toISOString().slice(0,10);
 const dayId=()=>Math.floor(Date.parse(today())/86400000);
 const source=i=>'<details><summary>'+l('source')+' · §2.1</summary><p lang="uz">'+missions[i].clause+'</p><small>'+missions[i].file+' · '+missions[i].version+'</small></details>';
 const stat=i=>state.skills[i]??={miss:[0,0,0],count:0,clean:0,last:0};
 let view='home',returnView='home',run,storageError=false;
 function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{storageError=true}
 }
 function update(){
  window.useLocale(state.lang);
  $('learn').textContent=title()+' ↗';
  $('learn').lang=['en','uz','ru','uz-Cyrl'][state.lang];
  dialog.lang=$('learn').lang;
  save()
 }
 function page(content,image='towers.webp',caption=tr('IT-Park · Tashkent|IT-Park · Toshkent|IT-Park · Ташкент')){
  update();
  dialog.innerHTML='<div class="eduCover" style="background-image:linear-gradient(transparent 45%,#071e20dc),url(assets/'+image+')"><strong>'+caption+'</strong></div>'+
   '<div class="eduMain"><div class="eduNav">'+btn('home',title())+
   '<select aria-label="Language / Til / Язык">'+[['English',0],['O‘zbekcha',1],['Ўзбекча',3],['Русский',2]].map(([s,i])=>'<option value="'+i+'" '+(i===state.lang?'selected':'')+'>'+s+'</option>').join('')+'</select>'+btn('close','×')+'</div>'+
   '<div class="eduBody">'+(storageError?'<p>'+tr('Storage unavailable|Saqlash imkonsiz|Сохранение недоступно')+'</p>':'')+content+'<footer>'+l('review')+'</footer></div></div>';
  dialog.querySelector('select').onchange=e=>{state.lang=Number(e.target.value);render()};
  dialog.querySelector('.eduBody').scrollTop=0
 }
 function home(){
  const modes=[
   ['first',tr('15 min|15 daqiqa|15 мин.')+' · '+tr('Meet Madina and follow a request through the tower.|Madina bilan tanishing va murojaat yo‘lini kuzating.|Познакомьтесь с Мадиной и проследите путь обращения.')],
   ['work',tr('In the tower · founders wait in the lobby from 09:00 to 17:00|Binoda · ta’sischilar 09:00 dan 17:00 gacha kutadi|В башне · основатели ждут в холле с 09:00 до 17:00')],
   ['daily',today()+' · '+tr('Tashkent|Toshkent|Ташкент')+' · '+(state.days[today()]?.done?tr('Completed|Yakunlandi|Пройдено'):tr('One shared challenge|Hamma uchun bir vazifa|Общее задание'))],
   ['revise',tr('Revisit decisions that needed help.|Yordam kerak bo‘lgan qarorlarni takrorlang.|Повторите задания, где понадобилась помощь.')],
   ['practice',tr('Three cases at your pace|Uchta vazifa, vaqt cheklanmagan|Три задачи без ограничения времени')],
   ['guide',tr('Duties, referrals and source clauses|Vazifalar, yo‘naltirish va manbalar|Задачи, направления и пункты положений')]
  ];
  page('<h2>'+tr('IT-Park missions|IT-Park vazifalari|Задачи IT-Park')+'</h2>'+
   (state.active?btn('resume',l('continue')+' · '+l(state.active.mode),'primary'):'')+
   modes.map(([mode,info])=>btn(mode,'<b>'+l(mode)+'</b><small>'+info+'</small>','mode')).join('')+
   (state.history.length?'<h3>'+tr('Recent shifts|Oxirgi smenalar|Последние смены')+'</h3>'+state.history.slice(-4).reverse().map(h=>'<p>'+h.date+' · '+l(h.mode)+' · '+h.points+'/'+h.total+(h.result?' · '+l(h.result):'')+'</p>').join(''):''))
 }
 function studyGuide(){
  const heading=tr('37 duties from the Nizom files|Nizomlardan 37 vazifa|37 задач из положений');
  return '<h3>'+heading+'</h3>'+dutySources.map(([file,section,version],index)=>{
   const q=SIT[index+28];
   return '<details><summary>'+q.short+'</summary><article>'+q.niz+'<small>'+file+' · '+version+'</small><small lang="uz">'+section+'</small></article></details>'
  }).join('')
 }
 function guide(){
  page(btn('back',l('back'))+'<h2>'+l('guide')+'</h2>'+studyGuide()+'<h3>'+tr('Six handoff examples|Oltita amaliy misol|Шесть примеров передачи запроса')+'</h3>'+missions.map((m,i)=>{
   const other=(i+1)%3+3*Math.floor(i/3);
   return '<article><b>'+text(i,0)+' · F'+m.floor+'</b><p>'+text(i,1)+'</p><small>'+tr('Ask|So‘rang|Спросите')+'</small>'+text(i,2)+'<p>'+text(i,3)+'</p><small>'+tr('Related referral|Boshqa yo‘nalish|Смежный запрос')+'</small>'+text(other,2)+' → '+text(other,0)+source(i)+'</article>'
  }).join(''),'photo-02.jpg',l('guide'))
 }
 function task(id,v,name,check=''){
  return {id,v,name,check,step:check?1:0,errors:[],help:[],finished:false}
 }
 function begin(mode){
  if(mode==='daily'&&state.days[today()]){
   run=state.days[today()];view=run.done?'result':'case';render();return
  }
  if(mode!=='daily'){
   state.paused??={};
   if(state.active?.mode===mode){resume();return}
   if(state.active)state.paused[state.active.mode]=state.active;
   if(state.paused[mode]){
    state.active=state.paused[mode];delete state.paused[mode];resume();return
   }
  }
  let list=[],seed=mode==='daily'?dayId():state.round++;
  if(mode==='first'){
   list=[task(1,1,5,'before'),task(2,1,6,'before'),task(0,0,0),task(2,0,1),task(1,0,2),task(1,2,0),task(2,2,7,'after'),task(0,2,8,'after')]
  }else if(mode==='daily'){
   list=[task(seed%6,Math.floor(seed/6)%3,seed%names.length)]
  }else if(mode==='revise'){
   const priority=i=>stat(i).miss.reduce((a,b)=>a+b,0)*10-stat(i).last/1000;
   list=missions.map((_,i)=>i).sort((a,b)=>priority(b)-priority(a)).slice(0,3).map((id,k)=>task(id,((stat(id).variant??0)+1)%3,(k+seed+4)%9))
  }else{
   const offset=mode==='work'?state.shift:seed;
   list=[0,1,2].map(k=>task((offset+k*2)%6,(Math.floor(offset/2)+k)%3,(offset+k)%6))
  }
  run={mode,list,seed,date:today(),at:0,hours:8,brief:mode==='work',done:false};
  if(mode==='daily')state.days[run.date]=run;
  else state.active=run;
  view='case';render()
 }
 function resume(){run=state.active;view='case';render()}
 function person(c){
  return state.founders[c.name]??={trust:3,delay:0}
 }
 function clock(){
  return '<p class="hours">'+String(17-run.hours).padStart(2,'0')+':00 / 17:00</p>'+run.list.map((c,k)=>{
   const f=person(c);
   return '<small>'+(c.finished?'✓ ':k===run.at?'▸ ':'')+who(names[c.name])+' · '+l('trust')+' '+f.trust+'/5 · '+l('delay')+' '+f.delay+'</small>'
  }).join('')
 }
 function points(c){
  if(c.guided)return 0;
  return (c.check?[1]:[0,1,2]).filter(k=>!c.help.includes(k)&&!c.errors.some(e=>e.step===k)&&(c.finished||k<c.step)).length
 }
 function casePage(){
  const c=run.list[run.at],i=c.id,work=run.mode==='work',tutorial=run.mode==='first',guided=tutorial&&run.at===2;
  const status='<small>'+l(run.mode)+' · '+(run.at+1)+' / '+run.list.length+'</small>';
  if(run.brief){
   page('<h2>'+l('morning')+' · '+(state.shift+1)+'</h2><article><b>'+text(i,0)+'</b><p>'+text(i,1)+'</p>'+source(i)+'</article>'+
   '<p>'+tr('Each handoff takes 2 hours. A mistake costs 1 extra hour, one day of delay and one trust point. Help all three by 17:00. At zero trust the founder leaves.|Har bir murojaat 2 soat oladi. Xato qo‘shimcha 1 soat, bir kun kechikish va bir ishonch balliga tushadi. Uchalasiga 17:00 gacha yordam bering. Ishonch nolga tushsa, asoschi ketadi.|На передачу обращения уходит 2 часа. Ошибка стоит ещё часа, дня задержки и балла доверия. Помогите всем троим до 17:00. При нулевом доверии основатель уходит.')+'</p>'+clock()+btn('start',l('start'),'primary'),'photo-01.jpg',l('work'));return
  }
  let html=status+(work?clock():'');
  if(guided)c.guided=true;
  if(c.step===0&&!c.check){
   const clues=[
    'Application receipt|Ariza tasdiqnomasi|Подтверждение подачи заявления',
    'List of prospective buyers|Potensial xaridorlar ro‘yxati|Список потенциальных покупателей',
    'Proposed financing terms|Moliyalashtirish shartlari|Предложение о финансировании',
    'Draft programme|Dastur loyihasi|Черновик программы',
    'Sample artwork|Dizayn namunasi|Образец оформления',
    'Press enquiry|OAV so‘rovi|Запрос от СМИ'
   ];
   html+='<small>'+tr('Attachment|Ilova|Вложение')+' · '+tr(clues[i])+'</small>'
  }
  if(tutorial&&run.at===0)html+='<article>'+tr('Start with two short cases. Then learn how to clarify a request, choose a team and agree on a next step. Finish with two new visitors.|Ikki qisqa vazifadan boshlang. So‘ng murojaatni aniqlash, bo‘lim tanlash va keyingi qadamni kelishishni o‘rganing. Yakunda ikki yangi tashrifchini qabul qiling.|Начните с двух коротких задач. Затем научитесь уточнять запрос, выбирать отдел и согласовывать следующий шаг. В конце примите двух новых посетителей.')+'</article>';
  if(c.check)html+='<h3>'+tr(c.check==='before'?'Opening check · route the request|Boshlang‘ich tekshiruv · yo‘naltiring|Входная проверка · выберите отдел':'Final check · a new visitor|Yakuniy tekshiruv · yangi tashrifchi|Итоговая проверка · новый посетитель')+'</h3>';
  if(tutorial&&run.at===5)html+='<p>'+tr('Madina returns. Her application was resolved. What has changed?|Madina qaytdi. Arizasi hal bo‘ldi. Nima o‘zgardi?|Мадина вернулась. Вопрос с заявлением решён. Что изменилось?')+'</p>';
  html+='<h2>'+who(names[c.name])+'</h2><blockquote>'+text(i,4+2*c.v)+'</blockquote>';
  if(c.step>0)html+='<p>'+text(i,5+2*c.v)+'</p>';
  if(c.finished){
   html+='<article><b>'+l('ready')+' · '+text(i,0)+'</b><p>'+text(i,1)+'</p>'+text(i,3)+source(i)+'</article>';
   if(guided)html+=btn('walk',l('visit'),'primary');
   html+=btn('next',l('continue'),guided?'':'primary')
  }else{
   const k=c.step,group=i<3?0:3;
   const note=c.errors.filter(e=>e.step===k).at(-1);
   if(k===2)html+='<small>'+text(i,0)+'</small>';
   html+='<h3>'+l(steps[k])+'</h3>';
   if(note)html+='<div class="wrong">'+tr('Try again. That choice fits a different task.|Yana urinib ko‘ring. Bu javob boshqa vazifaga mos.|Попробуйте ещё раз. Этот вариант относится к другой задаче.')+' '+text(note.id,1)+(work?' · −1 h · −1 '+l('trust'):'')+'</div>';
   if(guided||c.help.includes(k)){
    html+='<article><b>'+tr('Mentor|Ustoz|Наставник')+'</b><p>'+[tr('Find out whether the company has already applied.|Kompaniya ariza berganini aniqlang.|Узнайте, подала ли компания заявление.'),text(i,1),text(i,3)][k]+'</p></article>'
   }
   const start=(Math.floor(run.seed/5)+run.at*5+k*2+c.v)%3;
   for(let n=0;n<3;n++){
    const id=group+(start+n)%3;
    if(!c.errors.some(e=>e.step===k&&e.id===id))html+=btn('answer'+id,text(id,[2,0,3][k]),'choice')
   }
   if(!c.check&&!guided&&run.mode!=='daily')html+=btn('hint',l('help'))+btn('directory',l('guide'))
  }
  page(html,['photo-02.jpg','photo-11.jpg','photo-07.jpg','photo-08.jpg','photo-12.jpg','photo-03.jpg'][i],l(run.mode))
 }
 function answer(id){
  const c=run.list[run.at],k=c.step;
  if(c.finished||run.done)return;
  if(id!==c.id){
   c.errors.push({step:k,id});
   if(run.mode==='work'){
    const f=person(c);
    f.delay++;f.trust--;run.hours--;
    if(f.trust<=0||run.hours<2*(3-run.at)){finish('lost');return}
   }
  }else if(k===2||c.check){
   c.finished=true;
   if(run.mode==='work'){
    run.hours-=2;
    const f=person(c);
    if(!c.errors.length)f.trust=Math.min(5,f.trust+1)
   }
   if(run.mode==='daily'){finish();return}
  }else c.step++;
  render()
 }
 function finish(result=''){
  if(run.done)return;
  run.done=true;run.result=result;
  run.points=0;run.total=0;
  for(const c of run.list){
   if(c.guided)continue;
   run.points+=points(c);run.total+=c.check?1:3;
   if(!c.finished&&!c.errors.length)continue;
   const s=stat(c.id);
   s.count++;s.last=state.history.length+1;s.variant=c.v;
   if(c.finished&&points(c)===(c.check?1:3))s.clean++;
   for(const k of c.check?[1]:[0,1,2]){
    if(c.errors.some(e=>e.step===k)||c.help.includes(k))s.miss[k]++;
    else if(c.finished)s.miss[k]=Math.max(0,s.miss[k]-1)
   }
  }
  if(run.mode==='work'){
   state.shift++;
   if(result==='lost')for(const c of run.list){
    if(!c.finished)person(c).delay++;
    if(person(c).trust===0)person(c).trust=1
   }
  }
  if(run.mode!=='daily')delete state.active;
  state.history.push({mode:run.mode,date:run.date,points:run.points,total:run.total,result});
  state.history=state.history.slice(-40);
  view='result';render()
 }
 function resultPage(){
  let html='<small>'+run.date+' · '+l(run.mode)+'</small><h2>'+l(run.result||'firstTry')+' · '+run.points+'/'+run.total+'</h2>';
  if(run.result)html+=clock();
  if(run.result==='lost')html+='<p>'+tr('The shift closed early. Each pending founder lost another day. A founder who left can return with one trust point.|Smena erta tugadi. Kutayotganlar yana bir kun yo‘qotdi. Ketgan asoschi bir ishonch balli bilan qaytishi mumkin.|Смена завершилась досрочно. Ожидающие потеряли ещё день. Ушедший основатель может вернуться с одним баллом доверия.')+'</p>';
  if(run.mode==='first'){
   const score=type=>run.list.filter(c=>c.check===type).reduce((s,c)=>s+points(c),0);
   html+='<p>'+tr('Opening → final check|Dastlabki → yakuniy tekshiruv|Входная → итоговая проверка')+' · '+score('before')+'/2 → '+score('after')+'/2</p>'
  }
  if(run.mode==='daily')html+=btn('share',l('share'),'primary')+'<div id="shareStatus" role="status"></div>';
  for(const c of run.list){
   if(c.guided){
    html+='<article><b>'+who(names[c.name])+' · '+tr('Guided meeting|Ustoz bilan uchrashuv|Встреча с наставником')+'</b><p>'+text(c.id,1)+'</p></article>';continue
   }
   const missed=steps.filter((_,k)=>c.help.includes(k)||c.errors.some(e=>e.step===k));
   html+='<article><b>'+who(names[c.name])+' · '+text(c.id,0)+'</b><p>'+(!c.finished?tr('Pending|Kutilmoqda|В ожидании'):missed.length?l('again')+' · '+missed.map(l).join(', '):'✓ '+l('ready'))+'</p>'+text(c.id,1)+source(c.id)+'</article>'
  }
  page(html+btn('revise',l('revise'),'primary')+btn('home',title()),'photo-12.jpg',l(run.mode))
 }
 async function share(){
  const message='IT-Park Tycoon · '+l('daily')+' · '+run.date+' · '+run.points+'/3';
  const out=$('shareStatus');
  try{
   if(navigator.share){await navigator.share({text:message});return}
   await navigator.clipboard.writeText(message);
   out.textContent=tr('Copied|Nusxalandi|Скопировано')
  }catch(e){
   if(e.name==='AbortError')return;
   const input=document.createElement('textarea');input.readOnly=true;input.value=message;
   out.replaceChildren(input);input.select()
  }
 }
 function render(){
  if(view==='home')home();
  if(view==='guide')guide();
  if(view==='case')casePage();
  if(view==='result')resultPage()
 }
 dialog.onclick=e=>{
  const cmd=e.target.closest('[data-training]')?.dataset.training;
  if(!cmd)return;
  if(cmd==='close'){dialog.close();return}
  if(cmd==='work'){dialog.close();Day.open();return}
  if(cmd==='home'||cmd==='back'){view=cmd==='back'?returnView:'home';render();return}
  if(cmd==='resume'){resume();return}
  if(cmd==='share'){share();return}
  if(cmd==='guide'||cmd==='directory'){
   if(cmd==='directory')run.list[run.at].help.push(run.list[run.at].step);
   returnView=view;view='guide';render();return
  }
  if(cmd==='walk'){
   const c=run.list[run.at];
   window.trainingVisit({floor:5,room:0,name:text(0,0),message:text(0,1)+' '+text(0,3),
    action:l('continue'),walking:tr('Following your mentor|Ustoz bilan yo‘lda|Идём за наставником'),fallback:tr('Return to training|Ta’limga qaytish|Вернуться к обучению'),
    done:()=>{c.visited=true;render()}});return
  }
  if(cmd.startsWith('answer')){answer(Number(cmd.slice(6)));return}
  if(cmd==='start')run.brief=false;
  else if(cmd==='hint')run.list[run.at].help.push(run.list[run.at].step);
  else if(cmd==='next'){
   if(run.at+1===run.list.length){finish(run.mode==='work'?'won':'');return}
   run.at++
  }else{begin(cmd);return}
  render()
 };
 window.changeTrainingLanguage=lang=>{state.lang=lang;update()};
 $('learn').onclick=()=>{view='home';dialog.showModal();render()};
 update()
})();
