import { GeocodingResult, WeatherData, LocationInfo } from '../types';

export const getWeatherDescription = (code: number): { text: string; icon: string } => {
  if (code === 0) return { text: 'Clear', icon: '☀️' };
  if (code >= 1 && code <= 3) return { text: 'Partly cloudy', icon: '⛅' };
  if (code === 45 || (code >= 61 && code <= 67)) return { text: 'Rain', icon: '🌧️' };
  if (code >= 71 && code <= 77) return { text: 'Snow', icon: '❄️' };
  if (code >= 80 && code <= 99) return { text: 'Thunderstorm', icon: '⛈️' };
  return { text: 'Unknown', icon: '❓' };
};

export const fetchLocations = async (city: string): Promise<LocationInfo[]> => {
  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}`);
  if (!response.ok) throw new Error('Network response was not ok');
  const data: GeocodingResult = await response.json();
  if (!data.results || data.results.length === 0) {
    return [];
  }
  return data.results;
};

export const fetchLocation = async (city: string) => {
  const results = await fetchLocations(city);
  if (results.length === 0) {
    throw new Error('CITY_NOT_FOUND');
  }
  return results[0];
};

export const fetchNearbyCities = async (lat: number, lon: number): Promise<LocationInfo[]> => {
  const query = `[out:json];node(around:200000,${lat},${lon})["place"~"city|town"];out 15;`;
  const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    
    if (data && data.elements) {
      return data.elements.map((el: any) => ({
        id: el.id,
        name: el.tags.name || el.tags['name:en'] || 'Unknown',
        latitude: el.lat,
        longitude: el.lon,
        country: el.tags['is_in:country'] || el.tags['addr:country'] || '',
        admin1: el.tags['is_in:state'] || '',
      })).filter((loc: any) => loc.name !== 'Unknown');
    }
    return [];
  } catch (error) {
    console.error('Failed to fetch nearby cities:', error);
    return [];
  }
};

export const fetchWeather = async (lat: number, lon: number, cityName: string): Promise<WeatherData> => {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code,uv_index&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,weather_code&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) throw new Error('API_ERROR');
  const data = await response.json();
  
  return {
    cityName,
    latitude: lat,
    longitude: lon,
    current: {
      temperature: data.current.temperature_2m,
      apparentTemperature: data.current.apparent_temperature,
      humidity: data.current.relative_humidity_2m,
      precipitation: data.current.precipitation,
      weatherCode: data.current.weather_code,
      windSpeed: data.current.wind_speed_10m,
      windDirection: data.current.wind_direction_10m,
    },
    hourly: {
      time: data.hourly.time,
      temperature: data.hourly.temperature_2m,
      precipitationProbability: data.hourly.precipitation_probability,
      weatherCode: data.hourly.weather_code,
      uvIndex: data.hourly.uv_index,
    },
    daily: {
      time: data.daily.time,
      temperatureMax: data.daily.temperature_2m_max,
      temperatureMin: data.daily.temperature_2m_min,
      sunrise: data.daily.sunrise,
      sunset: data.daily.sunset,
      uvIndexMax: data.daily.uv_index_max,
      precipitationProbabilityMax: data.daily.precipitation_probability_max,
      weatherCode: data.daily.weather_code,
    }
  };
};
