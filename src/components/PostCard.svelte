<script lang="ts">
  import type { Post } from '../lib/types'
  import { TOPIC_COLORS } from '../lib/types'
  import { t } from '../lib/i18n.svelte'
  import { toggleCountry, togglePerson } from '../lib/store.svelte'

  let { post }: { post: Post } = $props()

  const dateFormatted = $derived(post.date ? new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
  const textPreview = $derived(post.text.length > 280 ? post.text.slice(0, 280) + '…' : post.text)
  const topicColor = $derived(TOPIC_COLORS[post.topic] ?? '#4a5b78')
</script>

<article
  class="group relative flex flex-col overflow-hidden rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] transition-all duration-200 hover:border-[var(--color-border)] hover:bg-[var(--color-bg-card-hover)] hover:shadow-xl hover:shadow-black/30 hover:-translate-y-0.5"
>
  <!-- Topic accent bar -->
  <div class="h-[3px]" style="background: linear-gradient(90deg, {topicColor}, {topicColor}88)"></div>

  <div class="flex flex-1 flex-col gap-2 p-3.5">
    <!-- Meta row -->
    <div class="flex items-center gap-2 text-[11px]">
      <span
        class="rounded-full px-2 py-0.5 font-medium"
        style="background: {topicColor}20; color: {topicColor}"
      >
        {t(`topic.${post.topic}`)}
      </span>
      {#if post.subtopic && post.subtopic !== 'uncategorized' && post.subtopic !== 'short'}
        <span class="text-[var(--color-text-muted)]">
          {t(`sub.${post.subtopic}`)}
        </span>
      {/if}
      <span class="ml-auto text-[var(--color-text-muted)]">{dateFormatted}</span>
    </div>

    <!-- Text -->
    <p class="flex-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
      {textPreview}
    </p>

    <!-- Tags row -->
    {#if post.countries.length > 0 || post.persons.length > 0}
      <div class="flex flex-wrap gap-1">
        {#each post.countries as c}
          <button
            onclick={() => toggleCountry(c)}
            class="cursor-pointer rounded-md bg-[var(--color-lake)]/10 px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-lake)] transition-colors hover:bg-[var(--color-lake)]/20"
          >
            {c}
          </button>
        {/each}
        {#each post.persons as p}
          <button
            onclick={() => togglePerson(p)}
            class="cursor-pointer rounded-md bg-[var(--color-violet)]/10 px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-violet)] transition-colors hover:bg-[var(--color-violet)]/20"
          >
            {p}
          </button>
        {/each}
      </div>
    {/if}

    <!-- Footer -->
    <div class="flex items-center gap-3 border-t border-[var(--color-border-subtle)] pt-2 text-[11px] text-[var(--color-text-muted)]">
      {#if post.views}
        <span class="flex items-center gap-1 tabular-nums">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          {post.views.toLocaleString()}
        </span>
      {/if}
      {#if post.forwards}
        <span class="flex items-center gap-1 tabular-nums">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 17 20 12 15 7"/><path d="M4 18v-2a4 4 0 0 1 4-4h12"/></svg>
          {post.forwards}
        </span>
      {/if}
      <span class="rounded-full bg-[var(--color-bg-elevated)] px-1.5 py-0.5 text-[10px]">
        {t(`lang.${post.language}`)}
      </span>
      {#if post.has_media}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="text-[var(--color-text-muted)]"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>
      {/if}
      <a
        href="https://t.me/samat_caa/{post.id}"
        target="_blank"
        rel="noopener"
        class="ml-auto cursor-pointer text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-amber)]"
        title="Open in Telegram"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
      </a>
    </div>
  </div>
</article>
