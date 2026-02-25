// ============================================
// renderer.js - Weather Dashboard Logic
// ============================================

const API_KEY = '32804b24a847407391c53709241010'
const BASE_URL = 'https://api.weatherapi.com/v1/forecast.json'

// ============================================
// Get weather emoji based on condition code
// ============================================
// Change hero background based on weather
function updateHeroBackground(code) {
  var hero = document.querySelector('.hero')

  // remove all weather classes first
  hero.classList.remove('weather-sunny', 'weather-rainy', 'weather-cloudy', 'weather-stormy')

  code = parseInt(code)

  if (code === 1000 || code === 1003) {
    hero.classList.add('weather-sunny')
  } else if (code === 1006 || code === 1009 || code === 1030 || code === 1135) {
    hero.classList.add('weather-cloudy')
  } else if (code >= 1150 && code <= 1201) {
    hero.classList.add('weather-rainy')
  } else if (code === 1087 || code === 1273 || code === 1276) {
    hero.classList.add('weather-stormy')
  } else {
    hero.classList.add('weather-cloudy')
  }
}

function getWeatherEmoji(code, isDay) {
  code = parseInt(code)
  if (code === 1000) return isDay ? '☀️' : '🌙'
  if (code === 1003) return '⛅'
  if (code === 1006 || code === 1009) return '☁️'
  if (code === 1030 || code === 1135) return '🌫️'
  if (code >= 1150 && code <= 1201) return '🌦️'
  if (code >= 1180 && code <= 1201) return '🌧️'
  if (code === 1087 || code === 1273 || code === 1276) return '⛈️'
  if (code === 1066 || code === 1114) return '🌨️'
  return '🌤️'
}

// ============================================
// FETCH weather from API
// ============================================
async function fetchWeather() {
  const city = document.getElementById('cityInput').value.trim()

  if (!city) {
    showError('Please enter a city name.')
    return
  }

  showLoading(true)
  hideError()
  document.getElementById('results').classList.add('hidden')

  try {
    const url = `${BASE_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}&days=3&aqi=no&alerts=no`
    const response = await fetch(url)

    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error?.message || 'City not found.')
    }

    const data = await response.json()
    displayWeather(data)

    // Save last searched city to localStorage
    localStorage.setItem('lastCity', city)

  } catch (error) {
    showError('❌ ' + error.message)
  } finally {
    showLoading(false)
  }
}

// ============================================
// DISPLAY all weather data on screen
// ============================================
// Change weather image based on condition
function updateWeatherImage(code) {
  var img = document.getElementById('weatherIcon')
  code = parseInt(code)

  if (code === 1000 || code === 1003) {
    img.src = 'assets/sunny.jpg'
  } else if (code === 1006 || code === 1009 || code === 1030 || code === 1135) {
    img.src = 'assets/cloudy.jpg'
  } else if (code >= 1150 && code <= 1201) {
    img.src = 'assets/rainy.jpg'
  } else if (code === 1087 || code === 1273 || code === 1276) {
    img.src = 'assets/stormy.jpg'
  } else {
    img.src = 'assets/cloudy.jpg'
  }
}

function displayWeather(data) {
  const current = data.current
  const location = data.location
  const forecast = data.forecast.forecastday

  // Current weather
  updateWeatherImage(current.condition.code)
  updateHeroBackground(current.condition.code)
  document.getElementById('cityName').textContent = location.name
  document.getElementById('countryName').textContent = location.region + ', ' + location.country
  document.getElementById('currentTemp').textContent = Math.round(current.temp_c)
  document.getElementById('weatherDesc').textContent = current.condition.text
  document.getElementById('humidity').textContent = current.humidity + '%'
  document.getElementById('windSpeed').textContent = current.wind_kph + ' km/h'
  document.getElementById('feelsLike').textContent = Math.round(current.feelslike_c) + '°C'
 
 
  

  // Analytics
  const avgTemp = calculateAverageTemp(forecast)
  const rainRisk = calculateRainRisk(forecast)
  const maxTemp = Math.max(...forecast.map(d => d.day.maxtemp_c))
  const minTemp = Math.min(...forecast.map(d => d.day.mintemp_c))

  document.getElementById('avgTemp').textContent = avgTemp + '°C'
  document.getElementById('rainRisk').textContent = rainRisk + '%'
  document.getElementById('maxTemp').textContent = Math.round(maxTemp) + '°C'
  document.getElementById('minTemp').textContent = Math.round(minTemp) + '°C'

  // Recommendation
  showRecommendation(current, rainRisk, avgTemp)

  // Forecast and hourly
  renderForecast(forecast)
  

  document.getElementById('results').classList.remove('hidden')
}

