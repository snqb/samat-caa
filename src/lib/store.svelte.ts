import type { Post, Topic, Language, Filters, CountryLink, PersonCountryLink } from './types'

// ── Raw data (internal, not exported directly) ──
let _allPosts = $state<Post[]>([])
let _loaded = $state(false)

// ── Filters ──
let _filters = $state<Filters>({
  topics: new Set(),
  countries: new Set(),
  persons: new Set(),
  languages: new Set(),
  search: '',
  dateRange: ['2021-01-01', '2026-12-31'],
  minViews: 0,
})

// ── View state ──
let _activeView = $state<'posts' | 'map' | 'network' | 'timeline' | 'heatmap'>('posts')
let _sortBy = $state<'date' | 'views'>('date')
let _sortDir = $state<'desc' | 'asc'>('desc')
let _postsPerPage = $state(48)
let _currentPage = $state(0)

// ── Getters (exported as functions) ──
export function getAllPosts() { return _allPosts }
export function isLoaded() { return _loaded }
export function getFilters() { return _filters }
export function getActiveView() { return _activeView }
export function getSortBy() { return _sortBy }
export function getSortDir() { return _sortDir }
export function getCurrentPage() { return _currentPage }
export function getPostsPerPage() { return _postsPerPage }

// ── Setters ──
export function setActiveView(v: 'posts' | 'map' | 'network' | 'timeline' | 'heatmap') { _activeView = v }
export function setSortBy(v: 'date' | 'views') { _sortBy = v }
export function setSortDir(v: 'desc' | 'asc') { _sortDir = v }
export function setCurrentPage(v: number) { _currentPage = v }

// ── Derived: filtered posts ──
export function getFilteredPosts(): Post[] {
  let result = _allPosts

  if (_filters.topics.size > 0) {
    result = result.filter(p => _filters.topics.has(p.topic))
  }
  if (_filters.countries.size > 0) {
    result = result.filter(p => p.countries.some(c => _filters.countries.has(c)))
  }
  if (_filters.persons.size > 0) {
    result = result.filter(p => p.persons.some(pe => _filters.persons.has(pe)))
  }
  if (_filters.languages.size > 0) {
    result = result.filter(p => _filters.languages.has(p.language))
  }
  if (_filters.search.trim()) {
    const q = _filters.search.toLowerCase().trim()
    result = result.filter(p => p.text.toLowerCase().includes(q))
  }
  if (_filters.dateRange[0] || _filters.dateRange[1]) {
    result = result.filter(p => {
      if (!p.date) return false
      const d = p.date.slice(0, 10)
      return d >= _filters.dateRange[0] && d <= _filters.dateRange[1]
    })
  }
  if (_filters.minViews > 0) {
    result = result.filter(p => (p.views ?? 0) >= _filters.minViews)
  }

  // Sort
  result = [...result].sort((a, b) => {
    if (_sortBy === 'views') {
      const diff = (b.views ?? 0) - (a.views ?? 0)
      return _sortDir === 'desc' ? diff : -diff
    }
    const diff = (b.date ?? '').localeCompare(a.date ?? '')
    return _sortDir === 'desc' ? diff : -diff
  })

  return result
}

// ── Derived: aggregate stats ──
export function getStats() {
  const posts = getFilteredPosts()
  const totalViews = posts.reduce((s, p) => s + (p.views ?? 0), 0)
  const avgViews = posts.length ? Math.round(totalViews / posts.length) : 0
  const withText = posts.filter(p => p.text.length > 50).length

  const topicCounts: Record<string, number> = {}
  const countryCounts: Record<string, number> = {}
  const personCounts: Record<string, number> = {}
  const langCounts: Record<string, number> = {}
  const subtopicCounts: Record<string, number> = {}

  for (const p of posts) {
    topicCounts[p.topic] = (topicCounts[p.topic] ?? 0) + 1
    subtopicCounts[`${p.topic}/${p.subtopic}`] = (subtopicCounts[`${p.topic}/${p.subtopic}`] ?? 0) + 1
    langCounts[p.language] = (langCounts[p.language] ?? 0) + 1
    for (const c of p.countries) countryCounts[c] = (countryCounts[c] ?? 0) + 1
    for (const pe of p.persons) personCounts[pe] = (personCounts[pe] ?? 0) + 1
  }

  return { total: posts.length, totalViews, avgViews, withText, topicCounts, countryCounts, personCounts, langCounts, subtopicCounts }
}

// ── Derived: all unique values (from full dataset) ──
export function getAllCountries(): [string, number][] {
  const counts: Record<string, number> = {}
  for (const p of _allPosts) for (const c of p.countries) counts[c] = (counts[c] ?? 0) + 1
  return Object.entries(counts).sort((a, b) => b[1] - a[1])
}

