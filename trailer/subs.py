"""Subtitles in English, Russian and Uzbek (Latin) from the narration timings.

The English text is the transcript of the supplied ElevenLabs narration.
The Russian and Uzbek lines are translations by Claude and should be read by a
native speaker before publication.
"""
import json, pathlib

HERE = pathlib.Path(__file__).resolve().parent
# where each narration file starts on the timeline (seconds)
NARR_AT = [0.6, 12.6, 25.5, 40.5, 57.5, 73.5, 90.5, 103.5, 118.5, 132.5, 148.6]

RU = [
    ["Что, если игра может стать чем-то большим, чем развлечение?",
     "Что, если она подготовит вас к настоящей карьере и позволит влиять на будущее цифровой экономики?"],
    ["Представляем IT Park Simulator. Создайте своего персонажа, выберите отдел,",
     "выберите должность и начните путь в технологической экосистеме Узбекистана."],
    ["Войдите в виртуальное рабочее пространство, вдохновлённое IT Park Uzbekistan.",
     "Исследуйте современные офисы, пользуйтесь лифтами, знакомьтесь с коллегами и проведите свой первый",
     "рабочий день совершенно по-новому."],
    ["Ваши обязанности — больше, чем простые миссии.",
     "Профессиональные задания на основе реальных положений об отделах учат вас",
     "анализировать информацию, готовить отчёты, проверять документы и принимать важные решения."],
    ["Встречайте амбициозных основателей стартапов, поддерживайте новые технологические компании и помогайте резидентам",
     "преодолевать трудности бизнеса.",
     "Ваши решения влияют на их развитие, удовлетворённость и будущие возможности."],
    ["Работайте вместе с другими игроками в одной общей организации.",
     "Разные отделы, разные обязанности, одна общая цель.",
     "Обменивайтесь информацией, координируйте проекты и решайте задачи как профессиональная команда."],
    ["И поскольку работа — это ещё и люди, наслаждайтесь кофе-брейком, взаимодействуйте с окружением,",
     "общайтесь с коллегами и почувствуйте повседневную жизнь современного технологического офиса."],
    ["Смотрите, как ваши усилия меняют ситуацию.",
     "Компании растут, появляются новые рабочие места, проекты продвигаются,",
     "и виртуальная технологическая экосистема развивается",
     "благодаря решениям своих сотрудников."],
    ["Развивайте профессиональные навыки, улучшайте результаты и продвигайтесь по карьерной лестнице.",
     "От первого задания до стратегического руководства — каждое достижение открывает новые возможности."],
    ["Наше видение выходит за рамки игр.",
     "IT Park Simulator может стать платформой для адаптации сотрудников,",
     "университетского образования, профессионального обучения и индивидуальных организационных симуляций."],
    ["Созданный с мыслью о цифровом будущем Узбекистана, этот проект объединяет игры,",
     "образование, инновации и профессиональное развитие. Новый способ учиться, новый способ работать,",
     "новый способ играть. IT Park Simulator. Ваша карьера, ваши решения, ваше будущее."],
]

