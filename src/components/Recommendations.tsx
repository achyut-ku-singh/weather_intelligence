import { WeatherData } from '../types';
import { Lightbulb } from 'lucide-react';

export function Recommendations({ data }: { data: WeatherData }) {
  const getRecommendations = () => {
    const recs: string[] = [];
    const { temperature, weatherCode } = data.current;

    // Conditions
    const isRain = weatherCode === 45 || (weatherCode >= 61 && weatherCode <= 67);
    const isThunder = weatherCode >= 80 && weatherCode <= 99;
    const isSnow = weatherCode >= 71 && weatherCode <= 77;
    const isClear = weatherCode === 0;

    if (isRain || isThunder) {
      recs.push("☂️ Don't forget your umbrella!");
    }
    if (isSnow) {
      recs.push("⛄ It's snowing! Be careful on the roads.");
    }
    if (temperature > 25) {
      recs.push("☀️ Stay hydrated, it's warm today!");
    }
    if (temperature < 5) {
      recs.push("🧥 Wear warm clothes, it's cold!");
    }
    if (isClear) {
      recs.push("🌳 Perfect day for outdoor activities!");
    }

    if (recs.length === 0) {
      recs.push("☕ A comfortable day ahead, enjoy!");
    }

    return recs;
  };

  const recommendations = getRecommendations();

  return (
    <div className="p-6 rounded-3xl bg-indigo-500/20 backdrop-blur-md border border-indigo-300/30 flex flex-col h-full text-white">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-full bg-yellow-400/20 flex items-center justify-center text-yellow-300">
          <Lightbulb size={16} />
        </div>
        <h3 className="font-bold uppercase tracking-wider text-xs opacity-90">Smart Planning</h3>
      </div>
      <div className="flex-1 flex flex-col justify-center gap-3">
        {recommendations.map((rec, i) => (
          <p key={i} className="text-base sm:text-lg font-light leading-relaxed">
            {rec}
          </p>
        ))}
      </div>
    </div>
  );
}
