// Language switch: header, story, and the panels of the office and the campus.
(()=>{
 let lang=0;
 const main=$('gameLanguage');
 const labels=[
  ['tstory','Story','Hikoya','История'],['tday','Day','Kun','День'],['tbuild','Build','Qurilish','Стройка'],['parkBtn','Campus','Kampus','Кампус'],['walkStart','Walk in 3D ↗','3D sayr ↗','Прогулка 3D ↗']
 ];
 const stats=[['credits','kredit','кредитов'],['a day','kuniga','в день'],['reputation','obro‘','репутация'],['Day ','Kun ','День ']];
 window.useLocale=value=>{
  if(value===lang)return;
  lang=value;Words.use(value);window.changeInterface(value);
  main.value=String(lang);
  document.documentElement.lang=['en','uz','ru','uz-Cyrl'][lang];
  for(const [id,...words] of labels)$(id).textContent=byLang(words);
  document.querySelectorAll('.stat').forEach((el,k)=>{[...el.childNodes].find(n=>n.nodeType===3).textContent=byLang(stats[k])});
  document.querySelector('#speed button').textContent=tl('Pause');
  $('tower').dataset.label=byLang(['FLOOR','QAVAT','ЭТАЖ']);Park.badge();
  document.dispatchEvent(new Event('language'));
  if(typeof S!=='undefined'&&S?.story){panel();hud()}
 };
 main.onchange=()=>window.changeTrainingLanguage(+main.value)
})();

const interfacePhrases="Office hunt|Fotoqidiruv|Фотопоиск\nOffice view|Ofis|Офис\nTower view|Bino|Башня\nCampus|Kampus|Кампус\nNext day|Keyingi kun|Следующий день\nOverview|Umumiy ko‘rinish|Обзор\nCampus overview|Kampus xaritasi|Карта кампуса\nChoose a building on the map or visit a team below. Campus decisions use the same budget as the tower.|Xaritadan bino yoki quyidan jamoani tanlang. Kampus va bino budjeti umumiy.|Выберите здание на карте или команду в списке. У кампуса и башни общий бюджет.\nFounder desk|Asoschilar qabuli|Приём основателей\nTeam|Jamoa|Команда\nEvents|Tadbirlar|Мероприятия\nExpansion|Kengayish|Расширение\nOffices|Ofislar|Офисы\nPlaza|Maydon|Площадь\nGarden plaza|Bog‘|Сквер\nCareer & journal|Karyera va kundalik|Карьера и журнал\nCareer path|Karyera|Карьера\nCampus journal|Kampus kundaligi|Журнал кампуса\nReturn to the tower|Binoga qaytish|Вернуться в башню\nRecruit, train and promote specialists|Mutaxassislarni yollang, o‘qiting va lavozimini oshiring|Нанимайте, обучайте и повышайте специалистов\nCompetitions, hackathons and investors|Tanlovlar, xakatonlar va investorlar|Конкурсы, хакатоны и инвесторы\nMentoring and staff breaks|Ustozlik va dam olish|Наставничество и отдых\nStart as an intern|Amaliyotdan boshlang|Начните со стажировки\nVisitors|Tashrifchilar|Посетители\nready|tayyor|готово\nvisitors|tashrifchi|посетителей\npartnerships|hamkorlik|партнёрств\nhired|ishga olingan|нанято\nheld|o‘tkazildi|проведено\noffices|ofis|офисов\ncompanies recruited|kompaniya jalb qilindi|привлечённых компаний\nIntern|Amaliyotchi|Стажёр\nAdviser|Maslahatchi|Консультант\nDirector|Direktor|Директор\nMentor|Ustoz|Наставник\nProducer|Prodyuser|Продюсер\nTrade adviser|Savdo maslahatchisi|Торговый консультант\nConference pavilion|Anjumanlar zali|Конференц-зал\nHost a team picnic|Jamoaviy piknik|Пикник с командой\nHold an open mentoring hour|Ochiq maslahat soati|Час открытых консультаций\nVisit the learning centre|O‘quv markaziga boring|Посетить учебный центр\nMeet visitors|Tashrifchilar bilan uchrashish|Встреча с посетителями\nCampus map|Kampus xaritasi|Карта кампуса\nDirectory|Ma’lumotnoma|Справочник\nExit 3D|Chiqish|Выйти\nWalking · Stop|Yurish · To‘xtash|Идём · Стоп\nSelect floor|Qavatni tanlang|Выберите этаж\nEnter lift|Liftga kirish|Войти в лифт\nElevators · all floors|Liftlar · barcha qavatlar|Лифты · все этажи\nPeople nearby|Yaqindagi odamlar|Люди рядом\nRooms|Xonalar|Кабинеты\nLift lobby|Lift oldi|Лифтовый холл\nGlass corridor|Oynavand yo‘lak|Стеклянный коридор\nGreen lounge|Yashil dam olish zonasi|Зелёная зона отдыха\nMeeting room|Uchrashuv xonasi|Переговорная\nWest corridor|G‘arbiy yo‘lak|Западный коридор\nEast corridor|Sharqiy yo‘lak|Восточный коридор\nElevator|Lift|Лифт\nTalk to|Suhbat:|Разговор:\nMeet|Uchrashuv|Встреча\nMove|Yurish|Ходьба\nDrag|Surish|Перетащить\nLook|Qarash|Обзор\nChoose a destination to walk there. Move to take over.|Manzilni tanlang. O‘zingiz yurish uchun harakatni boshlang.|Выберите пункт назначения. Начните движение для ручного управления.\nNo returning visitors yet. Complete cases from chapters 1–4, then advance the day.|Hozircha hech kim qaytmadi. 1–4-boblardagi vazifalarni bajarib, keyingi kunga o‘ting.|Пока никто не вернулся. Выполните задания глав 1–4 и перейдите к следующему дню.\nStory|Hikoya|История\nBuild|Qurilish|Стройка\nResident Affairs|Rezidentlar bilan ishlash|Работа с резидентами\nDirector of Resident Affairs|Rezidentlar bilan ishlash boshqarmasi boshlig‘i|Руководитель по работе с резидентами\nHR Department|Kadrlar bo‘limi|Отдел кадров\nRegional Department|Hududlar bo‘limi|Региональный отдел\nLegal Department|Yuridik bo‘lim|Юридический отдел\nCompliance|Komplayens|Комплаенс\nInfrastructure|Infratuzilma|Инфраструктура\nAnalytics|Tahlil|Аналитика\nAccounting & Finance|Buxgalteriya va moliya|Бухгалтерия и финансы\nKitchen|Oshxona|Кухня\nExport|Eksport|Экспорт\nProjects|Loyihalar|Проекты\nOpen floor|Qavatni ochish|Открыть этаж\nNext: floor|Keyingi qavat|Следующий этаж\nRooms on floor|Qavatdagi xonalar|Кабинеты на этаже\nFree room|Bo‘sh xona|Свободная комната\nempty room|bo‘sh xona|свободная комната\nWhat will you open here?|Bu yerda nima ochasiz?|Что здесь открыть?\nCredits|Kreditlar|Кредиты\nReputation|Obro‘|Репутация\nOpen for|Ochish|Открыть за\nUpgrade for|Yangilash|Улучшить за\ncredits|kredit|кредитов\nreputation|obro‘|репутация\nFloor|Qavat|Этаж\nlevel|daraja|уровень\nlocked|yopiq|закрыт\nopen|ochiq|открыто\nof|/|из\nDay|Kun|День\ndays|kun|дн.\nday|kun|день\nTakes|Muddat|Срок\nProjects go 10% faster, some reputation|Loyihalar 10% tezlashadi, obro‘ oshadi|Проекты на 10% быстрее, растёт репутация\nStartup team|Startap jamoasi|Команда стартапа\nTraining lab|O‘quv laboratoriyasi|Учебная лаборатория\nResident office|Rezident ofisi|Офис резидента\nEvent hall|Tadbirlar zali|Зал мероприятий\nAbout this game|O‘yin haqida|Об игре\nStart again|Qayta boshlash|Начать сначала\nWin a new resident|Yangi rezident jalb qilish|Привлечение резидента\nStartup demo day|Startap taqdimot kuni|День презентаций стартапов\nExport mission|Eksport missiyasi|Экспортная миссия\nHackathon|Xakaton|Хакатон\nInvestor meeting|Investor bilan uchrashuv|Встреча с инвестором\nOpen a regional IT centre|Hududiy IT markaz ochish|Открытие ИТ-центра в регионе\nIT course launch|IT kursini boshlash|Запуск ИТ-курса\nBring in a foreign company|Xorijiy kompaniya jalb qilish|Привлечение иностранной компании\nIT job fair|IT vakansiyalari yarmarkasi|Ярмарка ИТ-вакансий\nFind the wall map.|Devordagi xaritani toping.|Найдите настенную карту.\nFind the open doorway.|Ochiq eshikni toping.|Найдите открытый проём.\nFind the long meeting table.|Uzun stolni toping.|Найдите длинный стол.\nFind the green sofa.|Yashil divanni toping.|Найдите зелёный диван.";

