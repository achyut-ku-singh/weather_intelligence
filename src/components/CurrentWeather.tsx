import { WeatherData } from '../types';
import { getWeatherDescription } from '../utils/weatherApi';
import { Wind, MapPin } from 'lucide-react';

export function CurrentWeather({ data, onLocationClick }: { data: WeatherData, onLocationClick: () => void }) {
  const { icon, text } = getWeatherDescription(data.current.weatherCode);

  return (
    <div className="p-6 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 flex flex-col justify-between h-full relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full blur-2xl pointer-events-none"></div>
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <button 
            onClick={onLocationClick}
            className="text-3xl sm:text-4xl font-extrabold mb-1 text-white tracking-tight flex items-center gap-2 hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-blue-400/50 rounded-lg group"
            title="View on map"
          >
            <MapPin className="w-8 h-8 text-blue-400 group-hover:-translate-y-1 transition-transform" />
            {data.cityName}
          </button>
          <p className="text-lg opacity-70 text-white font-medium pl-10">{text}</p>
        </div>
        <div className="text-right flex items-center gap-3">
          <div className="text-5xl sm:text-6xl drop-shadow-sm" role="img" aria-label={text}>{icon}</div>
          <p className="text-6xl sm:text-7xl font-thin tracking-tighter text-white">
            {Math.round(data.current.temperature)}°<span className="text-2xl sm:text-3xl align-top mt-2 sm:mt-3 inline-block">C</span>
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mt-6">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-widest opacity-50 text-white font-semibold">Feels Like</span>
          <span className="text-lg font-medium text-white">{Math.round(data.current.apparentTemperature)}°C</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-widest opacity-50 text-white font-semibold">Humidity</span>
          <span className="text-lg font-medium text-white">{data.current.humidity}%</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-widest opacity-50 text-white font-semibold">Wind Speed</span>
          <span className="text-lg font-medium text-white">{data.current.windSpeed} km/h</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-widest opacity-50 text-white font-semibold">Precipitation</span>
          <span className="text-lg font-medium text-white">{data.current.precipitation} mm</span>
        </div>
      </div>
    </div>
  );
}
