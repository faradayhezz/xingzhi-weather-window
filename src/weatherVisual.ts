export type WeatherVisualKind =
  | 'thunder'
  | 'sleet'
  | 'snow'
  | 'rain'
  | 'dust'
  | 'fog'
  | 'wind'
  | 'partly-cloudy'
  | 'cloudy'
  | 'sunny'
  | 'neutral'

export type WeatherVisualTime = 'day' | 'night'
export type RainIntensity = 'none' | 'light' | 'moderate' | 'heavy'
export type WeatherCloudCount = 3 | 4 | 5 | 6

const WEATHER_RULES: ReadonlyArray<{
  kind: Exclude<WeatherVisualKind, 'neutral'>
  pattern: RegExp
}> = [
  { kind: 'thunder', pattern: /雷|闪电|强对流|thunder|lightning|convective/iu },
  { kind: 'sleet', pattern: /雨夹雪|冻雨|冰粒|冰雹|霰|sleet|freezing rain|ice pellets?|hail/iu },
  { kind: 'snow', pattern: /雪|snow|blizzard/iu },
  { kind: 'rain', pattern: /雨|rain|drizzle|shower/iu },
  { kind: 'dust', pattern: /沙尘|扬沙|浮尘|尘暴|dust|sandstorm|blowing sand/iu },
  { kind: 'fog', pattern: /雾|霾|fog|mist|haze|smog/iu },
  { kind: 'wind', pattern: /台风|飓风|热带风暴|风暴|狂风|烈风|劲风|强风|大风|疾风|typhoon|hurricane|tropical (?:cyclone|storm)|windstorm|gale|strong wind|high wind/iu },
  { kind: 'partly-cloudy', pattern: /多云|少云|partly cloudy|few clouds|scattered clouds/iu },
  { kind: 'cloudy', pattern: /阴|云|overcast|cloudy|cloud/iu },
  { kind: 'sunny', pattern: /晴|sunny|clear/iu },
]

export function isCyclonicWeather(value?: string | null): boolean {
  return /台风|飓风|热带风暴|typhoon|hurricane|tropical (?:cyclone|storm)/iu.test(value ?? '')
}

export function classifyWeatherVisual(value?: string | null): WeatherVisualKind {
  const normalized = value?.trim()
  if (!normalized) return 'neutral'
  return WEATHER_RULES.find(({ pattern }) => pattern.test(normalized))?.kind ?? 'neutral'
}

export function resolveWeatherVisualKind(
  currentWeather?: string | null,
  forecastDayWeather?: string | null,
  forecastNightWeather?: string | null,
  timeOfDay: WeatherVisualTime = 'day',
): WeatherVisualKind {
  return classifyWeatherVisual(resolveWeatherVisualCondition(
    currentWeather,
    forecastDayWeather,
    forecastNightWeather,
    timeOfDay,
  ))
}

export function resolveWeatherVisualCondition(
  currentWeather?: string | null,
  forecastDayWeather?: string | null,
  forecastNightWeather?: string | null,
  timeOfDay: WeatherVisualTime = 'day',
): string | null {
  // The scene represents the selected itinerary period. Kind and intensity must
  // read the same description, otherwise a clear scene can accidentally receive
  // heavy-rain density (or a rainy night can inherit the daytime sun).
  const ordered = timeOfDay === 'night'
    ? [forecastNightWeather, forecastDayWeather, currentWeather]
    : [forecastDayWeather, forecastNightWeather, currentWeather]
  return ordered.find((value) => classifyWeatherVisual(value) !== 'neutral')
    ?? ordered.find((value) => value?.trim())
    ?? null
}

export function resolveWeatherVisualTime(
  observedAt?: string | null,
  fallback = new Date(),
  timeZone = 'Asia/Shanghai',
): WeatherVisualTime {
  const observed = observedAt ? new Date(observedAt) : fallback
  const instant = Number.isFinite(observed.getTime()) ? observed : fallback
  let hour = instant.getHours()
  try {
    hour = Number(new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(instant))
  } catch {
    // Invalid consumer time zones fail closed to the host's local hour.
  }
  return hour >= 18 || hour < 7 ? 'night' : 'day'
}

export function resolveRainIntensity(...descriptions: Array<string | null | undefined>): RainIntensity {
  const combined = descriptions.filter(Boolean).join(' ')
  if (/特大暴雨|大暴雨|暴雨|大雨|雷阵雨|雷雨|雷暴|强对流|台风|飓风|热带风暴|heavy rain|downpour|torrential|thunderstorm|typhoon|hurricane|tropical (?:cyclone|storm)/iu.test(combined)) return 'heavy'
  if (/中雨|强阵雨|moderate rain|strong shower/iu.test(combined)) return 'moderate'
  if (!/雨|rain|drizzle|shower/iu.test(combined)) return 'none'
  return 'light'
}

export function resolveWeatherCloudCount(...descriptions: Array<string | null | undefined>): WeatherCloudCount {
  const combined = descriptions.filter(Boolean).join(' ')
  if (/特大暴雨|大暴雨|暴雨|雷阵雨|雷雨|雷暴|强对流|台风|飓风|热带风暴|torrential|thunderstorm|typhoon|hurricane|tropical (?:cyclone|storm)/iu.test(combined)) return 6
  if (/大雨|heavy rain|downpour/iu.test(combined)) return 5
  if (/中雨|强阵雨|moderate rain|strong shower/iu.test(combined)) return 4
  return 3
}
