export interface Post {
  id: number
  date: string
  text: string
  views: number | null
  forwards: number | null
  replies: number | null
  has_media: boolean
  media_type: string | null
  topic: Topic
  subtopic: string
  language: Language
  countries: string[]
  persons: string[]
}

export type Topic = 'history' | 'geopolitics' | 'politics' | 'economics' | 'identity' | 'culture' | 'other'
export type Language = 'ru' | 'ky' | 'mixed' | 'unknown'

export interface Filters {
  topics: Set<Topic>
  countries: Set<string>
  persons: Set<string>
  languages: Set<Language>
  search: string
  dateRange: [string, string]
  minViews: number
}

export interface CountryLink {
  source: string
  target: string
  weight: number
}

export interface PersonCountryLink {
  person: string
  country: string
  weight: number
}

export const TOPIC_LABELS: Record<Topic, string> = {
  history: 'History',
  geopolitics: 'Geopolitics',
  politics: 'Politics',
  economics: 'Economics',
  identity: 'Identity',
  culture: 'Culture',
  other: 'Other',
}

export const TOPIC_COLORS: Record<Topic, string> = {
  history: '#e5a158',
  geopolitics: '#4a90d9',
  politics: '#a78bfa',
  economics: '#3fb950',
  identity: '#f472b6',
  culture: '#38bdf8',
  other: '#4a5b78',
}

export const LANGUAGE_LABELS: Record<Language, string> = {
  ru: 'Русский',
  ky: 'Кыргызча',
  mixed: 'Mixed',
  unknown: '—',
}

export const SUBTOPIC_LABELS: Record<string, string> = {
  medieval: 'Medieval',
  modern: 'Soviet/Modern',
  heritage: 'Heritage',
  regional: 'Regional',
  great_powers: 'Great Powers',
  trade_routes: 'Trade Routes',
  turkic_world: 'Turkic World',
  military_defense: 'Military',
  intelligence: 'Intelligence',
  domestic: 'Domestic',
  security: 'Security',
  law: 'Law',
  civic: 'Civic',
  macro: 'Macro',
  development: 'Development',
  trade: 'Trade',
  language: 'Language',
  national: 'National',
  demographics: 'Demographics',
  food_health: 'Food & Health',
  religion: 'Religion',
  education: 'Education',
  media_commentary: 'Media',
  short: 'Short',
  uncategorized: 'Uncategorized',
}
