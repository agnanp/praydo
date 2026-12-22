/**
 * Parses a time string (e.g., '5:30 AM', '17:45') into a Date object for the given base date.
 *
 * @param timeString - The time string to parse.
 * @param baseDate - The Date object to use for the year, month, and day.
 * @returns A new Date object with the parsed time.
 */
export function parseTimeString(
  timeString: string,
  baseDate: Date
): Date | null {
  if (!timeString) return null;

  // Handle formats like '5:30 AM', '12:00 PM', '17:45', '5:30'
  const parts = timeString.trim().split(/\s+/);
  const timePart = parts[0];
  const amPmPart = parts[1]?.toUpperCase();

  const segments = timePart.split(':');
  if (segments.length < 2) return null;

  let [hours, minutes] = segments.map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;

  if (amPmPart === 'PM' && hours < 12) {
    hours += 12;
  } else if (amPmPart === 'AM' && hours === 12) {
    hours = 0;
  }

  const date = new Date(baseDate);
  date.setHours(hours, minutes, 0, 0);
  return date;
}
