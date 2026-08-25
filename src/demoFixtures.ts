import type { WeatherLocale } from './locales.js'
import type { WeatherReport } from './types.js'
import type { WeatherVisualTime } from './weatherVisual.js'

export type DemoScenario = {
  id: string
  label: Record<WeatherLocale, string>
  city: Record<WeatherLocale, string>
  weather: Record<WeatherLocale, string>
  nightWeather: Record<WeatherLocale, string>
  dayTemperature: number
  nightTemperature: number
  humidity: number
  windDirection: Record<WeatherLocale, string>
  windPower: string
  visualTime: WeatherVisualTime
}

export const DEMO_DATE = '2026-09-01'

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'partly-cloudy',
    label: { 'zh-CN': '多云', 'en-US': 'Partly cloudy' },
    city: { 'zh-CN': '南京市', 'en-US': 'Nanjing' },
    weather: { 'zh-CN': '多云', 'en-US': 'Partly cloudy' },
    nightWeather: { 'zh-CN': '阴', 'en-US': 'Cloudy' },
    dayTemperature: 27,
    nightTemperature: 20,
    humidity: 68,
    windDirection: { 'zh-CN': '东北', 'en-US': 'Northeast' },
    windPower: '3',
    visualTime: 'day',
  },
  {
    id: 'rain',
    label: { 'zh-CN': '中雨', 'en-US': 'Rain' },
    city: { 'zh-CN': '杭州', 'en-US': 'Hangzhou' },
    weather: { 'zh-CN': '中雨', 'en-US': 'Moderate rain' },
    nightWeather: { 'zh-CN': '小雨', 'en-US': 'Light rain' },
    dayTemperature: 24,
    nightTemperature: 19,
    humidity: 86,
    windDirection: { 'zh-CN': '东南', 'en-US': 'Southeast' },
    windPower: '4',
    visualTime: 'day',
  },
  {
    id: 'thunder',
    label: { 'zh-CN': '雷暴', 'en-US': 'Thunderstorm' },
    city: { 'zh-CN': '深圳', 'en-US': 'Shenzhen' },
    weather: { 'zh-CN': '雷暴大雨', 'en-US': 'Heavy thunderstorm' },
    nightWeather: { 'zh-CN': '雷阵雨', 'en-US': 'Thunder showers' },
    dayTemperature: 29,
    nightTemperature: 24,
    humidity: 91,
    windDirection: { 'zh-CN': '南', 'en-US': 'South' },
    windPower: '6',
    visualTime: 'night',
  },
  {
    id: 'snow',
    label: { 'zh-CN': '降雪', 'en-US': 'Snow' },
    city: { 'zh-CN': '哈尔滨', 'en-US': 'Harbin' },
    weather: { 'zh-CN': '中雪', 'en-US': 'Snow' },
    nightWeather: { 'zh-CN': '小雪', 'en-US': 'Light snow' },
    dayTemperature: -5,
    nightTemperature: -12,
    humidity: 82,
    windDirection: { 'zh-CN': '北', 'en-US': 'North' },
    windPower: '4',
    visualTime: 'day',
  },
  {
    id: 'typhoon',
    label: { 'zh-CN': '台风', 'en-US': 'Typhoon' },
    city: { 'zh-CN': '厦门', 'en-US': 'Xiamen' },
    weather: { 'zh-CN': '台风暴雨', 'en-US': 'Typhoon with heavy rain' },
    nightWeather: { 'zh-CN': '暴雨', 'en-US': 'Torrential rain' },
    dayTemperature: 27,
    nightTemperature: 23,
    humidity: 94,
    windDirection: { 'zh-CN': '东', 'en-US': 'East' },
    windPower: '10',
    visualTime: 'night',
  },
]

export function createDemoReport(scenario: DemoScenario, locale: WeatherLocale): WeatherReport {
  return {
    city: scenario.city[locale],
    current: null,
    forecasts: [{
      date: DEMO_DATE,
      day_weather: scenario.weather[locale],
      night_weather: scenario.nightWeather[locale],
      day_temperature_c: scenario.dayTemperature,
      night_temperature_c: scenario.nightTemperature,
      humidity_percent: scenario.humidity,
      day_wind_direction: scenario.windDirection[locale],
      day_wind_power: scenario.windPower,
      night_wind_direction: scenario.windDirection[locale],
      night_wind_power: scenario.windPower,
    }],
    forecast_reported_at: '2026-08-31T06:00:00+08:00',
    source: {
      provider: locale === 'zh-CN' ? '静态演示数据' : 'Static demo fixture',
      limitation: locale === 'zh-CN'
        ? '仅用于开源组件视觉演示，不代表实时天气。'
        : 'Visual fixture only. This is not live weather.',
    },
  }
}
