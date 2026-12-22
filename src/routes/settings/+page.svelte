<script lang="ts">
  import { timeRemaining } from '$lib/store/timeRemaining';
  import {
    createToaster,
    Switch,
    Tabs,
    Toast,
  } from '@skeletonlabs/skeleton-svelte';
  import {
    MapPin,
    CalendarCheck,
    BellRing,
    ChevronLeft,
    Calculator,
    Search,
  } from '@lucide/svelte';
  import { selectedLocation } from '$lib/store/selectedLocation';
  import { searchAndSaveLocation } from '$lib/api/location/GeocodeApi';
  import { onMount, onDestroy } from 'svelte';
  import { getVersion } from '@tauri-apps/api/app';
  import { selectedTimes } from '$lib/store/selectedTimes';
  import { selectedAlert } from '$lib/store/selectedAlert';
  import { enable, isEnabled, disable } from '@tauri-apps/plugin-autostart';
  import { Settings } from '@lucide/svelte';
  import {
    calculationSettings,
    calculationMethods,
    asrMethods,
    midnightMethods,
    highLatitudeMethods,
  } from '$lib/store/calculationSettings';
  import { goto } from '$app/navigation';
  import Lightswitch from '$lib/components/Lightswitch.svelte';
  import { t, languageSettings } from '$lib/i18n';

  const options = $derived([
    { value: 5, label: `5 ${t('common.minutes')}` },
    { value: 10, label: `10 ${t('common.minutes')}` },
    { value: 15, label: `15 ${t('common.minutes')}` },
    { value: 20, label: `20 ${t('common.minutes')}` },
    { value: 25, label: `25 ${t('common.minutes')}` },
    { value: 30, label: `30 ${t('common.minutes')}` },
  ]);

  let autostartEnabled = $state(false);
  let appVersion = $state('');

  let searchQuery = $state('');
  let isSearching = $state(false);

  let group = $state('location');

  const toaster = createToaster({
    placement: 'top-end',
  });

  // Debounce function to limit API calls
  let debounceTimer: ReturnType<typeof setTimeout>;
  let lastRequestTime = $state(0);

  let maghribPlaceholder = $derived(
    `${t('settings.calculation.maghrib')} (${calculationSettings.state.maghribMode === 'degrees' ? t('settings.calculation.degrees') : t('settings.calculation.minutes')})`
  );
  let ishaPlaceholder = $derived(
    `${t('settings.calculation.isha')} (${calculationSettings.state.ishaMode === 'degrees' ? t('settings.calculation.degrees') : t('settings.calculation.minutes')})`
  );

  function debounceSearch(query: string) {
    // Clear any existing debounce timer
    clearTimeout(debounceTimer);

    // Set a new timer with 500ms delay for user input
    debounceTimer = setTimeout(() => {
      // Check if we can make a request (1 per second limit)
      const now = Date.now();
      if (now - lastRequestTime >= 1000) {
        // We can make the request now
        searchLocation(query);
        lastRequestTime = now;
      } else {
        // If we're too fast, schedule the request for when we can make it
        const timeToWait = 1000 - (now - lastRequestTime);
        debounceTimer = setTimeout(() => {
          searchLocation(query);
          lastRequestTime = Date.now();
        }, timeToWait);
      }
    }, 500);
  }

  onDestroy(() => {
    clearTimeout(debounceTimer);
  });

  async function searchLocation(query: string) {
    if (!query) {
      return;
    }

    isSearching = true;
    try {
      const result = await searchAndSaveLocation(query);
      if (result.found && result.label) {
        searchQuery = result.label;
      } else if (result.error) {
        toaster.error({
          title: t('common.error'),
          description: 'Error fetching location',
        });
      } else if (query.length > 2) {
        toaster.error({
          title: t('common.error'),
          description: 'No locations found',
        });
      }
    } finally {
      isSearching = false;
    }
  }

  function handleLocationSearch() {
    debounceSearch(searchQuery);
  }

  async function toggleAutostart(event: { checked: boolean }) {
    try {
      autostartEnabled = event.checked;
      if (autostartEnabled) {
        toaster.success({
          title: t('common.success'),
          description: 'Autostart Enabled',
        });
        await enable();
      } else {
        toaster.warning({
          title: t('common.warning'),
          description: 'Autostart Disabled',
        });
        await disable();
      }
    } catch (error) {
      autostartEnabled = !autostartEnabled;
      toaster.error({
        title: t('common.error'),
        description: 'Failed to update autostart setting',
      });
    }
  }

  function handleInputMaghribChange(e: Event) {
    const target = e.target as HTMLInputElement;
    calculationSettings.state.maghrib = Number(target.value);
  }

  function handleInputIshaChange(e: Event) {
    const target = e.target as HTMLInputElement;
    calculationSettings.state.isha = Number(target.value);
  }

  function handleInputDhuhrChange(e: Event) {
    const target = e.target as HTMLInputElement;
    calculationSettings.state.dhuhrMinutes = Number(target.value);
  }

  onMount(() => {
    const setup = async () => {
      autostartEnabled = await isEnabled();
      if (selectedLocation.state.label) {
        searchQuery = selectedLocation.state.label;
      }
      lastRequestTime = Date.now() - 1000;

      try {
        appVersion = await getVersion();
      } catch (e) {
        console.error('Failed to get app version', e);
        appVersion = 'Unknown';
      }
    };

    setup();
  });
