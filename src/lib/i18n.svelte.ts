type Lang = 'ru' | 'ky' | 'en'

const LANG_CYCLE: Lang[] = ['ru', 'ky', 'en']

let _lang = $state<Lang>(
  (typeof localStorage !== 'undefined' && localStorage.getItem('lang') as Lang) || 'ru'
)

export function getLang(): Lang { return _lang }
export function setLang(l: Lang) {
  _lang = l
  localStorage.setItem('lang', l)
}
export function cycleLang() {
  const i = LANG_CYCLE.indexOf(_lang)
  setLang(LANG_CYCLE[(i + 1) % LANG_CYCLE.length])
}
export function getLangLabel(): string {
  return { ru: 'РУС', ky: 'КЫР', en: 'ENG' }[_lang]
}

const strings: Record<string, Record<Lang, string>> = {
  // Header
  'subtitle': { ru: 'Аналитическая обсерватория', ky: 'Аналитикалык обсерватория', en: 'Intelligence Observatory' },
  'search': { ru: 'Поиск по постам...', ky: 'Посттордон издөө...', en: 'Search posts...' },
  'clear_filters': { ru: 'Сбросить фильтры', ky: 'Чыпкаларды тазалоо', en: 'Clear all filters' },

  // Views
  'view.posts': { ru: 'Посты', ky: 'Посттор', en: 'Posts' },
  'view.map': { ru: 'Карта влияния', ky: 'Таасир картасы', en: 'Influence Map' },
  'view.network': { ru: 'Сеть', ky: 'Тармак', en: 'Network' },
  'view.timeline': { ru: 'Хронология', ky: 'Хронология', en: 'Timeline' },
  'view.heatmap': { ru: 'Тепловые карты', ky: 'Жылуулук карталары', en: 'Heatmaps' },

  // Stats
  'stats.posts': { ru: 'Посты', ky: 'Посттор', en: 'Posts' },
  'stats.views': { ru: 'Просмотры', ky: 'Көрүүлөр', en: 'Views' },
  'stats.avg': { ru: 'Средн.', ky: 'Орточо', en: 'Avg' },
  'stats.activity': { ru: 'Активность (12 мес)', ky: 'Активдүүлүк (12 ай)', en: 'Activity (12mo)' },
  'stats.topics': { ru: 'Темы', ky: 'Темалар', en: 'Topics' },
  'stats.language': { ru: 'Язык', ky: 'Тил', en: 'Language' },
  'stats.most_viewed': { ru: 'Популярный пост', ky: 'Эң көп көрүлгөн', en: 'Most Viewed' },

  // Filter panel
  'filter.topics': { ru: 'Темы', ky: 'Темалар', en: 'Topics' },
  'filter.countries': { ru: 'Страны', ky: 'Мамлекеттер', en: 'Countries' },
  'filter.persons': { ru: 'Персоны', ky: 'Инсандар', en: 'Persons' },
  'filter.language': { ru: 'Язык', ky: 'Тил', en: 'Language' },
  'filter.min_views': { ru: 'Мин. просмотры', ky: 'Мин. көрүүлөр', en: 'Min Views' },
  'filter.date_range': { ru: 'Период', ky: 'Мезгил', en: 'Date Range' },
  'filter.all': { ru: 'Все', ky: 'Баары', en: 'All' },

  // Topics
  'topic.history': { ru: 'История', ky: 'Тарых', en: 'History' },
  'topic.geopolitics': { ru: 'Геополитика', ky: 'Геосаясат', en: 'Geopolitics' },
  'topic.politics': { ru: 'Политика', ky: 'Саясат', en: 'Politics' },
  'topic.economics': { ru: 'Экономика', ky: 'Экономика', en: 'Economics' },
  'topic.identity': { ru: 'Идентичность', ky: 'Улуттук аң-сезим', en: 'Identity' },
  'topic.culture': { ru: 'Культура', ky: 'Маданият', en: 'Culture' },
  'topic.other': { ru: 'Другое', ky: 'Башка', en: 'Other' },

  // Subtopics
  'sub.medieval': { ru: 'Средневековье', ky: 'Орто кылым', en: 'Medieval' },
  'sub.modern': { ru: 'Советское/Новое', ky: 'Совет/Жаңы', en: 'Soviet/Modern' },
  'sub.heritage': { ru: 'Наследие', ky: 'Мурас', en: 'Heritage' },
  'sub.regional': { ru: 'Региональная', ky: 'Аймактык', en: 'Regional' },
  'sub.great_powers': { ru: 'Великие державы', ky: 'Чоң державалар', en: 'Great Powers' },
  'sub.trade_routes': { ru: 'Торговые пути', ky: 'Соода жолдору', en: 'Trade Routes' },
  'sub.turkic_world': { ru: 'Тюркский мир', ky: 'Түрк дүйнөсү', en: 'Turkic World' },
  'sub.military_defense': { ru: 'Оборона', ky: 'Коргоо', en: 'Military' },
  'sub.intelligence': { ru: 'Разведка', ky: 'Чалгындоо', en: 'Intelligence' },
  'sub.domestic': { ru: 'Внутренняя', ky: 'Ички', en: 'Domestic' },
  'sub.security': { ru: 'Безопасность', ky: 'Коопсуздук', en: 'Security' },
  'sub.law': { ru: 'Право', ky: 'Укук', en: 'Law' },
  'sub.civic': { ru: 'Гражданское', ky: 'Жарандык', en: 'Civic' },
  'sub.macro': { ru: 'Макроэкономика', ky: 'Макроэкономика', en: 'Macro' },
  'sub.development': { ru: 'Развитие', ky: 'Өнүгүү', en: 'Development' },
  'sub.trade': { ru: 'Торговля', ky: 'Соода', en: 'Trade' },
  'sub.language': { ru: 'Язык', ky: 'Тил', en: 'Language' },
  'sub.national': { ru: 'Национальная', ky: 'Улуттук', en: 'National' },
  'sub.demographics': { ru: 'Демография', ky: 'Демография', en: 'Demographics' },
  'sub.food_health': { ru: 'Еда и здоровье', ky: 'Тамак-аш жана ден-соолук', en: 'Food & Health' },
  'sub.religion': { ru: 'Религия', ky: 'Дин', en: 'Religion' },
  'sub.education': { ru: 'Образование', ky: 'Билим', en: 'Education' },
  'sub.media_commentary': { ru: 'Медиа', ky: 'Медиа', en: 'Media' },
  'sub.short': { ru: 'Короткий', ky: 'Кыска', en: 'Short' },
  'sub.uncategorized': { ru: 'Без категории', ky: 'Категориясыз', en: 'Uncategorized' },

  // Languages
  'lang.ru': { ru: 'Русский', ky: 'Орусча', en: 'Russian' },
  'lang.ky': { ru: 'Кыргызский', ky: 'Кыргызча', en: 'Kyrgyz' },
  'lang.mixed': { ru: 'Смешанный', ky: 'Аралаш', en: 'Mixed' },
  'lang.unknown': { ru: '—', ky: '—', en: '—' },

  // PostGrid
  'posts.count': { ru: 'постов', ky: 'пост', en: 'posts' },
  'posts.sort': { ru: 'Сорт:', ky: 'Иреттөө:', en: 'Sort:' },
  'posts.date': { ru: 'Дата', ky: 'Күн', en: 'Date' },
  'posts.views': { ru: 'Просмотры', ky: 'Көрүүлөр', en: 'Views' },
  'posts.empty': { ru: 'Нет постов по фильтрам', ky: 'Чыпкалар боюнча пост жок', en: 'No posts match your filters' },
  'posts.empty_hint': { ru: 'Попробуйте убрать фильтры', ky: 'Чыпкаларды алып салып көрүңүз', en: 'Try removing some filters' },
  'posts.prev': { ru: '← Назад', ky: '← Артка', en: '← Prev' },
  'posts.next': { ru: 'Вперёд →', ky: 'Алдыга →', en: 'Next →' },

  // Viz headers
  'map.title': { ru: 'Геополитическая карта влияния', ky: 'Геосаясий таасир картасы', en: 'Geopolitical Influence Map' },
  'map.desc': { ru: 'Кыргызстан в центре · Размер = упоминания · Линии = совместные упоминания · Клик — фильтр', ky: 'Кыргызстан борбордо · Өлчөмү = эскерүүлөр · Сызыктар = бирге эскерүүлөр · Басуу — чыпкалоо', en: 'Kyrgyzstan at center · Circle size = mentions · Lines = co-occurrence · Click to filter' },
  'network.title': { ru: 'Сеть: Персоны ↔ Страны', ky: 'Тармак: Инсандар ↔ Мамлекеттер', en: 'Person ↔ Country Network' },
  'network.desc_countries': { ru: 'Страны', ky: 'Мамлекеттер', en: 'Countries' },
  'network.desc_persons': { ru: 'Персоны', ky: 'Инсандар', en: 'Persons' },
  'network.desc_actions': { ru: 'Перетаскивание · Масштабирование · Клик — фильтр', ky: 'Сүйрөө · Чоңойтуу · Басуу — чыпкалоо', en: 'Drag · Zoom · Click to filter' },
  'timeline.title': { ru: 'Эволюция тем', ky: 'Темалардын өзгөрүшү', en: 'Topic Evolution' },
  'timeline.desc': { ru: 'Стековая диаграмма по месяцам · 2022–2026 · Наведите для деталей', ky: 'Ай сайын жыйынтыкталган · 2022–2026 · Деталдар үчүн көрсөткүчтү алып барыңыз', en: 'Stacked monthly post counts · 2022–2026 · Hover for details' },
  'heatmap.title': { ru: 'Тепловые карты', ky: 'Жылуулук карталары', en: 'Concept Heatmaps' },
  'heatmap.desc': { ru: 'Вовлечённость × Время · Темнее = больше · Наведите для деталей', ky: 'Катышуу × Убакыт · Тунук = көбүрөөк · Деталдар үчүн көрсөткүчтү алып барыңыз', en: 'Engagement × Time · Deeper color = higher value · Hover for details' },
  'heatmap.topic_year': { ru: 'Средние просмотры: Тема × Год', ky: 'Орточо көрүүлөр: Тема × Жыл', en: 'Average Views by Topic × Year' },
  'heatmap.country_year': { ru: 'Упоминания стран × Год', ky: 'Мамлекеттер эскерүүлөрү × Жыл', en: 'Country Mentions × Year' },
  'heatmap.person_year': { ru: 'Упоминания персон × Год', ky: 'Инсандар эскерүүлөрү × Жыл', en: 'Person Mentions × Year' },
  'heatmap.posts_count': { ru: 'постов', ky: 'пост', en: 'posts' },

  // Loading
  'loading': { ru: 'Загрузка данных…', ky: 'Маалымат жүктөлүүдө…', en: 'Loading intelligence data…' },
}

export function t(key: string): string {
  return strings[key]?.[_lang] ?? key
}
