/*
 * Night mode: between sunset and sunrise in the displayed city. Open-Meteo returns those
 * times in the city's local time ("2026-12-10T16:54"), so "now" is expressed in the same zone.
 */

/**
 * Formats an instant as a local ISO minute in a time zone.
 * @param date Instant to format.
 * @param timeZone IANA time zone; the browser's zone when omitted.
 * @returns For example "2026-12-10T17:05".
 */
export function localIsoMinute(date: Date, timeZone?: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}

/**
 * Tells whether it is night (ISO strings of the same zone compare alphabetically).
 * @param nowLocal Current local time, "YYYY-MM-DDTHH:mm".
 * @param sunrise Today's sunrise, same format.
 * @param sunset Today's sunset, same format.
 * @returns True before sunrise or from sunset.
 */
export function isNight(nowLocal: string, sunrise: string, sunset: string): boolean {
  return nowLocal < sunrise || nowLocal >= sunset
}
