<script lang="ts">
  import { getContext } from 'svelte';
  import { goto } from '$app/navigation';
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';
  import type { PrayerManager } from '$lib/logic/PrayerManager.svelte';
  import { selectedTimes } from '$lib/store/selectedTimes';
  import type { PrayerTimes } from '$lib/logic/types';
  import { t } from '$lib/i18n';

  const manager = getContext('prayerManager') as PrayerManager;
  const now = new Date();

  let currentYear = $state(now.getFullYear());
  let currentMonth = $state(now.getMonth());
  let schedule = $state<
    { day: number; prayers: PrayerTimes; hijriDate: string }[]
  >([]);

  // Month names using Intl for easy localization
  let currentMonthName = $derived.by(() => {
    const date = new Date(currentYear, currentMonth);
    return date.toLocaleString(undefined, { month: 'long' });
  });

  // Fetch schedule when month/year changes
  $effect(() => {
    schedule = manager.getMonthSchedule(currentYear, currentMonth);
  });

  function nextMonth() {
    if (currentMonth === 11) {
      currentMonth = 0;
      currentYear++;
    } else {
      currentMonth++;
    }
  }

  function prevMonth() {
    if (currentMonth === 0) {
      currentMonth = 11;
      currentYear--;
    } else {
      currentMonth--;
    }
  }

  function isToday(day: number) {
    const today = manager.currentTime;
    return (
      day === today.getDate() &&
      currentMonth === today.getMonth() &&
      currentYear === today.getFullYear()
    );
  }

  // Columns to display (based on user settings + Date)
  const columns = $derived(
    [
      { key: 'date', label: t('calendar.date') },
      {
        key: 'fajr',
        label: t('prayers.fajr'),
        enabled: selectedTimes.state.daily.fajr,
      },
      {
        key: 'sunrise',
        label: t('prayers.sunrise'),
        enabled: selectedTimes.state.daily.sunrise,
      },
      {
        key: 'dhuhr',
        label: t('prayers.dhuhr'),
        enabled: selectedTimes.state.daily.dhuhr,
      },
      {
        key: 'asr',
        label: t('prayers.asr'),
        enabled: selectedTimes.state.daily.asr,
      },
      {
        key: 'maghrib',
        label: t('prayers.maghrib'),
        enabled: selectedTimes.state.daily.maghrib,
      },
      {
        key: 'isha',
        label: t('prayers.isha'),
        enabled: selectedTimes.state.daily.isha,
      },
    ].filter((c) => c.key === 'date' || c.enabled)
  );
</script>

<div class="w-full h-screen flex flex-col p-6 gap-6">
  <!-- Header -->
  <div class="flex items-center justify-between">
    <div class="flex items-center gap-4">
      <button
        type="button"
        class="btn-icon hover:preset-tonal-primary"
        title="Back"
        aria-label="Back"
        onclick={() => goto('/')}
      >
        <ChevronLeft size={24} />
      </button>
      <h2 class="h2 font-bold text-surface-900 dark:text-surface-50">
        {t('calendar.title')}
      </h2>
    </div>

    <div class="flex items-center gap-4 bg-surface-200-800 p-1 rounded-full">
      <button
        type="button"
        class="btn-icon btn-icon-sm hover:preset-filled-primary-500"
        title="Previous month"
        aria-label="Previous month"
        onclick={prevMonth}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <span
        class="font-mono font-bold min-w-[140px] text-center text-surface-900 dark:text-surface-50"
      >
        {currentMonthName}
        {currentYear}
      </span>
      <button
        type="button"
        class="btn-icon btn-icon-sm hover:preset-filled-primary-500"
        title="Next month"
        aria-label="Next month"
        onclick={nextMonth}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  </div>

  <!-- Table Container -->
  <div
    class="table-container flex-1 border border-surface-500/20 bg-surface-50-950 rounded-lg overflow-hidden shadow-sm overflow-y-auto"
  >
    <table class="table table-hover w-full">
      <thead
        class="bg-surface-200-800 text-surface-900 dark:text-surface-50 sticky top-0 z-10"
      >
        <tr>
          {#each columns as col}
            <th
              class="text-center p-4 font-bold uppercase text-xs tracking-wider bg-surface-200 dark:bg-surface-800"
              >{col.label}</th
            >
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each schedule as row}
          <tr
            class="border-b border-surface-500/10 {isToday(row.day)
              ? 'bg-primary-500/10'
              : ''}"
          >
            {#each columns as col}
              <td
                class="text-center p-3 font-mono text-sm {isToday(row.day)
                  ? 'font-bold text-primary-700 dark:text-primary-400'
                  : 'text-surface-900 dark:text-surface-200'}"
              >
                {#if col.key === 'date'}
                  <div class="flex flex-col items-center justify-center gap-1">
                    <span
                      class="inline-block w-8 h-8 leading-8 rounded-full {isToday(
                        row.day
                      )
                        ? 'bg-primary-500 text-white'
                        : ''}"
                    >
                      {row.day}
                    </span>
                    <span
                      class="text-[11px] font-sans font-medium leading-none {isToday(
                        row.day
                      )
                        ? 'text-primary-700 dark:text-primary-300'
                        : 'text-surface-600 dark:text-surface-400 opacity-80'}"
                    >
                      {row.hijriDate.split(',')[0]}
                    </span>
                  </div>
                {:else}
                  {row.prayers[col.key]}
                {/if}
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
