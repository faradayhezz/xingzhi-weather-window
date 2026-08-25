export type WeatherSource = {
  provider: string
  limitation?: string
  fetched_at?: string | null
  data_time?: string | null
}

export type WeatherCurrent = {
  weather?: string | null
  temperature_c?: number | null
  humidity_percent?: number | null
  wind_direction?: string | null
  wind_power?: string | null
  observed_at?: string | null
}

export type WeatherDailyForecast = {
  date: string
  day_weather: string
  night_weather: string
  day_temperature_c?: number | null
  night_temperature_c?: number | null
  humidity_percent?: number | null
  day_wind_direction?: string | null
  day_wind_power?: string | null
  night_wind_direction?: string | null
  night_wind_power?: string | null
}

export type WeatherReport = {
  city: string
  current?: WeatherCurrent | null
  forecasts: WeatherDailyForecast[]
  forecast_reported_at?: string | null
  source: WeatherSource
}
