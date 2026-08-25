import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { resolveWeatherCopy } from '../src/locales.ts'
import {
  classifyWeatherVisual,
  isCyclonicWeather,
  resolveRainIntensity,
  resolveWeatherCloudCount,
  resolveWeatherVisualTime,
} from '../src/weatherVisual.ts'

test('Chinese and English descriptions resolve to the same visual kinds', () => {
  const pairs = [
    ['雷暴', 'Thunderstorm', 'thunder'],
    ['雨夹雪', 'Freezing rain', 'sleet'],
    ['中雪', 'Snow', 'snow'],
    ['小雨转多云', 'Light rain becoming cloudy', 'rain'],
    ['沙尘暴', 'Sandstorm', 'dust'],
    ['大雾', 'Dense fog', 'fog'],
    ['台风', 'Typhoon', 'wind'],
    ['多云', 'Partly cloudy', 'partly-cloudy'],
    ['阴', 'Overcast', 'cloudy'],
    ['晴', 'Clear', 'sunny'],
  ] as const

  for (const [zh, en, expected] of pairs) {
    assert.equal(classifyWeatherVisual(zh), expected)
    assert.equal(classifyWeatherVisual(en), expected)
  }
})

test('severity priority is stable across mixed descriptions', () => {
  assert.equal(classifyWeatherVisual('Thunderstorm with rain and clouds'), 'thunder')
  assert.equal(classifyWeatherVisual('Freezing rain and snow'), 'sleet')
  assert.equal(resolveRainIntensity('Heavy thunderstorm'), 'heavy')
  assert.equal(resolveRainIntensity('Moderate rain'), 'moderate')
  assert.equal(resolveWeatherCloudCount('Typhoon with torrential rain'), 6)
  assert.equal(isCyclonicWeather('Tropical cyclone'), true)
})

test('time zone and locale behavior are deterministic', () => {
  const instant = '2026-09-01T16:00:00Z'
  assert.equal(resolveWeatherVisualTime(instant, new Date(0), 'Asia/Shanghai'), 'night')
  assert.equal(resolveWeatherVisualTime(instant, new Date(0), 'America/New_York'), 'day')
  assert.equal(resolveWeatherCopy('zh-CN').humidity, '湿度')
  assert.equal(resolveWeatherCopy('en-US').humidity, 'Humidity')
})

test('CSS keeps responsive and accessibility fallbacks', async () => {
  const css = await readFile(new URL('../src/components/WeatherWindow.css', import.meta.url), 'utf8')
  assert.match(css, /container:\s*weather-window\s*\/\s*inline-size/)
  assert.match(css, /@container weather-window \(max-width: 700px\)/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(css, /animation:\s*none !important/)
  assert.match(css, /@media \(forced-colors: active\)/)
})
