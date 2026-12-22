<script lang="ts">
  import { Switch } from '@skeletonlabs/skeleton-svelte';
  import { modeLightSwitch } from '$lib/store/modeLightSwitch';

  let { label = '' }: { label?: string } = $props();
  let checked = $state(false);

  $effect(() => {
    const mode = modeLightSwitch.state.mode || 'light';
    checked = mode === 'dark';
  });

  const onCheckedChange = (event: { checked: boolean }) => {
    const mode = event.checked ? 'dark' : 'light';
    document.documentElement.setAttribute('data-mode', mode);
    modeLightSwitch.state.mode = mode;
    checked = event.checked;
  };
</script>

<Switch {checked} {onCheckedChange}>
  <Switch.Control>
    <Switch.Thumb />
  </Switch.Control>
  {#if label}
    <Switch.Label>{label}</Switch.Label>
  {/if}
  <Switch.HiddenInput />
</Switch>
