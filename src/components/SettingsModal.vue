<template>
  <div v-if="isOpen" class="settings-modal" @click.self="close">
    <div class="settings-modal__content">
      <div class="settings-modal__header">
        <h2 class="settings-modal__title">Settings</h2>
        <button class="settings-modal__close" @click="close">×</button>
      </div>

      <div class="settings-modal__cities">
        <div
          v-for="(city, index) in cities"
          :key="`${city.name}-${city.country}-${index}`"
          class="settings-modal__city-item"
          :draggable="true"
          @dragstart="handleDragStart(index, $event)"
          @dragover.prevent="handleDragOver(index, $event)"
          @drop="handleDrop(index, $event)"
          @dragend="handleDragEnd"
        >
          <span class="settings-modal__drag-handle">☰</span>
          <span class="settings-modal__city-name">{{ city.name }}, {{ city.country }}</span>
          <button 
            class="settings-modal__delete"
            @click="removeCity(index)"
            aria-label="Delete city"
          >
            🗑️
          </button>
        </div>
      </div>

      <div class="settings-modal__add">
        <label class="settings-modal__label">Add Location:</label>
          <div class="settings-modal__input-group">
          <input
            v-model="newCityInput"
            type="text"
            class="settings-modal__input"
            :class="{ 'settings-modal__input--error': errorMessage }"
            placeholder="Enter city name (e.g., London, UK)"
            @keyup.enter="addCity"
            @input="clearError"
          />
          <button 
            class="settings-modal__add-button"
            @click="addCity"
            :disabled="!newCityInput.trim()"
          >
            ↲
          </button>
        </div>
        <div v-if="errorMessage" class="settings-modal__error">
          {{ errorMessage }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { CityConfig } from '@/types/weather';
import { WeatherApiService } from '@/services/weatherApi';

interface Props {
  isOpen: boolean;
  cities: CityConfig[];
}

interface Emits {
  (e: 'update:cities', cities: CityConfig[]): void;
  (e: 'close'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const newCityInput = ref('');
const errorMessage = ref('');
const draggedIndex = ref<number | null>(null);
const weatherApi = new WeatherApiService();

const selectCity = (city: CityConfig) => {
  const exists = props.cities.some(
    c => c.name === city.name && c.country === city.country
  );
  
  if (!exists) {
    emit('update:cities', [...props.cities, city]);
  }
  
  newCityInput.value = '';
  errorMessage.value = '';
};

const clearError = () => {
  errorMessage.value = '';
};

const addCity = async () => {
  if (!newCityInput.value.trim()) return;
  
  errorMessage.value = '';
  
  try {
    // Пробуем найти город через API
    const weather = await weatherApi.getWeatherByCity(newCityInput.value);
    const city: CityConfig = {
      name: weather.city,
      country: weather.country
    };
    selectCity(city);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unknown error';
  }
};

const removeCity = (index: number) => {
  const newCities = [...props.cities];
  newCities.splice(index, 1);
  emit('update:cities', newCities);
};

const handleDragStart = (index: number, event: DragEvent) => {
  draggedIndex.value = index;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/html', '');
  }
};

const handleDragOver = (index: number, event: DragEvent) => {
  event.preventDefault();
  if (event.dataTransfer) {
    event.dataTransfer.dropEffect = 'move';
  }
};

const handleDrop = (index: number, event: DragEvent) => {
  event.preventDefault();
  
  if (draggedIndex.value === null || draggedIndex.value === index) {
    return;
  }
  
  const newCities = [...props.cities];
  const draggedCity = newCities[draggedIndex.value];
  newCities.splice(draggedIndex.value, 1);
  newCities.splice(index, 0, draggedCity);
  
  emit('update:cities', newCities);
  draggedIndex.value = null;
};

const handleDragEnd = () => {
  draggedIndex.value = null;
};

const close = () => {
  emit('close');
  newCityInput.value = '';
  errorMessage.value = '';
};

watch(() => props.isOpen, (isOpen) => {
  if (!isOpen) {
    newCityInput.value = '';
    errorMessage.value = '';
  }
});
</script>

<style lang="scss" scoped>
.settings-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;

  &__content {
    background: white;
    border-radius: 8px;
    padding: 24px;
    max-width: 500px;
    width: 90%;
    max-height: 80vh;
    overflow-y: auto;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
  }

  &__title {
    font-size: 24px;
    font-weight: 600;
    margin: 0;
    color: #333;
  }

  &__close {
    background: none;
    border: none;
    font-size: 32px;
    cursor: pointer;
    color: #666;
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;

    &:hover {
      color: #333;
    }
  }

  &__cities {
    margin-bottom: 24px;
  }

  &__city-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    background: #f5f5f5;
    border-radius: 4px;
    margin-bottom: 8px;
    cursor: move;

    &:hover {
      background: #e8e8e8;
    }
  }

  &__drag-handle {
    cursor: grab;
    font-size: 18px;
    color: #999;
    user-select: none;

    &:active {
      cursor: grabbing;
    }
  }

  &__city-name {
    flex: 1;
    font-size: 16px;
    color: #333;
  }

  &__delete {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 18px;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      opacity: 0.7;
    }
  }

  &__add {
    margin-top: 24px;
  }

  &__label {
    display: block;
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 8px;
    color: #333;
  }

  &__input-group {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
  }

  &__input {
    flex: 1;
    padding: 10px 12px;
    border: 2px solid #007bff;
    border-radius: 4px;
    font-size: 16px;
    outline: none;

    &:focus {
      border-color: #0056b3;
    }

    &--error {
      border-color: #dc3545;
    }
  }

  &__error {
    color: #dc3545;
    font-size: 14px;
    margin-top: 4px;
    padding-left: 4px;
  }

  &__add-button {
    padding: 10px 16px;
    background: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover:not(:disabled) {
      background: #0056b3;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

}
</style>

