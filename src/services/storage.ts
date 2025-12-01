import type { CityConfig } from '@/types/weather';

const STORAGE_KEY = 'weather-widget-cities';

export class StorageService {
  static saveCities(cities: CityConfig[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
    } catch (error) {
      console.error('Failed to save cities to localStorage:', error);
    }
  }

  static loadCities(): CityConfig[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load cities from localStorage:', error);
      return [];
    }
  }

  static clearCities(): void {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear cities from localStorage:', error);
    }
  }
}

