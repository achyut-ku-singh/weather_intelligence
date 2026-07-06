import { WeatherData } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, ComposedChart } from 'recharts';
import { format } from 'date-fns';

export function AnalyticsDashboard({ data }: { data: WeatherData }) {
  // Prepare data for the next 48 hours
  const now = new Date();
  const currentHourString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}T${String(now.getHours()).padStart(2, '0')}:00`;
  
  let startIndex = data.hourly.time.findIndex(t => t === currentHourString);
  if (startIndex === -1) startIndex = 0;

  const chartData = data.hourly.time.slice(startIndex, startIndex + 48).map((time, index) => {
    const actualIndex = startIndex + index;
    return {
      time: new Date(time),
      formattedTime: format(new Date(time), 'ha'),
      dateLabel: format(new Date(time), 'MMM d'),
      temp: data.hourly.temperature[actualIndex],
      precip: data.hourly.precipitationProbability[actualIndex],
      uv: data.hourly.uvIndex[actualIndex],
    };
  });

  const getUvColor = (uv: number) => {
    if (uv <= 2) return 'bg-green-400/50';
    if (uv <= 5) return 'bg-yellow-400/50';
    if (uv <= 7) return 'bg-orange-400/50';
    if (uv <= 10) return 'bg-red-400/50';
    return 'bg-purple-400/50';
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#0f172a]/90 backdrop-blur-md p-3 rounded-xl border border-white/20 text-white shadow-xl">
          <p className="font-bold text-sm mb-2">{payload[0].payload.dateLabel} - {label}</p>
          <div className="flex flex-col gap-1 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
              <span>Temp: {payload[0].value}°C</span>
            </div>
            {payload[1] && (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                <span>Rain Prob: {payload[1].value}%</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-5 sm:p-6 mb-6">
      <h3 className="text-lg font-bold mb-4 text-white tracking-tight">48-Hour Analytics</h3>
      <div className="h-[200px] sm:h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#facc15" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#facc15" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorPrecip" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
            <XAxis 
              dataKey="formattedTime" 
              stroke="rgba(255,255,255,0.5)" 
              tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
              minTickGap={20}
            />
            <YAxis 
              yAxisId="left"
              stroke="rgba(255,255,255,0.5)" 
              tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}°`}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              stroke="rgba(255,255,255,0.5)" 
              tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area 
              yAxisId="right"
              type="monotone" 
              dataKey="precip" 
              stroke="#60a5fa" 
              fillOpacity={1} 
              fill="url(#colorPrecip)" 
            />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="temp" 
              stroke="#facc15" 
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6, fill: '#facc15', stroke: '#0f172a', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-8 pt-6 border-t border-white/10">
        <h4 className="text-sm font-semibold mb-4 text-white/80 tracking-wide uppercase">UV Index Heatmap (Next 24h)</h4>
        <div className="flex gap-1 overflow-x-auto hide-scrollbar pb-2 snap-x">
          {chartData.slice(0, 24).map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-2 min-w-[40px] shrink-0 snap-center">
              <span className="text-[10px] text-white/50">{d.formattedTime}</span>
              <div 
                className={`w-full h-8 rounded-md border border-white/10 ${getUvColor(d.uv)}`}
                title={`UV Index: ${d.uv}`}
              ></div>
              <span className="text-[10px] text-white/80 font-medium">{Math.round(d.uv)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
