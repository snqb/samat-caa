<script lang="ts">
  import { getStats, getFilteredPosts, getAllPosts } from '../lib/store.svelte'
  import { TOPIC_COLORS } from '../lib/types'
  import { t } from '../lib/i18n.svelte'
  import type { Topic } from '../lib/types'

  const TOPICS: Topic[] = ['history', 'geopolitics', 'politics', 'economics', 'identity', 'culture']

  function getSparkline(): number[] {
    const posts = getAllPosts()
    const now = new Date()
    const months: number[] = []
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const mo = d.toISOString().slice(0, 7)
      months.push(posts.filter(p => p.date?.startsWith(mo)).length)
    }
    return months
  }

  function sparkPath(data: number[], w: number, h: number): string {
    const max = Math.max(...data, 1)
    const step = w / (data.length - 1)
    return data.map((v, i) => `${i === 0 ? 'M' : 'L'}${i * step},${h - (h * v / max)}`).join('')
  }

  function sparkAreaPath(data: number[], w: number, h: number): string {
    return sparkPath(data, w, h) + ` L${w},${h} L0,${h} Z`
  }

  function getTopPost() {
    const posts = getFilteredPosts()
    if (!posts.length) return null
    return posts.reduce((best, p) => (p.views ?? 0) > (best.views ?? 0) ? p : best, posts[0])
  }

  function topicPct(t: Topic): number {
    const s = getStats()
    return Math.round((s.topicCounts[t] ?? 0) / Math.max(s.total, 1) * 100)
  }

  function langPct(l: string): number {
    const s = getStats()
    return Math.round((s.langCounts[l] ?? 0) / Math.max(s.total, 1) * 100)
  }
</script>

<div class="grid grid-cols-2 gap-3 border-b border-[var(--color-border)] p-4 lg:grid-cols-4">
  <!-- Sparkline -->
  <div class="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] p-3">
    <div class="mb-1 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">{t('stats.activity')}</div>
    <svg width="100%" height="32" viewBox="0 0 120 32" preserveAspectRatio="none" class="mt-1">
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--color-amber)" />
          <stop offset="100%" stop-color="transparent" />
        </linearGradient>
      </defs>
      <path d={sparkAreaPath(getSparkline(), 120, 28)} fill="url(#sparkGrad)" opacity="0.3" />
      <path d={sparkPath(getSparkline(), 120, 28)} fill="none" stroke="var(--color-amber)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </div>

  <!-- Topics bar -->
  <div class="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] p-3">
    <div class="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">{t('stats.topics')}</div>
    <div class="flex h-2 overflow-hidden rounded-full">
      {#each TOPICS as tp}
        <div style="width: {topicPct(tp)}%; background: {TOPIC_COLORS[tp]}" title="{t(`topic.${tp}`)}: {topicPct(tp)}%"></div>
      {/each}
    </div>
    <div class="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
      {#each TOPICS.slice(0, 4) as tp}
        <span class="text-[10px] text-[var(--color-text-muted)]">
          <span class="inline-block h-1.5 w-1.5 rounded-full" style="background: {TOPIC_COLORS[tp]}"></span>
          {topicPct(tp)}%
        </span>
      {/each}
    </div>
  </div>

  <!-- Language -->
  <div class="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] p-3">
    <div class="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">{t('stats.language')}</div>
    <div class="flex h-2 overflow-hidden rounded-full bg-[var(--color-bg-elevated)]">
      <div class="bg-[var(--color-lake)]" style="width: {langPct('ru')}%"></div>
    </div>
    <div class="mt-1 flex justify-between text-[10px]">
      <span class="text-[var(--color-lake)]">Рус {langPct('ru')}%</span>
      <span class="text-[var(--color-amber)]">Кыр {langPct('ky')}%</span>
    </div>
  </div>

  <!-- Top post -->
  <div class="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] p-3">
    <div class="mb-1 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">{t('stats.most_viewed')}</div>
    {#if getTopPost()}
      <a href="https://t.me/samat_caa/{getTopPost()?.id}" target="_blank" rel="noopener" class="group cursor-pointer">
        <p class="line-clamp-2 text-xs leading-snug text-[var(--color-text-secondary)] transition-colors group-hover:text-[var(--color-text)]">{getTopPost()?.text.slice(0, 100)}…</p>
        <p class="mt-1 text-[10px] tabular-nums text-[var(--color-amber)]">
          <svg class="mr-0.5 inline-block" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          {(getTopPost()?.views ?? 0).toLocaleString()}
        </p>
      </a>
    {/if}
  </div>
</div>
