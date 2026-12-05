export type HeroClassId = 'archmage' | 'bard' | 'ranger' | 'eastern';

export type StageId =
  | 'prologue'
  | 'class_select'
  | 'map'
  | 'cartographer'
  | 'timekeeper'
  | 'tavern'
  | 'potion'
  | 'oracle'
  | 'boss'
  | 'vault';

export type AbilityVfx =
  | 'wind_vortex'
  | 'mountain_lightning'
  | 'boombox_bass'
  | 'shadow_slash'
  | 'compass_boomerang'
  | 'rose_petals'
  | 'turquoise_beam'
  | 'seal_china'
  | 'potion_shield'
  | 'ultimate_storm';

export interface HeroAbility {
  id: string;
  name: string;
  icon: string;
  vfx: AbilityVfx;
  color: string;
  desc: string;
  isDefense?: boolean;
}

export interface HeroClass {
  id: HeroClassId;
  name: string;
  subtitle: string;
  portrait: string;
  accentColor: string;
  outfitNote: string;
  tagline: string;
  stats: { label: string; value: string }[];
  attackNames: [string, string];
  abilities: HeroAbility[];
  narratorQuips: {
    cartographer: string;
    timekeeper: string;
    tavern: string;
    potion: string;
    oracle: string;
    boss: string;
  };
}

export interface TravelItem {
  order: number;
  id: string;
  country: string;
  city: string;
  locationLabel: string;
  dateLabel: string;
  sortDate: string;
  mainPhoto: string;
  hintPhoto: string;
  memoryNote: string;
}

export interface TavernQuestion {
  id: string;
  statement: string;
  isTrue: boolean;
  reactionCorrect: string;
  reactionWrong: string;
}