UZ = [
    ["Agar o‘yin shunchaki ko‘ngilochar narsadan ko‘proq bo‘la olsa-chi?",
     "Agar u sizni haqiqiy kasbga tayyorlasa va raqamli iqtisodiyot kelajagini shakllantirishga imkon bersa-chi?"],
    ["IT Park Simulator bilan tanishing. O‘z qahramoningizni yarating, bo‘limingizni tanlang,",
     "lavozimingizni belgilang va O‘zbekiston texnologik ekotizimidagi yo‘lingizni boshlang."],
    ["IT Park Uzbekistan’dan ilhomlangan virtual ish joyiga qadam qo‘ying.",
     "Zamonaviy ofislarni o‘rganing, liftlardan foydalaning, hamkasblar bilan tanishing va birinchi",
     "ish kuningizni butunlay yangi nigoh bilan o‘tkazing."],
    ["Vazifalaringiz oddiy topshiriqlardan ko‘proq.",
     "Bo‘limlarning haqiqiy nizomlariga asoslangan kasbiy topshiriqlar sizdan",
     "ma’lumotni tahlil qilish, hisobot tayyorlash, hujjatlarni ko‘rib chiqish va muhim qarorlar qabul qilishni talab qiladi."],
    ["Intiluvchan startap asoschilari bilan uchrashing, yangi texnologik kompaniyalarni qo‘llab-quvvatlang va rezidentlarga",
     "biznes qiyinchiliklarini yengishda yordam bering.",
     "Qarorlaringiz ularning rivojlanishi, mamnuniyati va kelajakdagi imkoniyatlariga ta’sir qiladi."],
    ["Boshqa o‘yinchilar bilan bitta umumiy tashkilotda birga ishlang.",
     "Turli bo‘limlar, turli vazifalar, bitta umumiy maqsad.",
     "Ma’lumot almashing, loyihalarni muvofiqlashtiring va muammolarni professional jamoa sifatida hal qiling."],
    ["Ish bu odamlar hamdir: qahva tanaffusidan bahramand bo‘ling, atrof bilan muloqot qiling,",
     "hamkasblar bilan uchrashing va zamonaviy texnologik ish joyining kundalik hayotini his qiling."],
    ["Harakatlaringiz natija berayotganini kuzating.",
     "Kompaniyalar o‘sadi, yangi ish o‘rinlari paydo bo‘ladi, loyihalar oldinga siljiydi",
     "va virtual texnologik ekotizim",
     "xodimlarining qarorlari orqali rivojlanadi."],
    ["Kasbiy ko‘nikmalaringizni rivojlantiring, natijalaringizni yaxshilang va martabangizda o‘sing.",
     "Birinchi topshiriqdan strategik rahbarlikkacha har bir yutuq yangi imkoniyatlar ochadi."],
    ["Bizning maqsadimiz o‘yindan kengroq.",
     "IT Park Simulator xodimlarni ishga moslashtirish,",
     "universitet ta’limi, kasbiy o‘qitish va tashkilotlarga moslashtirilgan simulyatsiyalar uchun platforma bo‘lishi mumkin."],
    ["O‘zbekistonning raqamli kelajagini o‘ylab yaratilgan bu loyiha o‘yin,",
     "ta’lim, innovatsiya va kasbiy rivojlanishni birlashtiradi. O‘rganishning yangi yo‘li, ishlashning yangi yo‘li,",
     "o‘ynashning yangi yo‘li. IT Park Simulator. Sizning martabangiz, sizning qarorlaringiz, sizning kelajagingiz."],
]


def ts(t):
    ms = int(round(t * 1000))
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def wrap(text, width):
    """Two balanced lines at most; longer cues are split into several cues."""
    words, lines, cur = text.split(), [], ''
    for w in words:
        if len(cur) + len(w) + 1 > width and cur:
            lines.append(cur)
            cur = w
        else:
            cur = (cur + ' ' + w).strip()
    lines.append(cur)
    return lines


def cues(lang):
    nar = json.load(open(HERE / 'narration.json', encoding='utf-8'))
    out = []
    for k, key in enumerate(sorted(nar)):
        for j, (a, b, en) in enumerate(nar[key]):
            text = {'en': en, 'ru': RU[k][j], 'uz': UZ[k][j]}[lang]
            lines = wrap(text, 46)
            groups = [lines[i:i + 2] for i in range(0, len(lines), 2)]
            t0, t1 = NARR_AT[k] + a, NARR_AT[k] + b
            total = sum(len(' '.join(g)) for g in groups)
            t = t0
            for g in groups:
                d = (t1 - t0) * len(' '.join(g)) / total
                out.append((t, t + d - 0.04, '\n'.join(g)))
                t += d
    return out


def write_all(folder):
    folder.mkdir(parents=True, exist_ok=True)
    names = {'en': 'IT_Park_Simulator_Trailer_EN.srt', 'ru': 'IT_Park_Simulator_Trailer_RU.srt', 'uz': 'IT_Park_Simulator_Trailer_UZ.srt'}
    for lang, name in names.items():
        with open(folder / name, 'w', encoding='utf-8') as f:
            for i, (a, b, t) in enumerate(cues(lang), 1):
                f.write(f'{i}\n{ts(a)} --> {ts(b)}\n{t}\n\n')
    return {k: folder / v for k, v in names.items()}


if __name__ == '__main__':
    print(write_all(HERE / 'out'))
