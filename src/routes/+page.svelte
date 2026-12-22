<script lang="ts">
  import { getContext } from 'svelte';
  import {
    MapPin,
    Sunrise,
    Sunset,
    Sun,
    Moon,
    Circle,
    Settings,
    CalendarDays,
  } from '@lucide/svelte';
  import { goto } from '$app/navigation';
  import type { PrayerManager } from '$lib/logic/PrayerManager.svelte';
  import QiblaCompass from '$lib/components/QiblaCompass.svelte';
  import { t } from '$lib/i18n';

  const manager = getContext('prayerManager') as PrayerManager;

  // Helper function to get icon for each prayer
  function getPrayerIcon(prayerName: string) {
    switch (prayerName?.toLowerCase()) {
      case 'fajr':
        return Moon;
      case 'sunrise':
        return Sunrise;
      case 'dhuhr':
        return Sun;
      case 'asr':
        return Sun;
      case 'maghrib':
        return Sunset;
      case 'isha':
        return Moon;
      default:
        return Sun;
    }
  }
</script>

<div class="w-full h-screen p-6">
  <div class="w-full h-full flex flex-col gap-6">
    <!-- Top Section: Hero + Widgets -->
    <div class="flex-1 grid grid-cols-12 gap-6 min-h-0">
      <!-- Large Hero Card (Next Prayer) -->
      <div class="card col-span-8 preset-filled-primary-500 p-8">
        <div class="h-full flex flex-col justify-between">
          <div class="flex justify-between items-start">
            <span class="badge preset-filled-tertiary-50-950">
              {t('common.next_prayer')}
            </span>
          </div>

          <div class="text-center space-y-2">
            {#if manager.countdownString}
              <h1
                class="text-7xl font-bold text-primary-contrast-500 tracking-tighter drop-shadow-sm tabular-nums"
              >
                {manager.countdownString.split(
                  ':'
                )[0]}:{manager.countdownString.split(':')[1]}<span
                  class="text-primary-contrast-500/70 text-4xl font-light ml-0.5"
                  >:{manager.countdownString.split(':')[2]}</span
                >
              </h1>
              <p
                class="text-primary-contrast-500/80 text-sm font-medium tracking-widest uppercase"
              >
                {t('common.remaining_until')}
                {t('prayers.' + manager.nextPrayer?.name.toLowerCase())}
              </p>
            {:else}
              <p class="text-primary-contrast-500/80 text-lg font-medium">
                {t('settings.prayer.show_times')}
              </p>
            {/if}
          </div>

          <div class="flex justify-between items-end">
            {#if manager.nextPrayer}
              {@const PrayerIcon = getPrayerIcon(manager.nextPrayer.name)}
              <div>
                <h2 class="text-3xl font-bold text-primary-contrast-500">
                  {t('prayers.' + manager.nextPrayer.name.toLowerCase())}
                </h2>
                <p class="text-primary-contrast-500/80 font-mono">
                  {manager.nextPrayer.time}
                </p>
              </div>
              <div class="card bg-white/10 p-4 rounded-xl">
                <PrayerIcon
                  class="text-primary-contrast-500 w-8 h-8"
                  aria-hidden="true"
                />
              </div>
            {/if}
          </div>
        </div>
      </div>

      <!-- Right Column: Stacked Widgets -->
      <div class="col-span-4 flex flex-col gap-6">
        <!-- Widget 1: Time & Date -->
        <div
          class="card flex-1 bg-secondary-500 dark:bg-surface-900 dark:border dark:border-surface-800 p-6 flex flex-col justify-between group"
        >
          <div class="flex items-start justify-end">
            <span
              class="text-4xl font-light text-secondary-contrast-500 dark:text-surface-50 tabular-nums"
            >
              {manager.currentTime.getHours().toString().padStart(2, '0')}<span
                class="motion-safe:animate-pulse text-secondary-contrast-500 dark:text-surface-50"
                >:</span
              >{manager.currentTime.getMinutes().toString().padStart(2, '0')}
            </span>
          </div>
          <div>
            <p
              class="text-secondary-contrast-500/75 dark:text-surface-400 text-xs font-bold uppercase tracking-wider mb-1"
            >
              {t('common.today')}
            </p>
            <p
              class="text-secondary-contrast-500 dark:text-surface-50 text-lg font-bold leading-tight"
            >
              {manager.formattedDate}
            </p>
            <p
              class="text-secondary-contrast-500/80 dark:text-surface-300 text-sm mt-1 font-medium"
            >
              {manager.islamicDate}
            </p>
          </div>
        </div>

        <!-- Widget 2: Location & Qibla -->
        <div
          class="card flex-1 bg-secondary-500 dark:bg-surface-900 dark:border dark:border-surface-800 p-5 flex items-center justify-between gap-4"
        >
          <div class="overflow-hidden flex-1">
            <div class="flex items-center gap-2 mb-1">
              <MapPin
                size={14}
                class="text-secondary-contrast-500/75 dark:text-surface-400"
                aria-hidden="true"
              />
              <p
                class="text-secondary-contrast-500/75 dark:text-surface-400 text-[10px] font-bold uppercase tracking-wider"
              >
                {t('common.location')}
              </p>
            </div>

            <p
              class="text-secondary-contrast-500 dark:text-surface-50 font-bold line-clamp-2 text-balance"
            >
              {manager.currentLocationLabel}
            </p>
          </div>

          <div
            class="shrink-0 bg-surface-50/10 rounded-full p-1"
            title="Qibla Direction: {Math.round(manager.qiblaDirection)}°"
          >
            <QiblaCompass bearing={manager.qiblaDirection} size={72} />
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Section: Timeline + Actions -->
    <div class="flex gap-4 items-end h-28">
      <!-- Horizontal Timeline -->
      <div
        class="card h-full flex-1 preset-outlined-primary-500 p-2 flex items-center gap-2 overflow-x-auto"
      >
        {#each manager.enabledPrayers as prayer}
          {@const isNext = prayer.name === manager.nextPrayer?.name}
          {@const PrayerIcon = getPrayerIcon(prayer.name)}

          <div
            class="card relative flex-1 min-w-[120px] h-full flex flex-col items-center justify-center gap-2 transition-all duration-300 {isNext
              ? 'preset-filled-primary-500'
              : 'preset-tonal-surface text-surface-900-100'}"
          >
            {#if isNext}
              <div class="absolute top-2 right-2">
                <Circle
                  size={10}
                  class="text-tertiary-300 fill-tertiary-300 motion-safe:animate-pulse"
                  aria-hidden="true"
                />
              </div>
            {/if}

            <PrayerIcon
              size={18}
              class={isNext ? 'text-primary-contrast-500' : 'text-primary-500'}
              aria-hidden="true"
            />

            <div class="text-center">
              <span
                class="text-xs font-bold uppercase tracking-wider block {isNext
                  ? 'opacity-100 text-primary-contrast-500'
                  : 'opacity-75'}"
              >
                {t('prayers.' + prayer.name.toLowerCase())}
              </span>
              <span
                class="text-lg font-mono {isNext
                  ? 'font-bold text-primary-contrast-500'
                  : 'font-medium'}"
              >
                {prayer.time}
              </span>
            </div>
          </div>
        {/each}
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-col gap-2 justify-end pb-1">
        <button
          type="button"
          class="btn-icon preset-tonal-tertiary"
          title={t('calendar.title')}
          aria-label={t('calendar.title')}
          onclick={() => goto('calendar')}
        >
          <CalendarDays size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          class="btn-icon preset-tonal-tertiary"
          title={t('settings.title')}
          aria-label={t('settings.title')}
          onclick={() => goto('settings')}
        >
          <Settings size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  </div>
</div>
