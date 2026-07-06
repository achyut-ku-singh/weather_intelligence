import { useState } from 'react';
import { WeatherData } from '../types';
import { getWeatherDescription } from '../utils/weatherApi';
import { X, Sunrise, Sunset, Umbrella, Sun } from 'lucide-react';

export function Forecast({ data }: { data: WeatherData }) {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null);

  // Array of 7 days
  const days = data.daily.time.slice(0, 7).map((time, index) => ({
    date: new Date(time),
    max: data.daily.temperatureMax[index],
    min: data.daily.temperatureMin[index],
    code: data.daily.weatherCode[index],
    sunrise: data.daily.sunrise[index],
    sunset: data.daily.sunset[index],
    uvMax: data.daily.uvIndexMax[index],
    precipProb: data.daily.precipitationProbabilityMax[index],
  }));

  const getDayName = (date: Date, index: number) => {
    if (index === 0) return 'Today';
    if (index === 1) return 'Tomorrow';
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  const selectedDay = selectedDayIndex !== null ? days[selectedDayIndex] : null;

  return (
    <section className="relative z-10 w-full pb-4">
      <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 snap-x snap-mandatory hide-scrollbar">
        {days.map((day, i) => {
          const { icon, text } = getWeatherDescription(day.code);
          const isToday = i === 0;
          return (
            <button
              key={day.date.toISOString()}
              onClick={() => setSelectedDayIndex(i)}
              className={`flex-1 min-w-[80px] sm:min-w-[100px] snap-center p-4 rounded-2xl flex flex-col items-center shrink-0 transition-all hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-white/50 ${
                isToday
                  ? 'bg-white/20 backdrop-blur-md border border-white/30 ring-2 ring-white/20'
                  : 'bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10'
              }`}
            >
              <span className={`text-xs mb-2 uppercase tracking-wide ${isToday ? 'font-bold opacity-100 text-white' : 'opacity-60 text-white/80'}`}>
                {getDayName(day.date, i)}
              </span>
              <span className="text-3xl mb-2 drop-shadow-md" role="img" aria-label={text} title={text}>
                {icon}
              </span>
              <span className="font-bold text-white text-lg">{Math.round(day.max)}°</span>
              <span className="text-xs opacity-50 text-white font-medium mt-1">{Math.round(day.min)}°</span>
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedDayIndex(null)}>
          <div 
            className="bg-[#1e293b] border border-white/20 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedDayIndex(null)}
              className="absolute top-4 right-4 text-white/60 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                {getDayName(selectedDay.date, selectedDayIndex!)}
                <span className="text-sm font-normal text-white/50 bg-white/5 px-3 py-1 rounded-full">
                  {selectedDay.date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </span>
              </h3>
              <p className="text-white/80 text-lg mt-1 font-medium">{getWeatherDescription(selectedDay.code).text}</p>
            </div>

            <div className="flex items-center justify-between mb-8">
              <div className="text-7xl drop-shadow-lg">{getWeatherDescription(selectedDay.code).icon}</div>
              <div className="text-right">
                <div className="text-5xl font-thin text-white tracking-tighter">
                  {Math.round(selectedDay.max)}°<span className="text-2xl align-top inline-block mt-2">C</span>
                </div>
                <div className="text-xl text-white/50 font-medium">
                  {Math.round(selectedDay.min)}°<span className="text-base align-top inline-block mt-1">C</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-white/60">
                  <Sunrise size={16} />
                  <span className="text-xs uppercase tracking-wider font-semibold">Sunrise</span>
                </div>
                <span className="text-lg font-medium text-white">
                  {new Date(selectedDay.sunrise).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-white/60">
                  <Sunset size={16} />
                  <span className="text-xs uppercase tracking-wider font-semibold">Sunset</span>
                </div>
                <span className="text-lg font-medium text-white">
                  {new Date(selectedDay.sunset).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-white/60">
                  <Sun size={16} />
                  <span className="text-xs uppercase tracking-wider font-semibold">Max UV</span>
                </div>
                <span className="text-lg font-medium text-white">
                  {selectedDay.uvMax}
                </span>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-white/60">
                  <Umbrella size={16} />
                  <span className="text-xs uppercase tracking-wider font-semibold">Rain Prob</span>
                </div>
                <span className="text-lg font-medium text-white">
                  {selectedDay.precipProb}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