// ============================================
// CALCULATION 1 - Average forecast temperature
// ============================================
function calculateAverageTemp(forecastDays) {
  const total = forecastDays.reduce((sum, day) => sum + day.day.avgtemp_c, 0)
  return Math.round(total / forecastDays.length)
}

// ============================================
// CALCULATION 2 - Rain risk percentage
// ============================================
function calculateRainRisk(forecastDays) {
  const total = forecastDays.reduce((sum, day) => sum + day.day.daily_chance_of_rain, 0)
  return Math.round(total / forecastDays.length)
}

// ============================================
// CALCULATION 3 - Activity recommendation
// ============================================
function showRecommendation(current, rainRisk, avgTemp) {
  let text = ''

  if (rainRisk >= 70) {
    text = '🌧️ High rain risk! Perfect time for indoor activities like reading, cooking, or visiting a museum.'
  } else if (current.wind_kph > 30) {
    text = '💨 Very windy outside! Try indoor gym, yoga, or a café visit instead.'
  } else if (avgTemp > 35) {
    text = '🔆 Very hot today! Go out early morning or evening. Stay hydrated. Indoor swimming is great!'
  } else if (avgTemp < 15) {
    text = '❄️ Cool weather! Wear warm layers if going out. Perfect for hot drinks and indoor activities.'
  } else if (rainRisk < 20 && avgTemp >= 22 && avgTemp <= 32) {
    text = '🌳 Perfect weather! Great for hiking, cycling, picnic, or any outdoor activity. Enjoy!'
  } else {
    text = '⛅ Mixed weather. Light outdoor activities are fine. Carry an umbrella just in case!'
  }

  document.getElementById('recommendText').textContent = text
  document.getElementById('recommendation').classList.remove('hidden')
}

// ============================================
// RENDER 3-day forecast cards
// ============================================
function renderForecast(forecastDays) {
  const container = document.getElementById('forecastContainer')
  container.innerHTML = ''

  forecastDays.forEach((day, index) => {
    const date = new Date(day.date)
    const label = index === 0 ? 'Today' : index === 1 ? 'Tomorrow' : date.toLocaleDateString('en-MY', { weekday: 'long' })

    const card = document.createElement('div')
    card.className = 'forecast-card'
    card.innerHTML = `
      <div class="forecast-day">${label}</div>
      <span class="forecast-icon">${getWeatherEmoji(day.day.condition.code, 1)}</span>
      <div class="forecast-desc">${day.day.condition.text}</div>
      <div class="forecast-temps">
        <span class="temp-high">↑ ${Math.round(day.day.maxtemp_c)}°C</span>
        <span class="temp-low">↓ ${Math.round(day.day.mintemp_c)}°C</span>
      </div>
      <div class="forecast-rain">💧 Rain chance: ${day.day.daily_chance_of_rain}%</div>
    `
    container.appendChild(card)
  })
}



// ============================================
// HELPER FUNCTIONS
// ============================================
function quickSearch(city) {
  document.getElementById('cityInput').value = city
  fetchWeather()
}

function showLoading(show) {
  const el = document.getElementById('loading')
  show ? el.classList.remove('hidden') : el.classList.add('hidden')
}

function showError(msg) {
  const el = document.getElementById('errorMsg')
  el.textContent = msg
  el.classList.remove('hidden')
}

function hideError() {
  document.getElementById('errorMsg').classList.add('hidden')
}

// ============================================
// ON PAGE LOAD - restore last searched city
// ============================================
window.addEventListener('DOMContentLoaded', () => {
  const lastCity = localStorage.getItem('lastCity')
  if (lastCity) {
    document.getElementById('cityInput').value = lastCity
    fetchWeather()
  }

  document.getElementById('cityInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchWeather()
  })
})