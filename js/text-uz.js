// Uzbek text of the stories. The English text is in 3-questions.js and dispatch.js; js/language.js puts the two together.
// Cases 0–27: one block each, 16 lines, parts divided by "|":
// business, title, question, why this division, 3 answers (answer|result|explanation), 3 feelings, 3 steps, 2 interview questions, quick check (question|right|wrong|wrong|why), what the wrong divisions say, law points.
const TEXT_UZ = `#0
Uy vazifasi ilovasi
Qanday qo‘shilaman?
Dasturiy ta’minot kompaniyam bor. IT-Park rezidenti bo‘lish uchun nima qilaman?
Rezidentlarni ro‘yxatga olish sho‘basi arizalarni qabul qiladi va biznes-rejalarni tekshiradi.
Avval binodan ofis ijaraga olish|Boshqa eshik|Infratuzilma binolarni quradi va jihozlaydi. Ofis rezidentlik shartlari qatoriga kirmaydi.
Biznes-reja bilan onlayn ariza berish|Endi u rezident|Ekspertlar kengashi rejani ma’qulladi, qaror 15 ish kuni ichida chiqdi.
Tavsiya xatlarini yig‘ish|Bir hafta bekor ketdi|Qoidalarda yo‘q hujjatni hech kim so‘ray olmaydi. Onlayn ariza va biznes-reja kifoya.
Men ofis uchun emas, maqom uchun keldim-ku!|Endi biz IT-Park rezidentimiz!|Butun bir hafta! Bu xatlar hech kimga kerak emas ekan!
Biznes-reja yozing|Rasmiy ro‘yxatdagi faoliyat turlarini, daromad modelini va kutilayotgan natijalarni ko‘rsating.
my.it-park.uz orqali ariza bering|Ariza va rejani onlayn yuboring. Qoidalarda yo‘q hujjatni hech kim so‘ray olmaydi.
Ekspertlar kengashini kuting|Kengash rejani 10 ish kunigacha ko‘rib chiqadi. Qaror 15 ish kuni ichida chiqadi.
Nima yaratyapsiz?|Maktablar uchun uy vazifasi ilovasini.
Kompaniya ro‘yxatdan o‘tganmi?|Ha, o‘tgan bahorda, Toshkentda.
Qaror ko‘pi bilan qancha vaqtda chiqadi?|15 ish kunigacha|3 oygacha|Bir kunda|Shundan 10 kungacha vaqt Ekspertlar kengashiga beriladi.
Biz binolarni quramiz va jihozlaymiz. Rezidentlik bo‘yicha Rezidentlar bilan ishlash bo‘limiga boring.
O‘zbekistonda ro‘yxatdan o‘tgan kompaniya biznes-reja bilan ariza bera oladi.|Ariza veb-portal orqali beriladi. Qoidalardan tashqari hujjat so‘ralmaydi.|Ekspertlar kengashi: 10 ish kunigacha. Qaror: 15 ish kuni ichida.
#1
Yetkazib beruvchi robotlar
Hali kompaniyam yo‘q
Prototipim bor, lekin kompaniyam hali yo‘q. Rezident bo‘la olamanmi?
Rezidentlarni ro‘yxatga olish sho‘basi rezident bo‘lmoqchi bo‘lgan hammaga maslahat beradi.
Jismoniy shaxs sifatida ariza berish|Ariza qaytarildi|Rezident O‘zbekistonda ro‘yxatdan o‘tgan yuridik shaxs bo‘lishi kerak. O‘zini o‘zi band qilgan mutaxassislar uchun alohida dastur bor.
Avval startaplar jamoasiga borish|Foydali, lekin yetarli emas|Ular loyihani rivojlantirishga va investorlar bilan uchrashishga yordam beradi. Rezidentlik uchun esa ro‘yxatdan o‘tgan kompaniya kerak.
Kompaniya ochib, keyin ariza berish|Avval kompaniya, keyin rezident|U kompaniya ochdi, rasmiy ro‘yxatdan faoliyat turlarini tanladi va ariza berdi. Hammasi to‘g‘ri tartibda bo‘ldi.
Arizam qaytib keldi. Avval kompaniya kerak ekan.|Yaxshi suhbat bo‘ldi. Lekin baribir kompaniya kerak.|Avval kompaniya, keyin rezidentlik. Tayyor!
O‘zbekistonda kompaniya oching|Faqat yuridik shaxs rezident bo‘la oladi.
Rasmiy ro‘yxatdan faoliyat tanlang|Biznes-rejani shu faoliyat asosida tuzing.
my.it-park.uz orqali ariza bering|Yuborishdan oldin jamoamiz maslahat beradi.
Nima tayyor?|Bitta robot. U allaqachon posilka tashiyapti.
Rezidentlik nima uchun kerak?|Soliq imtiyozlari uchun.
Kim rezident bo‘la oladi?|O‘zbekistonda ro‘yxatdan o‘tgan kompaniya|G‘oyasi bor har qanday odam|Faqat toshkentlik kompaniya|Kompaniya istalgan hududda ro‘yxatdan o‘tishi mumkin.
G‘oyada keyinroq yordam beramiz. Rezidentlikni Rezidentlar bilan ishlash bo‘limidan boshlang.
Rezident O‘zbekistonda ro‘yxatdan o‘tgan yuridik shaxs bo‘lishi kerak.|O‘zini o‘zi band qilgan mutaxassislar uchun 2028-yilgacha alohida dastur bor.
#2
O‘yinlar studiyasi
Menga rad javobi berishdi!
Arizam rad etildi. Endi hammasi tugadimi?
Rezidentlarni ro‘yxatga olish sho‘basi arizalar va ularning muddatlari bilan shug‘ullanadi.
Xatoni tuzatib, qayta ariza berish|Ikkinchi urinish o‘xshadi|U rad javobida ko‘rsatilgan sababni bartaraf etdi va ariza qayta ko‘rib chiqildi.
PR bo‘limidan qarorni o‘zgartirishni so‘rash|PR buni hal qila olmaydi|PR jamoatchilikka axborot beradi va ijtimoiy tarmoqlardagi savollarga javob qaytaradi. Ro‘yxatga olishda ularning ovozi yo‘q.
Yuristlardan yonini olishni so‘rash|Muloyim rad javobi|Yuristlar IT-Parkning o‘z shartnomalari va manfaatlarini himoya qiladi. Ular ko‘rsatilgan xatoni tuzatishni maslahat berishdi.
Ikkinchi urinish o‘xshadi. Biz ichkaridamiz!|PR bu qarorni umuman o‘zgartira olmas ekan!|Tushunarli. Rejani o‘zim tuzataman.
Rad javobidagi sababni o‘qing|Sabab qarorda yozilgan, qaror esa portalda turibdi.
Biznes-rejani tuzating|Aynan ko‘rsatilgan qismini o‘zgartiring.
Qayta ariza bering|Ariza yana xuddi shunday ko‘rib chiqiladi.
Qarorda nima deyilgan?|Reja faoliyat turlari ro‘yxatiga mos emas ekan.
Qarorni qayerdan oldingiz?|Kecha portaldan.
Qayta ariza berishdan oldin nimani o‘zgartiradi?|Rad javobida ko‘rsatilgan qismni|Kompaniya nomini|Hech narsani, shundayligicha yuboradi|Shundan keyin ariza yana xuddi shunday ko‘rib chiqiladi.
Biz arizalar bilan emas, OAV bilan ishlaymiz. Sizga Rezidentlar bilan ishlash bo‘limi yordam beradi.|Biz IT-Parkning o‘z shartnomalarini himoya qilamiz. Qayta ariza berishni Rezidentlar bilan ishlash bo‘limi tushuntiradi.
Rad javobida sabab ko‘rsatilishi shart.|Sabab bartaraf etilsa, ariza qayta ko‘rib chiqiladi.
#3
Sayohat platformasi
U pul so‘rayapti
Kimdir pul evaziga arizamni tezlashtirib berishini aytdi. Nima qilay?
Komplayens korrupsiya haqidagi xabarlarni qabul qiladi va tekshiradi.
Pul berish, vaqt qimmat|Pul ketdi, muammo qoldi|Pora berish jinoyat. Ekspertlar kengashining qarorini hech kim sota olmaydi.
Komplayensga xabar berish|Firibgarlik to‘xtatildi|Komplayens xabarni tekshirdi. Ariza odatdagi tartibda va muddatda ko‘rib chiqildi.
Javob qachon chiqishini so‘rash|Masalaning yarmi hal bo‘ldi|Endi haqiqiy muddatni bilasiz: 15 ish kunigacha. Lekin bu taklif haqida Komplayens bilishi kerak, aks holda boshqa odam aldanadi.
Pulim ketdi, ish esa joyidan jilmadi!|Xabar berganimdan juda xursandman.|Muddatni bildim. Lekin anavi odam-chi?
Pul bermang|Ekspertlar kengashining qarorini hech kim sota olmaydi.
Komplayensga nima bo‘lganini ayting|Kim yozdi, qachon va nima so‘radi.
Tekshiruvni Komplayensga qoldiring|Ular ichki tekshiruv o‘tkazadi. Arizangiz odatdagidek ko‘rib chiqiladi.
Bu taklifni kim qildi?|Telegramdagi notanish odam.
Pul berdingizmi?|Yo‘q, hali bermadim.
U Komplayensga nimani aytadi?|Kim yozgani, qachon va nima so‘raganini|Faqat jahli chiqqanini|Pul bermaguncha hech narsani|Faktlar ishni tekshirishga yordam beradi.
Qaror 15 ish kunigacha chiqadi. Lekin bu taklif haqida Komplayensga xabar bering!
Qaror 15 ish kuni ichida chiqadi. Muddat hamma uchun bir xil.
#4
Klinika ilovasi
Bemor ma’lumotlari-chi?
Ilovam bemorlarning tashxislarini saqlaydi. Bitta «Roziman» belgisi yetadimi?
Komplayens rezidentlar bilan huquqiy hamkorlik uchun ham javob beradi.
Shifrlash kifoya|Xavfsizroq, lekin hal bo‘lmadi|Xavfsizlik jamoasiga shifrlash yoqdi. Lekin u bemorning roziligi o‘rnini bosmaydi, shuning uchun uni Komplayensga yuborishdi.
Hozir ishga tushirib, rozilikni keyin qo‘shish|Klinika shikoyat qildi|Sog‘liq haqidagi ma’lumotlar maxsus shaxsiy ma’lumotlardir. Qonun ularni kim qayta ishlashini cheklaydi va yozma rozilikni talab qiladi.
Rozilik qoidalarini Komplayensdan so‘rash|Bemalol ishga tushirsa bo‘ladi|Bemorlar ilovada alohida yozma rozilik beradi. Yozuvlar bilan ishlaydigan tibbiyot xodimlari ularni himoya qilishi shart.
Endi xavfsizroq. Lekin baribir rozilik kerak.|Klinika xafa, haqlari ham bor.|Endi xotirjam ishga tushiraman!
Ilovadagi sog‘liq ma’lumotlarini sanab chiqing|Tashxis va tahlil natijalari maxsus shaxsiy ma’lumotlar hisoblanadi.
Alohida yozma rozilik so‘rang|Elektron shakl mumkin. Hammasi uchun bitta belgi yetmaydi.
Yozuvlarni kim ko‘rishini belgilang|Ularni davolash uchun ishlatadigan tibbiyot xodimlari himoya qilishi shart.
Ilova nimalarni saqlaydi?|Ismlar, tashxislar va tahlil natijalarini.
Yozuvlarni kim ochadi?|Klinika shifokorlari.
Sog‘liq ma’lumotlari uchun qanday rozilik kerak?|Alohida yozma, elektron ham bo‘ladi|Barcha qoidalar uchun bitta belgi|Shifrlangan bo‘lsa, kerak emas|Shifrlash ma’lumotni himoya qiladi, lekin bemorning roziligi baribir kerak.
Shifrlash yaxshi, lekin bemorlar ham rozi bo‘lishi kerak. Qoidalarni Komplayens biladi.
Maxsus shaxsiy ma’lumotlar uchun yozma rozilik kerak. U elektron bo‘lishi mumkin.|Sog‘liq ma’lumotlari maxsus turga kiradi. Ularni davolash uchun ishlatadigan tibbiyot xodimlari himoya qilishi shart.|25-modda 2026-yil sentabrda o‘zgartirilgan. So‘nggi tahrirni o‘zbekcha matndan tekshiring.
#5
Onlayn repetitorlik
Server chet elda. Mumkinmi?
Chet eldagi server arzonroq. Foydalanuvchilarim ma’lumotlarini o‘sha yerda saqlasam bo‘ladimi?
Komplayens rezidentlar bilan huquqiy hamkorlik uchun ham javob beradi.
Avval ma’lumot turini tekshirish|Har bir ma’lumot o‘z joyida|U ma’lumotlarni ajratdi va regulyator tasdiqlagan shartnoma shartlarini tanladi. Endi dars ma’lumotlarini chet elda saqlash mumkin.
Ha, internetda chegara yo‘q|Qaytarib ko‘chirish qimmatga tushdi|Qonun chet elda saqlash uchun shart qo‘yadi. Masalan, himoyasi tan olingan davlat yoki namunaviy shartnoma shartlari.
Yo‘q, hammasi shu yerda qolsin|Xavfsiz, lekin eskirgan qoida|Bu eski qoida edi. 2026-yil martdan ma’lumotlarning faqat ayrim turlari O‘zbekistonda qolishi shart.
Endi hamma ma’lumot o‘z joyida!|Endi hammasini qaytarib ko‘chirishim kerak!|Xavfsiz. Lekin shart edimi?
Ma’lumotlarni turlarga ajrating|Biometrik, genetik, telekom foydalanuvchilari ma’lumotlari va qolgan hammasi.
Nozik turlarini shu yerda saqlang|Biometrik, genetik va telekom foydalanuvchilari ma’lumotlari O‘zbekistonda qoladi.
Qolganlari uchun bitta shartni tekshiring|Tan olingan davlat, tasdiqlangan shartnoma shartlari yoki ro‘yxatdagi ma’lumot standartlari.
Qanday ma’lumotlarni saqlaysiz?|Ismlar, darslar va baholarni.
Yuz yoki ovozni tanish bormi?|Yo‘q, unaqasi yo‘q.
Qaysi ma’lumotlar O‘zbekistonda qolishi shart?|Biometrik, genetik va telekom foydalanuvchilari|Har qanday ma’lumotning hammasi|Faqat maktab baholari|Boshqa ma’lumotlar bitta huquqiy shart bajarilsa, chet elga chiqishi mumkin.

Biometrik, genetik va telekom foydalanuvchilari ma’lumotlari O‘zbekistonda saqlanadi.|Boshqa ma’lumotlar uchta shartdan biri bajarilsa, chet elga chiqishi mumkin.
#6
Buxgalteriya dasturi
Nimani hisobot qilaman?
Endi rezidentmiz. Ajratmani qachon to‘laymiz va hisobotni qachon beramiz?
Rezidentlar monitoringi sho‘basi hisobotlar va audit natijalarini yig‘adi, oylik ajratmalarni tekshiradi.
Yiliga bir marta, vaqt topilganda|Maqom xavf ostida|To‘lanmagan ajratma va kechikkan hisobot rezidentlikni yo‘qotishga sabab bo‘ladi.
Buxgalteriyadan so‘rash|Yaqin, lekin bu yer emas|Ular IT-Parkning o‘z hisobini yuritadi. Uni rezidentlar monitoringi jamoasiga yuborishdi.
Rezidentlar monitoringidan so‘rash|Hammasi o‘z vaqtida|Barcha sanalar uning kalendarida, maqom xavfsiz.
Shu sababli maqomni yo‘qotishimiz mumkin ekan.|Yaxshi odamlar ekan, lekin menga boshqa jamoa kerak.|Endi hamma sana kalendarimda!
Har oyning 20-sanasigacha to‘lang|To‘lov oldingi oy uchun. Stavka daromad va eksportga bog‘liq.
Hisobotni portal orqali yuboring|Har chorakdan keyingi oyning 15-sanasigacha.
Auditni 1-iyulgacha tugating|Har yili, oldingi yil uchun. Nusxasini portal orqali yuboring.
Qachon qo‘shildingiz?|Bahorda.
Daromad bormi?|Ha, har oy.
May uchun qaysi sanagacha to‘laydi?|20-iyungacha|31-dekabrgacha|Kelasi yil 1-iyulgacha|1-iyul yillik audit muddati.
Biz IT-Parkning o‘z hisobini yuritamiz. Rezidentlar hisobotini Rezidentlar bilan ishlash bo‘limi yig‘adi.
Keyingi oyning 20-sanasigacha to‘lang. Yillik auditni 1-iyulgacha tugating.|Kechikkan hisobot yoki to‘lanmagan ajratma sabab maqom bekor qilinishi mumkin.|Choraklik hisobot chorakdan keyingi oyning 15-sanasigacha topshiriladi.
#7
Taksi ilovasi
Kod kimniki?
Ilovamizni frilanser yozgan. Kod kimga tegishli?
Rezidentlarni ro‘yxatga olish sho‘basi rezidentlar so‘rasa, huquqiy yordamni tashkil qiladi.
Pul to‘lagansiz, demak sizniki|Frilanser uni yana sotdi|To‘lovning o‘zi yetmaydi. Dasturga huquqlar yozma shartnoma bilan o‘tadi. Faqat xodim ish vazifasida yozgan kod o‘z-o‘zidan ish beruvchiniki bo‘ladi.
Huquqni o‘tkazish shartnomasini tuzish|Kod sizniki|Frilanser imzoladi va huquqlar kompaniyaga o‘tdi. Endi investor bemalol tekshira oladi.
Avval dasturni ro‘yxatdan o‘tkazish|Yaxshi, lekin ikkinchi qadam|Adliya vazirligida ro‘yxatdan o‘tish ixtiyoriy va foydali. Avval sizga huquq beradigan shartnoma kerak.
U ilovamni boshqaga sotib yuboribdi!|Kod bizniki, qog‘ozda ham yozilgan!|Ro‘yxatdan o‘tdi. Lekin u menikimi?
Frilanser bilan shartnoma tuzing|U yozma bo‘lishi kerak. To‘lovning o‘zi huquqni o‘tkazmaydi.
Foydalanish usuli, haq va muddatni yozing|Ularsiz shartnoma to‘liq bo‘lmaydi.
Istasangiz, dasturni ro‘yxatdan o‘tkazing|Buni Adliya vazirligi qiladi. Bu ixtiyoriy.
U sizning xodimingizmi?|Yo‘q, internetdan topilgan frilanser.
Nima imzolagansizlar?|Hech narsa. Faqat pul to‘laganman.
Huquqlarni kompaniyaga nima o‘tkazadi?|Yozma shartnoma|To‘lov|Kodning nusxasi|Unda foydalanish usuli, haq va muddat ko‘rsatiladi.

Huquqlar yozma shartnoma bilan o‘tadi. Unda foydalanish usuli, haq va muddat ko‘rsatiladi.|Ishda yozilgan kod, shartnomada boshqacha yozilmagan bo‘lsa, ish beruvchiniki.|Adliya vazirligida ro‘yxatdan o‘tish ixtiyoriy.
#8
Dizayn vositalari
U ertaga ish boshlaydi
Birinchi dasturchimiz ertaga ish boshlaydi. Hujjatlarni keyin qilsak bo‘ladimi?
IT-Park rezidentlar xodimlarida mehnat shartnomasi borligini ham tekshiradi. Kadrlar bo‘limi faqat IT-Parkning o‘ziga odam oladi.
IT-Park kadrlar bo‘limi ishga olsin|Kadrlar bo‘limi IT-Parkka odam oladi|Ular IT-Parkning o‘z xodimlarini tanlaydi. Ish beruvchi sizning kompaniyangiz, shartnomani siz imzolaysiz.
Bir oy sinab ko‘rib, keyin imzolash|Ish haqi ustida tortishuv|Qonunga ko‘ra u ishlagan birinchi kundanoq ishga olingan hisoblanadi. Hujjatlarni baribir to‘g‘ri rasmiylashtirish kerak.
Ish boshlashidan oldin shartnoma tuzish|Birinchi kun tinch o‘tdi|Dasturchi imzolangan shartnoma, sinov muddati va ishga olish buyrug‘i bilan ish boshladi.
Demak, ish beruvchi men ekanman. Bilganim yaxshi.|Endi uning ish haqi ustida tortishyapmiz!|Hammasi imzolandi. U ish boshlashi mumkin!
Mehnat shartnomasini yozing|Sinov muddati faqat shartnomada yozilsa amal qiladi. Odatda u uch oydan oshmaydi.
Birinchi ish kunidan oldin imzolang|Ish boshlagan odam ishga olingan hisoblanadi.
Ishga olish buyrug‘ini chiqaring|Uni milliy mehnat tizimiga ham kiriting.
Sinov muddati kerakmi?|Ha, ikki oy.
U qachon ish boshlaydi?|Ertaga soat to‘qqizda.
Sinov muddati qayerda yozilishi kerak?|Mehnat shartnomasida|Chatdagi xabarda|Hech qayerda, u avtomatik|Shartnomada yozilmagan bo‘lsa, sinov muddati yo‘q.
Biz faqat IT-Parkning o‘ziga odam olamiz. Nima tayyorlashni Rezidentlar bilan ishlash bo‘limi aytadi.
Ish boshlagan odam hujjatsiz ham ishga olingan hisoblanadi. Ish beruvchi uch kun ichida hujjatlarni imzolashi kerak.|Shartnomada sinov muddati yo‘q bo‘lsa, u belgilanmagan hisoblanadi.|Ko‘p ishlarda sinov muddati uch oygacha bo‘ladi.
#9
Qo‘llab-quvvatlash markazi
Hududga chiqamiz
IT xizmatlarini eksport qilamiz, Toshkentdan tashqarida ofis ochmoqchimiz. Yordam bormi?
Hududiy infratuzilma sho‘basi hududlarda bino topadi va Zero Risk dasturini yuritadi.
Zero Risk haqida so‘rash|Bir yilga ofis|Uning eksporti ichki savdosidan ko‘p, shuning uchun kompaniya hududda tayyor xona oldi.
Yangi bino buyurtma qilish|Hozircha juda katta ish|Infratuzilma yillab davom etadigan qurilishlarni boshqaradi. Tayyor xonalarni hududlar jamoasi beradi.
Yordam faqat Toshkentda bor|U voz kechishiga oz qoldi|Aksincha. Zero Risk aynan hududlarda ishlaydigan kompaniyalar uchun tuzilgan.
Hududda bir yilga ofis. Zo‘r!|Yillab? Menga shu oy stollar kerak.|Demak, bizga hech narsa yo‘qmi? Afsus.
Shartlarga mosligingizni tekshiring|Masalan, eksportingiz ichki savdodan ko‘p.
IT-Park onlayn tizimida ariza bering|Bu bepul. Shartlarni IT-Park o‘sha yerda tekshiradi.
Tayyor xonaga ko‘chib o‘ting|Bir yilgacha bepul. Keyin odatdagi ijara haqini to‘laysiz.
Eksportingiz ichki savdodan ko‘pmi?|Ha, ancha ko‘p.
Qaysi shahar?|Samarqand, 30 kishi bilan.
Xona qancha vaqt bepul bo‘lishi mumkin?|Bir yilgacha|Bir oy|Umrbod|Shundan keyin kompaniya odatdagi ijara haqini to‘laydi.
Biz yirik qurilishlarni boshqaramiz. Tayyor ofis uchun Hududlar bo‘limiga boring.
Eksport ichki savdodan ko‘p bo‘lsa, 500 000 dollardan eksport shartnomasi yoki yirik xorijiy bosh kompaniya bo‘lsa, shart bajariladi.|Bir yilgacha bepul xona va jihozlar, ish haqi xarajatlarining 15% gachasi qaytariladi.
#10
O‘quv o‘yinlari
Menga investor kerak
Mahsulotimning foydalanuvchilari bor. Investorni qanday topaman?
Startap ekotizimi sho‘basi istiqbolli startaplar reyestrini yuritadi va ularni investorlarga tayyorlaydi.
Investorlar qo‘ng‘iroq qilishini kutish|Telefon jim turdi|Investorlar o‘zlari biladigan loyihalardan tanlaydi. Dinani esa hech kim bilmasdi.
Fondga hujjatsiz borish|«Raqamlar bilan keling»|G‘oya fondga yoqdi, lekin ular taqdimot, raqamlar va aniq so‘rovni so‘radi. Bunda startaplar jamoasi yordam beradi.
Startaplar jamoasi bilan tayyorlanish|Investor rozi bo‘ldi|Uchta uchrashuvdan keyin bitta venchur fondi u bilan ishlamoqchi.
Hech kim qo‘ng‘iroq qilmadi. Bitta ham investor.|Ularga raqamlar kerak. Tayyorlanishim kerak ekan.|Investor rozi bo‘ldi! Juda xursandman!
Istiqbolli startaplar reyestriga qo‘shiling|Uni startaplar jamoasi yuritadi va fondlarga ko‘rsatadi.
Taqdimot va raqamlarni tayyorlang|Jamoa investorlar uchun materiallarda yordam beradi.
Venchur fondlari bilan uchrashing|Jamoa uchrashuvlarni tashkil qiladi va muzokarada yordam beradi.
Nechta foydalanuvchi bor?|Ikki ming, ba’zilari pul to‘laydi.
Taqdimotingiz bormi?|Yo‘q. U nima?
Fondga birinchi bo‘lib nimani ko‘rsatadi?|Haqiqiy raqamli taqdimotni|Yangi logotipni|Tez o‘sish haqida va’dani|Foydalanuvchilar, daromad va aniq so‘rov so‘zdan ko‘ra ko‘proq gapiradi.
G‘oyangiz qiziq. Avval startaplar jamoasi bilan raqamlarni tayyorlang.

#11
Talabalar klubi
Xakaton o‘tkazaylik
IT-Park bilan birga talabalar xakatonini o‘tkazmoqchimiz. Kim yordam beradi?
Tadbirlar sho‘basi tadbirning konsepsiyasi, dasturi va smetasini tayyorlaydi.
Tadbirlar jamoasiga borish|200 talaba keldi|Dastur, budjet va jihozlar tayyor edi, shuning uchun kun yaxshi o‘tdi.
Videodan boshlash|Chiroyli video, lekin sana yo‘q|Multimedia video va dizayn qiladi. Ular avval sana va dasturni so‘radi, ularni esa Tadbirlar bo‘limi beradi.
Ertagayoq hammani chaqirish|Na zal, na elektr, na hakamlar|Yaxshi tadbirga reja, budjet va har bir ishga mas’ul odam kerak.
200 talaba keldi! Qanday kun bo‘ldi!|Video zo‘r. Lekin qaysi sanaga?|Odamlar keldi, hech narsa tayyor emas edi!
G‘oya va maqsadni kelishib oling|Boshlash uchun bir varaq yetadi.
Sana, dastur va budjetni belgilang|Ularni Tadbirlar bo‘limi tayyorlaydi va budjetni tasdiqlatadi.
Odam va jihozlarni jalb qiling|Ovoz, chiroq, ekspertlar va hamkorlar.
Nechta talaba bo‘ladi?|Ikki yuzga yaqin.
Nima tayyor?|Faqat g‘oya.
Avval nima belgilanadi?|Maqsad, keyin sana va budjet|Afisha|Sovrinlar|Sana va budjetsiz hech kim reja tuza olmaydi.
Bajonidil suratga olamiz! Lekin sana va dasturni Tadbirlar bo‘limi beradi.

#12
Kadrlar dasturi
Chet eldagi ko‘rgazma
Biz rezidentmiz va mahsulotimizni chet eldagi ko‘rgazmada ko‘rsatmoqchimiz. IT-Park yordam beradimi?
Mahalliy IT-kompaniyalar sho‘basi rezidentlar eksporti, xalqaro ko‘rgazmalar va Local to Global dasturini qo‘llab-quvvatlaydi.
IT-Park hammasini to‘laydi|Yoqimsiz hisob|Dastur xarajatlarning yarmigacha va belgilangan chegarada qoplaydi. Qolgani o‘zingizdan.
Tadbirlar jamoasidan stend so‘rash|G‘oya to‘g‘ri, qavat boshqa|Tadbirlar bo‘limi IT-Parkning o‘z tadbirlarini o‘tkazadi. Chet el ko‘rgazmalari Local to Global orqali bo‘ladi.
Local to Global dasturiga ariza berish|Birinchi xorijiy mijoz|U mahsulotni ko‘rgazmada ko‘rsatdi, mijoz topdi va xarajatlarning bir qismini qaytarib oldi.
Endi bu hisobni kim to‘laydi?|Demak, bu boshqa dastur ekan.|Chet elda birinchi mijozimizni topdik!
Shartlarga mosligingizni tekshiring|Local to Global ichki savdosi eksportidan ko‘p rezidentlar uchun.
IT-Park onlayn tizimida ariza bering|Bu bepul, eksport bo‘yicha ustozlik ham bepul.
Ko‘rgazmaga boring, keyin pulni qaytaring|Xarajatlarning 50% gachasi, ko‘pi bilan 5 000 dollar, yiliga bir marta.
Hozir qayerda sotasiz?|Asosan O‘zbekistonda.
Safar qancha turadi?|8 000 dollarga yaqin.
Ko‘rgazma 8 000 dollar turadi. Qancha qaytishi mumkin?|4 000 dollargacha|5 000 dollargacha|8 000 dollarning hammasi|Dastur 50% gacha qoplaydi, lekin hech qachon 5 000 dollardan oshmaydi.
Biz IT-Parkning o‘z tadbirlarini o‘tkazamiz. Chet eldagi ko‘rgazma uchun Global Growthga boring.
Ko‘rgazma xarajatlarining 50% gachasi, ko‘pi bilan 5 000 dollar. Eksport ustozligi bepul.|Har bir xarajat turi kalendar yilda bir marta qoplanadi.|Ariza IT-Park onlayn tizimida bepul beriladi.
#13
Xorijiy IT-kompaniya
Mutaxassisimizga viza
Bu yerda ofis ochyapmiz. Xorijiy muhandisimiz qanday qilib yashab ishlaydi?
Eksport departamenti va uning mintaqaviy sho‘balari xorijiy kompaniyalarni O‘zbekistonga jalb qiladi.
IT-viza yo‘lidan borish|Toshkentga xush kelibsiz|Ariza ma’qullandi, muhandis shu yerda yashab ishlashi mumkin.
Xalqaro aloqalardan so‘rash|Samimiy, lekin aylanma yo‘l|Ular hamkor tashkilotlar va delegatsiyalar bilan ishlaydi. Annani Softlanding va IT-viza portaliga yo‘naltirishdi.
Sayyoh bo‘lib kelib ishlash|Chegarada muammo|Sayyohlik tashrifi ishlash uchun emas. IT-viza investorlar, ta’sischilar va IT mutaxassislar uchun yaratilgan.
Muhandisimiz shu yerga ko‘chib kelishi mumkin!|Xo‘p, demak menga Softlanding kerak.|Uni chegarada to‘xtatishdi!
Hujjatlarni yig‘ing|Rezyume, IT diplomi, shartnoma, ish beruvchi xati va 12 oyda 30 000 dollar daromad isboti.
it-visa.uz orqali ariza bering|O‘zbekistondan yoki chet eldan. Bu bepul.
Ko‘rib chiqilishini kuting|30 kungacha. Tavsiyanoma 3 yilgacha beriladi.
U nima ish qiladi?|U katta muhandis.
O‘tgan yili qancha daromad topgan?|45 000 dollarga yaqin.
Qancha daromadni isbotlashi kerak?|So‘nggi 12 oyda kamida 30 000 dollar|Yiliga kamida 100 000 dollar|Daromad shart emas|U 45 000 dollar topgan, demak shartga mos.
Biz hamkor tashkilotlar bilan ishlaymiz. Xorijiy kompaniyalarning kelishiga Softlanding yordam beradi.
Mutaxassis so‘nggi 12 oyda kamida 30 000 dollar daromadini isbotlaydi.|Ariza 30 kungacha ko‘rib chiqiladi.|Bu bepul va 3 yilgacha beriladi.
#14
Maktab dasturi
Qaysi kundan?
12-martda rezident bo‘ldik. Soliq imtiyozlari qachondan boshlanadi?
Rezidentlar monitoringi sho‘basi soliq va bojxona imtiyozlari bo‘yicha maslahat beradi.
Qaror chiqqan kundan|Soliq hisoboti qaytarildi|U imtiyozlarni deyarli uch hafta erta qo‘lladi, hisobotni tuzatishga to‘g‘ri keldi.
Buxgalteriyadan so‘rash|Yaqin, lekin bu yer emas|Ular IT-Parkning o‘z hisobini yuritadi. Rezidentlarga imtiyoz bo‘yicha monitoring jamoasi maslahat beradi.
Sanani monitoring bilan tekshirish|Birinchi to‘g‘ri hisobot|U imtiyozlarni 1-apreldan qo‘lladi, soliq idorasida savol tug‘ilmadi.
Endi butun hisobotni tuzatishim kerak!|Ular menikini emas, IT-Park pulini hisoblar ekan.|1-aprel! Endi hammasi to‘g‘ri!
Reyestrdagi sanani toping|Bu kompaniyangiz rezidentlar reyestriga kiritilgan kun.
Keyingi oyning birinchi kunini oling|Soliq imtiyozlari shu kundan ishlaydi.
Ortiqcha xat yubormang|IT-Park soliq idorasi, bojxona va bankingizga 3 ish kuni ichida xabar beradi.
Guvohnoma bormi?|Ha, unda 12-mart yozilgan.
Soliq idorasiga aytdingizmi?|Yo‘q. Aytishim kerakmidi?
U 12-martda qo‘shildi. Soliq imtiyozlari qachon boshlanadi?|1-aprelda|12-martda|Kelasi yil 1-yanvarda|Imtiyozlar ro‘yxatdan o‘tgandan keyingi oyning birinchi kunidan boshlanadi.
Biz IT-Parkning o‘z hisobini yuritamiz. Imtiyozlar bo‘yicha Rezidentlar bilan ishlash bo‘limidagi monitoring jamoasi maslahat beradi.
IT-Park soliq idorasi, bojxona va bankka 3 ish kuni ichida xabar beradi.|Soliq imtiyozlari keyingi oyning birinchi kunidan boshlanadi.
#15
Germaniyadagi dastur firmasi
Biz Germaniyadanmiz
Kompaniyamiz Germaniyada. U IT-Park rezidenti bo‘la oladimi?
Eksport departamenti va uning mintaqaviy sho‘balari xorijiy kompaniyalarni O‘zbekistonga jalb qiladi.
Nemis kompaniyasi nomidan ariza berish|Ariza qaytarildi|Faqat O‘zbekistonda ro‘yxatdan o‘tgan kompaniya rezident bo‘la oladi.
Softlanding bilan shu yerda kompaniya ochish|Toshkentda yangi kompaniya|Kompaniya ochildi, rezidentlik arizasi ham yo‘lda.
Darhol Rezidentlar bilan ishlash bo‘limiga borish|Bir qadam erta|Ular rezidentlarni ro‘yxatga oladi, lekin avval O‘zbekistonda kompaniya bo‘lishi kerak.
O‘ttiz betni bekorga yozibmiz!|Toshkentda kompaniyamiz bor!|Demak, avval kompaniya, keyin maqom.
Qisqa ariza yuboring|my.it-park.uz/oss sahifasida, One Stop Shop xizmatida.
Kompaniyani IT-Park ochsin|Soliq ro‘yxati va bank hisobi ham. Kelishingiz shart emas.
Rezidentlikka ariza bering|Biznes-rejani my.it-park.uz orqali yuboring.
Bu yerda kompaniyangiz bormi?|Yo‘q, faqat Berlinda.
Shu oy kela olasizmi?|Afsuski, yo‘q. Juda bandmiz.
Qaysi kompaniya rezident bo‘ladi?|O‘zbekistonda ro‘yxatdan o‘tgani|Berlindagisi|Ikkalasi birdan|Xorijiy egalarga eshik ochiq, lekin rezident mahalliy yuridik shaxs bo‘ladi.
Avval O‘zbekistonda ro‘yxatdan o‘tgan kompaniya kerak. Uni ochishga Softlanding yordam beradi.
Rezident O‘zbekistonda ro‘yxatdan o‘tgan yuridik shaxs bo‘lishi kerak.|IT-Park kompaniyani ro‘yxatdan o‘tkazadi, bank hisobi va soliq idorasida yordam beradi.|Shaxsan kelishingiz shart emas.
#16
Xarita xizmati
Biz ko‘chdik
Yangi manzilga ko‘chdik. Buni IT-Parkka aytishimiz kerakmi?
Rezidentlarni ro‘yxatga olish sho‘basi barcha rezidentlar reyestrini yuritadi.
Rezidentlar bilan ishlash bo‘limiga yozish|Reyestr yangilandi|Yangi manzil reyestrda, xatlar yana yetib kelyapti.
Yo‘q, bu shunchaki manzil|Muhim xat yo‘qoldi|Kelishuvga ko‘ra rezident bunday o‘zgarishlarni xabar qiladi. IT-Park xatni eski manzilga yuborgan edi.
Infratuzilmaga aytish|Ular binolar bilan shug‘ullanadi|Infratuzilma IT-Park binolarini quradi va jihozlaydi. Reyestrni Rezidentlar bilan ishlash bo‘limi yuritadi.
Tayyor! Bitta xat kifoya bo‘ldi.|Shu sababli xatni olmay qoldim!|To‘g‘ri. Bino emas, reyestr kerak.
Yangi manzilni davlat ro‘yxatidan o‘tkazing|Buni IT-Parkka yozishdan oldin qiling.
IT-Parkka 10 ish kuni ichida yozing|Muddat davlat ro‘yxatidan keyin boshlanadi.
Hujjatlar nusxasini ilova qiling|Yangi nom, bank hisobi yoki ustav uchun ham qoida shu.
Qachon ko‘chdingiz?|O‘tgan juma.
Manzil ro‘yxatdan o‘tdimi?|Ha, kecha.
IT-Parkka yozish uchun qancha vaqti bor?|10 ish kuni|3 oy|Yillik auditgacha|Eski FAQda 10 kalendar kun deyilgan. 2024-yil oktabrdagi kelishuvda 10 ish kuni yozilgan.
Biz IT-Park binolariga qaraymiz. Rezidentlar reyestrini Rezidentlar bilan ishlash bo‘limi yuritadi.
Rezident o‘zgarishlarni 10 ish kuni ichida yozma ravishda, hujjatlar nusxasi bilan xabar qiladi.
#17
Mobil o‘yinlar
Daromad nol
Bu oy hech narsa ishlamadik. Baribir biror narsa yuborishimiz kerakmi?
Rezidentlar monitoringi sho‘basi oylik ajratmalarni tekshiradi va hisobotlarni yig‘adi.
Daromad yo‘q, hujjat ham yo‘q|IT-Parkdan ogohlantirish|U daromad qilmadimi yoki to‘lashni unutdimi, hech kim bilmadi.
Buxgalteriyadan so‘rash|Bizning hisobot emas|Ular IT-Parkning o‘z puli bilan ishlaydi. Rezidentlar xabarini monitoring jamoasi oladi.
Daromad yo‘qligi haqida xabar yuborish|Tinch, muammosiz oy|IT-Park xabarni o‘z vaqtida oldi, uning maqomi xavfsiz.
Vaqtni tejamoqchi edim, xolos...|Demak, yana bitta eshik.|Bitta kichik xabar, endi xotirjam uxlayman!
Daromad yo‘qligi haqida xabar yuboring|Keyingi oyning 20-sanasigacha.
Olti oylik chegarani unutmang|Ajratma ketma-ket ko‘pi bilan olti oy bo‘lmasligi mumkin.
Choraklik hisobotni odatdagidek yuboring|Chorakdan keyingi oyning 15-sanasigacha.
Bunday oy birinchi martami?|Ha, ikki loyiha orasidamiz.
Kompaniya ishlayaptimi?|Ha, to‘rt kishi keyingi o‘yinni yaratyapti.
Rezident ajratmasiz qancha vaqt tura oladi?|Ketma-ket 6 oygacha|3 yilgacha|Bir oy ham mumkin emas|Undan keyin kelishuv buzilgan bo‘ladi. Startaplarni moliyalashtiradigan fondlar bundan mustasno.
Biz IT-Parkning o‘z hisobini yuritamiz. Xabarni Rezidentlar bilan ishlash bo‘limidagi monitoring jamoasiga yuboring.
Daromad bo‘lmasa, keyingi oyning 20-sanasigacha xabar yuboring. Chegara ketma-ket olti oy.|Choraklik hisobot chorakdan keyingi oyning 15-sanasigacha topshiriladi.
#18
Talabalar ilovasi g‘oyasi
Faqat g‘oyam bor
Ilova g‘oyasi bor, lekin mahsulot ham, pul ham yo‘q. Nimadan boshlayman?
Startap ekotizimi sho‘basi istiqbolli startap-loyihalarni topadi va o‘sishiga yordam beradi.
Hoziroq yirik investor izlash|O‘n ikkita muloyim rad|Investorlar jamoa, sinov yoki birinchi foydalanuvchilarni ko‘rishni xohlaydi. Chizma bilan borish erta.
Inkubatsiya dasturiga qo‘shilish|Birinchi ishlaydigan versiya|Ustozlar bilan uch oydan keyin uning sinalgan g‘oyasi va ilovaning birinchi versiyasi bor.
Venchur fondga borish|«Mahsulot bilan keling»|Fond ko‘rsatadigan narsasi bor startaplarga sarmoya kiritadi. Uni startaplar jamoasiga yuborishdi.
G‘oyam haqida hech kim so‘ramadi ham.|G‘oyam ishlayapti! Qarang, rostdan ishlayapti!|Avval mahsulot, keyin fond. Tushundim.
Muammo va jamoani tasvirlang|Jamoada 2–5 kishi, hammasi 18 yoshdan katta.
Onlayn shaklni to‘ldiring|Jamoalar saralashdan o‘tadi.
Ustozlar bilan uch oy ishlang|G‘oyani sinaysiz va birinchi versiyani yaratasiz.
Jamoangiz bormi?|Uch kursdoshim, hammasi 18 dan katta.
Nima tayyor?|Faqat qog‘ozdagi chizmalar.
Inkubatsiya dasturi qancha davom etadi?|Uch oy|Uch kun|Uch yil|Unga seminarlar, ustozlar va mahsulot bo‘yicha yordam kiradi.
Biz mahsulot bor joyga sarmoya kiritamiz. G‘oyalar bilan Startaplar jamoasi ishlaydi.
G‘oyasi, birinchi versiyasi yoki prototipi bor jamoalar.|Saralashdan keyin uch oy.|Xakaton g‘oliblari shunday dasturga qo‘shilsa, davlat jamg‘armalaridan 20 000 dollargacha qarz olishi mumkin.
#19
Bulutli xosting
Chet eldan serverlar
Chet eldan server sotib olyapmiz. Bojxona to‘lovlarini to‘laymizmi?
Rezidentlar monitoringi sho‘basi soliq va bojxona imtiyozlari bo‘yicha maslahat beradi.
Hozir buyurtma berib, keyin so‘rash|Bojxonada katta hisob|Imtiyoz faqat ijobiy xulosadan keyin boshlanadi. Serverlar juda erta keldi.
Infratuzilmadan so‘rash|Ular IT-Park uchun sotib oladi|Infratuzilma IT-Parkning o‘z binolarini jihozlaydi. Rezidentlarga monitoring jamoasi maslahat beradi.
Avval bojxona imtiyozini tekshirish|Serverlar yetib keldi|U avval ijobiy xulosa oldi, shuning uchun faqat bojxona yig‘imlarini to‘ladi.
Hammasini to‘ladim, imtiyoz esa shundoq yonimda ekan!|Yaxshi serverlar ekan, lekin meniki emas.|Serverlar keldi, ancha pul tejadim!
Ikki shartni tekshiring|Serverlar o‘zingiz uchun va O‘zbekistonda ishlab chiqarilmaydi.
Ijobiy xulosa oling|Uni loyihalar va import shartnomalarini tekshiradigan davlat markazi beradi.
Olib kiring va o‘zingiz ishlating|Uch yil faqat o‘z ehtiyojingizga xizmat qiladi. Bojxona yig‘imlari baribir to‘lanadi.
Serverlar kim uchun?|O‘zimizning data-markaz uchun.
Ular O‘zbekistonda ishlab chiqariladimi?|Yo‘q, bu yerda hech kim ishlab chiqarmaydi.
Bojxona imtiyozi qaysi kundan ishlaydi?|Ijobiy xulosadan|Buyurtma kunidan|Rezident bo‘lgan kundan|Imtiyoz ijobiy xulosadan boshlanadi, demak xulosa tovardan oldin kelishi kerak.
Biz IT-Parkning o‘z binolarini jihozlaymiz. Bojxona imtiyozlari bo‘yicha Rezidentlar bilan ishlash bo‘limi maslahat beradi.
O‘z ehtiyoji uchun olib kiriladigan va O‘zbekistonda ishlab chiqarilmaydigan uskunalar bojxona to‘lovlaridan ozod, yig‘imlar bundan mustasno.|Imtiyoz ijobiy xulosadan boshlanadi.|Tovar uch yil ichida boshqa maqsadda ishlatilsa, to‘lovlar jarimasi bilan undiriladi.
#20
IT talabasi
Amaliyot
Dasturlashni o‘qiyman. IT-Parkda amaliyot o‘tasam bo‘ladimi?
Kadrlar bo‘limi amaliyot dasturlarini muvofiqlashtiradi, rezyumelarni yig‘adi va suhbat o‘tkazadi.
Kadrlar bo‘limiga rezyume yuborish|Dushanbadan boshlaydi|Uning loyihalari yoqdi, joy ochilganda suhbatga chaqirishdi.
Raqamlashtirish jamoasidan so‘rash|Samimiy dasturchilar|Ular IT-Parkning ichki tizimlari ustida ishlaydi. Amaliyotchilarni yaxshi ko‘rishadi, lekin arizalarni Kadrlar bo‘limi oladi.
Shunchaki kelib so‘rab chiqish|Yo‘lakda uzun kun|Hamma band edi, hech kim joy va’da qila olmadi.
Joy oldim! Dushanbadan boshlayman!|Ular samimiy ekan. Lekin Kadrlar bo‘limi hal qiladi.|Kun bo‘yi bekorga kutdim.
Qisqa rezyume yozing|O‘z loyihalaringizga havola qo‘shing.
Uni Kadrlar bo‘limiga yuboring|Ular amaliyot uchun rezyume va portfoliolarni yig‘adi.
Suhbatga keling|Joylar vaqti-vaqti bilan ochiladi, e’lonlarni kuzatib boring.
Nechanchi kursdasiz?|Universitetning uchinchi kursida.
Nima qila olasiz?|Python bilaman, kichik sayt ham qilganman.
Rezyumeda birinchi nima turishi kerak?|O‘z loyihalari|Barcha qiziqishlari|Bino surati|Kadrlar bo‘limi rezyume va portfolioni birga ko‘radi.
Sizni xursand bo‘lib olardik! Lekin rezyume va suhbat Kadrlar bo‘limi orqali o‘tadi.

#21
Biznes dasturlari
Nega 2%?
Ilgari IT-Parkka 1% to‘lar edik. Nega endi 2% to‘lashimiz kerak?
Rezidentlar monitoringi sho‘basi rezidentlarning oylik ajratmalarini tekshiradi.
Bu xato, 1% to‘layverish|IT-Park oldida qarz|Qoida 2026-yil 1-aprelda o‘zgardi. To‘lanmagan ajratma sabab maqomni yo‘qotish mumkin.
Eksport ulushini tekshirish|Yana 1%|U chet elda ikkita mijoz topdi. Eksport yetarli bo‘lgach, stavka yana pasaydi.
Tahlil bo‘limidan so‘rash|Yaxshi grafiklar, javob esa yo‘q|Tahlil bo‘limi bozorni o‘rganadi. Kompaniyaning o‘z stavkasini monitoring jamoasi tekshiradi.
Endi yana qarzim ham bor!|Eksport oshdi, yana 1% to‘laymiz!|Grafiklar chiroyli. Lekin mening stavkam qancha?
Daromad guruhingizni aniqlang|Yiliga 5 mlrd so‘mdan kam bo‘lsa, eksport qoidasi qo‘llanmaydi.
Eksport ulushini hisoblang|2026-yil apreldan kamida 20%, 2027-yil yanvardan 35%.
To‘g‘ri stavkani to‘lang|Eksport yetarli bo‘lsa 1%. Aks holda 2%, 100 mlrd so‘mdan esa 3%.
Yillik daromadingiz qancha?|8 mlrd so‘mga yaqin.
Shundan qanchasi eksport?|12% atrofida.
Daromad 8 mlrd so‘m, 2026-yilda eksport 25%. Stavka qancha?|1%|2%|3%|Ulush 20% dan yuqori, shuning uchun past stavka saqlanadi. 2027-yilda 35% kerak bo‘ladi.
Biz butun bozorni o‘rganamiz. Stavkangizni Rezidentlar bilan ishlash bo‘limidagi monitoring jamoasi biladi.
Eng kam ulush 2026-yil 1-apreldan 20%, 2027-yil 1-yanvardan 35%.|Umumiy daromadning 1%, 2% yoki 3%. Bu daromad va eksportga bog‘liq.|Yangi qoida. Eski FAQda hamma uchun 1% deyilgan.
#22
Chat-robotlar
Chet ellik dasturchi
Biz rezidentmiz, chet eldan dasturchi topdik. Unga ishlash uchun ruxsatnoma kerakmi?
Rezidentlarni ro‘yxatga olish sho‘basi rezidentlar so‘rasa, huquqiy yordamni tashkil qiladi.
IT-Park kadrlar bo‘limi ishga olsin|Kadrlar bo‘limi IT-Parkka odam oladi|Ish beruvchi sizning kompaniyangiz. Rezidentlar uchun qoidalarni Rezidentlar bilan ishlash bo‘limi tushuntiradi.
Hujjatsiz pul to‘lash|Inspektor keldi|Ruxsatnoma kerak emas degani shartnoma kerak emas degani emas. Har bir xodimga shartnoma kerak.
Rezidentlar uchun qoidani tekshirish|Yangi hamkasb keldi|Ruxsatnoma kerak bo‘lmadi. U shaxsiy raqam oldi, shartnoma imzoladi va ish boshladi.
To‘g‘ri, u ularda emas, bizda ishlaydi.|Jarima, u esa uyiga qaytib ketishiga oz qoldi!|U shu yerda, hamma hujjat joyida!
Ruxsatnoma haqida o‘ylamang|Rezidentlar xorijiy mutaxassisni ruxsatnomasiz ishga oladi.
Uning shaxsiy raqamini (PINFL) oling|Uni Davlat xizmatlari markazi beradi.
Shartnoma tuzing va ro‘yxatdan o‘tkazing|Xodimlar my.mehnat.uz orqali ro‘yxatga olinadi.
Siz rezidentmisiz?|Ha, ikki yildan beri.
U qayerda ishlaydi?|Shu yerda, Toshkentdagi ofisimizda.
U O‘zbekistonda avval nimani oladi?|Shaxsiy raqam (PINFL)|Ishlash ruxsatnomasi|Yangi diplom|Keyin shartnoma va ro‘yxatdan o‘tish keladi.
Biz faqat IT-Parkning o‘ziga odam olamiz. Rezidentlar qoidalarini Rezidentlar bilan ishlash bo‘limi biladi.
Rezidentlar xorijiy mutaxassislarni ishlash huquqi tasdig‘isiz ishga olishi mumkin.|Unga PINFL va mehnat shartnomasi kerak. Shartnoma my.mehnat.uz da ro‘yxatdan o‘tadi.
#23
Foto ilova
Minglab xaridorlar
Ilovamizni chet eldagi onlayn do‘konlarda sotamiz. Har bir xaridor bilan shartnoma kerakmi?
Mahalliy IT-kompaniyalar sho‘basi rezidentlarga mahsulotini chet elda sotishda yordam beradi.
Onlayn eksportni Global Growthdan so‘rash|Qog‘ozbozliksiz eksport|U onlayn do‘konlarda eksport shartnomasisiz sotadi, butun daromad hisobotlarida ko‘rinadi.
Pulni chet eldagi kartada qoldirish|Daromad haqida jiddiy savollar|Ajratma umumiy daromaddan hisoblanadi. Yashirin savdo maqomni xavf ostiga qo‘yadi.
Shartnomalarni yuristlarga yozdirish|Rezidentlar uchun emas|Yuridik bo‘lim IT-Parkning o‘z shartnomalari bilan ishlaydi. Eksportda rezidentlarga Global Growth yordam beradi.
Minglab xaridor, qog‘ozbozlik esa yo‘q!|Bu juda yomon fikr ekan!|Yaxshi. 5 000 ta shartnoma istamagan edim.
Onlayn do‘kon orqali soting|Rezidentlarga buning uchun eksport shartnomasi kerak emas.
Pulni kompaniya hisobiga oling|Do‘konning savdo hisobotlarini saqlang.
Uni hisobotlaringizga kiriting|Bu daromad ajratma va eksport ulushiga ham kiradi.
Odamlar qanday to‘laydi?|Karta bilan, do‘konning o‘zida.
Nechta xaridoringiz bor?|Besh mingga yaqin.
Onlayn do‘konda sotish uchun nima kerak?|Eksport shartnomasi kerak emas|Har bir xaridor bilan shartnoma|Har bir davlatda kompaniya|Rezidentlar onlayn do‘konlarda eksport shartnomasisiz sotishi mumkin.
Biz IT-Parkning o‘z shartnomalarini yozamiz. Chet elda sotishga Global Growth yordam beradi.
Rezidentlar onlayn do‘konlar orqali xizmatlarni eksport shartnomasisiz eksport qilishi mumkin.|Ajratma umumiy daromaddan hisoblanadi.
#24
Veb-studiya
Yangi faoliyat
Yangi ish boshlamoqchimiz. U biznes-rejamizda yo‘q. Mumkinmi?
Rezidentlarni ro‘yxatga olish sho‘basi biznes-rejalarni tekshiradi va Ekspertlar kengashiga yuboradi.
Hozir boshlab, keyin aytish|Auditda muammo|Yillik audit rejada yo‘q faoliyatni aniqladi. Bu maqomni yo‘qotishga olib kelishi mumkin.
Strategiya jamoasidan so‘rash|Ular IT-Park uchun reja tuzadi|Strategiya jamoasi IT-Parkning o‘z rejalari ustida ishlaydi. Rezidentlar rejasi Rezidentlar bilan ishlash bo‘limiga boradi.
Yangi biznes-reja yuborish|Yangi faoliyat ma’qullandi|Yangi reja ma’qullandi, u ertasi kuni ertalab ish boshladi.
Auditor buni besh daqiqada topdi!|Zo‘r reja. Lekin u meniki emas.|Ma’qullandi! Ertaga boshlaymiz!
Rasmiy ro‘yxat bilan solishtiring|Rezidentlar faoliyati shu ro‘yxatdan olinadi.
Yangi biznes-reja yuboring|Ish boshlashdan oldin, portal orqali.
Ma’qullangach boshlang|Ungacha faqat eski rejadagi ishlarni qiling.
Yangi g‘oya nima?|Boshqa kompaniyalar uchun o‘yin dizayni.
U rasmiy ro‘yxatda bormi?|Hali tekshirmadim.
U qachon boshlashi mumkin?|Yangi reja ma’qullangach|Bugun|Yillik auditdan keyin|O‘yin dizayni ro‘yxatda bor, lekin baribir avval reja kerak.
Biz IT-Park kelajagini rejalashtiramiz. Biznes-rejangiz Rezidentlar bilan ishlash bo‘limiga boradi.
Yangi faoliyat uchun IT-Park ma’qullagan yangi biznes-reja kerak.|Ro‘yxatdan tashqari faoliyat sabab maqom bekor qilinishi mumkin.|Reja yangi faoliyat boshlanishidan oldin ma’qullanadi.
#25
Yuklarni kuzatish
Keyingi qadam nima?
Mahsulot va birinchi foydalanuvchilar bor, eksport yo‘q. Bizga mos dastur bormi?
Startap ekotizimi sho‘basi istiqbolli startaplar reyestrini yuritadi va investorlar bilan ishlaydi.
Kattaroq bo‘lguncha kutish|Raqobatchi tezroq chiqdi|Dastur yosh kompaniyalar uchun tuzilgan. Kutish faqat vaqtni oladi.
Marketingdan reklama buyurtma qilish|Bitta kompaniya uchun emas|Marketing IT-Parkning o‘zini targ‘ib qiladi. Dasturlarni startaplar jamoasi biladi.
Digital Startups dasturiga ariza berish|Dasturga qabul qilindi|Ekspertlar yetarli ball berdi, dastur bilan birga rezidentlik ham keldi.
Biz kutgunimizcha mijozlarimizni olib ketishdi.|Startaplar jamoasi qayerda o‘zi?|Qabul qilindik! Rezident ham bo‘ldik!
startupbase.uz orqali ariza bering|Shakl va hujjatlarni o‘sha yerga yuboring.
Mahsulotni ekspertlarga ko‘rsating|40 balldan 20 ball kerak. Bu 10 ish kunigacha davom etadi.
Rezidentlikni ham oling|2026-yil apreldan u dastur bilan birga, eksport talabisiz beriladi.
Kompaniya necha yoshda?|Ikki yosh.
Chet elda sotasizmi?|Hali yo‘q.
Bu yerda rezidentlik uchun eksport kerakmi?|Yo‘q, bu dasturda kerak emas|Ha, kamida 20%|Ha, 50% dan ko‘p|Ishtirokchilar uchun eng kam eksport talabi yo‘q.
Biz IT-Parkni to‘liq targ‘ib qilamiz. Dasturlarni Startaplar jamoasidan so‘rang.
5 yoshdan katta bo‘lmagan kompaniyalar.|Birinchi tekshiruv: 5 ish kunigacha. Ekspertlar: yana 10 kungacha.|2026-yil 1-apreldan ishtirokchilar rezidentlikni avtomatik oladi.
#26
Masofaviy yordam jamoasi
Umuman ofis yo‘q
Biz rezidentmiz va hammamiz uydan ishlaymiz. Ofis ijaraga olishimiz shartmi?
IT-Park rezidentlarga virtual ofis hujjatlarini tayyorlashda yordam beradi.
Virtual ofis so‘rash|Xonasiz manzil|Kompaniyaning rasmiy manzili bor, hamma esa uydan ishlayveradi.
Infratuzilmadan xona ijaraga olish|Sizga xona kerak emas|Infratuzilma binolar bilan ishlaydi. Masofaviy jamoalar uchun virtual ofis bor.
Hujjatga istalgan manzilni yozish|Kompaniyani hech kim topolmadi|Kompaniyani o‘z manzilidan topish mumkin bo‘lishi kerak. Bank ham savol berdi.
Devorsiz ofis. Ajoyib!|To‘g‘ri. U yerda hech kim o‘tirmasdi.|Bank to‘lovlarimizni to‘xtatib qo‘ydi!
Ikki shartni tekshiring|Siz rezidentsiz va kompaniya rahbari O‘zbekiston fuqarosi.
Virtual ofis kelishuvini imzolang|Hujjatlarda IT-Park yordam beradi.
Yuridik manzilni o‘zgartiring|Keyin 10 ish kuni ichida IT-Parkka ayting.
Qachondan beri rezidentsiz?|Yanvardan beri.
Direktor kim?|Men, O‘zbekiston fuqarosiman.
Kompaniya rahbari kim bo‘lishi kerak?|O‘zbekiston fuqarosi|Istalgan odam|Yurist|Bu shart virtual ofis qoidalarida yozilgan.
Uydan ishlaydiganlarga xonami? Virtual ofis haqida Rezidentlar bilan ishlash bo‘limidan so‘rang.
Rezidentlar virtual ofis orqali ishlashi mumkin.|Kompaniya rahbari O‘zbekiston fuqarosi bo‘lishi kerak.|Yangi manzil haqida 10 ish kuni ichida xabar beriladi.
#27
Xorijiy do‘konlar uchun dizayn
2028-yilda tugaydimi?
Soliq imtiyozlari 2028-yilda tugar ekan deb eshitdim. Xavotir olaylikmi?
Rezidentlar monitoringi sho‘basi soliq va bojxona imtiyozlari bo‘yicha maslahat beradi.
Ha, 2028-yilda yopilishni rejalash|Bekorga tuzilgan reja|Eksportchilar uchun imtiyozlar uzaytirilgan. U eng yaxshi dizaynerlarini yo‘qotishiga oz qoldi.
Strategiya jamoasidan so‘rash|Faqat umumiy manzara|Ular strategiyani biladi. Alohida kompaniya imtiyozini monitoring jamoasi bilan tekshiradi.
Eksportni monitoring bilan tekshirish|2040-yilgacha xotirjam|Daromadining katta qismi eksport, demak ko‘p yilga oldindan reja tuza oladi.
Butun jamoamni bekorga qo‘rqitibman.|Qiziq. Lekin mening kompaniyam-chi?|2040-yil! Endi yana o‘n kishini ishga olsam bo‘ladi!
Yillik eksportingizni hisoblang|Rezidentlik faoliyatidan tushgan daromadning 50% dan ko‘pi kerak.
Isbotini saqlang|Ulushni shartnomalar, bank hujjatlari va hisobotlar ko‘rsatadi.
2040-yil 1-yanvargacha reja tuzing|QQS bu uzaytirishga kirmaydi, uni alohida rejalang.
Eksportingiz qancha?|Daromadimizning 70% ga yaqini.
Aniq nima qilasiz?|Faqat rezidentlar ro‘yxatidagi faoliyatni.
Qancha eksport ulushi imtiyozni 2040-yilgacha saqlaydi?|50% dan ko‘p|Kamida 10%|100%|Eski FAQ 2028-yilda to‘xtaydi. 2024-yil oktabrdagi farmon eksportchilar uchun muddatni uzaytirgan.
Biz umumiy manzarani ko‘ramiz. Kompaniyangizni Rezidentlar bilan ishlash bo‘limidagi monitoring jamoasi tekshiradi.
Eksporti 50% dan ko‘p kompaniyalar uchun imtiyozlar 2040-yil 1-yanvargacha uzaytirilgan.|QQS uzaytirishga kirmaydi.|Eski FAQda hali ham 2028-yil deyilgan.
`;
// Cases 28–64, one line each: topic|question|background|the right action|the duty of the division|the item in the file
const DESK_UZ = `Arizalar navbati|Kompaniyamiz o‘tgan hafta ariza bergan edi. Uning qayerdaligini kim tekshira oladi?|Rezidentlik bo‘yicha birinchi qarorni kutyapmiz.|Arizani kuzatish|Ro‘yxatga olish sho‘basi rezidentlik arizalari bilan ishlaydi.|Topshirish kvitansiyasi
Bojxona savoli|Buxgalterimiz rezident imtiyozlarini tushunmoqchi. Kim tushuntirib beradi?|Maqomimiz bor, uskuna importi bo‘yicha maslahat kerak.|Imtiyozlar bo‘yicha maslahat olish|Rezidentlar monitoringi soliq va bojxona imtiyozlari bo‘yicha maslahat beradi.|Uskuna tavsifi
Takroriy so‘rovlar|Ta’sischilar bir ma’lumotni ikki marta kirityapti. Bu jarayonni kim yaxshilaydi?|Bu rezidentlar bilan ishlaydigan bir nechta jamoada uchraydi.|Rezidentlar bilan ishlash jarayonini ko‘rib chiqish|Rezidentlar bilan ishlash bo‘limi rezidentlarga xizmat ko‘rsatishni takomillashtiradi.|Takroriy so‘rovlar namunalari
Xizmatni tekshirish|Ikki mijozga turlicha xizmat ko‘rsatildi. Buni standartimiz bilan kim solishtiradi?|Ikkala qo‘ng‘iroq ham BPO xizmatimizga tushgan.|BPO monitoringi bilan uchrashish|BPO monitoringi xizmat sifatini standartlar bo‘yicha baholaydi.|Qo‘ng‘iroqlar sifati baholari
Manfaatlar to‘qnashuvi|Qaror oldidan yetkazib beruvchi sovg‘a taklif qildi. Xavfni kim baholaydi?|Jamoamizga noto‘g‘ri ta’sir bo‘lishini istamaymiz.|Korrupsiya xavfi haqida xabar berish|Komplayens korrupsiyani aniqlaydi va oldini oladi.|Taklif qayd etilgan yozuv
Qoida loyihasi|Yangi ichki qoida amaldagisiga zid ko‘rinyapti. Uni kim ko‘rib chiqadi?|Matn hali loyiha holatida.|Qoida loyihasini ko‘rib chiqish|Yuridik bo‘lim normativ hujjatlarni tayyorlash va ekspertizadan o‘tkazishda qatnashadi.|Belgilangan bandlar
Yo‘qolgan xat|Kelgan xat hisobga olinmagan. Uni qayerdan izlaymiz?|Xat Direksiyaga topshirilgan.|Xatning yo‘lini aniqlash|Ijro intizomi Direksiyada hujjatlar bilan ishlashni tashkil qiladi.|Topshirish yozuvi
Yangi tayinlov|Jamoamiz rahbar tanladi. Tayinlashda kim yordam beradi?|Bu ichki lavozim.|Xodim tayinlashni kelishish|Kadrlar bo‘limi xodimlarni tayinlashni kelishishda yordam beradi.|Lavozim tavsifi
Demo kechasi|O‘nta jamoaning prototipi bor. G‘oyamizni kim jonli namoyishga aylantiradi?|Mahsulotlar namoyishi kechasi uchun format kerak.|Tadbir formatini rejalash|Tadbirlar bo‘limi yirik tadbirlar konsepsiyasi va maqsadlarini ishlab chiqadi.|Namoyish dasturi
Festival uslubi|Festivalimizga vizual uslub kerak. Uni kim chizib beradi?|Logotip va veb-grafika kerak.|Dizayner bilan uchrashish|Dizayn jamoasi raqamli va reklama maqsadlari uchun logotip va grafika tayyorlaydi.|Vizual topshiriq
Yangiliklar|Mahalliy gazeta taqdimotimiz haqida yozmoqchi. Javobni kim muvofiqlashtiradi?|Muxbir intervyu so‘rayapti.|Matbuot bilan aloqani tashkil qilish|PR va marketing mahalliy OAV bilan aloqani yuritadi.|Muxbir savollari
Universitetlar almashinuvi|Chet eldagi universitet almashinuv taklif qildi. Hamkorni kim o‘rganadi?|Avval universitet haqida ma’lumot kerak.|Xalqaro hamkorlikni o‘rganish|Xalqaro aloqalar bo‘limi ehtimoliy hamkorlar haqida ma’lumot yig‘adi.|Universitet haqida ma’lumotnoma
Birinchi frilans ish|Tumanimiz ayollari IT frilansni sinab ko‘rmoqchi. To‘siqlarni tushunishga kim yordam beradi?|Ko‘p ishtirokchilar onlayn ish topishda qiynalyapti.|Inklyuziv ishtirokni muhokama qilish|Inklyuziya jamoasi ayollar, yoshlar va frilanserlarning IT sohasiga kirishidagi to‘siqlarni o‘rganadi.|Ishtirokchilar fikrlari
Darsdan keyin|Tumanimizda o‘smirlar uchun IT sinf ochmoqchimiz. O‘qitish haqida kim bilan gaplashamiz?|O‘quvchilar dasturlashni o‘rganmoqchi.|O‘quv markazi ustozi bilan uchrashish|O‘quv markazlari tumanlardagi yoshlarga IT o‘rgatadi.|Sinf ro‘yxati
Filialda seminar|Hududimizdagi firmalarga xorijiy mijoz topishda yordam kerak. Nimadan boshlaymiz?|Mahalliy filialda dastur o‘tkazmoqchimiz.|Filialda seminar rejalash|Hududiy filiallar mahalliy eksport salohiyatini oshirish vositalarini ishlab chiqadi.|Mahalliy kompaniyalar so‘rovi
Hududiy markaz|Hududimiz yangi filialga tayyorlanyapti. Uni kim tashkil qiladi?|Hududda doimiy vakillik kerak.|Filial ochishni muhokama qilish|Hududiy infratuzilma ishiga filiallarni tashkil qilish ham kiradi.|Hududlar qamrovi xaritasi
Toronto yordam xizmati|Torontodagi jamoamiz mijozlarga O‘zbekistondan xizmat ko‘rsatmoqchi. Kim bilan uchrashamiz?|Kanadadan turib masofaviy yordam beramiz.|Shimoliy Amerika jamoasi bilan bog‘lanish|Shimoliy Amerika jamoasi shu mintaqadan xizmat eksport qiluvchi kompaniyalarni jalb qiladi.|Kanada kompaniyasi haqida ma’lumot
Berlin studiyasi|Berlin studiyamiz Toshkentda jamoa ochishni o‘ylayapti. Mintaqamiz bilan kim ishlaydi?|Bosh kompaniyamiz Germaniyada.|Yevropa jamoasi bilan bog‘lanish|Yevropa jamoasi Yevropadan xizmat eksport qiluvchi firmalarni jalb qiladi.|Nemis studiyasi haqida ma’lumot
Qohira dizayn laboratoriyasi|O‘zbekistonda xizmatlar eksporti jamoasini ochmoqchimiz. Qohira kimga qaraydi?|Dizayn laboratoriyamiz Misrda.|Yaqin Sharq va Shimoliy Afrika jamoasi bilan bog‘lanish|Yaqin Sharq va Shimoliy Afrika jamoasi shu bozorlardan xizmat eksport qiluvchi kompaniyalarni jalb qiladi.|Misr laboratoriyasi haqida ma’lumot
Istanbul platformasi|Istanbuldagi kompaniyamiz ikkinchi muhandislik markazini ochmoqchi. Biz qaysi jamoaga qaraymiz?|Bosh ofisimiz Turkiyada qoladi.|MDH va Turkiya jamoasi bilan bog‘lanish|MDH va Turkiya jamoasi shu bozorlardan xizmat eksport qiluvchi firmalarni jalb qiladi.|Istanbul kengayish rejasi
Seul o‘yinlar jamoasi|Keyingi yordam ofisi uchun O‘zbekistonni ko‘ryapmiz. Bozorimizga kim javob beradi?|Biz Janubiy Koreyadanmiz.|Osiyo jamoasi bilan bog‘lanish|Osiyo jamoasi Osiyo bozorlaridan xizmat eksport qiluvchi kompaniyalarni jalb qiladi.|Seul jamoasi taklifi
Mahalliy dastur|O‘zbekistondagi mahsulotimizga chet eldan birinchi so‘rovlar keldi. Yangi bozorga chiqishda kim yordam beradi?|Biz amaldagi mahalliy IT-Park rezidentimiz.|Mahalliy IT eksportni muhokama qilish|Mahalliy IT-kompaniyalar jamoasi rezidentlar xizmat va mahsulotlari eksportini qo‘llaydi.|Chet eldan so‘rovlar
Uchta bozor|Uchta mintaqaviy eksport jamoasining rejalari takrorlanyapti. Ularni kim muvofiqlashtiradi?|Rejalar Yevropa, Osiyo va Shimoliy Amerikani qamraydi.|Eksport jamoalarini muvofiqlashtirish|Eksport boshqaruvi mintaqaviy eksport bo‘linmalarini muvofiqlashtiradi.|Birlashtirilgan aloqalar ro‘yxati
Yangi kontaktlar|O‘zbekistonga taklif qilish uchun xorijiy xizmat kompaniyalarini qayerdan izlaymiz?|Turli bozorlarda yangi manbalar kerak.|Istiqbolli loyihalar ofisi bilan uchrashish|Istiqbolli loyihalar ofisi xizmat eksport qiluvchi xorijiy kompaniyalar manbalarini izlaydi.|Soha tarmoqlari ro‘yxati
Yangi noutbuklar|Aktivlar ro‘yxatimiz eskirgan. Yangi noutbuklarni kim hisobga oladi?|Uskuna Direksiyaga tegishli.|Asosiy vositalarni hisobga olish|Buxgalteriya asosiy vositalar va inventar hisobini yuritadi.|Yetkazib berish varaqasi
Bino xarajatlari|Binoni saqlash qancha turishini bilmoqchimiz. Qayerga boramiz?|Ta’mirlash va kommunal xarajatlarni solishtiryapmiz.|Bino xarajatlarini ko‘rib chiqish|Moliya bo‘limi binoni ekspluatatsiya qilish xarajatlarini qoplash bilan shug‘ullanadi.|Kommunal to‘lov hisoblari
Kelajak xarajatlari|Rahbarlarimizga xarajatlarning uzoq muddatli ko‘rinishi kerak. Prognozni kim tuzadi?|Bir necha yilga oldindan reja tuzyapmiz.|Moliyaviy reja tuzish|Iqtisodiyot va moliya bo‘limi o‘rta va uzoq muddatli moliyaviy rejalarni tuzadi.|Pul oqimi prognozi
Budjet tekshiruvi|Xarajatlar g‘ayrioddiy ko‘rinyapti. Budjet intizomini kim mustaqil tekshiradi?|Budjet mablag‘lari nazoratini ko‘ryapmiz.|Ichki audit bilan uchrashish|Ichki audit budjet intizomini mustahkamlaydi va qoidabuzarliklarning oldini oladi.|Budjetdan chetga chiqish hisoboti
Ofis tozaligi|Umumiy joylar uchun yangi tozalash jadvali kerak. Bu ishni kim boshqaradi?|Bosh ofisda har hafta bir necha joy tozalanmay qoladi.|Xo‘jalik bo‘limi bilan uchrashish|Ma’muriyat bosh ofisdagi xo‘jalik ishlari va tozalikni nazorat qiladi.|Tozalash jurnali
Joy tanlash|Davlat qurilish loyihasiga yer kerak. Yer ajratishda kim yordam beradi?|Bino hukumat qarorida ko‘zda tutilgan.|Yer ajratishni muhokama qilish|Qurilish loyihalari jamoasi davlat qurilish loyihalariga yer ajratishda qatnashadi.|Mos joylar rejasi
Qurilishni ko‘rish|Yangi to‘siq devorlar chizmaga o‘xshamayapti. O‘rnatishni kim nazorat qiladi?|Qurilish ishlari hali tugamagan.|Qurilish borishini tekshirish|Infratuzilmani rivojlantirish bo‘limi qurilish va montaj ishlarini kuzatadi.|Qurilish joyi suratlari
Natijalar hisoboti|Rezidentlar natijasi haqida grafiklarimiz bir-biriga mos emas. Umumiy o‘lchovni kim belgilaydi?|Jamoalar turli ko‘rsatkichlardan foydalanadi.|Samaradorlik ko‘rsatkichlarini tuzish|Tahliliy tadqiqotlar bo‘limi rezidentlar faoliyati ko‘rsatkichlari va hisobot tizimini ishlab chiqadi.|Ko‘rsatkichlar ta’rifi
Raqamli yo‘l xaritasi|Tadqiqot jamoalarimizga raqamli texnologiyalar bo‘yicha umumiy yo‘nalish kerak. Uni kim belgilaydi?|Barcha loyihalar uchun bitta strategiya istaymiz.|Raqamli strategiya ishlab chiqish|Strategiya boshqarmasi tahliliy tadqiqotlar va raqamli texnologiyalar strategiyasini ishlab chiqadi.|Tadqiqot ustuvorliklari
Investorlar tarmog‘i|Mahalliy va xorijiy investorlar umumiy tanishuv istaydi. Bu aloqalarni kim quradi?|Investorlar doimiy hamkorlik istaydi.|Investorlar bilan aloqalar jamoasi bilan uchrashish|Investitsiya jamoasi mahalliy va xorijiy investorlar bilan hamkorlikni rivojlantiradi.|Qiziqqan investorlar ro‘yxati
Venchur bitimi|Fond va ta’sischi bitimni muhokama qilishga tayyor. Ularni kim uchrashtiradi?|Loyihaga venchur moliyalashtirish kerak.|Venchur investitsiyalar jamoasi bilan uchrashish|Investitsiya jalb qilish bo‘limi investor va startaplar o‘rtasidagi venchur bitimlarni qo‘llaydi.|Investitsiya taklifi
Ta’sischilar hamjamiyati|Shahrimizdagi yangi ta’sischilarga yordam dasturi kerak. Uni kim tuza oladi?|Butun bir guruhni qo‘llab-quvvatlamoqchimiz.|Startaplarga yordamni rejalash|Startaplar boshqarmasi startap ekotizimini rivojlantirish va qo‘llash choralarini tashkil qiladi.|Ta’sischilar ehtiyoji so‘rovi
Loyihalar reyestri|Prototipimiz istiqbolli loyihalar ro‘yxatiga tayyor. Ro‘yxatni kim yuritadi?|Startapimizni topish oson bo‘lishini istaymiz.|Startaplar reyestrini muhokama qilish|Startap ekotizimi sho‘basi istiqbolli startap-loyihalar reyestrini yuritadi.|Prototip tavsifi`;
