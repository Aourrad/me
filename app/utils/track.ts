/** Événement Umami ; sans effet quand la mesure n'est pas configurée. */
export function trackEvent(name: string, data?: Record<string, string>): void {
  (globalThis as { umami?: { track: (n: string, d?: Record<string, string>) => void } }).umami?.track(name, data)
}
