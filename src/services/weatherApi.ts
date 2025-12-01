import type { WeatherData, OpenWeatherResponse, CityConfig } from '@/types/weather';

// API ключ можно задать через переменную окружения или заменить здесь
const DEFAULT_API_KEY = (typeof process !== 'undefined' && process.env?.OPENWEATHER_API_KEY) || '57e67142fd8c762cd23513ca0e439b5f';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export class WeatherApiService {
  private apiKey: string;

  constructor(apiKey?: string) {
    // Можно передать API ключ при создании экземпляра
    // или использовать переменную окружения, или значение по умолчанию
    this.apiKey = apiKey || DEFAULT_API_KEY;
    
    // API ключ настроен
  }

  async getWeatherByCity(city: string, country?: string): Promise<WeatherData> {
    const query = country ? `${city},${country}` : city;
    const url = `${BASE_URL}/weather?q=${encodeURIComponent(query)}&appid=${this.apiKey}&units=metric&lang=en`;
    
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(`City "${query}" not found. Please check the spelling of the city name.`);
      }
      if (response.status === 401) {
        throw new Error('Invalid API key. Please check the API key settings in src/services/weatherApi.ts');
      }
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Failed to fetch weather: ${response.statusText}`);
    }
    
    const data: OpenWeatherResponse = await response.json();
    return this.transformWeatherData(data);
  }

  async getWeatherByCoords(lat: number, lon: number): Promise<WeatherData> {
    const url = `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric&lang=en`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch weather: ${response.statusText}`);
    }
    
    const data: OpenWeatherResponse = await response.json();
    return this.transformWeatherData(data);
  }

  async searchCity(query: string): Promise<CityConfig[]> {
    // Используем прямой запрос к API для поиска города
    // Если запрос успешен, возвращаем результат, иначе пробуем найти через координаты
    try {
      const weather = await this.getWeatherByCity(query);
      return [{
        name: weather.city,
        country: weather.country,
        lat: undefined,
        lon: undefined
      }];
    } catch (error) {
      // Если не удалось найти, возвращаем пустой массив
      return [];
    }
  }

  private transformWeatherData(data: OpenWeatherResponse): WeatherData {
    const windDirection = this.getWindDirection(data.wind.deg);
    const dewPoint = this.calculateDewPoint(data.main.temp, data.main.humidity);

    return {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      windSpeed: data.wind.speed,
      windDirection: windDirection,
      pressure: data.main.pressure,
      humidity: data.main.humidity,
      dewPoint: Math.round(dewPoint),
      visibility: Math.round(data.visibility / 1000 * 10) / 10
    };
  }

  private getWindDirection(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }

  private calculateDewPoint(temp: number, humidity: number): number {
    const a = 17.27;
    const b = 237.7;
    const alpha = ((a * temp) / (b + temp)) + Math.log(humidity / 100.0);
    return (b * alpha) / (a - alpha);
  }
}

