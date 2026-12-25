// ---- LANGUAGES: 0 English, 1 Uzbek (Latin), 2 Russian, 3 Uzbek (Cyrillic). One story code works for all of them.
// Uzbek Cyrillic is not written by hand: cyr() makes it from the Latin text. Wrong word? Add it to CYR_WORDS.
// tl('English text {0}', value) gives the text in the chosen language. Words.use(1) puts the Uzbek stories into SIT, FEEL, STEPS and the rest.
let LANG = 0;
// English only for now (asked on 25 December 2026). The other languages stay in the code: set this to false to bring them back.
const ENGLISH_ONLY = true;
if (ENGLISH_ONLY) document.documentElement.classList.add('english-only');
// words that do not follow the letter rules; a word on the left also works with endings
const CYR_WORDS = {
  konsepsiya: 'концепция', litsenziya: 'лицензия', korrupsiya: 'коррупция', direksiya: 'дирекция', kvitansiya: 'квитанция', funksiya: 'функция', aksiya: 'акция', konferensiya: 'конференция',
  potensial: 'потенциал', karyera: 'карьера', kuryer: 'курьер', budjet: 'бюджет', intervyu: 'интервью', kompyuter: 'компьютер', multimedia: 'мультимедиа', fakultet: 'факультет', obyekt: 'объект', subyekt: 'субъект',
  elena: 'елена', max: 'макс', nadia: 'надя', sofia: 'софия', maya: 'майя', pinfl: 'пинфл',
};
// a soft sign only at the end of the word: апрель, but апрелдан
const CYR_SOFT = { yanvar: 'январ', fevral: 'феврал', aprel: 'апрел', iyun: 'июн', iyul: 'июл', sentabr: 'сентябр', oktabr: 'октябр', noyabr: 'ноябр', dekabr: 'декабр', panel: 'панел', festival: 'фестивал', model: 'модел', nol: 'нол', rol: 'рол', kalendar: 'календар' };
// names, addresses and keys that stay in Latin letters
const CYR_KEEP = /<[^>]*>|&\w+;|\{\d\}|[\w.-]+\.uz(?:\/[\w-]+)*|Softlanding|Global Growth|Local to Global|Zero Risk|Digital Startups|One Stop Shop|StartupBase|Ventures|Capital|Python|IT-Park Tycoon|WASD|Esc|3D|BPO|FAQ|XP|PR(?![a-z])|IT(?!-Park)(?![A-Za-z])|\bF\d+|\b[EM](?![\w‘’])/g;
const CYR_2 = { 'o‘': 'ў', 'g‘': 'ғ', sh: 'ш', ch: 'ч', ya: 'я', yo: 'ё', yu: 'ю', ye: 'е', ts: 'тс' },
  CYR_1 = { a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з', '’': 'ъ' };
const cyrDone = new Map();
function cyr(text) {
  if (typeof text !== 'string') return text;
  if (cyrDone.has(text)) return cyrDone.get(text);
  const like = (from, to) => (from === from.toUpperCase() && from.length > 1 ? to.toUpperCase() : from[0] !== from[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to);
  const letters = (w) =>
    w
      .replace(/tsiya/gi, (m) => like(m, 'ция'))
      .replace(/(^|[aiouAIOU])e/g, '$1э')
      .replace(/(^|[aiouAIOU])E/g, '$1Э')
      .replace(/[OoGg]‘|[Ss][Hh]|[Cc][Hh]|[Yy]o(?!‘)|[Yy]O(?!‘)|[Yy][AaUuEe]/g, (m) => like(m, CYR_2[m.toLowerCase()]))
      .replace(/[A-Za-z’]/g, (m) => { const r = CYR_1[m.toLowerCase()] || m; return m === m.toLowerCase() ? r : r.toUpperCase(); });
  const word = (w) => {
    const low = w.toLowerCase();
    for (const k in CYR_WORDS) if (low.startsWith(k)) return like(w.slice(0, k.length), CYR_WORDS[k]) + letters('b' + w.slice(k.length)).slice(1);
    for (const k in CYR_SOFT) if (low.startsWith(k) && (low === k || /^(ga|da|dan|ni|ning|gacha|i|im|dagi|lar)/.test(low.slice(k.length)))) return like(w.slice(0, k.length), CYR_SOFT[k]) + (low === k ? 'ь' : letters('b' + w.slice(k.length)).slice(1));
    return letters(w);
  };
  const plain = (t) => t.replace(/IT-Park(?=([a-z]*))/g, 'АйТи-парк').replace(/[A-Za-z][A-Za-z‘’]*/g, word);
  let out = '', at = 0;
  for (const m of text.matchAll(CYR_KEEP)) {
    out += plain(text.slice(at, m.index)) + m[0];
    at = m.index + m[0].length;
  }
  out += plain(text.slice(at));
  cyrDone.set(text, out);
  return out;
}
// one text out of [English, Uzbek, Russian]
const byLang = (row, l = LANG) => (l === 3 ? cyr(row[1]) : row[l]);
const UI_ROWS = `Choose a next step|Keyingi qadamni tanlang|Выберите следующий шаг
Interview {0}|{0} bilan suhbat|Вопросы: {0}
Chapters|Boblar|Главы
All chapters|Barcha boblar|Все главы
Step {0} of 3|3 qadamdan {0}-qadam|Шаг {0} из 3
{0} of 3 stars|3 yulduzdan {0} tasi|{0} из 3 звёзд
credits|kredit|кредитов
reputation|obro‘|репутация
Your own advice, no division|O‘z maslahatingiz, bo‘limsiz|Ваш совет, без отдела
Guest meeting|Mehmon bilan uchrashuv|Встреча с гостем
{0}, floor {1}|{0}, {1}-qavat|{0}, этаж {1}
Floor {0}|{0}-qavat|Этаж {0}
The question|Savol|Вопрос
Did not work|Yordam bermadi|Не помогло
Floor {0}, sent us on|{0}-qavat, boshqa bo‘limga yo‘naltirdi|Этаж {0}, направили дальше
Trying your advice|Maslahatingizni sinayapmiz|Пробуем ваш совет
Floor {0}, on the way|{0}-qavat, yo‘ldamiz|Этаж {0}, идём
Floor {0}, step {1} of 3|{0}-qavat, 3 qadamdan {1}-qadam|Этаж {0}, шаг {1} из 3
Floor {0}, last check|{0}-qavat, so‘nggi tekshiruv|Этаж {0}, последняя проверка
Floor {0}, helped|{0}-qavat, yordam berdi|Этаж {0}, помогли
Floor {0}, next stop|{0}-qavat, keyingi bekat|Этаж {0}, следующая остановка
Solved|Hal bo‘ldi|Решено
We stay together until this point|Shu yergacha birga boramiz|До этого места идём вместе
Read the full text on lex.uz|To‘liq matnni lex.uz da o‘qing|Полный текст на lex.uz
Open the source|Manbani ochish|Открыть источник
IT-Park regulation (nizom)|IT-Park nizomi|Положение IT-Park
Why this division?|Nega aynan shu bo‘lim?|Почему этот отдел?
You tried this|Buni sinab ko‘rdingiz|Уже пробовали
{0} of {1} stars, play again|{1} yulduzdan {0} tasi, qayta o‘ynash|{0} из {1} звёзд, сыграть ещё раз
{0} of {1} stars so far|Hozircha {1} yulduzdan {0} tasi|Пока {0} из {1} звёзд
{0} cases|{0} ta savol|Вопросов: {0}
{0} complete|{0} yakunlandi|{0} пройдена
Start chapter {0}: {1}|{0}-bobni boshlash: {1}|Начать главу {0}: {1}
Build the park first|Avval parkni quramiz|Сначала построить парк
Build the park|Parkni qurish|Строить парк
Back to {0}|Qaytish: {0}|Назад: {0}
{0} is on floor {1}. Go there|{0} {1}-qavatda. O‘sha yerga borish|{0}: этаж {1}. Перейти туда
Fictional cases based on IT-Park materials. This is not legal advice.|IT-Park materiallari asosidagi o‘ylab topilgan voqealar. Bu yuridik maslahat emas.|Вымышленные истории по материалам IT-Park. Это не юридическая консультация.
Skip the walk|Yurishni o‘tkazib yuborish|Пропустить дорогу
One answer is left|Bitta javob qoldi|Остался один ответ
Let us try another way|Boshqa yo‘lni sinab ko‘ramiz|Попробуем по-другому
floor|qavat|этаж
Next stop|Keyingi bekat|Следующая остановка
Go there with {0}|{0} bilan birga borish|Идти туда вместе: {0}
{0} explains what to do|{0} nima qilishni tushuntiradi|{0}: что нужно сделать
I understand, go on|Tushundim, davom etamiz|Понятно, дальше
Quick check before {0} goes|{0} ketishidan oldin tezkor savol|Короткая проверка на прощание: {0}
Not quite.|Unchalik emas.|Не совсем.
The three steps|Uch qadam|Три шага
Quick check|Tezkor savol|Проверка
{0} opened|{0} ochildi|Открыто: {0}
Fastest way next time:|Keyingi safar eng tez yo‘l:|Самый быстрый путь:
What we did|Nima qildik|Что мы сделали
What the rules say|Qoidalarda nima deyilgan|Что говорят правила
Next person|Keyingi mehmon|Следующий посетитель
Finish the chapter|Bobni yakunlash|Завершить главу
Some time later|Biroz vaqt o‘tgach|Некоторое время спустя
Case closed|Masala hal bo‘ldi|Вопрос решён
Yes, we can help you|Ha, yordam bera olamiz|Да, мы вам поможем
This is not ours, but I know who can help|Bu bizda emas, lekin kim yordam berishini bilaman|Это не к нам, но я знаю, кто поможет
To floor {0}|{0}-qavatga|На этаж {0}
{0} is open|{0} ochildi|Открыто: {0}
{0} is now level {1}|{0} endi {1}-daraja|{0}: теперь уровень {1}
Floor {0} is yours|{0}-qavat endi sizniki|Этаж {0} теперь ваш
{0} done: +{1} credits|{0} tayyor: +{1} kredit|{0}, готово: +{1} кредитов
Every room is running. You built the whole park!|Barcha xonalar ishlayapti. Butun parkni qurdingiz!|Все комнаты работают. Вы построили весь парк!
Free room|Bo‘sh xona|Свободная комната
Available|Bo‘sh|Свободно
Start again|Qayta boshlash|Начать сначала
Tap again to erase progress|O‘chirish uchun yana bosing|Нажмите ещё раз, чтобы стереть всё
Campus|Kampus|Кампус
Contact unlocked · View network|Yangi tanish · Tarmoqni ko‘rish|Новый контакт · Открыть сеть
View outcome|Natijani ko‘rish|Посмотреть итог
Returns on day {0}|{0}-kuni qaytadi|Вернётся в день {0}
Ready to meet|Uchrashuvga tayyor|Готов к встрече
A visitor is back. Open Campus to meet them.|Mehmon qaytdi. U bilan uchrashish uchun Kampusni oching.|Посетитель вернулся. Откройте «Кампус», чтобы встретиться.
Can we bring in {0} or should we look for funding?|Bizga yangi odam kerak: {0}. Yollaymizmi yoki investor izlaymizmi?|Нам нужен новый человек: {0}. Нанять или искать инвестора?
Meet {0} in chapter {1} to unlock {2}.|«{2}» loyihasini ochish uchun {1}-bobda {0} bilan uchrashing.|Чтобы открыть проект «{2}», встретьтесь в главе {1}: {0}.
Floor {0} directory|{0}-qavat ma’lumotnomasi|Справочник, этаж {0}
Meet {0} here: {1}|{0} bilan uchrashuv joyi: {1}|Встреча: {0}. {1}
You are on floor {0}.|Siz {0}-qavatdasiz.|Вы на этаже {0}.
Work day {0}|{0}-ish kuni|Рабочий день {0}
Who goes first?|Birinchi kim kiradi?|Кто пойдёт первым?
The lobby is empty|Kutish zalida hech kim yo‘q|В холле никого нет
Founders wait on floor 5. Every door and every step takes time. Help them before they lose patience.|Ta’sischilar 5-qavatda kutmoqda. Har bir eshik va har bir qadam vaqt oladi. Sabri tugamasdan yordam bering.|Основатели ждут на 5-м этаже. Каждая дверь и каждый шаг занимают время. Помогите им, пока хватает терпения.
Can wait {0} more minutes|Yana {0} daqiqa kuta oladi|Подождёт ещё {0} мин.
Next founder at {0}|Keyingi ta’sischi soat {0} da|Следующий основатель в {0}
Wait until {0}|Soat {0} gacha kutish|Подождать до {0}
Close the day now|Kunni hozir yakunlash|Закончить день сейчас
Click again to close the day|Kunni yakunlash uchun yana bosing|Нажмите ещё раз, чтобы закончить день
{0} left. The wait was too long.|{0} ketib qoldi. Juda uzoq kutdi.|{0}: уход, ждать пришлось слишком долго.
{0} of {1} founders helped|{1} ta’sischidan {0} tasiga yordam berildi|Помогли: {0} из {1}
Solved at the first door|Birinchi eshikdayoq hal bo‘ldi|Решено с первой двери
Solved, after another door|Hal bo‘ldi, boshqa eshikdan keyin|Решено, но не с первой двери
Left at {0}, comes back tomorrow|Soat {0} da ketdi, ertaga qaytadi|Уход в {0}, вернётся завтра
No time today, comes back tomorrow|Bugun ulgurilmadi, ertaga qaytadi|Сегодня не успели, вернётся завтра
Start work day {0}|{0}-ish kunini boshlash|Начать рабочий день {0}
Back to the story|Hikoyaga qaytish|Вернуться к истории
{0} of {1} cases are solved here.|{1} ta savoldan {0} tasi shu yerda hal bo‘ladi.|Здесь решают {0} из {1} вопросов.
The steps take {0} minutes.|Qadamlar {0} daqiqa oladi.|Шаги занимают {0} мин.
Level {0}: {1} minutes.|{0}-daraja: {1} daqiqa.|Уровень {0}: {1} мин.
Level {0}: {1}.|{0}-daraja: {1}.|Уровень {0}: {1}.
On a work day|Ish kunida|В рабочий день
Founders wait {0} minutes longer.|Ta’sischilar {0} daqiqa ko‘proq kutadi.|Основатели ждут на {0} мин. дольше.
Each question takes {0} min less.|Har bir savol {0} daqiqa kam oladi.|Каждый вопрос занимает на {0} мин. меньше.
A wrong door costs {0} minutes less.|Noto‘g‘ri eshik {0} daqiqa kam oladi.|Неверная дверь отнимает на {0} мин. меньше.
The steps take {0} minutes less in every division.|Har bir bo‘limda qadamlar {0} daqiqa kam oladi.|Шаги в каждом отделе короче на {0} мин.
+{0} credits for each founder you help.|Har bir yordam olgan ta’sischi uchun +{0} kredit.|+{0} кредитов за каждого, кому вы помогли.
+{0} reputation when the first door is right.|Birinchi eshik to‘g‘ri bo‘lsa, +{0} obro‘.|+{0} репутации, если первая дверь верная.
We waited too long.|Juda uzoq kutdik.|Мы ждали слишком долго.
We went to the wrong door first.|Avval noto‘g‘ri eshikka bordik.|Сначала мы пошли не в ту дверь.
{0} works too slowly.|{0} juda sekin ishlaydi.|{0}: работа идёт слишком медленно.
What founders said|Ta’sischilar nima dedi|Что сказали основатели
Founders: {0}|Ta’sischilar: {0}|Основателей: {0}
{0} minutes lost|{0} daqiqa yo‘qoldi|потеряно {0} мин.
Open floor {0} first|Avval {0}-qavatni oching|Сначала откройте этаж {0}
Improve {0}|Yaxshilash: {0}|Улучшить: {0}
Open {0}|Ochish: {0}|Открыть: {0}
Open {0} rooms on floor {1}|{1}-qavatda {0} ta xona oching|Откройте комнаты на этаже {1}: {0}
Help {0} founders on work days|Ish kunlarida {0} ta’sischiga yordam bering|Помогите основателям в рабочие дни: {0}
Help everybody on one work day|Bir ish kunida hammaga yordam bering|Помогите всем за один рабочий день
Bring {0} rooms on floor {1} to level 2|{1}-qavatda {0} ta xonani 2-darajaga ko‘taring|Поднимите комнаты этажа {1} до уровня 2: {0}
Solve {0} different cases on floor {1}|{1}-qavatda {0} xil savolni hal qiling|Решите разные вопросы на этаже {1}: {0}
Finish {0} projects|{0} ta loyihani tugating|Завершите проекты: {0}
Earn {0} credits a day|Kuniga {0} kredit toping|Зарабатывайте {0} кредитов в день
Hold {0} events on the campus|Kampusda {0} ta tadbir o‘tkazing|Проведите мероприятия в кампусе: {0}
Help everybody on a day with {0} founders|{0} ta’sischi kelgan kuni hammaga yordam bering|Помогите всем в день, когда пришли {0} основателей
New star for floor {0}: +{1} credits|{0}-qavatga yangi yulduz: +{1} kredit|Новая звезда этажа {0}: +{1} кредитов
Stars of floor {0}|{0}-qavat yulduzlari|Звёзды этажа {0}
Next: floor {0}|Keyingi: {0}-qavat|Дальше: этаж {0}
Stars|Yulduzlar|Звёзды
Credits|Kreditlar|Кредиты
Open floor {0}|{0}-qavatni ochish|Открыть этаж {0}
The whole park is running|Butun park ishlayapti|Весь парк работает
All floors are open|Barcha qavatlar ochiq|Все этажи открыты
You filled every room.|Barcha xonalarni to‘ldirdingiz.|Вы заполнили все комнаты.
Fill every room to finish.|Yakunlash uchun barcha xonalarni to‘ldiring.|Заполните все комнаты, чтобы закончить.
It needs {0} credits and {1} stars.|{0} kredit va {1} yulduz kerak.|Нужно: {0} кредитов, звёзд: {1}.
Back to work day {0}|{0}-ish kuniga qaytish|Вернуться в рабочий день {0}
Level {0} division: +{1}%|{0}-darajali bo‘lim: +{1}%|Отдел уровня {0}: +{1}%
Steps: {0} min|Qadamlar: {0} daqiqa|Шаги: {0} мин.
Everybody helped|Hammaga yordam berildi|Помогли всем
Income of the tower|Bino daromadi|Доход башни
Next star, floor {0}|Keyingi yulduz, {0}-qavat|Следующая звезда, этаж {0}
All founders of this day|Shu kungi barcha ta’sischilar|Все основатели этого дня
I can wait a little.|Biroz kuta olaman.|Я могу немного подождать.
What a tall tower!|Qanday baland bino!|Какая высокая башня!
The tea here is good.|Choyi yaxshi ekan.|Чай здесь хороший.
I hope they can help me.|Yordam berishadi degan umiddaman.|Надеюсь, мне помогут.
How much longer will it take?|Yana qancha kutaman?|Сколько ещё ждать?
I have another meeting soon.|Tez orada yana uchrashuvim bor.|У меня скоро другая встреча.
There is nowhere to sit.|O‘tirishga joy yo‘q ekan.|Здесь негде сесть.
Is it my turn now?|Endi navbat menikimi?|Теперь моя очередь?
A cup of tea would help.|Bir piyola choy bo‘lsa edi.|Сейчас бы чашку чая.
I have waited too long!|Juda uzoq kutdim!|Я жду слишком долго!
I am leaving soon!|Hozir ketaman!|Сейчас уйду!
We need a kitchen in the tower.|Binoga oshxona kerak.|Башне нужна кухня.
{0} needs a bigger team.|{0}: ko‘proq odam kerak.|{0}: нужно больше людей.
I would like a place to rest.|Dam oladigan joy bo‘lsa edi.|Хорошо бы место для отдыха.
For the next star: {0}|Keyingi yulduz uchun: {0}|До следующей звезды: {0}
A training lab would make us faster.|O‘quv laboratoriyasi bizni tezlashtirardi.|С учебной лабораторией мы работали бы быстрее.
Our project is going well: {0}|Loyihamiz yaxshi ketyapti: {0}|Проект идёт хорошо: {0}
We have time for a new project.|Yangi loyihaga vaqtimiz bor.|У нас есть время на новый проект.
Everybody talks about IT-Park.|Hamma IT-Park haqida gapiryapti.|Все говорят об IT-Park.
Founders ask for this|Ta’sischilar shuni so‘rayapti|Об этом просят основатели
Your rooms today|Xonalaringiz bugun|Ваши комнаты сегодня
Patience +{0} min|Sabr +{0} daqiqa|Терпение +{0} мин.
Question {0} min|Savol {0} daqiqa|Вопрос {0} мин.
Wrong door {0} min|Noto‘g‘ri eshik {0} daqiqa|Неверная дверь {0} мин.
{0} credits for each founder|har bir ta’sischi uchun {0} kredit|{0} кредитов за основателя
Back to the lobby|Kutish zaliga qaytish|Вернуться в холл
Sound on|Ovoz yoqilgan|Звук включён
Sound off|Ovoz o‘chirilgan|Звук выключен
Pause|Pauza|Пауза
Resident Affairs|Rezidentlar bilan ishlash bo‘limi|Отдел по работе с резидентами
Director of Resident Affairs|Rezidentlar bilan ishlash direktori|Директор по работе с резидентами
Regional Department|Hududlar bo‘limi|Региональный отдел
Regional Development Director|Hududiy rivojlanish direktori|Директор по региональному развитию
International Cooperation Advisor|Xalqaro hamkorlik maslahatchisi|Советник по международному сотрудничеству
Compliance|Komplayens|Комплаенс
Meeting room|Muzokara xonasi|Переговорная
HR Department|Kadrlar bo‘limi|Отдел кадров
World Bank|Jahon banki|Всемирный банк
Infrastructure|Infratuzilma|Инфраструктура
Construction Director|Qurilish direktori|Директор по строительству
CEO|Bosh direktor|Генеральный директор
Executive Office|Rahbariyat ofisi|Офис руководства
Executive meeting room|Rahbariyat muzokara xonasi|Переговорная руководства
Ijro Intizom|Ijro intizomi|Исполнительская дисциплина
Accounting & Finance|Buxgalteriya va moliya|Бухгалтерия и финансы
Green lounge|Yashil dam olish zonasi|Зелёная зона отдыха
Legal Department|Yuridik bo‘lim|Юридический отдел
Analytics|Tahlil bo‘limi|Аналитика
Softlanding|Softlanding|Softlanding
Export|Eksport|Экспорт
Kitchen|Oshxona|Кухня
Director of Export Development|Eksportni rivojlantirish direktori|Директор по развитию экспорта
Regional Export Advisor|Hududiy eksport maslahatchisi|Советник по региональному экспорту
Digitalization & Information Security|Raqamlashtirish va axborot xavfsizligi|Цифровизация и информационная безопасность
Digitalization Director|Raqamlashtirish direktori|Директор по цифровизации
Executive Director|Ijrochi direktor|Исполнительный директор
International relations|Xalqaro aloqalar|Международный отдел
Marketing|Marketing|Маркетинг
PR Department|PR bo‘limi|Отдел PR
Multimedia|Multimedia|Мультимедиа
Events|Tadbirlar bo‘limi|Отдел мероприятий
Director of Inclusive Development|Inklyuziv rivojlanish direktori|Директор по инклюзивному развитию
Inklyuziya|Inklyuziya|Инклюзия
Director of Strategic Development|Strategik rivojlanish direktori|Директор по стратегическому развитию
Strategic|Strategiya bo‘limi|Отдел стратегии
Government Relations & Localization|Davlat idoralari bilan aloqalar va lokalizatsiya|Связи с госорганами и локализация
Director of Government Relations & Localization|Davlat idoralari bilan aloqalar va lokalizatsiya direktori|Директор по связям с госорганами и локализации
Director of Startup Ecosystem Development|Startap ekotizimini rivojlantirish direktori|Директор по развитию экосистемы стартапов
Startups|Startaplar jamoasi|Команда стартапов
Global Growth|Global Growth|Global Growth
Residents|Rezidentlar|Резиденты
Director|Direktor|Директор
Advisor|Maslahatchi|Советник
Regional|Hududlar|Регионы
Meeting|Muzokara|Встречи
HR|Kadrlar|Кадры
Executive|Rahbariyat|Руководство
Exec. meeting|Rahbariyat|Переговорная
Accounting|Buxgalteriya|Бухгалтерия
Lounge|Dam olish|Отдых
Legal|Yuristlar|Юристы
Ventures|Ventures|Ventures
Digital & InfoSec|Raqamli va xavfsizlik|Цифра и защита
Exec. Director|Ijrochi direktor|Исп. директор
International|Xalqaro|Международный
PR|PR|PR
Gov. Relations|Davlat aloqalari|Госорганы
Business department|Biznes bo‘limi|Бизнес-отдел
Department|Bo‘lim|Отдел
Director's office|Direktor xonasi|Кабинет директора
Startup team|Startap jamoasi|Команда стартапа
Training lab|O‘quv laboratoriyasi|Учебная лаборатория
Resident office|Rezident ofisi|Офис резидента
Event hall|Tadbirlar zali|Зал мероприятий
+26 a day, works on projects|kuniga +26, loyihalar ustida ishlaydi|+26 в день, работает над проектами
Floor earns 5% more, reputation every day|Qavat 5% ko‘p daromad qiladi, har kuni obro‘|Этаж приносит на 5% больше, репутация каждый день
Projects go 10% faster, some reputation|Loyihalar 10% tezlashadi, biroz obro‘|Проекты на 10% быстрее, немного репутации
Floor earns 10% more, some reputation|Qavat 10% ko‘p daromad qiladi, biroz obro‘|Этаж приносит на 10% больше, немного репутации
People rest and talk, reputation every day|Odamlar dam oladi va suhbatlashadi, har kuni obro‘|Люди отдыхают и общаются, репутация каждый день
+14 a day, floor earns 6% more|kuniga +14, qavat 6% ko‘p daromad qiladi|+14 в день, этаж приносит на 6% больше
Projects go 20% faster, reputation|Loyihalar 20% tezlashadi, obro‘|Проекты на 20% быстрее, репутация
+44 a day in rent, needs 10 reputation|ijaradan kuniga +44, 10 obro‘ kerak|+44 в день за аренду, нужно 10 репутации
Costs 12 a day, big reputation|kuniga 12 sarflanadi, katta obro‘|Стоит 12 в день, много репутации
Host|Mezbon|Администратор
Guide|Yo‘lboshchi|Проводник
Document expert|Hujjatlar bo‘yicha mutaxassis|Специалист по документам
Partner manager|Hamkorlar bilan ishlash menejeri|Менеджер по партнёрам
Adviser|Maslahatchi|Консультант
Tea master|Choy ustasi|Чайный мастер
I know a joke for every founder.|Har bir ta’sischi uchun hazilim bor.|У меня есть шутка для каждого основателя.
I can find every door with closed eyes.|Har bir eshikni ko‘zim yumuq topaman.|Я найду любую дверь с закрытыми глазами.
A clean form saves an hour.|Toza to‘ldirilgan hujjat bir soatni tejaydi.|Чисто заполненный документ экономит час.
Every good answer is good business.|Har bir yaxshi javob – yaxshi biznes.|Каждый хороший ответ – это хороший бизнес.
Once a day she shows the right door.|Kuniga bir marta to‘g‘ri eshikni ko‘rsatadi.|Раз в день показывает верную дверь.
I have read every regulation twice.|Har bir nizomni ikki martadan o‘qiganman.|Я прочитала каждое положение дважды.
Once a day he brings tea: everybody waits {0} minutes longer.|Kuniga bir marta choy keltiradi: hamma {0} daqiqa ko‘proq kutadi.|Раз в день приносит чай: все ждут на {0} минут дольше.
First tea, then questions.|Avval choy, keyin savollar.|Сначала чай, потом вопросы.
{0} works with you now|{0} endi siz bilan ishlaydi|{0} теперь работает с вами
Lift repair|Lift ta’mirda|Ремонт лифта
Every trip to another floor takes 10 minutes more.|Boshqa qavatga har bir borish 10 daqiqa ko‘proq vaqt oladi.|Каждая поездка на другой этаж занимает на 10 минут больше.
Foreign delegation|Xorijiy delegatsiya|Иностранная делегация
Guests arrive at 11:00 and leave at 13:00. Show them the tower in time: {0} minutes, +{1} credits and +{2} reputation.|Mehmonlar 11:00 da keladi va 13:00 da ketadi. Ularga binoni vaqtida ko‘rsating: {0} daqiqa, +{1} kredit va +{2} obro‘.|Гости приезжают в 11:00 и уезжают в 13:00. Успейте показать им башню: {0} минут, +{1} кредитов и +{2} репутации.
Demo day|Demo kun|Демо-день
Investors watch. The right first door pays double, a wrong first door pays nothing.|Investorlar kuzatmoqda. Birinchi eshik to‘g‘ri bo‘lsa, ikki baravar to‘lanadi, noto‘g‘ri bo‘lsa, hech narsa to‘lanmaydi.|Инвесторы наблюдают. Если первая дверь верная, оплата двойная, если нет – оплаты не будет.
Hackathon night|Xakaton kechasi|Ночь хакатона
The tower is open until 20:00 and three more founders come.|Bino 20:00 gacha ochiq va yana uchta ta’sischi keladi.|Башня открыта до 20:00, и придут ещё три основателя.
Special day|Maxsus kun|Особый день
Two stars or more today: +{0} credits.|Bugun ikki yoki undan ko‘p yulduz olsangiz: +{0} kredit.|Две звезды или больше сегодня: +{0} кредитов.
Who works with you today?|Bugun siz bilan kim ishlaydi?|Кто работает с вами сегодня?
Hire a colleague|Hamkasb yollash|Нанять коллегу
Each colleague has one skill. {0} of them can work with you on one day.|Har bir hamkasbning bitta mahorati bor. Bir kunda siz bilan {0} tasi ishlashi mumkin.|У каждого коллеги есть одно умение. В один день с вами могут работать: {0}.
Open the doors|Eshiklarni ochish|Открыть двери
We would like to see the tower.|Binoni ko‘rmoqchi edik.|Мы хотели бы посмотреть башню.
Has a desk|Ish joyi bor|Есть рабочее место
First team|Birinchi jamoa|Первая команда
Growing company|O‘sayotgan kompaniya|Растущая компания
Strong company|Kuchli kompaniya|Сильная компания
We are a strong company now. Thank you!|Endi biz kuchli kompaniyamiz. Rahmat!|Теперь мы сильная компания. Спасибо!
I have a bigger question. See you on the next work day!|Kattaroq savolim bor. Keyingi ish kunida ko‘rishamiz!|У меня вопрос посерьёзнее. До встречи в следующий рабочий день!
We are growing. We need more desks soon!|Biz o‘syapmiz. Tez orada ko‘proq stol kerak bo‘ladi!|Мы растём. Скоро понадобится больше столов!
I work here now. It started with your answer.|Endi shu yerda ishlayman. Hammasi sizning javobingizdan boshlandi.|Теперь я работаю здесь. Всё началось с вашего ответа.
{0} goes on|{0} davom etadi|{0}: движение вперёд
What do you advise?|Nima maslahat berasiz?|Что вы посоветуете?
Ask {0} to wait|{0} kutib tursin|{0}: попросить подождать
Pays {0} credits a day|Kuniga {0} kredit to‘laydi|Платит {0} кредитов в день
Comes on the next work day|Keyingi ish kunida keladi|Придёт в следующий рабочий день
Comes back later with a bigger question|Keyinroq kattaroq savol bilan qaytadi|Вернётся позже с вопросом посерьёзнее
Companies in the tower|Binodagi kompaniyalar|Компании в башне
Everything is open now. Look around!|Endi hammasi ochiq. Aylanib ko‘ring!|Теперь открыто всё. Осмотритесь!
Ask {0} one of the two questions.|{0} uchun ikki savoldan birini bering.|Задайте один из двух вопросов: {0} ответит.
Now choose: A, B or C.|Endi tanlang: A, B yoki C.|Теперь выберите: A, B или C.
Walk with {0} to the door.|{0} bilan eshikkacha boring.|{0} идёт с вами к двери.
This did not help. Try the next way.|Bu yordam bermadi. Boshqa yo‘lni sinang.|Это не помогло. Попробуйте другой путь.
Read the three steps.|Uchta qadamni o‘qing.|Прочитайте три шага.
Answer the quick check.|Tezkor savolga javob bering.|Ответьте на короткий вопрос.
Choose a room and press the green button.|Xonani tanlang va yashil tugmani bosing.|Выберите комнату и нажмите зелёную кнопку.
Well done! Now make the tower bigger: open one room.|Barakalla! Endi binoni kengaytiring: bitta xona oching.|Отлично! Теперь расширьте башню: откройте одну комнату.
Your room is open. Now help the founders in the lobby.|Xonangiz ochildi. Endi kutish zalidagi ta’sischilarga yordam bering.|Комната открыта. Теперь помогите основателям в холле.
Choose who goes first. The green line shows how long they can wait.|Kim birinchi kirishini tanlang. Yashil chiziq ular qancha kuta olishini ko‘rsatadi.|Выберите, кто пойдёт первым. Зелёная полоса показывает, сколько они могут ждать.
Every question and every door takes time.|Har bir savol va har bir eshik vaqt oladi.|Каждый вопрос и каждая дверь занимают время.
Open a room|Xona ochish|Открыть комнату
Help the first founder|Birinchi ta’sischiga yordam bering|Помогите первому основателю
The first work day|Birinchi ish kuni|Первый рабочий день
Show everything|Hammasini ko‘rsatish|Показать всё
Picture of my tower|Binomning rasmi|Картинка моей башни
Legendary park|Afsonaviy park|Легендарный парк
Leading park|Yetakchi park|Ведущий парк
Growing park|O‘sayotgan park|Растущий парк
Good start|Yaxshi boshlanish|Хорошее начало
different cases solved|turli masala hal qilindi|разных задач решено
companies in the tower|binodagi kompaniyalar|компаний в башне
floor stars|qavat yulduzlari|звёзд этажей
work days|ish kunlari|рабочих дней
My tower in IT-Park Tycoon|IT-Park Tycoon o‘yinidagi binom|Моя башня в IT-Park Tycoon
The tower at night with your founders in front of it|Tungi bino va uning oldida ta’sischilaringiz|Башня ночью, перед ней ваши основатели
Day {0}|{0}-kun|День {0}
You opened every room on five floors. The founders you helped came to say thank you.|Beshta qavatdagi barcha xonalarni ochdingiz. Siz yordam bergan ta’sischilar rahmat aytgani keldi.|Вы открыли все комнаты на пяти этажах. Основатели, которым вы помогли, пришли сказать спасибо.
Your floors shine green. The founders you helped stand in front.|Qavatlaringiz yashil nur sochmoqda. Oldinda siz yordam bergan ta’sischilar turibdi.|Ваши этажи светятся зелёным. Впереди стоят основатели, которым вы помогли.
{0} of 15 floor stars|15 qavat yulduzidan {0} tasi|{0} из 15 звёзд этажей
Save the picture|Rasmni saqlash|Сохранить картинку
Share|Ulashish|Поделиться
Keep playing|O‘yinni davom ettirish|Играть дальше
The picture is in your downloads.|Rasm yuklanmalar papkasida.|Картинка в папке загрузок.
This browser could not save the picture. Take a screenshot instead.|Brauzer rasmni saqlay olmadi. Ekran suratini oling.|Браузер не смог сохранить картинку. Сделайте снимок экрана.
The delegation left without a tour: −{0} reputation.|Delegatsiya binoni ko‘rmay ketdi: −{0} obro‘.|Делегация уехала без экскурсии: −{0} репутации.
The delegation liked the tower: +{0} credits, +{1} reputation.|Delegatsiyaga bino yoqdi: +{0} kredit, +{1} obro‘.|Делегации понравилась башня: +{0} кредитов, +{1} репутации.
Show the tower to the delegation: {0} minutes|Delegatsiyaga binoni ko‘rsatish: {0} daqiqa|Показать башню делегации: {0} минут
The right door: {0}, floor {1}.|To‘g‘ri eshik: {0}, {1}-qavat.|Верная дверь: {0}, этаж {1}.
Ask {0} for the right door|To‘g‘ri eshikni so‘rash: {0}|Спросить верную дверь: {0}
Tea for everybody: +{0} minutes.|Hammaga choy: +{0} daqiqa.|Чай для всех: +{0} минут.
{0} brings tea: +{1} minutes for everybody|{0} choy keltiradi: hammaga +{1} daqiqa|{0} приносит чай: +{1} минут для всех
The company grows|Kompaniya o‘smoqda|Компания растёт
{0} · a bigger question|{0} · kattaroq savol|{0} · вопрос посерьёзнее
The green chairs are comfortable.|Yashil kreslolar juda qulay.|Зелёные кресла удобные.
{0} already got advice in Campus|{0} Kampusda maslahat olib bo‘lgan|{0} уже получил совет в кампусе`;
const UI_MAP = new Map(UI_ROWS.split('\n').map((l) => l.split('|')).map((r) => [r[0], r]));
const tl = (en, ...v) => ((LANG && UI_MAP.has(en) && byLang(UI_MAP.get(en))) || en).replace(/\{(\d)\}/g, (_, k) => v[k]);
const STAFF_RU = {
  Madina: 'Мадина', Laylo: 'Лайло', Kamol: 'Камол', Timur: 'Тимур', Malika: 'Малика', Sardor: 'Сардор',
  Umida: 'Умида', Aziz: 'Азиз', Gulnoza: 'Гульноза', Boris: 'Борис', Nargiza: 'Наргиза', Sherzod: 'Шерзод', Maya: 'Майя', Amir: 'Амир',
  Nila: 'Нила', Farrukh: 'Фаррух', Zarina: 'Зарина', Sanjar: 'Санжар', Nilufar: 'Нилуфар', Anvar: 'Анвар', Saida: 'Саида', Otabek: 'Отабек', Rano: 'Рано',
  Feruza: 'Феруза', Jahongir: 'Жахонгир', Zuhra: 'Зухра', Murod: 'Мурод', Kamila: 'Камила', Ravshan: 'Равшан',
};
const who = (n) => (LANG === 3 ? cyr(n) : (LANG === 2 && STAFF_RU[n]) || n);
const CH_ROWS = `Chapter 1: First resident|1-bob: Birinchi rezident|Глава 1: Первый резидент|Yetti ta’sischiga ro‘yxatdan o‘tish, ma’lumotlar va hisobotlarda yordam berdingiz.|Вы помогли семи основателям с регистрацией, данными и отчётами.
Chapter 2: Growing up|2-bob: O‘sish davri|Глава 2: Рост|Yetti kompaniyaga kod, xodimlar, hududlar, sarmoya va xorijiy bozorlarda yordam berdingiz.|Вы помогли семи компаниям с кодом, сотрудниками, регионами, инвестициями и зарубежными рынками.
Chapter 3: Everyday questions|3-bob: Kundalik savollar|Глава 3: Повседневные вопросы|Imtiyozlar, manzil, bojxona, g‘oyalar va birinchi amaliyotda yordam berdingiz.|Вы помогли с льготами, адресами, таможней, идеями и первой стажировкой.
Chapter 4: New rules|4-bob: Yangi qoidalar|Глава 4: Новые правила|Eksport, ajratmalar va startaplar haqidagi yangi qoidalarni bilib oldingiz.|Вы знаете новые правила об экспорте, отчислениях и стартапах.
Chapter 5: Resident desk|5-bob: Rezidentlar qabuli|Глава 5: Приём резидентов|Arizalarni kuzatdingiz, murojaatlarni ko‘rib chiqdingiz va jamoaga yordam berdingiz.|Вы отследили заявки, разобрали обращения и помогли команде.
Chapter 6: Community day|6-bob: Hamjamiyat kuni|Глава 6: День сообщества|Dizaynerlar, ustozlar va hududiy jamoalarni birlashtirdingiz.|Вы собрали вместе дизайнеров, преподавателей и региональные команды.
Chapter 7: World markets|7-bob: Jahon bozorlari|Глава 7: Мировые рынки|Mahalliy firmalarni xorijiy xizmat jamoalari bilan bog‘ladingiz.|Вы связали местные фирмы с зарубежными командами.
Chapter 8: Inside the tower|8-bob: Bino ichida|Глава 8: Внутри башни|Budjetdan qurilish maydonigacha ofis ishini yo‘lga qo‘ydingiz.|Вы поддержали работу офиса: от бюджетов до стройки.
Chapter 9: Future founders|9-bob: Kelajak ta’sischilari|Глава 9: Будущие основатели|Tadqiqotchilar, ta’sischilar va investorlarni bog‘ladingiz.|Вы связали исследователей, основателей и инвесторов.`;
const LAW_ROWS = {
  r589: ['Vazirlar Mahkamasining 589-son qarori|IT-Park rezidentlari uchun qoidalar', 'Постановление Кабинета Министров № 589|Правила для резидентов IT-Park'],
  pd: ['O‘RQ-547-son Qonun|Shaxsiy ma’lumotlar', 'Закон ЗРУ-547|Персональные данные'],
  sw: ['Qonun|Kompyuter dasturlari va ma’lumotlar bazalari', 'Закон|Компьютерные программы и базы данных'],
  lab: ['Qonun|O‘zbekiston Mehnat kodeksi', 'Закон|Трудовой кодекс Узбекистана'],
  pq87: ['Prezidentning PQ-87-son qarori|Raqamli xizmatlar eksportchilarini qo‘llab-quvvatlash', 'Постановление Президента ПП-87|Поддержка экспортёров цифровых услуг'],
  visa: ['3387-son Nizom|IT-viza qoidalari', 'Положение № 3387|Правила IT-визы'],
  pf157: ['Prezidentning PF-157-son Farmoni|Raqamli eksportchilar uchun qo‘shimcha yordam', 'Указ Президента УП-157|Дополнительная поддержка цифровых экспортёров'],
  offer: ['Rezident kelishuvi|2024-yil 2-oktabrdagi ommaviy oferta', 'Соглашение резидента|Публичная оферта от 2 октября 2024 года'],
  pq388: ['Prezidentning PQ-388-son qarori|2026-yil apreldan yangi ajratma stavkalari', 'Постановление Президента ПП-388|Новые ставки отчислений с апреля 2026 года'],
  oss: ['IT-Park sayti|One Stop Shop', 'Сайт IT-Park|One Stop Shop'],
  hire: ['IT-Park sayti|Xorijiy mutaxassislarni ishga olish', 'Сайт IT-Park|Наём иностранных специалистов'],
  inc: ['StartupBase sayti|Inkubatsiya dasturi', 'Сайт StartupBase|Программа инкубации'],
  dig: ['StartupBase sayti|Digital Startups dasturi', 'Сайт StartupBase|Программа Digital Startups'],
  idea: ['Prezidentning PQ-59-son qarori|Startaplarni qo‘llab-quvvatlash, IT-Park sharhi', 'Постановление Президента ПП-59|Поддержка стартапов, обзор IT-Park'],
};
// words that stand in a law card in place of an article number
const POINT = {
  Service: ['Xizmat', 'Услуга'], Travel: ['Safar', 'Поездка'], 'For whom': ['Kim uchun', 'Для кого'], Length: ['Muddat', 'Срок'], Money: ['Pul', 'Деньги'],
  Export: ['Eksport', 'Экспорт'], Rates: ['Stavkalar', 'Ставки'], Papers: ['Hujjatlar', 'Документы'], Terms: ['Muddatlar', 'Сроки'], Status: ['Maqom', 'Статус'], Date: ['Sana', 'Дата'], VAT: ['QQS', 'НДС'],
};
const pointName = (law, p) => {
  if (!/^\d/.test(p)) return POINT[p] ? byLang([p, ...POINT[p]]) : p;
  const kind = /^(pd|sw|lab)$/.test(law) ? 0 : 1;
  if (LANG === 1 || LANG === 3) return byLang([, p + ['-modda', '-band'][kind]]);
  if (LANG === 2) return ['Статья ', 'Пункт '][kind] + p;
  return (kind ? (law === 'offer' ? 'Clause' : 'Point') : 'Article') + (/,/.test(p) ? 's ' : ' ') + p;
};
const Words = (() => {
  const copy = (x) => JSON.parse(JSON.stringify(x)),
    N = 28,
    EN = {
      sit: SIT.map((q) => ({ n: q.n, b: q.b, short: q.short, q: q.q, niz: q.niz, a: q.a.map((o) => ({ t: o.t, h: o.h, r: o.r })) })),
      feel: copy(FEEL), steps: copy(STEPS), clue: copy(CLUE), chk: copy(CHK), ref: copy(REF), lx: copy(LX), law: copy(LAW),
    },
    names = Object.fromEntries(Object.keys(FLOORS).map((f) => [f, { names: FLOORS[f].names, short: FLOORS[f].short }])),
    types = copy(TYPES),
    ready = { 0: EN };
  // The sentences around the 37 short cases.
  const D = {
    1: {
      ok: (b) => b + ': hal bo‘ldi', no: 'Bu boshqa vazifa', way: ' To‘g‘ri yo‘l: ', yes: 'Endi qayerga murojaat qilishni bilaman!', hm: 'Bu mening masalamga mos keladimi?',
      guest: ' Bu mehmon bilan uchrashuv o‘ylab topilgan.', q1: 'Buning sababi nima?', q2: 'Nima olib keldingiz?', s1: 'Nima kerakligini aniqlang', s2: 'Hujjatni ko‘rib chiqing', c: 'Bu masalaga qaysi hujjat tegishli?',
    },
    2: {
      ok: (b) => b + ': решено', no: 'Это другая задача', way: ' Верный путь: ', yes: 'Теперь я знаю, куда обратиться!', hm: 'Это подходит к моему вопросу?',
      guest: ' Эта встреча с гостем вымышлена.', q1: 'С чего всё началось?', q2: 'Что вы принесли?', s1: 'Определите, что нужно', s2: 'Посмотрите документ', c: 'Какой документ относится к этому делу?',
    },
  };
  // Uzbek in Cyrillic letters: the same lists as in Latin, except keys and addresses
  function cyrillic() {
    const t = copy((ready[1] ??= build(1))),
      deep = (x) => (typeof x === 'string' ? cyr(x) : Array.isArray(x) ? x.map(deep) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : x);
    return {
      sit: deep(t.sit), steps: deep(t.steps), clue: deep(t.clue), chk: deep(t.chk), ref: deep(t.ref),
      feel: t.feel.map((a) => a.map((x) => x.slice(0, 2) + cyr(x.slice(2)))),
      lx: t.lx.map((a) => a.map(([k, pts, ...note]) => [k, pts.map(([p, x]) => [p, cyr(x)]), ...note.map(cyr)])),
      law: Object.fromEntries(Object.entries(t.law).map(([k, [a, b, url]]) => [k, [cyr(a), cyr(b), url]])),
    };
  }
  function build(l) {
    if (l === 3) return cyrillic();
    const text = [, TEXT_UZ, TEXT_RU][l].trimEnd().split(/^#/m).slice(1).map((c) => c.replace(/\n$/, '').split('\n')),
      desk = [, DESK_UZ, DESK_RU][l].split('\n').map((r) => r.split('|')),
      t = { sit: [], feel: [], steps: [], clue: [], chk: [], ref: {}, lx: [], law: {} };
    text.forEach((r, i) => {
      const p = (k) => r[k].split('|'),
        wrong = [0, 1, 2].filter((k) => EN.ref[i + '.' + k]),
        law = r[16] ? p(16) : [];
      t.sit.push({ n: r[0].split(' ')[1] || EN.sit[i].n, b: r[1], short: r[2], q: r[3], niz: r[4], a: [5, 6, 7].map(p).map(([a, h, x]) => ({ t: a, h, r: x })) });
      t.feel.push(p(8).map((x, k) => EN.feel[i][k].slice(0, 2) + x));
      t.steps.push([9, 10, 11].map(p));
      t.clue.push([12, 13].map(p));
      t.chk.push(p(14));
      wrong.forEach((k, n) => (t.ref[i + '.' + k] = p(15)[n]));
      let n = 0;
      t.lx.push(EN.lx[i].map(([k, pts, note]) => [k, pts.map(([a]) => [a, law[n++]]), ...(note ? [law[n++]] : [])]));
    });
    const row = Object.fromEntries(EN.sit.slice(N).map((q, j) => [q.a.find((_, k) => SIT[N + j].a[k].st === 3).t, j])),
      item = Object.fromEntries(EN.chk.slice(N).map((c, j) => [c[1], j])),
      d = D[l];
    desk.forEach((r, j) => {
      const i = N + j,
        [n, b, q, back, act, duty, thing] = l === 2 ? r : [EN.sit[i].n, ...r],
        at = (k) => desk[k].slice(l - 1);
      t.sit.push({
        n, b, short: b, q, niz: duty + (/fictional/.test(EN.sit[i].niz) ? d.guest : ''),
        a: EN.sit[i].a.map((o, k) => {
          const best = SIT[i].a[k].st === 3,
            x = at(row[o.t]);
          if (!best) t.ref[i + '.' + k] = x[4] + d.way + act + '.';
          return best ? { t: act, h: d.ok(b), r: duty } : { t: x[3], h: d.no, r: x[4] + d.way + act + '.' };
        }),
      });
      t.feel.push(EN.feel[i].map((x) => x.slice(0, 2) + (x[0] === 'h' ? d.yes : d.hm)));
      t.clue.push([[d.q1, back], [d.q2, thing + '.']]);
      t.steps.push([[d.s1, back], [d.s2, thing + '.'], [act, duty]]);
      t.lx.push([]);
      t.chk.push([d.c, thing, at(item[EN.chk[i][2]])[5], at(item[EN.chk[i][3]])[5], back + ' ' + duty]);
    });
    for (const k in EN.law) t.law[k] = [...LAW_ROWS[k][l - 1].split('|'), EN.law[k][2]];
    return t;
  }
  const chapters = CH_ROWS.split('\n').map((r) => r.split('|'));
  let chEnd;
  function use(l) {
    const t = (ready[l] ??= build(l));
    LANG = l;
    SIT.forEach((q, i) => {
      const { a, ...o } = t.sit[i];
      Object.assign(q, o);
      q.a.forEach((x, k) => Object.assign(x, a[k]));
    });
    [[FEEL, t.feel], [STEPS, t.steps], [CLUE, t.clue], [CHK, t.chk], [LX, t.lx]].forEach(([to, from]) => from.forEach((x, i) => (to[i] = x)));
    Object.assign(REF, t.ref);
    Object.assign(LAW, t.law);
    chEnd ??= CH.map((c) => c.end);
    CH.forEach((c, k) => {
      c.n = byLang(chapters[k], l);
      c.end = l ? byLang(chapters[k].slice(2), l) : chEnd[k];
    });
    for (const f in names)
      for (const k of ['names', 'short']) FLOORS[f][k] = names[f][k]?.map((x) => x && (l && UI_MAP.has(x) ? byLang(UI_MAP.get(x), l) : x));
    for (const k in TYPES) Object.assign(TYPES[k], { n: tl(types[k].n), d: tl(types[k].d) });
  }
  return { use, EN };
})();
