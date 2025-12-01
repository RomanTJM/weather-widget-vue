<template>
  <div class="weather-card">
    <div class="weather-card__header">
      <h2 class="weather-card__city">{{ weather.city }}, {{ weather.country }}</h2>
    </div>
    
    <div class="weather-card__main">
      <div class="weather-card__icon">
        <img 
          :src="`https://openweathermap.org/img/wn/${weather.icon}@2x.png`" 
          :alt="weather.description"
        />
      </div>
      <div class="weather-card__temperature">
        {{ weather.temperature }}°C
      </div>
    </div>

    <div class="weather-card__feels-like">
      Feels like {{ weather.feelsLike }}°C
    </div>

    <div class="weather-card__description">
      {{ capitalizeFirst(weather.description) }}. {{ getWindDescription() }}.
    </div>

    <div class="weather-card__details">
      <div class="weather-card__detail">
        <span class="weather-card__detail-icon">↗</span>
        <span>{{ weather.windSpeed.toFixed(1) }}m/s {{ weather.windDirection }}</span>
      </div>
      <div class="weather-card__detail">
        <span class="weather-card__detail-icon">⌖</span>
        <span>{{ weather.pressure }}hPa</span>
      </div>
      <div class="weather-card__detail">
        <span>Humidity: {{ weather.humidity }}%</span>
      </div>
      <div class="weather-card__detail">
        <span>Dew point: {{ weather.dewPoint }}°C</span>
      </div>
      <div class="weather-card__detail">
        <span>Visibility: {{ weather.visibility }}km</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { WeatherData } from '@/types/weather';

interface Props {
  weather: WeatherData;
}

const props = defineProps<Props>();

const capitalizeFirst = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1);
};

const getWindDescription = (): string => {
  const speed = props.weather.windSpeed;
  if (speed < 0.5) return 'Calm';
  if (speed < 3) return 'Light breeze';
  if (speed < 5) return 'Light wind';
  if (speed < 8) return 'Moderate wind';
  if (speed < 11) return 'Fresh wind';
  return 'Strong wind';
};
</script>

<style lang="scss" scoped>
.weather-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  &__header {
    margin-bottom: 16px;
  }

  &__city {
    font-size: 18px;
    font-weight: 600;
    margin: 0;
    color: #333;
  }

  &__main {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 8px;
  }

  &__icon {
    img {
      width: 64px;
      height: 64px;
    }
  }

  &__temperature {
    font-size: 48px;
    font-weight: 700;
    color: #333;
  }

  &__feels-like {
    font-size: 14px;
    color: #666;
    margin-bottom: 8px;
  }

  &__description {
    font-size: 14px;
    color: #666;
    margin-bottom: 16px;
  }

  &__details {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__detail {
    font-size: 14px;
    color: #666;
    display: flex;
    align-items: center;
    gap: 8px;

    &-icon {
      font-size: 16px;
      color: #999;
    }
  }
}
</style>

