import { WeatherData } from '../types';
import { getWeatherDescription } from '../utils/weatherApi';

export function HourlyForecast({ data }: { data: WeatherData }) {
  // Find current hour index
  const now = new Date();
  const currentHourString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T${String(now.getHours()).padStart(2, '0')}:00`;
  
  let startIndex = data.hourly.time.findIndex(t => t === currentHourString);
  if (startIndex === -1) startIndex = 0; // fallback
  
  // Get next 24 hours
  const next24Hours = data.hourly.time.slice(startIndex, startIndex + 24).map((time, index) => {
    const actualIndex = startIndex + index;
    return {
      date: new Date(time),
      temperature: data.hourly.temperature[actualIndex],
      code: data.hourly.weatherCode[actualIndex],
      precipProb: data.hourly.precipitationProbability[actualIndex],
    };
  });

  return (
    <section className="relative z-10 w-full mb-6">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        <span className="text-white">Today's Variations</span>
      </h3>
      <div className="flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory hide-scrollbar">
        {next24Hours.map((hour, i) => {
          const { icon, text } = getWeatherDescription(hour.code);
          const isNow = i === 0;
          return (
            <div
              key={hour.date.toISOString()}
              className={`flex-1 min-w-[80px] snap-center p-4 rounded-2xl flex flex-col items-center shrink-0 transition-all ${
                isNow
                  ? 'bg-white/20 backdrop-blur-md border border-white/30 ring-2 ring-white/20'
                  : 'bg-white/5 backdrop-blur-sm border border-white/10'
              }`}
            >
              <span className={`text-xs mb-2 tracking-wide ${isNow ? 'font-bold opacity-100 text-white' : 'opacity-60 text-white/80'}`}>
                {isNow ? 'Now' : hour.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="text-2xl mb-2 drop-shadow-md" role="img" aria-label={text} title={text}>
                {icon}
              </span>
              <span className="font-bold text-white text-lg">{Math.round(hour.temperature)}°</span>
              {hour.precipProb > 0 && (
                <span className="text-[10px] text-blue-300 font-medium mt-1">
                  {hour.precipProb}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
