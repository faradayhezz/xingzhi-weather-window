# Xingzhi WeatherWindow

[English](./README.md) · [简体中文](./README.zh-CN.md)

[![CI](https://github.com/faradayhezz/xingzhi-weather-window/actions/workflows/ci.yml/badge.svg)](https://github.com/faradayhezz/xingzhi-weather-window/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2f6fbb.svg)](./LICENSE)
[![React](https://img.shields.io/badge/React-18%2B-149eca.svg)](https://react.dev/)

<p align="center">
  <img src="./docs/assets/weather-window-showcase.png" alt="Xingzhi WeatherWindow 中英文动态效果" width="1200" />
</p>

一个为旅行产品设计的中英文 React 动态天气窗口。它把有来源的天气事实转化为清晰的昼夜场景；温度、湿度或风力缺失时保持“暂无”，不会自动编造数据。

## 功能亮点

- 支持 `zh-CN` 与 `en-US` 界面文案和天气描述解析。
- 11 类视觉分支：雷暴、雨夹雪、雪、雨、沙尘、雾、强风、多云、阴云、晴天和安全兜底。
- 支持昼夜光线、降雨强度、云层密度、台风、玻璃雨滴和结霜效果。
- 使用容器查询适配不同宽度，并提供移动端布局。
- 装饰层对辅助技术隐藏，支持 `prefers-reduced-motion` 与强制颜色模式。
- 与数据供应商解耦：组件只负责展示，不包含天气 API、密钥、埋点或网络请求。
- 缺失字段保持“暂无”，不会无声填入演示值或估算值。

## 快速开始

克隆并构建组件库：

```bash
git clone https://github.com/faradayhezz/xingzhi-weather-window.git
cd xingzhi-weather-window
pnpm install
pnpm build
```

可在本地 workspace 中使用，或先打包再安装：

```bash
pnpm pack
pnpm add ./xingzhi-weather-window-1.0.0.tgz
```

```tsx
import { WeatherWindow, type WeatherReport } from 'xingzhi-weather-window'
import 'xingzhi-weather-window/style.css'

const report: WeatherReport = {
  city: '南京市',
  current: null,
  forecasts: [{
    date: '2026-09-01',
    day_weather: '多云',
    night_weather: '阴',
    day_temperature_c: 27,
    night_temperature_c: 20,
    humidity_percent: 68,
    day_wind_direction: '东北',
    day_wind_power: '3',
  }],
  forecast_reported_at: '2026-08-31T06:00:00+08:00',
  source: {
    provider: '你的已核验天气来源',
    limitation: '预报数据为带时间戳的查询快照。',
  },
}

export function Forecast() {
  return <WeatherWindow
    report={report}
    activeDate="2026-09-01"
    locale="zh-CN"
    timeZone="Asia/Shanghai"
  />
}
```

SSR 或视觉测试需要完全确定的昼夜效果时，可传入 `visualTime="day" | "night"` 或固定的 `now`。

## Props

| 属性 | 类型 | 默认值 | 作用 |
| --- | --- | --- | --- |
| `report` | `WeatherReport` | 必填 | 当前天气、逐日预报与数据来源。 |
| `activeDate` | `YYYY-MM-DD` | — | 选择行程日期对应的预报。 |
| `locale` | `zh-CN \| en-US` | `zh-CN` | 控制可见文案、日期格式和单位。 |
| `timeZone` | IANA 时区 | `Asia/Shanghai` | 控制时间格式与昼夜判定。 |
| `visualTime` | `day \| night` | 自动判定 | 可选的确定性昼夜覆盖值。 |
| `now` | `Date \| string` | 当前时间 | 没有实况时间时的确定性回退。 |
| `className` | `string` | — | 添加到天气主体的类名。 |
| `style` | `CSSProperties` | — | 添加到天气主体的内联样式。 |

无天气数据时可使用 `WeatherUnavailableWindow`，它接收 `city`、`activeDate` 和 `locale`。

## 数据真实性

WeatherWindow 不负责查询天气。请在组件之外接入高德、Open-Meteo、和风天气、自有后端或其他有授权的数据源，再把核验后的结果映射为 `WeatherReport`。

演示页使用明确标注的静态数据，只用于视觉展示，不会伪装成实时天气。

## 天气描述分类

中文和英文别名遵循相同的安全优先级：

```text
雷暴 > 雨夹雪 > 雪 > 雨 > 沙尘 > 雾 > 强风
> 多云 > 阴云 > 晴天 > 安全兜底
```

例如“小雨转多云”仍优先进入降雨场景。

## 本地开发

```bash
pnpm dev
pnpm test
pnpm build
```

演示站输出到 `dist/`；ESM 组件和类型声明输出到 `dist-lib/`。

## 无障碍

所有天气动画层均为装饰元素，对辅助技术隐藏；文字事实保留在可访问树中。低动态模式会移除重复运动，强制颜色模式会隐藏装饰层并保留可读内容。

## 许可证

MIT。详见 [LICENSE](./LICENSE) 与 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
