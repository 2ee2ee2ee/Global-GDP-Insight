import React, { useState, useMemo } from 'react';
import WorldGlobe from './components/WorldGlobe';
import CountryDetail from './components/CountryDetail';
import AIPanel from './components/AIPanel';
import { Country, YearOption } from './types';
import { getCountryData, ISO_TO_NAME, NUMERIC_TO_ISO, YEAR_OPTIONS } from './constants';
import { Search } from 'lucide-react';

const App: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<YearOption>(2023);
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCountryId, setActiveCountryId] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Memoize search results
  const filteredCountries = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    // Convert mapping to array
    const allCountries = Object.keys(NUMERIC_TO_ISO).map(id => ({
        id: NUMERIC_TO_ISO[id], // ISO Code
        name: ISO_TO_NAME[NUMERIC_TO_ISO[id]] || NUMERIC_TO_ISO[id] // Name
    }));

    return allCountries
        .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .slice(0, 5); // Limit to top 5 matches
  }, [searchQuery]);

  const handleSearchSelect = (iso: string) => {
    // 1. Zoom to country
    setActiveCountryId(iso);
    
    // 2. Select data to open panel
    const data = getCountryData(iso);
    setSelectedCountry(data);

    // 3. Reset UI
    setSearchQuery('');
    setIsSearchOpen(false);
  };

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative font-sans">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-black to-black pointer-events-none" />

      {/* Header Container */}
      <div className="absolute top-6 left-6 right-6 z-30 flex justify-between items-start pointer-events-none">
          
          {/* Logo & Title */}
          <div className="pointer-events-auto">
            <h1 className="text-4xl font-extrabold text-white tracking-tighter drop-shadow-lg">
            Global GDP <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">Insight</span>
            </h1>
            <p className="text-white/50 text-sm mt-1 uppercase tracking-widest">
                Interactive Economic Visualization
            </p>
          </div>

          {/* Right Side: Search */}
          <div className="flex flex-col items-end gap-4 pointer-events-auto">
              
              {/* Search Bar */}
              <div className="relative group w-64">
                <div className="flex items-center bg-white/5 backdrop-blur-md border border-white/10 rounded-full px-3 py-2 transition-colors focus-within:bg-black/60 focus-within:border-blue-500/50">
                    <Search size={16} className="text-white/40 mr-2" />
                    <input 
                        type="text" 
                        placeholder="Search country..."
                        className="bg-transparent border-none outline-none text-sm text-white placeholder-white/30 w-full"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setIsSearchOpen(true);
                        }}
                        onFocus={() => setIsSearchOpen(true)}
                    />
                </div>
                
                {/* Search Dropdown */}
                {isSearchOpen && searchQuery && (
                    <div className="absolute top-full right-0 mt-2 w-full bg-black/80 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-xl">
                        {filteredCountries.length > 0 ? (
                            filteredCountries.map(c => (
                                <button
                                    key={c.id}
                                    onClick={() => handleSearchSelect(c.id)}
                                    className="w-full text-left px-4 py-2 text-sm text-white/80 hover:bg-blue-600/30 hover:text-white transition-colors border-b border-white/5 last:border-0"
                                >
                                    {c.name}
                                </button>
                            ))
                        ) : (
                            <div className="px-4 py-3 text-xs text-white/40 text-center">No results found</div>
                        )}
                    </div>
                )}
              </div>
          </div>
      </div>

      {/* Bottom Left: Year Selector */}
      <div className="absolute bottom-8 left-8 z-30 pointer-events-auto">
         <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-3 flex flex-col gap-2 shadow-2xl">
            <div className="text-[10px] uppercase tracking-widest text-white/30 font-bold px-1">Timeline</div>
            <div className="flex gap-1">
                {YEAR_OPTIONS.map(y => (
                    <button
                        key={y}
                        onClick={() => setSelectedYear(y)}
                        className={`px-3 py-2 rounded-lg text-xs font-bold transition-all ${selectedYear === y ? 'bg-white text-black shadow-lg scale-105' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
                    >
                        {y}
                    </button>
                ))}
            </div>
         </div>
      </div>

      {/* Main 3D Stage */}
      <div 
        className="w-full h-full flex items-center justify-center"
        onClick={() => setIsSearchOpen(false)} // Close search on outside click
      >
        <WorldGlobe 
            year={selectedYear} 
            onCountrySelect={setSelectedCountry}
            selectedCountryId={selectedCountry?.id}
            activeCountryId={activeCountryId}
        />
      </div>

      {/* Country Detail Sidebar (Slides in) */}
      {selectedCountry && (
        <CountryDetail 
            country={selectedCountry}
            currentYear={selectedYear}
            onClose={() => setSelectedCountry(null)}
            onYearChange={setSelectedYear}
        />
      )}

      {/* AI Assistant FAB and Panel */}
      <AIPanel />

    </div>
  );
};

export default App;