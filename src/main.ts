import { createApp } from 'vue';
import WeatherWidget from './components/WeatherWidget.vue';
import './styles/main.scss';

// Функция для инициализации виджета на странице
function initWeatherWidget() {
  const widgets = document.querySelectorAll('weather-widget');
  
  widgets.forEach((widgetElement) => {
    // Проверяем, не инициализирован ли уже виджет
    if ((widgetElement as any).__weatherWidgetApp) {
      return;
    }

    // Создаем контейнер для Vue приложения
    const container = document.createElement('div');
    widgetElement.appendChild(container);

    // Создаем Vue приложение
    const app = createApp(WeatherWidget);
    app.mount(container);

    // Сохраняем ссылку на приложение для возможной очистки
    (widgetElement as any).__weatherWidgetApp = app;
  });
}

// Инициализация при загрузке DOM
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWeatherWidget);
  } else {
    initWeatherWidget();
  }

  // Также инициализируем при динамическом добавлении виджетов
  const observer = new MutationObserver(() => {
    initWeatherWidget();
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}

// Экспорт для использования в других проектах
export default WeatherWidget;
