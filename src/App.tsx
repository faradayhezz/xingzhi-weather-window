import { Github, Languages, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { WeatherWindow } from './components/WeatherWindow.js'
import { createDemoReport, DEMO_DATE, DEMO_SCENARIOS } from './demoFixtures.js'
import type { WeatherLocale } from './locales.js'

const UI = {
  'zh-CN': {
    nav: '开源天气窗口',
    title: '让天气信息真正成为行程的一部分。',
    intro: '一个面向旅行产品的 React 动态天气组件，支持中英文、昼夜与 11 类天气视觉状态。',
    language: '界面语言',
    scene: '天气场景',
    zhPreview: '中文预览',
    enPreview: 'English preview',
    noteTitle: '静态视觉演示',
    note: '本页不会请求天气 API；缺失数据保持“暂无”，组件不会生成虚假温度、湿度或风力。',
    source: '查看源码',
  },
  'en-US': {
    nav: 'Open-source weather window',
    title: 'Make weather part of the itinerary.',
    intro: 'A bilingual animated React weather component for travel products, with day/night lighting and 11 visual weather states.',
    language: 'Interface language',
    scene: 'Weather scene',
    zhPreview: '中文预览',
    enPreview: 'English preview',
    noteTitle: 'Static visual demo',
    note: 'This page makes no weather API requests. Missing values stay unavailable; the component never invents temperature, humidity, or wind.',
    source: 'View source',
  },
} as const

export function App() {
  const [locale, setLocale] = useState<WeatherLocale>('zh-CN')
  const [scenarioId, setScenarioId] = useState('partly-cloudy')

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const scenario = useMemo(
    () => DEMO_SCENARIOS.find((item) => item.id === scenarioId) ?? DEMO_SCENARIOS[0],
    [scenarioId],
  )
  const copy = UI[locale]

  return <div className="demo-shell" lang={locale}>
    <header className="demo-header">
      <a className="demo-brand" href="#preview" aria-label="Xingzhi WeatherWindow">
        <span className="demo-brand__mark">W</span>
        <span><strong>WeatherWindow</strong><small>{copy.nav}</small></span>
      </a>
      <a className="demo-source" href="https://github.com/faradayhezz/xingzhi-weather-window">
        <Github size={17} aria-hidden="true" />{copy.source}
      </a>
    </header>

    <main className="demo-main">
      <section className="demo-hero" aria-labelledby="demo-title">
        <div className="demo-hero__copy">
          <h1 id="demo-title">{copy.title}</h1>
          <p>{copy.intro}</p>
        </div>

        <div className="demo-controls" aria-label={copy.scene}>
          <div className="demo-control-group">
            <span><Languages size={15} aria-hidden="true" />{copy.language}</span>
            <div className="demo-segmented">
              <button type="button" aria-pressed={locale === 'zh-CN'} onClick={() => setLocale('zh-CN')}>中文</button>
              <button type="button" aria-pressed={locale === 'en-US'} onClick={() => setLocale('en-US')}>English</button>
            </div>
          </div>
          <div className="demo-control-group demo-control-group--scenes">
            <span>{copy.scene}</span>
            <div className="demo-scene-list">
              {DEMO_SCENARIOS.map((item) => <button
                key={item.id}
                type="button"
                aria-pressed={item.id === scenarioId}
                onClick={() => setScenarioId(item.id)}
              >{item.label[locale]}</button>)}
            </div>
          </div>
        </div>
      </section>

      <section className="demo-preview" id="preview" aria-label="Bilingual component preview">
        <article>
          <header><span>01</span><strong>{copy.zhPreview}</strong></header>
          <WeatherWindow
            report={createDemoReport(scenario, 'zh-CN')}
            activeDate={DEMO_DATE}
            locale="zh-CN"
            visualTime={scenario.visualTime}
          />
        </article>
        <article>
          <header><span>02</span><strong>{copy.enPreview}</strong></header>
          <WeatherWindow
            report={createDemoReport(scenario, 'en-US')}
            activeDate={DEMO_DATE}
            locale="en-US"
            visualTime={scenario.visualTime}
          />
        </article>
      </section>

      <aside className="demo-integrity-note">
        <ShieldCheck size={20} aria-hidden="true" />
        <div><strong>{copy.noteTitle}</strong><span>{copy.note}</span></div>
      </aside>
    </main>

    <footer className="demo-footer">
      <span>MIT · React + TypeScript</span>
      <span>11 weather states · zh-CN / en-US · reduced-motion</span>
    </footer>
  </div>
}
