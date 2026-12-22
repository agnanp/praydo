import {
  isPermissionGranted,
  requestPermission,
} from '@tauri-apps/plugin-notification';

export async function ensureNotificationPermission(): Promise<boolean> {
  let granted = await isPermissionGranted();
  if (!granted) {
    const result = await requestPermission();
    granted = result === 'granted';
  }
  return granted;
}
