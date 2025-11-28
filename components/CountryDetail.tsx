import React, { useEffect, useState, useMemo } from 'react';
import { Country, YearOption } from '../types';
import { YEAR_OPTIONS } from '../constants';
import { X, TrendingUp, MapPin, History } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid } from 'recharts';

interface CountryDetailProps {
  country: Country | null;
  currentYear: YearOption;
  onClose: () => void;
  onYearChange: (year: YearOption) => void;
}

const CountryDetail: React.FC<CountryDetailProps> = ({ country, currentYear, onClose, onYearChange }) => {
  const [animate, setAnimate] = useState(false);
  
  useEffect(() => {
    setAnimate(true);
    return () => setAnimate(false);
  }, [country]);

  // Recalculate values derived from selected year
  const yearData = useMemo(() => {
    if (!country) return null;
    const historicalHistory = country.history.find(h => h.year === currentYear);
    const totalGdp = historicalHistory ? historicalHistory.value : country.gdpCurrent;

    // Recalculate Province GDP based on the selected year's total
    const currentProvinces = country.provinces.map(p => ({
        ...p,
        gdp: Math.round((p.percentage / 100) * totalGdp)
    }));

    // Sort history for Line Chart
    const sortedHistory = [...country.history].sort((a, b) => a.year - b.year);

    return { totalGdp, currentProvinces, sortedHistory };
  }, [country, currentYear]);

  if (!country || !yearData) return null;

  return (
    <div className="fixed top-0 right-0 h-full w-full md:w-[480px] bg-black/60 backdrop-blur-2xl border-l border-white/10 p-8 text-white shadow-2xl z-40 transition-transform duration-300 overflow-y-auto">
      <button 
        onClick={onClose}
        className="absolute top-6 right-6 p-2 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white"
      >
        <X size={24} />
      </button>

      <div className="mt-6 animate-in slide-in-from-right duration-500 pb-10">
        <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-white mb-2">
          {country.name}
        </h2>
        
        <div className="flex items-center gap-2 text-blue-300 mb-6">
           <MapPin size={16} />
           <span className="text-sm font-semibold tracking-wide uppercase">{country.capital}</span>
        </div>
        
        <p className="text-white/70 leading-relaxed text-sm border-l-2 border-blue-500 pl-4">
          {country.description}
        </p>

        {/* GDP Stat Card */}
        <div className="mt-8 p-6 bg-gradient-to-br from-white/10 to-transparent rounded-2xl border border-white/10 shadow-lg">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-xs text-white/50 uppercase tracking-wider mb-1 flex items-center gap-1">
                <TrendingUp size={12} />
                Total GDP ({currentYear})
              </div>
              <div className="text-4xl font-mono font-light text-white">
                ${yearData.totalGdp.toLocaleString()} <span className="text-lg text-white/40">B</span>
              </div>
            </div>
          </div>

          {/* Year Toggle */}
          <div className="mt-4 flex flex-wrap gap-1 bg-black/40 p-2 rounded-lg w-full">
                {YEAR_OPTIONS.map(y => (
                    <button
                        key={y}
                        onClick={() => onYearChange(y as YearOption)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all flex-1 text-center min-w-[50px] ${currentYear === y ? 'bg-blue-600 text-white shadow-md' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
                    >
                        {y}
                    </button>
                ))}
          </div>
        </div>

        {/* Historical Line Chart */}
        <div className="mt-8">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-purple-500 rounded-full"></span>
                Historical Trend
            </h3>
            <div className="h-[200px] w-full -ml-4 bg-white/5 rounded-xl p-2 border border-white/5">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={yearData.sortedHistory} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <XAxis 
                            dataKey="year" 
                            stroke="rgba(255,255,255,0.4)" 
                            tick={{fontSize: 10, fill: 'rgba(255,255,255,0.5)'}} 
                            tickLine={false} 
                            axisLine={false} 
                        />
                        <YAxis 
                            stroke="rgba(255,255,255,0.4)" 
                            tick={{fontSize: 10, fill: 'rgba(255,255,255,0.5)'}} 
                            tickFormatter={(value) => `$${value > 1000 ? (value/1000).toFixed(1) + 'T' : value + 'B'}`} 
                            tickLine={false} 
                            axisLine={false} 
                        />
                        <Tooltip 
                             cursor={{stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1}}
                             content={({ active, payload, label }) => {
                                if (active && payload && payload.length) {
                                    return (
                                        <div className="bg-black/90 border border-white/20 p-2 rounded shadow-xl backdrop-blur-md">
                                            <p className="text-white/60 text-[10px] uppercase">{label}</p>
                                            <p className="text-purple-300 font-bold text-sm">${payload[0].value}B</p>
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        />
                        <Line 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#8b5cf6" 
                            strokeWidth={3} 
                            dot={{fill: '#000', stroke: '#8b5cf6', strokeWidth: 2, r: 4}} 
                            activeDot={{r: 6, fill: '#fff'}}
                            animationDuration={1500}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Province Charts */}
        <div className="mt-8">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
            Provincial Contribution
          </h3>
          
          <div className="h-[400px] w-full -ml-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearData.currentProvinces} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" hide />
                <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={120} 
                    tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                            return (
                                <div className="bg-black/90 border border-white/20 p-3 rounded-lg shadow-xl backdrop-blur-md">
                                    <p className="text-white font-bold text-sm">{payload[0].payload.name}</p>
                                    <p className="text-blue-300 text-xs">GDP: ${payload[0].value}B</p>
                                    <p className="text-white/50 text-[10px] mt-1">Contribution: {payload[0].payload.percentage}%</p>
                                </div>
                            );
                        }
                        return null;
                    }}
                />
                <Bar 
                    dataKey="gdp" 
                    radius={[0, 4, 4, 0]} 
                    barSize={16}
                    animationDuration={1500}
                    animationBegin={200}
                    isAnimationActive={animate}
                >
                  {yearData.currentProvinces.map((entry, index) => (
                    <Cell 
                        key={`cell-${index}`} 
                        fill={index < 3 ? '#60a5fa' : 'rgba(255,255,255,0.2)'} 
                        fillOpacity={0.8}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[10px] text-white/20 uppercase tracking-widest mt-2">
            * Regional breakdown estimated based on national percentage
          </p>
        </div>

      </div>
    </div>
  );
};

export default CountryDetail;