// Localize controls generated by the office and management panels.
(()=>{
 const phrases=(CAMPUS_ROWS+'\n'+interfacePhrases).split('\n').map(line=>line.split('|')).sort((a,b)=>b[0].length-a[0].length);
 const translations=new Map(phrases.map(row=>[row[0],row]));
 const escapePattern=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const pattern=new RegExp('(?<![a-zA-Z])(?:'+phrases.map(row=>escapePattern(row[0])).join('|')+')(?![a-zA-Z])','g');
 const originals=new WeakMap();
 const areas=['build','tower','tour','explore','viewMode','officeView','campus','walkTop','walkHelp','use3','walkPanel'];
 let language=0;
 function translate(node){
  const entry=originals.get(node);
  const original=entry&&entry.last===node.data?entry.original:node.data;
  if(!original.trim())return;
  const result=language?original.replace(pattern,match=>byLang(translations.get(match),language)):original;
  if(node.data!==result)node.data=result;
  originals.set(node,{original,last:result})
 }
 function localize(root){
  if(!root||root.closest?.('.lesson'))return;
  if(root.nodeType===3){translate(root);return}
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  while(walker.nextNode())translate(walker.currentNode)
 }
 const observer=new MutationObserver(records=>{
  if(!language)return;
  for(const record of records){
   if(record.target.closest?.('.lesson'))continue;
   for(const node of record.addedNodes)localize(node)
  }
 });
 const roots=areas.map($).filter(Boolean);
 for(const el of roots)observer.observe(el,{subtree:true,childList:true});
 window.inWords=t=>language?t.replace(pattern,m=>byLang(translations.get(m),language)):t;
 window.changeInterface=value=>{
  language=value;
  for(const el of roots)localize(el)
 }
})();