export function getAllPersons(): [string, number][] {
  const counts: Record<string, number> = {}
  for (const p of _allPosts) for (const pe of p.persons) counts[pe] = (counts[pe] ?? 0) + 1
  return Object.entries(counts).sort((a, b) => b[1] - a[1])
}

// ── Derived: country co-occurrence ──
export function getCountryLinks(): CountryLink[] {
  const pairs: Record<string, number> = {}
  const posts = getFilteredPosts()
  for (const p of posts) {
    const cs = p.countries
    for (let i = 0; i < cs.length; i++) {
      for (let j = i + 1; j < cs.length; j++) {
        const key = [cs[i], cs[j]].sort().join('|')
        pairs[key] = (pairs[key] ?? 0) + 1
      }
    }
  }
  return Object.entries(pairs)
    .map(([key, weight]) => {
      const [source, target] = key.split('|')
      return { source, target, weight } as CountryLink
    })
    .sort((a, b) => b.weight - a.weight)
}

// ── Derived: person-country links ──
export function getPersonCountryLinks(): PersonCountryLink[] {
  const pairs: Record<string, number> = {}
  const posts = getFilteredPosts()
  for (const p of posts) {
    for (const pe of p.persons) {
      for (const c of p.countries) {
        pairs[`${pe}|${c}`] = (pairs[`${pe}|${c}`] ?? 0) + 1
      }
    }
  }
  return Object.entries(pairs)
    .map(([key, weight]) => {
      const [person, country] = key.split('|')
      return { person, country, weight } as PersonCountryLink
    })
    .sort((a, b) => b.weight - a.weight)
}

// ── Derived: topic timeline data ──
export function getTopicTimeline(): [string, Record<string, number>][] {
  const months = new Map<string, Record<string, number>>()
  for (const p of _allPosts) {
    if (!p.date || p.date < '2022') continue
    const mo = p.date.slice(0, 7)
    if (!months.has(mo)) months.set(mo, {})
    const m = months.get(mo)!
    m[p.topic] = (m[p.topic] ?? 0) + 1
  }
  return [...months.entries()].sort((a, b) => a[0].localeCompare(b[0]))
}

// ── Derived: paginated posts ──
export function getPaginatedPosts(): Post[] {
  return getFilteredPosts().slice(_currentPage * _postsPerPage, (_currentPage + 1) * _postsPerPage)
}
export function getTotalPages(): number {
  return Math.ceil(getFilteredPosts().length / _postsPerPage)
}

// ── Actions ──
function toggleFilter<T>(set: Set<T>, value: T): Set<T> {
  const next = new Set(set)
  if (next.has(value)) next.delete(value)
  else next.add(value)
  return next
}

export function toggleTopic(t: Topic) {
  _filters.topics = toggleFilter(_filters.topics, t)
  _currentPage = 0
}

export function toggleCountry(c: string) {
  _filters.countries = toggleFilter(_filters.countries, c)
  _currentPage = 0
}

export function togglePerson(p: string) {
  _filters.persons = toggleFilter(_filters.persons, p)
  _currentPage = 0
}

export function toggleLanguage(l: Language) {
  _filters.languages = toggleFilter(_filters.languages, l)
  _currentPage = 0
}

export function setSearch(q: string) {
  _filters.search = q
  _currentPage = 0
}

export function setDateRange(range: [string, string]) {
  _filters.dateRange = range
  _currentPage = 0
}

export function setMinViews(v: number) {
  _filters.minViews = v
  _currentPage = 0
}

export function clearFilters() {
  _filters = {
    topics: new Set(),
    countries: new Set(),
    persons: new Set(),
    languages: new Set(),
    search: '',
    dateRange: ['2021-01-01', '2026-12-31'],
    minViews: 0,
  }
  _currentPage = 0
}

export function hasActiveFilters(): boolean {
  return _filters.topics.size > 0
    || _filters.countries.size > 0
    || _filters.persons.size > 0
    || _filters.languages.size > 0
    || _filters.search.trim() !== ''
    || _filters.minViews > 0
}

// ── Theme ──
let _theme = $state<'dark' | 'light'>(
  (typeof localStorage !== 'undefined' && localStorage.getItem('theme') as 'dark' | 'light') || 'dark'
)

export function getTheme() { return _theme }
export function toggleTheme() {
  _theme = _theme === 'dark' ? 'light' : 'dark'
  document.documentElement.setAttribute('data-theme', _theme)
  localStorage.setItem('theme', _theme)
}
export function initTheme() {
  document.documentElement.setAttribute('data-theme', _theme)
}

export async function loadData() {
  const base = import.meta.env.BASE_URL || '/'
  const resp = await fetch(`${base}data.json`)
  _allPosts = await resp.json()
  _loaded = true
}
