/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { WeatherData } from './types';
import { fetchLocation, fetchWeather } from './utils/weatherApi';
import { WeatherSearch } from './components/WeatherSearch';
import { CurrentWeather } from './components/CurrentWeather';
import { Forecast } from './components/Forecast';
import { Recommendations } from './components/Recommendations';
import { HourlyForecast } from './components/HourlyForecast';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { MapPanel } from './components/MapPanel';
import { Loader2, AlertCircle, MapPin } from 'lucide-react';

export default function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(false);

  const handleLocationSelect = async (location: { latitude: number; longitude: number; name: string }) => {
    setIsLoading(true);
    setError(null);
    setShowMap(false);
    try {
      const data = await fetchWeather(location.latitude, location.longitude, location.name);
      setWeather(data);
    } catch (err: any) {
      setError('Unable to fetch weather data. Please try again.');
      setWeather(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (city: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const location = await fetchLocation(city);
      const data = await fetchWeather(location.latitude, location.longitude, location.name);
      setWeather(data);
    } catch (err: any) {
      if (err.message === 'CITY_NOT_FOUND') {
        setError('City not found. Please try again.');
      } else {
        setError('Unable to fetch weather data. Please try again.');
      }
      setWeather(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleSearch('London');
  }, []);

  return (
    <div className="min-h-screen font-sans text-white relative flex flex-col p-4 sm:p-8 bg-[#0f172a] overflow-x-hidden selection:bg-blue-500/30">
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/30 blur-[120px]"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-600/40 blur-[100px]"></div>
        <div className="absolute top-[20%] right-[15%] w-[30%] h-[30%] rounded-full bg-cyan-400/20 blur-[80px]"></div>
      </div>

      <div className="max-w-6xl mx-auto w-full relative z-10 flex flex-col flex-1">
        <header className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <span className="text-3xl">🌤️</span> Weather Intelligence
          </h1>
          {weather && (
            <div className="flex items-center gap-4 text-sm font-medium opacity-80">
              <span className="flex items-center gap-1"><MapPin size={16} />{weather.cityName}</span>
              <span className="px-2 py-1 bg-white/10 rounded-md border border-white/20">
                {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
          )}
        </header>

        <WeatherSearch onSearch={handleSearch} onLocationSelect={handleLocationSelect} isLoading={isLoading} />

        {error && (
          <div className="bg-red-500/20 backdrop-blur-md text-red-200 p-5 rounded-2xl flex items-center gap-3 mb-8 border border-red-500/30 shadow-lg font-medium">
            <AlertCircle size={22} className="text-red-400" />
            <p>{error}</p>
          </div>
        )}

        {isLoading && !weather && (
          <div className="flex flex-col items-center justify-center py-24 text-white/80 gap-5">
            <Loader2 size={44} className="animate-spin" />
            <p className="font-semibold text-white/60 text-lg">Fetching latest conditions...</p>
          </div>
        )}

        {weather && (
          <div className={`transition-all duration-500 flex-1 flex flex-col ${isLoading ? 'opacity-50 scale-[0.98] pointer-events-none' : 'opacity-100 scale-100'}`}>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1 mb-6">
              <div className="md:col-span-8 flex flex-col">
                <CurrentWeather data={weather} onLocationClick={() => setShowMap(true)} />
              </div>
              <div className="md:col-span-4 flex flex-col">
                <Recommendations data={weather} />
              </div>
            </div>
            
            <HourlyForecast data={weather} />
            <AnalyticsDashboard data={weather} />
            
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2 mt-2">
              <span className="text-white">7-Day Outlook</span>
            </h3>
            <Forecast data={weather} />
          </div>
        )}

        <footer className="mt-6 pt-4 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] opacity-40 uppercase tracking-[0.2em] text-center sm:text-left">
          <div>Powered by Open-Meteo API</div>
          <div>© {new Date().getFullYear()} Weather Intelligence</div>
        </footer>
      </div>

      {showMap && weather && (
        <MapPanel 
          centerLocation={{ latitude: weather.latitude, longitude: weather.longitude, name: weather.cityName }}
          onClose={() => setShowMap(false)}
          onCitySelect={handleLocationSelect}
        />
      )}
    </div>
  );
}
