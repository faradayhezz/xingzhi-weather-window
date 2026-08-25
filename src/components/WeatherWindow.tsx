import {
  Cloud,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Cloudy,
  Droplets,
  MoonStar,
  Sun,
  Tornado,
  Wind,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import './WeatherWindow.css'
import { resolveWeatherCopy } from '../locales.js'
import type { WeatherLocale } from '../locales.js'
import type { WeatherReport } from '../types.js'
import {
  classifyWeatherVisual,
  isCyclonicWeather,
  resolveRainIntensity,
  resolveWeatherCloudCount,
  resolveWeatherVisualCondition,
  resolveWeatherVisualKind,
  resolveWeatherVisualTime,
} from '../weatherVisual.js'
import type { WeatherVisualKind, WeatherVisualTime } from '../weatherVisual.js'

export type WeatherWindowProps = {
  report: WeatherReport
  activeDate?: string
  locale?: WeatherLocale
  timeZone?: string
  visualTime?: WeatherVisualTime
  now?: Date | string
  className?: string
  style?: CSSProperties
}

export type WeatherUnavailableProps = {
  city: string
  activeDate?: string
  locale?: WeatherLocale
}

const WEATHER_ICONS: Record<WeatherVisualKind, typeof CloudSun> = {
  thunder: CloudLightning,
  sleet: CloudHail,
  snow: CloudSnow,
  rain: CloudRain,
  dust: Tornado,
  fog: CloudFog,
  wind: Wind,
  'partly-cloudy': CloudSun,
  cloudy: Cloudy,
  sunny: Sun,
  neutral: Cloud,
}

type WeatherCssVars = CSSProperties & Record<`--${string}`, string | number>

type RainDepth = 'far' | 'mid' | 'near'

const RAIN_PARTICLES = [
  [3, .9, 15, 1.42, -.28, -5, .34, .52, 4.8, 'far'],
  [8, 2.7, 31, .72, -.61, -13, .88, 0, 7.4, 'near'],
  [13, 1.45, 23, 1.02, -.17, -9, .62, .16, 6.2, 'mid'],
  [18, .75, 13, 1.31, -.88, -5, .3, .48, 5.1, 'far'],
  [24, 2.35, 28, .81, -.34, -12, .82, .03, 7.8, 'near'],
  [29, 1.25, 21, 1.08, -.73, -8, .58, .2, 6.6, 'mid'],
  [34, .82, 16, 1.37, -.11, -6, .35, .44, 5.4, 'far'],
  [39, 2.9, 34, .68, -.52, -14, .9, 0, 8.2, 'near'],
  [44, 1.6, 25, .94, -.93, -10, .67, .12, 6.9, 'mid'],
  [49, .72, 14, 1.46, -.39, -4, .28, .56, 4.6, 'far'],
  [54, 2.45, 29, .78, -.08, -12, .84, .02, 7.6, 'near'],
  [59, 1.35, 22, 1.06, -.67, -8, .59, .18, 6.1, 'mid'],
  [64, .95, 17, 1.29, -.24, -6, .38, .4, 5.7, 'far'],
  [69, 2.65, 32, .74, -.81, -13, .87, 0, 8.5, 'near'],
  [74, 1.5, 24, .97, -.45, -10, .65, .14, 7.1, 'mid'],
  [79, .78, 13, 1.4, -.04, -5, .31, .5, 5, 'far'],
  [84, 2.25, 27, .84, -.58, -11, .79, .04, 7.3, 'near'],
  [89, 1.7, 26, .91, -.19, -10, .7, .1, 6.8, 'mid'],
  [94, .86, 16, 1.34, -.76, -6, .36, .46, 5.5, 'far'],
  [98, 2.55, 30, .76, -.31, -12, .85, .01, 8, 'near'],
  [5, 1.55, 24, .99, -.96, -9, .64, .13, 6.5, 'mid'],
  [21, 2.8, 33, .7, -.21, -14, .89, 0, 8.7, 'near'],
  [37, .8, 15, 1.44, -.64, -5, .32, .54, 4.9, 'far'],
  [57, 1.4, 23, 1.03, -.42, -9, .61, .17, 6.3, 'mid'],
  [72, 2.5, 30, .77, -.9, -12, .84, .02, 7.9, 'near'],
  [87, .9, 17, 1.32, -.14, -6, .37, .42, 5.6, 'far'],
  [96, 1.65, 25, .93, -.7, -10, .68, .11, 7, 'mid'],
  [31, 2.3, 28, .82, -.47, -11, .8, .04, 7.5, 'near'],
  [1, .72, 14, 1.48, -1.04, -4, .27, .58, 4.5, 'far'],
  [10, 2.75, 35, .69, -1.17, -14, .91, 0, 8.6, 'near'],
  [16, 1.45, 24, 1.01, -1.28, -9, .63, .15, 6.4, 'mid'],
  [27, .84, 16, 1.39, -1.36, -6, .34, .49, 5.2, 'far'],
  [42, 2.4, 31, .77, -1.49, -12, .85, .02, 8.1, 'near'],
  [47, 1.3, 22, 1.09, -1.58, -8, .59, .2, 6.7, 'mid'],
  [52, .76, 13, 1.45, -1.66, -4, .29, .55, 4.7, 'far'],
  [62, 2.95, 36, .66, -1.79, -15, .92, 0, 8.9, 'near'],
  [67, 1.58, 26, .95, -1.88, -10, .67, .12, 7.2, 'mid'],
  [76, .88, 17, 1.35, -1.96, -6, .36, .45, 5.8, 'far'],
  [82, 2.55, 32, .73, -2.09, -13, .88, .01, 8.4, 'near'],
  [91, 1.38, 23, 1.04, -2.18, -9, .61, .17, 6.5, 'mid'],
  [7, 2.2, 29, .8, -2.27, -11, .81, .03, 7.7, 'near'],
  [57, .8, 15, 1.42, -2.39, -5, .32, .53, 4.9, 'far'],
] as const satisfies ReadonlyArray<readonly [number, number, number, number, number, number, number, number, number, RainDepth]>
const VEILS = Array.from({ length: 3 }, (_, index) => index)
const STAR_FIELD = [
  [3, 19, 1.1, -1.2, 7.2, .42, 'soft'], [6, 81, .7, -5.8, 9.6, .34, 'soft'],
  [10, 43, 1.9, -3.4, 8.9, .82, 'spark'], [14, 12, .8, -6.1, 10.4, .38, 'soft'],
  [19, 69, 1.3, -2.7, 6.8, .58, 'soft'], [24, 30, .7, -8.2, 11.2, .31, 'soft'],
  [31, 87, 1.6, -4.6, 9.7, .72, 'spark'], [33, 18, 1, -1.9, 7.8, .46, 'soft'],
  [39, 57, .8, -6.8, 10.8, .35, 'soft'], [46, 9, 1.4, -3.1, 8.4, .66, 'soft'],
  [49, 76, .65, -9.4, 12.1, .28, 'soft'], [56, 34, 2, -5.2, 10.6, .88, 'spark'],
  [62, 83, 1, -2.2, 7.5, .48, 'soft'], [67, 15, .7, -7.1, 11.7, .32, 'soft'],
  [71, 52, 1.25, -4.2, 8.7, .56, 'soft'], [78, 27, 1.7, -6.3, 11.4, .76, 'spark'],
  [81, 72, .8, -1.5, 7.1, .36, 'soft'], [88, 8, 1.05, -4.9, 9.2, .5, 'soft'],
  [92, 46, .65, -8.6, 12.4, .3, 'soft'], [96, 86, 1.5, -2.8, 8.1, .7, 'spark'],
  [8, 61, .55, -10.1, 13.2, .26, 'soft'], [27, 48, 1.1, -3.7, 8.6, .52, 'soft'],
  [58, 93, .7, -7.8, 11.9, .31, 'soft'], [85, 38, .9, -5.5, 9.9, .44, 'soft'],
] as const
const WIND_DEBRIS = [
  ['leaf', 'ochre', 14, 12, 18.4, -10.8, 28, 560, -18, .78, .05],
  ['leaf', 'olive', 42, 9, 18.4, -10.45, 12, -440, 24, .58, .24],
  ['twig', 'bark', 30, 20, 18.4, -10.95, 36, 300, -10, .7, .14],
  ['leaf', 'brown', 66, 13, 18.4, -10.6, -8, 680, 16, .74, 0],
  ['leaf', 'olive', 22, 10, 18.4, -1.7, 30, -560, 22, .64, .16],
  ['twig', 'bark', 56, 18, 18.4, -2.05, 16, -260, -14, .6, .26],
  ['leaf', 'ochre', 75, 8, 18.4, -1.35, -14, 460, 28, .54, .38],
] as const
const GLASS_BEADS = [
  [6, 18, 3.2, 5.8, -.48, .31], [24, 84, 4.4, 5.8, .52, .27], [43, 30, 6.2, 10.6, .25, .29],
  [62, 48, 5.4, 9.6, -.31, .29], [80, 62, 4.3, 8.1, .2, .31], [95, 40, 3.3, 6.4, -.28, .32],
  [88, 90, 3.8, 6.9, -.41, .28], [11, 70, 5.5, 9.2, .18, .3], [74, 24, 6.8, 11.2, -.38, .27],
  [18, 34, 3, 6.6, -.2, .35], [31, 12, 5.2, 9.8, .12, .32], [36, 58, 3.4, 7.4, -.36, .31],
  [49, 77, 3, 5.7, -.14, .35], [56, 16, 4.6, 8.8, .42, .31], [68, 86, 3.1, 6.5, .24, .33],
  [86, 11, 3, 5.2, -.12, .34], [91, 74, 5, 8.9, .31, .28], [14, 10, 3, 4.6, .34, .3],
  [39, 90, 4.8, 6.2, -.22, .26], [59, 88, 3, 5, .17, .3],
] as const
const GLASS_STREAKS = [
  [10, 6.4, 12, 12.8, -2.3, -4], [76, 6.2, 13, 11.6, -1.1, 4], [55, 7.2, 15, 14.2, -6.2, -2],
  [31, 5.6, 11, 10.8, -4.9, 3], [91, 4.8, 10, 13.1, -3.7, -3],
] as const

function formatDataTime(
  value: string | null | undefined,
  locale: WeatherLocale,
  timeZone: string,
) {
  return value
    ? new Date(value).toLocaleString(locale, {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone,
      })
    : '--'
}

export function WeatherWindow({
  report,
  activeDate,
  locale = 'zh-CN',
  timeZone = 'Asia/Shanghai',
  visualTime,
  now,
  className,
  style,
}: WeatherWindowProps) {
  const copy = resolveWeatherCopy(locale)
  const forecast = report.forecasts.find((item) => item.date === activeDate)
  const current = report.current
  const observedDate = current?.observed_at?.trim().slice(0, 10)
  const currentMatchesActiveDate = Boolean(activeDate && observedDate === activeDate)
  const currentForDate = currentMatchesActiveDate ? current : null
  const coverage = report.forecasts.length
    ? `${new Date(`${report.forecasts[0].date}T00:00:00`).toLocaleDateString(locale, { month: '2-digit', day: '2-digit', timeZone })} – ${new Date(`${report.forecasts.at(-1)!.date}T00:00:00`).toLocaleDateString(locale, { month: '2-digit', day: '2-digit', timeZone })}`
    : copy.noShortForecast
  const currentDataTime = formatDataTime(currentForDate?.observed_at, locale, timeZone)
  const forecastDataTime = formatDataTime(report.forecast_reported_at, locale, timeZone)
  const rawWindDirection = [
    currentForDate?.wind_direction,
    forecast?.day_wind_direction,
    forecast?.night_wind_direction,
  ].find((value) => value?.trim())?.trim() ?? ''
  const rawWindPower = [
    currentForDate?.wind_power,
    forecast?.day_wind_power,
    forecast?.night_wind_power,
  ].find((value) => value?.trim())?.trim() ?? ''
  const windDirection = !rawWindDirection
    ? copy.windDirectionUnavailable
    : copy.formatWindDirection(rawWindDirection)
  const windPower = rawWindPower
    ? copy.formatWindPower(rawWindPower)
    : copy.windPowerUnavailable
  const humidity = currentForDate?.humidity_percent ?? forecast?.humidity_percent
  const primaryTemperatureValue = currentForDate?.temperature_c
    ?? forecast?.day_temperature_c
    ?? forecast?.night_temperature_c
  const temperature = primaryTemperatureValue != null ? `${Math.round(primaryTemperatureValue)}°` : copy.temperatureUnavailable
  const primaryWeather = currentForDate?.weather?.trim()
    || forecast?.day_weather?.trim()
    || forecast?.night_weather?.trim()
    || copy.weatherUnavailable
  const forecastTemperature = forecast
    ? `${copy.night} ${forecast.night_temperature_c != null ? Math.round(forecast.night_temperature_c) : '--'}° / ${copy.day} ${forecast.day_temperature_c != null ? Math.round(forecast.day_temperature_c) : '--'}°`
    : coverage
  const fallbackNow = now instanceof Date ? now : now ? new Date(now) : new Date()
  const timeOfDay = visualTime ?? resolveWeatherVisualTime(currentForDate?.observed_at, fallbackNow, timeZone)
  const sceneCondition = resolveWeatherVisualCondition(
    currentForDate?.weather,
    forecast?.day_weather,
    forecast?.night_weather,
    timeOfDay,
  )
  const kind = resolveWeatherVisualKind(
    currentForDate?.weather,
    forecast?.day_weather,
    forecast?.night_weather,
    timeOfDay,
  )
  const rainIntensity = resolveRainIntensity(sceneCondition)
  const cloudCount = resolveWeatherCloudCount(sceneCondition)
  const isTyphoon = isCyclonicWeather(sceneCondition)
  const frostStrength = primaryTemperatureValue == null || primaryTemperatureValue >= 0
    ? 'none'
    : primaryTemperatureValue <= -8
      ? 'heavy'
      : primaryTemperatureValue <= -3
        ? 'moderate'
        : 'light'
  const isFreezing = frostStrength !== 'none'
  const classifiedCurrentKind = classifyWeatherVisual(currentForDate?.weather)
  const currentKind = classifiedCurrentKind === 'neutral' ? kind : classifiedCurrentKind
  const CurrentIcon = isTyphoon
    ? Tornado
    : timeOfDay === 'night' && currentKind === 'sunny'
    ? MoonStar
    : timeOfDay === 'night' && currentKind === 'partly-cloudy'
      ? CloudMoon
      : WEATHER_ICONS[currentKind]
  const activeDateLabel = activeDate?.slice(5).replace('-', '/') ?? copy.currentTripDay
  const currentSourceLabel = currentForDate
    ? `${report.source.provider} · ${copy.live}`
    : forecast
      ? `${report.source.provider} · ${activeDateLabel} ${copy.itineraryForecast}`
      : `${report.source.provider} · ${copy.forecast}`
  const weatherDataLabel = currentForDate
    ? `${copy.live} ${currentDataTime} · ${copy.itineraryForecast} ${forecastDataTime}`
    : forecast
      ? `${copy.itineraryForecast} ${activeDateLabel} · ${copy.updated} ${forecastDataTime}`
      : `${copy.forecastCoverage} ${coverage}`

  return <div className="weather-window-container"><section
    className={`weather-strip weather-window${className ? ` ${className}` : ''}`}
    style={style}
    data-weather-kind={kind}
    data-weather-time={timeOfDay}
    data-rain-intensity={rainIntensity}
    data-cloud-count={cloudCount}
    data-weather-system={isTyphoon ? 'typhoon' : 'standard'}
    data-freezing={isFreezing ? 'true' : 'false'}
    data-frost-strength={frostStrength}
    aria-label={copy.weatherLabel(report.city)}
    title={report.source.limitation}
  >
    <div className="weather-scene" aria-hidden="true">
      <span className="weather-scene__orb" />
      <span className="weather-scene__stars">
        {STAR_FIELD.map(([x, y, size, delay, duration, opacity, mode], star) => <i
          key={star}
          data-star-mode={mode}
          style={{
            '--star-x': `${x}%`,
            '--star-y': `${y}%`,
            '--star-size': `${size}px`,
            '--star-delay': `${delay}s`,
            '--star-duration': `${duration}s`,
            '--star-opacity': opacity,
          } as WeatherCssVars}
        />)}
      </span>
      <span className="weather-scene__moon" />
      <span className="weather-scene__night-haze"><i /><i /></span>
      <span className="weather-scene__vortex">
        <svg className="weather-scene__vortex-body" viewBox="0 0 220 136" preserveAspectRatio="none" focusable="false">
          <path className="weather-scene__vortex-silhouette" d="M8 8C35 2 72 0 110 2c40-2 78 1 102 8-8 11-22 18-36 26-14 8-25 17-34 28-10 12-15 24-19 36-4 11-6 22-9 31-1 4-3 5-5 5s-4-2-5-6c-2-10-4-20-8-30-4-12-10-24-19-35-9-11-20-20-34-28C29 29 16 20 8 8Z" />
          <path className="weather-scene__vortex-light" d="M20 11c26 6 48 16 64 30 18 15 28 35 31 59 1 10 0 21-3 31-2 5-5 5-7-1-2-11-4-21-8-31-4-13-11-25-21-36-13-15-31-27-56-36Z" />
          <path className="weather-scene__vortex-shadow" d="M116 5c36-2 70 1 94 7-10 11-25 18-39 27-13 9-24 18-32 29-8 11-12 23-16 35-3 10-5 19-8 28 2-20 1-39-4-56-5-18-13-34-25-48 9-9 19-16 30-22Z" />
          <path className="weather-scene__vortex-stream weather-scene__vortex-stream--top" d="M16 19c42-12 148-12 190 1-22 15-157 19-187 4" />
          <path className="weather-scene__vortex-stream weather-scene__vortex-stream--middle" d="M47 53c30-12 101-12 128-1-19 14-101 17-123 6" />
          <path className="weather-scene__vortex-stream weather-scene__vortex-stream--lower" d="M77 86c18-9 51-9 69-1-12 11-50 13-65 6" />
          <path className="weather-scene__vortex-stream weather-scene__vortex-stream--tail" d="M97 111c8-5 22-5 29 0-5 7-20 8-27 3" />
        </svg>
      </span>
      <span className="weather-scene__cloud weather-scene__cloud--back" />
      <span className="weather-scene__cloud weather-scene__cloud--middle" />
      <span className="weather-scene__cloud weather-scene__cloud--front" />
      <span className="weather-scene__cloud weather-scene__cloud--extra-one" />
      <span className="weather-scene__cloud weather-scene__cloud--extra-two" />
      <span className="weather-scene__cloud weather-scene__cloud--extra-three" />
      <span className="weather-scene__flash" />
      <svg className="weather-scene__lightning weather-scene__lightning--primary" viewBox="0 0 72 112" focusable="false">
        <path className="weather-scene__lightning-core" d="M47 2 39 22l7 8-13 17 6 8-14 17 5 8-17 30" />
        <path className="weather-scene__lightning-branch" d="m39 54 16-13-6 18M30 78 18 65l2 16M40 22 29-10-18 18" />
      </svg>
      <svg className="weather-scene__lightning weather-scene__lightning--distant" viewBox="0 0 64 100" focusable="false">
        <path className="weather-scene__lightning-core" d="m40 3-7 19 7 7-12 16 5 8-15 26 5 6-11 13" />
        <path className="weather-scene__lightning-branch" d="m29 45 14-9-5 14M20 77 8 66l4 17" />
      </svg>
      <span className="weather-scene__gust weather-scene__gust--one" />
      <span className="weather-scene__gust weather-scene__gust--two" />
      <span className="weather-scene__gust weather-scene__gust--three" />
      {kind === 'wind' && !isTyphoon && <span className="weather-scene__wind-debris">
        {WIND_DEBRIS.map(([debrisKind, tone, top, size, duration, delay, drop, spin, tilt, opacity, blur], debris) => <i
          key={debris}
          data-debris-kind={debrisKind}
          data-debris-tone={tone}
          style={{
            '--debris-top': `${top}%`,
            '--debris-size': `${size}px`,
            '--debris-leaf-width': `${size * 1.08}px`,
            '--debris-leaf-height': `${size * .62}px`,
            '--debris-twig-width': `${size * 2.3}px`,
            '--debris-duration': `${duration}s`,
            '--debris-delay': `${delay}s`,
            '--debris-drop-mid': `${drop * .42}px`,
            '--debris-drop-end': `${drop}px`,
            '--debris-spin-mid': `${spin * .46}deg`,
            '--debris-spin-end': `${spin}deg`,
            '--debris-tilt': `${tilt}deg`,
            '--debris-opacity': opacity,
            '--debris-opacity-soft': opacity * .72,
            '--debris-opacity-mid': opacity * .92,
            '--debris-blur': `${blur}px`,
          } as WeatherCssVars}
        />)}
      </span>}
      <span className="weather-scene__particles">
        {RAIN_PARTICLES.map(([x, width, length, duration, delay, drift, opacity, blur, angle, depth], particle) => {
          const particleType = kind === 'snow' || (kind === 'sleet' && particle % 2 === 1) ? 'snow' : 'rain'
          return <i
            key={particle}
            data-particle-type={particleType}
            data-rain-depth={depth}
            style={{
              '--rain-x': `${x}%`,
              '--rain-width': `${width}px`,
              '--rain-length': `${length}px`,
              '--rain-duration': `${duration}s`,
              '--rain-delay': `${delay}s`,
              '--rain-drift': `${drift}px`,
              '--rain-opacity': opacity,
              '--rain-blur': `${blur}px`,
              '--rain-angle': `${angle}deg`,
              '--snow-delay': `${delay * 3.1}s`,
              '--snow-duration': `${4.8 + duration * 1.9}s`,
            } as WeatherCssVars}
          />
        })}
      </span>
      <span className="weather-scene__veils">
        {VEILS.map((veil) => <i key={veil} />)}
      </span>
    </div>

    <div className="weather-glass" aria-hidden="true">
      <span className="weather-glass__beads">
        {GLASS_BEADS.map(([x, y, width, height, tilt, opacity], bead) => <i key={bead} style={{ '--drop-x': `${x}%`, '--drop-y': `${y}%`, '--drop-width': `${width}px`, '--drop-height': `${height}px`, '--drop-tilt': `${tilt}rad`, '--drop-opacity': opacity } as WeatherCssVars} />)}
      </span>
      <span className="weather-glass__streaks">
        {GLASS_STREAKS.map(([x, width, height, duration, delay, drift], streak) => <i key={streak} style={{ '--drop-x': `${x}%`, '--drop-width': `${width}px`, '--drop-height': `${height}px`, '--drop-duration': `${duration}s`, '--drop-delay': `${delay}s`, '--drop-drift': `${drift}px` } as WeatherCssVars} />)}
      </span>
    </div>
    <span className="weather-frost" aria-hidden="true">
      <span className="weather-frost__rime">
        <i className="weather-frost__rime-corner weather-frost__rime-corner--northwest" />
        <i className="weather-frost__rime-corner weather-frost__rime-corner--northeast" />
        <i className="weather-frost__rime-corner weather-frost__rime-corner--southwest" />
        <i className="weather-frost__rime-corner weather-frost__rime-corner--southeast" />
      </span>
      <svg className="weather-frost__crystals" viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false">
        <g className="weather-frost__crystal weather-frost__crystal--northwest">
          <path className="weather-frost__stem" d="M-6 2C17 4 37 10 56 20C74 29 91 37 112 43" />
          <path className="weather-frost__twig" d="M15 4C16 13 18 20 23 26M28 8C28 3 31-2 35-6M41 12C43 21 47 28 54 34M55 20C60 13 65 7 72 2M69 27C73 36 79 42 87 47M84 34C91 29 97 22 102 15M99 40C105 46 110 52 114 58" />
          <path className="weather-frost__needle" d="M18 16l-8 3m10 2 7 5M29 3l-6-3m9 0 5-5M45 23l-8 3m12 2 7 5M61 12l-1-8m5 4 7-3M75 37l-8 4m12 1 7 7M93 27l2-8m3 5 7-5M105 49l-4 7m8-3 6 7" />
        </g>
        <g className="weather-frost__crystal weather-frost__crystal--north">
          <path className="weather-frost__stem" d="M218-6C220 9 228 23 242 34C254 44 266 51 282 56" />
          <path className="weather-frost__twig" d="M224 14C216 18 209 25 205 33M234 28C241 19 246 10 247 1M246 37C257 32 267 27 278 19M260 48C261 58 266 66 274 73" />
          <path className="weather-frost__needle" d="M219 21l-9-1m6 6-7 7M239 19l-6-7m10 3 6-8M256 33l4-8m2 5 8-4M262 56l-7 5m11 0 5 8" />
        </g>
        <g className="weather-frost__crystal weather-frost__crystal--northeast">
          <path className="weather-frost__stem" d="M1006 2C983 4 963 10 944 20C926 29 909 37 888 43" />
          <path className="weather-frost__twig" d="M985 4C984 13 982 20 977 26M972 8C972 3 969-2 965-6M959 12C957 21 953 28 946 34M945 20C940 13 935 7 928 2M931 27C927 36 921 42 913 47M916 34C909 29 903 22 898 15M901 40C895 46 890 52 886 58" />
          <path className="weather-frost__needle" d="M982 16l8 3m-10 2-7 5M971 3l6-3m-9 0-5-5M955 23l8 3m-12 2-7 5M939 12l1-8m-5 4-7-3M925 37l8 4m-12 1-7 7M907 27l-2-8m-3 5-7-5M895 49l4 7m-8-3-6 7" />
        </g>
        <g className="weather-frost__crystal weather-frost__crystal--southwest">
          <path className="weather-frost__stem" d="M-6 98C17 96 37 90 56 80C74 71 91 63 112 57" />
          <path className="weather-frost__twig" d="M15 96C16 87 18 80 23 74M28 92C28 97 31 102 35 106M41 88C43 79 47 72 54 66M55 80C60 87 65 93 72 98M69 73C73 64 79 58 87 53M84 66C91 71 97 78 102 85M99 60C105 54 110 48 114 42" />
          <path className="weather-frost__needle" d="M18 84l-8-3m10-2 7-5M29 97l-6 3m9 0 5 5M45 77l-8-3m12-2 7-5M61 88l-1 8m5-4 7 3M75 63l-8-4m12-1 7-7M93 73l2 8m3-5 7 5M105 51l-4-7m8 3 6-7" />
        </g>
        <g className="weather-frost__crystal weather-frost__crystal--south">
          <path className="weather-frost__stem" d="M746 106C744 91 736 77 722 66C710 56 698 49 681 44" />
          <path className="weather-frost__twig" d="M740 86C748 82 755 75 759 67M730 72C723 81 718 90 717 99M718 63C707 68 697 73 686 81M704 52C703 42 698 34 690 27" />
          <path className="weather-frost__needle" d="M745 79l9 1m-6-6 7-7M725 81l6 7m-10-3-6 8M696 67l-4 8m-2-5-8 4M702 44l7-5m-11 0-5-8" />
        </g>
        <g className="weather-frost__crystal weather-frost__crystal--southeast">
          <path className="weather-frost__stem" d="M1006 98C983 96 963 90 944 80C926 71 909 63 888 57" />
          <path className="weather-frost__twig" d="M985 96C984 87 982 80 977 74M972 92C972 97 969 102 965 106M959 88C957 79 953 72 946 66M945 80C940 87 935 93 928 98M931 73C927 64 921 58 913 53M916 66C909 71 903 78 898 85M901 60C895 54 890 48 886 42" />
          <path className="weather-frost__needle" d="M982 84l8-3m-10-2-7-5M971 97l6 3m-9 0-5 5M955 77l8-3m-12-2-7-5M939 88l1 8m-5-4-7 3M925 63l8-4m-12-1-7-7M907 73l-2 8m-3-5-7 5M895 51l4-7m-8 3-6-7" />
        </g>
      </svg>
    </span>

    <div className="weather-live">
      <span className="weather-icon-shell" aria-hidden="true"><CurrentIcon size={25} /></span>
      <span><small>{currentSourceLabel} · {report.city}</small><strong>{temperature} {primaryWeather}</strong></span>
    </div>
    <div className="weather-forecast">
      <span>{forecast ? `${activeDate?.slice(5).replace('-', '/')} ${copy.itineraryForecast}` : copy.dateOutOfRange}</span>
      <strong>{forecast ? `${forecast.day_weather} / ${forecast.night_weather}` : copy.regenerateNearDeparture}</strong>
      <small>{forecastTemperature}</small>
    </div>
    <div className="weather-facts">
      <span><Droplets size={14} aria-hidden="true" />{copy.humidity} {humidity != null ? `${Math.round(humidity)}%` : copy.unavailable}</span>
      <span><Wind size={14} aria-hidden="true" />{windDirection} {windPower}</span>
      <small>{weatherDataLabel}</small>
    </div>
  </section></div>
}

export function WeatherUnavailableWindow({ city, activeDate, locale = 'zh-CN' }: WeatherUnavailableProps) {
  const copy = resolveWeatherCopy(locale)
  const dateLabel = activeDate?.slice(5).replace('-', '/') ?? copy.currentTripDay
  return <div className="weather-window-container"><section
    className="weather-strip weather-window weather-window--unavailable"
    data-weather-kind="neutral"
    data-weather-time="day"
    aria-label={copy.unavailableLabel(city)}
  >
    <span className="weather-unavailable-icon" aria-hidden="true"><Cloud size={24} /></span>
    <span className="weather-unavailable-copy">
      <strong>{copy.unavailableTitle(city, dateLabel)}</strong>
      <small>{copy.unavailableDescription}</small>
    </span>
  </section></div>
}