export interface PotionIngredient {
  id: string;
  name: string;
  emoji: string;
  color: string;
  effect: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export const HERO_CLASSES: HeroClass[] = [
  {
    id: 'archmage',
    name: 'Архимаг Вершин',
    subtitle: 'Повелительница Ветров и Шлейфов',
    portrait: './art/class-archmage.jpg',
    accentColor: '#38bdf8',
    outfitNote: 'Лазурное шёлковое одеяние горных бурь',
    tagline: 'Появляется так эффектно, что облака расступаются, а шлейф занимает три гекса на карте.',
    stats: [
      { label: 'Стиль', value: '20' },
      { label: 'Магия ветра', value: '19' },
      { label: 'Харизма', value: '18' },
      { label: 'Паспортный возраст', value: '17?' },
    ],
    attackNames: ['Вихрь Лазурного Шлейфа', 'Шквал Горных Вершин'],
    abilities: [
      { id: 'w1', name: 'Вихрь Шлейфа', icon: '🌪️', vfx: 'wind_vortex', color: '#38bdf8', desc: 'Бирюзовый торнадо из шлейфа и ветра' },
      { id: 'w2', name: 'Гроза Вершин', icon: '⚡', vfx: 'mountain_lightning', color: '#60a5fa', desc: 'Удары горных молний с небес' },
      { id: 'w3', name: 'Щит Йоги и Матчи', icon: '🛡️', vfx: 'potion_shield', color: '#34d399', desc: 'Лечение + изумрудный рунический купол', isDefense: true },
      { id: 'w4', name: 'Буря Тысячи Ветров', icon: '💫', vfx: 'ultimate_storm', color: '#a78bfa', desc: 'Метеоритный шквал ветра и звёзд' },
    ],
    narratorQuips: {
      cartographer: 'Даже с высоты горных облаков твоё лазурное платье заметно за версту — проверим, так же хорошо ты помнишь земные маршруты!',
      timekeeper: 'Ветра времени послушны Архимагу. Усмири вихрь эпох и расставь путешествия по порядку, пока часы не замерли.',
      tavern: 'Когда Архимаг входит в таверну, свечи колышутся, а трактирщик шепчется громче обычного. Отличи правду от вымысла!',
      potion: 'Магия ветра и рун сильна, но перед встречей с жутким врагом не помешает личный алхимический эликсир.',
      oracle: 'Проверим-ка твою память! Угадаешь свою следующую реплику?',
      boss: 'Даже величественный лазурный шлейф и горные ветра не остановят этого жуткого Собыка из прибрежного парка…',
    },
  },
  {
    id: 'bard',
    name: 'Бард Запретного Ритма',
    subtitle: 'Властительница Концертов и Вайба',
    portrait: './art/class-bard.jpg',
    accentColor: '#f43f5e',
    outfitNote: 'Пушистая мантия, тёмные очки и рунический бумбокс',
    tagline: 'Вдохновляет отряд на подвиги, знает все выставки Питера и бьёт басами прямо по морали врагов.',
    stats: [
      { label: 'Харизма', value: '20' },
      { label: 'Ритм и танцы', value: '19' },
      { label: 'Вайб', value: '∞' },
      { label: 'Паспортный возраст', value: '17?' },
    ],
    attackNames: ['Ударный Бас Бумбокса', 'Соло Ночного Концерта'],
    abilities: [
      { id: 'b1', name: 'Бас Бумбокса', icon: '🔊', vfx: 'boombox_bass', color: '#f43f5e', desc: 'Неоновые звуковые волны и ноты' },
      { id: 'b2', name: 'Соло Концерта', icon: '🎸', vfx: 'boombox_bass', color: '#fb7185', desc: 'Оглушающий ритм-залп сцены' },
      { id: 'b3', name: 'Аура Свечи', icon: '🛡️', vfx: 'potion_shield', color: '#34d399', desc: 'Восстановление HP и тёплый купол', isDefense: true },
      { id: 'b4', name: 'Дроп Главной Сцены', icon: '💥', vfx: 'ultimate_storm', color: '#f472b6', desc: 'Ультимативный взрыв частот и искр' },
    ],
    narratorQuips: {
      cartographer: 'Сколько городов уже качало под твой рунический бумбокс! Посмотрим, узнаешь ли каждую точку на карте гастролей.',
      timekeeper: 'Каждый хит привязан к своему сезону. Выстрой хронологию поездок без единой фальшивой ноты!',
      tavern: 'Бард в таверне со свечами — как дома. Разберись, какие баллады трактирщика правдивы, а какие он сочинил с перепою.',
      potion: 'Каждой звезде ночной сцены нужен фирменный коктейль, чтобы зарядить вайб перед главным боем!',
      oracle: 'Проверим-ка твою память! Угадаешь свою следующую реплику?',
      boss: 'Кажется, этот Собык из Батуми не ходит на концерты и напрочь лишён чувства ритма…',
    },
  },
  {
    id: 'ranger',
    name: 'Теневой Странник',
    subtitle: 'Следопыт Континентов и Поднебесной',
    portrait: './art/class-ranger.jpg',
    accentColor: '#f59e0b',
    outfitNote: 'Тёмный плащ каньонов и очки невозмутимости',
    tagline: 'Договорится с любым драконом на идеальном китайском, собирает штампы в паспорте как трофеи и прожила год в тропиках.',
    stats: [
      { label: 'Китайский', value: '20' },
      { label: 'Навигация', value: '20' },
      { label: 'Ловкость (Йога)', value: '19' },
      { label: 'Паспортный возраст', value: '17?' },
    ],
    attackNames: ['Выпад Каньонной Тени', 'Контракт Поднебесной'],
    abilities: [
      { id: 'r1', name: 'Выпад Тени', icon: '🗡️', vfx: 'shadow_slash', color: '#f59e0b', desc: 'Двойной золотой росчерк клинка' },
      { id: 'r2', name: 'Бросок Компаса', icon: '🧭', vfx: 'compass_boomerang', color: '#fbbf24', desc: 'Вращающийся золотой компас-бумеранг' },
      { id: 'r3', name: 'Гибкость Йоги', icon: '🛡️', vfx: 'potion_shield', color: '#34d399', desc: 'Уклонение, щит и восстановление', isDefense: true },
      { id: 'r4', name: 'Печать Поднебесной', icon: '🏮', vfx: 'seal_china', color: '#fb923c', desc: 'Гигантская огненная печать Дракона' },
    ],
    narratorQuips: {
      cartographer: 'Для Следопыта Континентов и мастера логистики это лёгкая разминка! Покажи Гильдии, как ориентируется тот, кто прошёл каньоны и моря.',
      timekeeper: 'Опытный следопыт читает следы даже сквозь годы. Расставь экспедиции от самой первой до самой свежей.',
      tavern: 'О странниках в тёмных очках всегда слагают легенды. Проверь, какие слухи о тебе попали в точку!',
      potion: 'Перед вылазкой в грозовую Цитадель умный следопыт всегда варит походный тоник в котле.',
      oracle: 'Проверим-ка твою память! Угадаешь свою следующую реплику?',
      boss: 'Боюсь, этот жуткий Собык из Батуми не понимает ни по-русски, ни по-китайски — дипломатия бессильна!',
    },
  },
  {
    id: 'eastern',
    name: 'Чародейка Алых Роз',
    subtitle: 'Мастер Энергий и Профайлинга',
    portrait: './art/class-eastern.jpg',
    accentColor: '#10b981',
    outfitNote: 'Венок из алых роз, золотая мантия и бирюзовый амулет',
    tagline: 'Читает людей насквозь с помощью профайлинга, управляет тонкими энергиями по заветам курса «Гендельф» и очаровывает силой бирюзового амулета.',
    stats: [
      { label: 'Профайлинг', value: '20' },
      { label: 'Энергии «Гендельф»', value: '20' },
      { label: 'Сила амулета', value: '19' },
      { label: 'Паспортный возраст', value: '17?' },
    ],
    attackNames: ['Вихрь Алых Лепестков', 'Взгляд Профайлера'],
    abilities: [
      { id: 'e1', name: 'Вихрь Лепестков', icon: '🌹', vfx: 'rose_petals', color: '#f43f5e', desc: 'Смерч из десятков алых лепестков роз' },
      { id: 'e2', name: 'Луч Амулета', icon: '💎', vfx: 'turquoise_beam', color: '#2dd4bf', desc: 'Пробивной бирюзовый луч кристалла' },
      { id: 'e3', name: 'Поток «Гендельф»', icon: '🛡️', vfx: 'potion_shield', color: '#34d399', desc: 'Гармония энергий, лечение и купол', isDefense: true },
      { id: 'e4', name: 'Взгляд Профайлера', icon: '👁️', vfx: 'ultimate_storm', color: '#fb7185', desc: 'Читает слабости и бьёт метеоритным залпом' },
    ],
    narratorQuips: {
      cartographer: 'Бирюзовый амулет Чародейки чует энергетику каждой дороги. Разложи маршруты по странам и городам при свете ночных фонарей!',
      timekeeper: 'Тонкое чутьё и лепестки алых роз помнят каждый сезон твоих странствий. Собери хронологию поездок от первой до последней!',
      tavern: 'С твоим профайлингом и чтением людей трактирщик даже моргнуть не успеет — сразу выведешь его на чистую воду!',
      potion: 'Добавь в котёл немного магии алых роз, ароматных свечей и любимых ритуалов — энергия засияет в полную силу!',
      oracle: 'Проверим-ка твою память! Угадаешь свою следующую реплику?',
      boss: 'Профайлинг показал 100% вредности в ауре этого Собыка из Батуми — одними энергиями «Гендельфа» его не утихомирить…',
    },
  },
];

export const TRAVELS: TravelItem[] = [
  {
    order: 1,
    id: 'phuket_2020',
    country: 'Таиланд',
    city: 'Пхукет',
    locationLabel: 'Таиланд, Пхукет',
    dateLabel: '2020 год',
    sortDate: '2020-01',
    mainPhoto: './media/travels/01_phuket_2020/main.jpg',
    hintPhoto: './media/travels/01_phuket_2020/hint.jpg',
    memoryNote: 'Начало тропической главы — тёплый ветер Таиланда!',
  },
  {
    order: 2,
    id: 'tbilisi_2024_10',
    country: 'Грузия',
    city: 'Тбилиси',
    locationLabel: 'Грузия, Тбилиси',
    dateLabel: 'октябрь 2024',
    sortDate: '2024-10',
    mainPhoto: './media/travels/02_tbilisi_2024_10/main.jpg',
    hintPhoto: './media/travels/02_tbilisi_2024_10/hint.jpg',
    memoryNote: 'Уютные улочки, горы и грузинское гостеприимство.',
  },
  {
    order: 3,
    id: 'cappadocia_2025_04',
    country: 'Турция',
    city: 'Каппадокия',
    locationLabel: 'Турция, Каппадокия',
    dateLabel: 'апрель 2025',
    sortDate: '2025-04',
    mainPhoto: './media/travels/03_cappadocia_2025_04/main.jpg',
    hintPhoto: './media/travels/03_cappadocia_2025_04/hint.jpg',
    memoryNote: 'Рассветные воздушные шары и верховая прогулка среди скал!',
  },
  {
    order: 4,
    id: 'sharm_2026_01',
    country: 'Египет',
    city: 'Шарм-Эль-Шейх',
    locationLabel: 'Египет, Шарм-Эль-Шейх',
    dateLabel: 'январь 2026',
    sortDate: '2026-01',
    mainPhoto: './media/travels/04_sharm_2026_01/main.jpg',
    hintPhoto: './media/travels/04_sharm_2026_01/hint.jpg',
    memoryNote: 'Январское солнце, пальмы и заезд на багги по пустыне!',
  },
  {
    order: 5,
    id: 'batumi_gomismta_2026_07',
    country: 'Грузия',
    city: 'Батуми, Гомисмта',
    locationLabel: 'Грузия, Батуми (Гомисмта)',
    dateLabel: 'июль 2026',
    sortDate: '2026-07',
    mainPhoto: './media/travels/05_batumi_gomismta_2026_07/main.jpg',
    hintPhoto: './media/travels/05_batumi_gomismta_2026_07/hint.jpg',
    memoryNote: 'Облака Гомисмты… и тот самый парк в Батуми, где затаился кое-кто рогатый!',
  },
  {
    order: 6,
    id: 'maldives_male_2026_10',
    country: 'Мальдивы',
    city: 'Мале',
    locationLabel: 'Мальдивы, Мале',
    dateLabel: 'октябрь 2026',
    sortDate: '2026-10',
    mainPhoto: './media/travels/06_maldives_male_2026_10/main.jpg',
    hintPhoto: './media/travels/06_maldives_male_2026_10/hint.jpg',
    memoryNote: 'Океан, белый песок и то самое «Да!» на краю света.',
  },
];

export const TAVERN_QUESTIONS: TavernQuestion[] = [
  {
    id: 'proposal',
    statement:
      'Говорят, однажды великий романтический план на десятилетие отношений был сорван коварным отравлением — и судьбе пришлось перенести предложение аж на Мальдивы!',
    isTrue: true,
    reactionCorrect:
      'В яблочко! Коварный яд отсрочил квест, но океан на Мальдивах сделал развязку ещё эпичнее.',
    reactionWrong:
      'Трактирщик клянётся, что это чистая правда! Зато какое легендарное предложение вышло на Мальдивах.',
  },
  {
    id: 'id_check',
    statement:
      'Стражники Питерской таверны уверяют: этой героине до сих пор отказываются наливать эль без паспорта — принимают за подростка и ни за что не верят, что ей 29!',
    isTrue: true,
    reactionCorrect:
      'Чистая правда! Эликсир вечной молодости работает безотказно — стража каждый раз требует свиток-паспорт!',
    reactionWrong:
      'Трактирщик смеётся: это стопроцентная правда! В тавернах тебя до сих пор принимают за подростка.',
  },
  {
    id: 'homebody_myth',
    statement:
      'Один заезжий бард божился, что эта героиня — законченная домоседка: терпеть не может перелёты, никогда не жила в тёплых краях и избегает выставок и концертов.',
    isTrue: false,
    reactionCorrect:
      'Конечно вымысел! Целый год жизни в Таиланде, десятки путешествий, концерты и выставки — сидеть на месте точно не про тебя!',
    reactionWrong:
      'Ха-ха, чистый вымысел! Год в Таиланде, новые страны, концерты и выставки — домоседкой тебя точно не назовёшь!',
  },
  {
    id: 'brother_dressup',
    statement:
      'Ходят слухи, что нынешний мастер переговоров с Поднебесной в далёком детстве регулярно наряжала собственного брата в девчачьи костюмы и парики.',
    isTrue: true,
    reactionCorrect:
      'Неоспоримый исторический факт! Брат до сих пор помнит те парики… и всё равно прикроет в бою.',
    reactionWrong:
      'Летописи не врут — девчачьи наряды и парики на брате вошли в золотой фонд семейного архива!',
  },
  {
    id: 'cozy_evening',
    statement:
      'Между походами по миру, йогой, танцами и концертами эта искательница восстанавливает ману ароматическими свечами, рукоделием по номерам и парными играми со спутником.',
    isTrue: true,
    reactionCorrect:
      'Идеальный баланс между вечными приключениями и тёплым уютом!',
    reactionWrong:
      'Трактирщик настаивает: свечи, картины по номерам и парные игры — проверенный способ регенерации маны!',
  },
];

export const POTION_INGREDIENTS: PotionIngredient[] = [
  {
    id: 'matcha',
    name: 'Эликсир Матча',
    emoji: '🍵',
    color: '#34d399',
    effect: '+15 к бодрости и ясности ума',
  },
  {
    id: 'smoothie',
    name: 'Смузи Сельдерей-Груша',
    emoji: '🍐',
    color: '#a3e635',
    effect: '+20 к здоровью и свежести',
  },
  {
    id: 'candle',
    name: 'Ароматная Свеча',
    emoji: '🕯️',
    color: '#fbbf24',
    effect: '+15 к уюту и восстановлению маны',
  },
  {
    id: 'paint',
    name: 'Картина по Номерам',
    emoji: '🎨',
    color: '#f472b6',
    effect: '+12 к терпению и магии рук',
  },
  {
    id: 'chinese',
    name: 'Печать Поднебесной',
    emoji: '🏮',
    color: '#ef4444',
    effect: '+25 к дипломатии и логистике',
  },
  {
    id: 'yoga',
    name: 'Коврик Йоги и Танцев',
    emoji: '🧘‍♀️',
    color: '#a78bfa',
    effect: '+18 к гибкости и уклонению',
  },
  {
    id: 'concert',
    name: 'Билет на Концерт',
    emoji: '🎫',
    color: '#38bdf8',
    effect: '+20 к драйву и харизме',
  },
  {
    id: 'passport',
    name: 'Штамп Новой Страны',
    emoji: '✈️',
    color: '#fb923c',
    effect: '+30 к жажде приключений',
  },
];

/**
 * Конфигурация видео-сцен.
 * Как только добавишь файлы в public/media/videos/, просто укажи enabled: true,
 * pauseAtSeconds (секунда паузы перед репликой) и acceptedAnswers (правильные слова).
 */
export const ORACLE_VIDEO_CONFIG = {
  enabled: true,
  src: './media/videos/oracle_childhood.mp4',
  pauseAtSeconds: 15.0,
  promptQuestion:
    'Видение Оракула замерло на 15-й секунде прямо перед твоей фразой из детства! Что ты скажешь дальше? (Засчитаем даже близкий по смыслу вариант!)',
  acceptedAnswers: [
    'всё дело я придумала',
    'все дело я придумала',
    'дело я придумала',
    'я придумала',
    'все я придумала',
    'всё я придумала',
    'придумала',
    'это я придумала',
  ],
  hintText: 'Подсказка Оракула: ты гордо признаёшься, кто именно «придумала всё дело» 😉',
  revealCaption: '«Всё дело я придумала!» — Древняя хроника восстановлена! Смотри продолжение!',
};

export const HELP_VIDEO_CONFIG = {
  enabled: false,
  src: './media/videos/call_for_help.mp4',
};

export const ACHIEVEMENTS: Record<string, AchievementDef> = {
  first_step: {
    id: 'first_step',
    title: 'Печать сломана',
    description: 'Откликнулась на срочный свиток в свой 29-й уровень.',
    icon: '📜',
  },
  cartographer_ace: {
    id: 'cartographer_ace',
    title: 'Географ от бога',
    description: 'Опознала все маршруты от Пхукета до Мальдив.',
    icon: '🧭',
  },
  hint_peeker: {
    id: 'hint_peeker',
    title: 'Око Картографа',
    description: 'Заглянула за магическую пелену, открыв второе фото.',
    icon: '👁️',
  },
  time_master: {
    id: 'time_master',
    title: 'Хранительница Времени',
    description: 'Восстановила хронологию путешествий с точностью до месяца.',
    icon: '⏳',
  },
  tavern_truth: {
    id: 'tavern_truth',
    title: 'Паспорт не нужен (но спросят)',
    description: 'Вывела на чистую воду все слухи Питерской таверны.',
    icon: '🍺',
  },
  alchemist: {
    id: 'alchemist',
    title: 'Мастер Матча-Алхимии',
    description: 'Сварила фирменный эликсир настроения перед битвой.',
    icon: '⚗️',
  },
  oracle_voice: {
    id: 'oracle_voice',
    title: 'Ходячий Семейный Архив',
    description: 'Прошла испытание Пещеры Оракула.',
    icon: '🔮',
  },
  cursed_dice: {
    id: 'cursed_dice',
    title: 'Неуловимый Собык',
    description: 'Собык дважды увернулся даже от твоих критов на 20!',
    icon: '💨',
  },
  brother_clutch: {
    id: 'brother_clutch',
    title: 'Без брата никуда',
    description: 'Призвала Легендарного Брата с секирой на NAT 20!',
    icon: '🪓',
  },
  dragon_unlocked: {
    id: 'dragon_unlocked',
    title: 'Избранница Мандаринного Дракона',
    description: 'Вскрыла рунический замок и забрала настоящий дар.',
    icon: '🐉',
  },
};

export interface MapNode {
  id: Exclude<StageId, 'prologue' | 'class_select' | 'map'>;
  title: string;
  subtitle: string;
  x: number; // percentage on map
  y: number; // percentage on map
  icon: string;
  stepNumber: number;
}

export const MAP_NODES: MapNode[] = [
  {
    id: 'cartographer',
    title: 'Гильдия Картографа',
    subtitle: 'Угадай города и страны',
    x: 24,
    y: 74,
    icon: '🧭',
    stepNumber: 1,
  },
  {
    id: 'timekeeper',
    title: 'Башня Времени',
    subtitle: 'Расставь даты по порядку',
    x: 34,
    y: 26,
    icon: '⏳',
    stepNumber: 2,
  },
  {
    id: 'tavern',
    title: 'Таверна Слухов',
    subtitle: 'Правда или вымысел?',
    x: 37,
    y: 52,
    icon: '🍺',
    stepNumber: 3,
  },
  {
    id: 'potion',
    title: 'Котёл Настроения',
    subtitle: 'Свари личный бафф',
    x: 53,
    y: 49,
    icon: '⚗️',
    stepNumber: 4,
  },
  {
    id: 'oracle',
    title: 'Пещера Оракула',
    subtitle: 'Восстанови пророчество',
    x: 69,
    y: 45,
    icon: '🔮',
    stepNumber: 5,
  },
  {
    id: 'boss',
    title: 'Цитадель Собыка',
    subtitle: 'Жуткий зверь из Батуми',
    x: 84,
    y: 67,
    icon: '🐺',
    stepNumber: 6,
  },
  {
    id: 'vault',
    title: 'Сокровищница',
    subtitle: 'Главный артефакт',
    x: 90,
    y: 19,
    icon: '👑',
    stepNumber: 7,
  },
];

export const GIFT_DATA = {
  codeWord: 'Мандаринный Дракон',
  clubUrl: 'https://vk.ru/dm_club_spb',
  clubName: 'Клуб D&D в Санкт-Петербурге',
  rewardTitle: 'VIP-место на игру Dungeons & Dragons в выходные',
  rewardSubtitle: 'Персональный сертификат только для тебя — удобное время выберешь сама при записи!',
  activationSteps: [
    'Скопируй тайное кодовое слово «Мандаринный Дракон».',
    'Перейди в группу клуба ВКонтакте по кнопке ниже и напиши им в сообщения.',
    'Назови кодовое слово и выбери удобный выходной — мастер уже ждёт тебя за столом!',
  ],
  birthdayMessageTitle: 'С 29-летием, Кристина!',
  birthdayMessageParagraphs: [
    'Пусть твоя жизнь с каждым годом становится всё ярче, насыщеннее и интереснее — как самая красивая глава большой легенды, которую хочется проживать снова и снова.',
    'Пусть на карте мира остаётся всё меньше неоткрытых точек, чемодан собирается легко, каждый новый маршрут дарит мурашки, а рядом всегда будет тепло, любовь, смех и время на уютные вечера со свечами и матчей.',
    'Оставайся такой же живой, смелой, любопытной к миру и невероятной — и пусть даже на 29-м уровне у тебя всё так же спрашивают паспорт!',
  ],
  birthdaySignature: 'Твой легендарный брат с секирой, Егор',
  birthdayPostscript:
    'ps: ИИ решил, что мой слог не очень красивый для поздравления, поэтому помог мне со стилем, но мысли в пожеланиях мои!!!😂',
};
