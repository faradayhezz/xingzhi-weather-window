# Xingzhi WeatherWindow

[English](./README.md) · [简体中文](./README.zh-CN.md)

[![CI](https://github.com/faradayhezz/xingzhi-weather-window/actions/workflows/ci.yml/badge.svg)](https://github.com/faradayhezz/xingzhi-weather-window/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2f6fbb.svg)](./LICENSE)
[![React](https://img.shields.io/badge/React-18%2B-149eca.svg)](https://react.dev/)

<p align="center">
  <img src="./docs/assets/weather-window-showcase.png" alt="Xingzhi WeatherWindow bilingual animated preview" width="1200" />
</p>

A bilingual animated React weather window designed for travel products. It turns source-backed weather facts into clear day/night scenes without inventing missing temperature, humidity, or wind values.

## Highlights

- `zh-CN` and `en-US` UI copy and weather-description parsing.
- 11 visual branches: thunder, sleet, snow, rain, dust, fog, wind, partly cloudy, cloudy, sunny, and neutral.
- Day/night lighting, rain intensity, cloud density, typhoon, glass-rain, and frost treatments.
- Responsive container queries plus mobile layouts.
- Accessible decorative layers, `prefers-reduced-motion`, and forced-colors support.
- Provider-agnostic: the component renders data only and contains no weather API, credentials, tracking, or network requests.
- Fail-closed values: missing facts are shown as `Unavailable`; no demo or estimated value is silently inserted.

## Quick start

Clone and build the library:

```bash
git clone https://github.com/faradayhezz/xingzhi-weather-window.git
cd xingzhi-weather-window
pnpm install
pnpm build
```

Use it from a workspace package or a packed tarball:

```bash
pnpm pack
pnpm add ./xingzhi-weather-window-1.0.0.tgz
```

```tsx
import { WeatherWindow, type WeatherReport } from 'xingzhi-weather-window'
import 'xingzhi-weather-window/style.css'

const report: WeatherReport = {
  city: 'Nanjing',
  current: null,
  forecasts: [{
    date: '2026-09-01',
    day_weather: 'Partly cloudy',
    night_weather: 'Cloudy',
    day_temperature_c: 27,
    night_temperature_c: 20,
    humidity_percent: 68,
    day_wind_direction: 'Northeast',
    day_wind_power: '3',
  }],
  forecast_reported_at: '2026-08-31T06:00:00+08:00',
  source: {
    provider: 'Your verified provider',
    limitation: 'Forecast values are a time-stamped snapshot.',
  },
}

export function Forecast() {
  return <WeatherWindow
    report={report}
    activeDate="2026-09-01"
    locale="en-US"
    timeZone="Asia/Shanghai"
  />
}
```

For deterministic SSR and visual tests, pass `visualTime="day" | "night"` or a fixed `now` value.

## Props

| Prop | Type | Default | Purpose |
| --- | --- | --- | --- |
| `report` | `WeatherReport` | required | Current and daily weather facts plus source metadata. |
| `activeDate` | `YYYY-MM-DD` | — | Selects the itinerary-date forecast. |
| `locale` | `zh-CN \| en-US` | `zh-CN` | Visible copy, date formatting, and units. |
| `timeZone` | IANA time zone | `Asia/Shanghai` | Date/time formatting and day/night resolution. |
| `visualTime` | `day \| night` | derived | Optional deterministic visual override. |
| `now` | `Date \| string` | current time | Deterministic fallback when there is no observation time. |
| `className` | `string` | — | Adds a class to the weather section. |
| `style` | `CSSProperties` | — | Adds inline styles to the weather section. |

`WeatherUnavailableWindow` accepts `city`, `activeDate`, and `locale` for an honest no-data state.

## Data integrity

WeatherWindow intentionally does not fetch data. Connect AMap, Open-Meteo, QWeather, your own backend, or another licensed provider outside the component and map the verified response to `WeatherReport`.

The demo uses explicit static fixtures. They are visual examples only and never presented as live weather.

## Supported descriptions

Chinese and English aliases follow the same safety-first priority:

```text
thunder > sleet > snow > rain > dust > fog > wind
> partly-cloudy > cloudy > sunny > neutral
```

Mixed descriptions such as “light rain becoming cloudy” remain in the rain branch.

## Development

```bash
pnpm dev
pnpm test
pnpm build
```

The demo build is written to `dist/`; the ESM library and type declarations are written to `dist-lib/`.

## Accessibility

Scene layers are decorative and hidden from assistive technology. Text facts remain available in the accessibility tree. Reduced-motion mode removes repeated movement, and forced-colors mode hides decorative layers while preserving readable content.

## License

MIT. See [LICENSE](./LICENSE) and [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
