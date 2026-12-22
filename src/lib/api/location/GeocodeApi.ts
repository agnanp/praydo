import { fetch } from '@tauri-apps/plugin-http';
import { selectedLocation } from '$lib/store/selectedLocation';

const GEOCODE_BASE_URL = 'https://nominatim.openstreetmap.org/search';

export const geocode = async (place: string) => {
  const url = GEOCODE_BASE_URL;

  const params = new URLSearchParams({
    q: place,
    format: 'json',
    limit: '1',
  });

  try {
    const response = await fetch(`${url}?${params}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent':
          'Praydo/0.6.0 (https://github.com/agnanp/praydo; praydo@apr.my.id)',
      },
    });
    return response;
  } catch (error) {
    console.error('Geocoding error:', error);
    // Return a mock response object that matches the expected interface for errors
    return {
      ok: false,
      status: 500,
      statusText: error instanceof Error ? error.message : 'Unknown error',
      json: () => Promise.resolve([]),
    } as any;
  }
};

export async function searchAndSaveLocation(
  query: string
): Promise<{ found: boolean; label?: string; error?: unknown }> {
  try {
    const response = await geocode(query);
    const data = await response.json();

    if (response.status === 200 && data.length > 0) {
      const item = data[0];
      selectedLocation.state.id = item.place_id;
      selectedLocation.state.label = item.display_name;
      selectedLocation.state.latitude = parseFloat(item.lat);
      selectedLocation.state.longitude = parseFloat(item.lon);
      return { found: true, label: item.display_name };
    }
    return { found: false };
  } catch (error) {
    console.error('Error fetching location:', error);
    return { found: false, error };
  }
}