</script>

<Toast.Group {toaster}>
  {#snippet children(toast)}
    <Toast {toast}>
      <Toast.Message>
        <Toast.Title>{toast.title}</Toast.Title>
        <Toast.Description>{toast.description}</Toast.Description>
      </Toast.Message>
      <Toast.CloseTrigger />
    </Toast>
  {/snippet}
</Toast.Group>
<div class="h-screen overflow-y-auto p-4">
  <div class="max-w-3xl mx-auto pt-6 pb-8">
    <div class="flex items-center mb-6 space-x-4">
      <button
        type="button"
        class="btn-icon hover:preset-tonal-primary"
        title="Back"
        aria-label="Back"
        onclick={() => goto('/')}><ChevronLeft size={24} /></button
      >
      <h2 class="h2 font-bold">{t('settings.title')}</h2>
    </div>
    <div
      class="card preset-filled-surface-100-900 border border-surface-200-800 p-6 shadow-sm"
    >
      <Tabs value={group} onValueChange={(e) => (group = e.value)}>
        <Tabs.List>
          <Tabs.Trigger value="location">
            <MapPin size={20} />
            {t('settings.tabs.location')}
          </Tabs.Trigger>
          <Tabs.Trigger value="calculation">
            <Calculator size={20} />
            {t('settings.tabs.calculation')}
          </Tabs.Trigger>
          <Tabs.Trigger value="prayer">
            <CalendarCheck size={20} />
            {t('settings.tabs.prayer')}
          </Tabs.Trigger>
          <Tabs.Trigger value="alert">
            <BellRing size={20} />
            {t('settings.tabs.alert')}
          </Tabs.Trigger>
          <Tabs.Trigger value="general">
            <Settings size={20} />
            {t('settings.tabs.general')}
          </Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Content value="location">
          <div class="px-4">
            <form
              onsubmit={(e) => {
                e.preventDefault();
                handleLocationSearch();
              }}
            >
              <div class="field-group grid-cols-[auto_1fr_auto]">
                <label
                  for="location-search"
                  class="label label-text preset-tonal"
                >
                  <Search size={16} aria-hidden="true" />
                </label>
                <input
                  id="location-search"
                  class="input"
                  type="search"
                  placeholder={t('settings.location.placeholder')}
                  bind:value={searchQuery}
                />
                <button
                  type="submit"
                  class="btn preset-filled"
                  disabled={isSearching}
                >
                  {isSearching ? t('common.loading') : t('common.submit')}
                </button>
              </div>
            </form>
            {#if selectedLocation.state.label}
              <div class="card preset-tonal-surface mt-4 p-4 space-y-1">
                <p class="font-medium">{t('settings.location.selected')}</p>
                <p>{selectedLocation.state.label}</p>
                <p class="text-sm text-surface-700-300">
                  {t('settings.location.coordinates')}: {selectedLocation.state
                    .latitude}, {selectedLocation.state.longitude}
                </p>
              </div>
            {/if}
            <!-- OpenStreetMap Attribution -->
            <div class="p-1 rounded text-sm text-surface-600-400 text-right">
              <span>{t('settings.location.attribution')}</span>
              <a
                href="https://www.openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
                class="text-primary-500 hover:underline"
              >
                OpenStreetMap (© OpenStreetMap contributors)
              </a>
            </div>
          </div>
        </Tabs.Content>
        <Tabs.Content value="calculation">
          <form class="w-full space-y-4 px-4">
            <label class="label">
              <span class="label-text">{t('settings.calculation.method')}</span>
              <select
                bind:value={calculationSettings.state.method}
                class="select"
              >
                {#each calculationMethods as method}
                  <option value={method.value}
                    >{method.value === 'custom'
                      ? t('settings.calculation.custom')
                      : method.label}</option
                  >
                {/each}
              </select>
            </label>
            {#if calculationSettings.state.method === 'custom'}
              <label class="label">
                <span class="label-text"
                  >{t('settings.calculation.fajr_angle')}</span
                >
                <div class="field-group grid-cols-[1fr_auto]">
                  <input
                    type="number"
                    bind:value={calculationSettings.state.fajrAngle}
                    class="input"
                    placeholder={t('settings.calculation.fajr_angle')}
                  />
                  <span class="label label-text preset-tonal">
                    {t('settings.calculation.degrees')}
                  </span>
                </div>
              </label>
              <label class="label">
                <span class="label-text"
                  >{t('settings.calculation.maghrib')}</span
                >
                <div class="field-group grid-cols-[1fr_auto]">
                  <input
                    class="input"
                    type="number"
                    value={calculationSettings.state.maghrib}
                    onchange={handleInputMaghribChange}
                    placeholder={maghribPlaceholder}
                  />
                  <select
                    class="select preset-tonal-tertiary"
                    bind:value={calculationSettings.state.maghribMode}
                  >
                    <option value="degrees"
                      >{t('settings.calculation.degrees')}</option
                    >
                    <option value="minutes"
                      >{t('settings.calculation.minutes')}</option
                    >
                  </select>
                </div>
              </label>
              <label class="label">
                <span class="label-text">{t('settings.calculation.isha')}</span>
                <div class="field-group grid-cols-[1fr_auto]">
                  <input
                    class="input"
                    type="number"
                    value={calculationSettings.state.isha}
                    onchange={handleInputIshaChange}
                    placeholder={ishaPlaceholder}
                  />
                  <select
                    class="select preset-tonal-tertiary"
                    bind:value={calculationSettings.state.ishaMode}
                  >
                    <option value="degrees"
                      >{t('settings.calculation.degrees')}</option
                    >
                    <option value="minutes"
                      >{t('settings.calculation.minutes')}</option
                    >
                  </select>
                </div>
              </label>
              <label class="label">
                <span class="label-text"
                  >{t('settings.calculation.midnight')}</span
                >
                <select
                  bind:value={calculationSettings.state.midnight}
                  class="select"
                >
                  {#each midnightMethods as method}
                    <option value={method.value}>{method.label}</option>
                  {/each}
                </select>
              </label>
            {/if}
            <label class="label">
              <span class="label-text">{t('settings.calculation.dhuhr')}</span>
              <div class="field-group grid-cols-[1fr_auto]">
                <input
                  class="input"
                  type="number"
                  value={calculationSettings.state.dhuhrMinutes}
                  onchange={handleInputDhuhrChange}
                  placeholder={t('settings.calculation.dhuhr')}
                />
                <span class="label label-text preset-tonal">
                  {t('settings.calculation.minutes')}
                </span>
              </div>
            </label>
            <label class="label">
              <span class="label-text">{t('settings.calculation.asr')}</span>
              <select
                bind:value={calculationSettings.state.asrMethod}
                class="select"
              >
                {#each asrMethods as method}
                  <option value={method.value}>{method.label}</option>
                {/each}
              </select>
            </label>
            <label class="label">
              <span class="label-text"
                >{t('settings.calculation.high_lat')}</span
              >
              <select
                bind:value={calculationSettings.state.highLatitudes}
                class="select"
              >
                {#each highLatitudeMethods as method}
                  <option value={method.value}>{method.label}</option>
                {/each}
              </select>
            </label>
          </form>
        </Tabs.Content>
        <Tabs.Content value="prayer">
          <div class="px-4">
            <h6 class="h6 mb-4">{t('settings.prayer.show_times')}</h6>
            <div class="grid grid-cols-2 gap-4 mb-8">
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedTimes.state.daily.fajr}
                />
                <p>{t('prayers.fajr')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedTimes.state.daily.sunrise}
                />
                <p>{t('prayers.sunrise')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedTimes.state.daily.dhuhr}
                />
                <p>{t('prayers.dhuhr')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedTimes.state.daily.asr}
                />
                <p>{t('prayers.asr')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedTimes.state.daily.maghrib}
                />
                <p>{t('prayers.maghrib')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedTimes.state.daily.isha}
                />
                <p>{t('prayers.isha')}</p>
              </label>
            </div>
            <h6 class="h6 mb-4">{t('settings.prayer.play_adzan')}</h6>
            <div class="grid grid-cols-2 gap-4 mb-8">
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedAlert.state.alert.fajr}
                />
                <p>{t('prayers.fajr')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedAlert.state.alert.dhuhr}
                />
                <p>{t('prayers.dhuhr')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedAlert.state.alert.asr}
                />
                <p>{t('prayers.asr')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedAlert.state.alert.maghrib}
                />
                <p>{t('prayers.maghrib')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="checkbox"
                  type="checkbox"
                  bind:checked={selectedAlert.state.alert.isha}
                />
                <p>{t('prayers.isha')}</p>
              </label>
            </div>
            <h6 class="h6 mb-4">{t('settings.prayer.time_format')}</h6>
            <form class="space-y-2">
              <label class="flex items-center space-x-2">
                <input
                  class="radio"
                  type="radio"
                  checked
                  name="radio-direct"
                  bind:group={selectedTimes.state.format}
                  value="12h"
                />
                <p>{t('settings.prayer.format_12h')}</p>
              </label>
              <label class="flex items-center space-x-2">
                <input
                  class="radio"
                  type="radio"
                  name="radio-direct"
                  bind:group={selectedTimes.state.format}
                  value="24h"
                />
                <p>{t('settings.prayer.format_24h')}</p>
              </label>
            </form>
          </div>
        </Tabs.Content>
        <Tabs.Content value="alert">
          <label class="label px-4">
            <span class="label-text">{t('settings.alert.reminder')}</span>
            <select bind:value={timeRemaining.state.minutes} class="select">
              {#each options as option}
                <option value={option.value}>{option.label}</option>
              {/each}
            </select>
          </label>
        </Tabs.Content>
        <Tabs.Content value="general">
          <div class="space-y-4">
            <div class="px-4">
              <Switch
                name="autostart"
                checked={autostartEnabled}
                onCheckedChange={toggleAutostart}
              >
                <Switch.Control>
                  <Switch.Thumb />
                </Switch.Control>
                <Switch.Label>{t('settings.general.autostart')}</Switch.Label>
                <Switch.HiddenInput />
              </Switch>
            </div>
            <div class="px-4">
              <Lightswitch label={t('settings.general.dark_mode')} />
            </div>
            <label class="label px-4">
              <span class="label-text">{t('settings.general.language')}</span>
              <select bind:value={languageSettings.state.lang} class="select">
                <option value="en">English</option>
                <option value="id">Bahasa Indonesia</option>
              </select>
            </label>
            <div
              class="flex items-center justify-between px-4 pt-4 border-t border-surface-900/20"
            >
              <p
                class="text-sm font-medium text-surface-900 dark:text-surface-300"
              >
                {t('settings.general.version')}
              </p>
              <p
                class="text-sm font-mono text-surface-900 dark:text-surface-300"
              >
                {appVersion || '...'}
              </p>
            </div>
          </div>
        </Tabs.Content>
      </Tabs>
    </div>
  </div>
</div>
