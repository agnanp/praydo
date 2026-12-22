<script lang="ts">
  import { setContext, onDestroy } from 'svelte';
  import { PrayerManager } from '$lib/logic/PrayerManager.svelte';
  import { OnboardingManager } from '$lib/logic/OnboardingManager.svelte';
  import OnboardingWizard from '$lib/components/OnboardingWizard.svelte';
  import { onboardingState } from '$lib/store/onboarding';
  import { modeLightSwitch } from '$lib/store/modeLightSwitch';
  import '../app.css';

  const prayerManager = new PrayerManager();
  const onboardingManager = new OnboardingManager();

  // Provide the manager to all child routes
  setContext('prayerManager', prayerManager);

  let { children } = $props();

  $effect(() => {
    document.documentElement.setAttribute(
      'data-mode',
      modeLightSwitch.state.mode || 'light'
    );
  });

  onDestroy(() => {
    prayerManager.destroy();
  });
</script>

{#if !prayerManager.isHydrated}
  <!-- stores still loading from disk, render nothing -->
{:else if !onboardingState.state.completed}
  <OnboardingWizard manager={onboardingManager} />
{:else}
  {@render children()}
{/if}
