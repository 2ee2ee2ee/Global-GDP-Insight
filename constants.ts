import { Country, YearOption } from './types';

export const YEAR_OPTIONS: YearOption[] = [2023, 2022, 2021, 2020, 2019, 2018, 2010, 2000];

// Mapping TopoJSON Numeric IDs to ISO Alpha-3
export const NUMERIC_TO_ISO: Record<string, string> = {
  "004": "AFG", "008": "ALB", "010": "ATA", "012": "DZA", "016": "ASM", "020": "AND", "024": "AGO", "028": "ATG", "031": "AZE", "032": "ARG", 
  "036": "AUS", "040": "AUT", "044": "BHS", "048": "BHR", "050": "BGD", "051": "ARM", "052": "BRB", "056": "BEL", "060": "BMU", "064": "BTN", 
  "068": "BOL", "070": "BIH", "072": "BWA", "074": "BVT", "076": "BRA", "084": "BLZ", "086": "IOT", "090": "SLB", "092": "VGB", "096": "BRN", 
  "100": "BGR", "104": "MMR", "108": "BDI", "112": "BLR", "116": "KHM", "120": "CMR", "124": "CAN", "132": "CPV", "136": "CYM", "140": "CAF", 
  "144": "LKA", "148": "TCD", "152": "CHL", "156": "CHN", "158": "TWN", "162": "CXR", "166": "CCK", "170": "COL", "174": "COM", "175": "MYT", 
  "178": "COG", "180": "COD", "184": "COK", "188": "CRI", "191": "HRV", "192": "CUB", "196": "CYP", "203": "CZE", "204": "BEN", "208": "DNK", 
  "212": "DMA", "214": "DOM", "218": "ECU", "222": "SLV", "226": "GNQ", "231": "ETH", "232": "ERI", "233": "EST", "234": "FRO", "238": "FLK", 
  "239": "SGS", "242": "FJI", "246": "FIN", "248": "ALA", "250": "FRA", "254": "GUF", "258": "PYF", "260": "ATF", "262": "DJI", "266": "GAB", 
  "268": "GEO", "270": "GMB", "275": "PSE", "276": "DEU", "288": "GHA", "292": "GIB", "296": "KIR", "300": "GRC", "304": "GRL", "308": "GRD", 
  "312": "GLP", "316": "GUM", "320": "GTM", "324": "GIN", "328": "GUY", "332": "HTI", "334": "HMD", "336": "VAT", "340": "HND", "344": "HKG", 
  "348": "HUN", "352": "ISL", "356": "IND", "360": "IDN", "364": "IRN", "368": "IRQ", "372": "IRL", "376": "ISR", "380": "ITA", "384": "CIV", 
  "388": "JAM", "392": "JPN", "398": "KAZ", "400": "JOR", "404": "KEN", "408": "PRK", "410": "KOR", "414": "KWT", "417": "KGZ", "418": "LAO", 
  "422": "LBN", "426": "LSO", "428": "LVA", "430": "LBR", "434": "LBY", "438": "LIE", "440": "LTU", "442": "LUX", "446": "MAC", "450": "MDG", 
  "454": "MWI", "458": "MYS", "462": "MDV", "466": "MLI", "470": "MLT", "474": "MTQ", "478": "MRT", "480": "MUS", "484": "MEX", "492": "MCO", 
  "496": "MNG", "498": "MDA", "499": "MNE", "500": "MSR", "504": "MAR", "508": "MOZ", "512": "OMN", "516": "NAM", "520": "NRU", "524": "NPL", 
  "528": "NLD", "531": "CUW", "533": "ABW", "534": "SXM", "535": "BES", "540": "NCL", "548": "VUT", "554": "NZL", "558": "NIC", "562": "NER", 
  "566": "NGA", "570": "NIU", "574": "NFK", "578": "NOR", "580": "MNP", "581": "UMI", "583": "FSM", "584": "MHL", "585": "PLW", "586": "PAK", 
  "591": "PAN", "598": "PNG", "600": "PRY", "604": "PER", "608": "PHL", "612": "PCN", "616": "POL", "620": "PRT", "624": "GNB", "626": "TLS", 
  "630": "PRI", "634": "QAT", "638": "REU", "642": "ROU", "643": "RUS", "646": "RWA", "652": "BLM", "654": "SHN", "659": "KNA", "660": "AIA", 
  "662": "LCA", "663": "MAF", "666": "SPM", "670": "VCT", "674": "SMR", "678": "STP", "682": "SAU", "686": "SEN", "688": "SRB", "690": "SYC", 
  "694": "SLE", "702": "SGP", "703": "SVK", "704": "VNM", "705": "SVN", "706": "SOM", "710": "ZAF", "716": "ZWE", "724": "ESP", "728": "SSD", 
  "729": "SDN", "732": "ESH", "740": "SUR", "744": "SJM", "748": "SWZ", "752": "SWE", "756": "CHE", "760": "SYR", "762": "TJK", "764": "THA", 
  "768": "TGO", "772": "TKL", "776": "TON", "780": "TTO", "784": "ARE", "788": "TUN", "792": "TUR", "795": "TKM", "796": "TCA", "798": "TUV", 
  "800": "UGA", "804": "UKR", "807": "MKD", "818": "EGY", "826": "GBR", "834": "TZA", "840": "USA", "850": "VIR", "854": "BFA", "858": "URY", 
  "860": "UZB", "862": "VEN", "876": "WLF", "882": "WSM", "887": "YEM", "894": "ZMB"
};

export const ISO_TO_NAME: Record<string, string> = {
  "USA": "United States", "CHN": "China", "DEU": "Germany", "JPN": "Japan", "IND": "India", "GBR": "United Kingdom", "FRA": "France",
  "ITA": "Italy", "BRA": "Brazil", "CAN": "Canada", "RUS": "Russia", "KOR": "South Korea", "AUS": "Australia", "ESP": "Spain",
  "MEX": "Mexico", "IDN": "Indonesia", "TUR": "Turkey", "SAU": "Saudi Arabia", "NLD": "Netherlands", "CHE": "Switzerland",
  "ARG": "Argentina", "SWE": "Sweden", "POL": "Poland", "BEL": "Belgium", "THA": "Thailand", "AUT": "Austria", "NOR": "Norway",
  "ARE": "United Arab Emirates", "ISR": "Israel", "SGP": "Singapore", "ZAF": "South Africa", "EGY": "Egypt", "PHL": "Philippines",
  "VNM": "Vietnam", "MYS": "Malaysia", "BGD": "Bangladesh", "NGA": "Nigeria", "PAK": "Pakistan", "IRN": "Iran", "IRQ": "Iraq",
  "COL": "Colombia", "CHL": "Chile", "PER": "Peru", "CZE": "Czechia", "ROU": "Romania", "PRT": "Portugal", "GRC": "Greece",
  "HUN": "Hungary", "UKR": "Ukraine", "KAZ": "Kazakhstan", "DZA": "Algeria", "MAR": "Morocco", "QAT": "Qatar", "KWT": "Kuwait",
  "NZL": "New Zealand", "FIN": "Finland", "DNK": "Denmark", "IRL": "Ireland"
  // Add more as needed, fallback will use the ID
};

// Real-ish province names for major economies
const REAL_PROVINCES: Record<string, string[]> = {
  "USA": ["California", "Texas", "New York", "Florida", "Illinois", "Pennsylvania", "Ohio", "Georgia", "North Carolina", "Washington"],
  "CHN": ["Guangdong", "Jiangsu", "Shandong", "Zhejiang", "Henan", "Sichuan", "Hubei", "Fujian", "Hunan", "Shanghai"],
  "JPN": ["Tokyo", "Osaka", "Kanagawa", "Aichi", "Saitama", "Chiba", "Hyogo", "Hokkaido", "Fukuoka", "Shizuoka"],
  "DEU": ["North Rhine-Westphalia", "Bavaria", "Baden-Württemberg", "Lower Saxony", "Hesse", "Saxony", "Berlin", "Rhineland-Palatinate"],
  "IND": ["Maharashtra", "Tamil Nadu", "Uttar Pradesh", "Karnataka", "Gujarat", "West Bengal", "Rajasthan", "Telangana", "Kerala"],
  "GBR": ["Greater London", "South East", "North West", "East of England", "West Midlands", "South West", "Yorkshire", "Scotland", "Wales"],
  "FRA": ["Île-de-France", "Auvergne-Rhône-Alpes", "Nouvelle-Aquitaine", "Occitanie", "Hauts-de-France", "Grand Est", "Provence-Alpes-Côte d'Azur"],
  "ITA": ["Lombardy", "Lazio", "Veneto", "Emilia-Romagna", "Piedmont", "Tuscany", "Campania", "Sicily", "Apulia"],
  "BRA": ["São Paulo", "Rio de Janeiro", "Minas Gerais", "Rio Grande do Sul", "Paraná", "Bahia", "Santa Catarina", "Distrito Federal"],
  "CAN": ["Ontario", "Quebec", "British Columbia", "Alberta", "Manitoba", "Saskatchewan", "Nova Scotia", "New Brunswick"],
  "RUS": ["Moscow", "Tyumen", "Moscow Oblast", "Krasnodar", "Saint Petersburg", "Tatarstan", "Sverdlovsk", "Bashkortostan"],
  "KOR": ["Gyeonggi", "Seoul", "Chungnam", "Gyeongnam", "Incheon", "Busan", "Gyeongbuk"],
  "AUS": ["New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia", "Tasmania"],
  "ESP": ["Madrid", "Catalonia", "Andalusia", "Valencia", "Galicia", "Castile and León", "Basque Country"],
  "MEX": ["Mexico City", "State of Mexico", "Nuevo León", "Jalisco", "Veracruz", "Guanajuato", "Coahuila"],
  "IDN": ["Jakarta", "East Java", "West Java", "Central Java", "North Sumatra", "Riau", "Banten"],
  "TUR": ["Istanbul", "Ankara", "Izmir", "Bursa", "Antalya", "Adana", "Konya", "Gaziantep"],
  "SAU": ["Riyadh", "Makkah", "Eastern Province", "Madinah", "Asir", "Jizan", "Al-Qassim"],
  "NLD": ["North Holland", "South Holland", "North Brabant", "Gelderland", "Utrecht", "Overijssel"],
  "CHE": ["Zurich", "Bern", "Vaud", "Geneva", "St. Gallen", "Aargau"],
  "NZL": ["Auckland", "Canterbury", "Wellington", "Waikato", "Bay of Plenty", "Manawatū-Whanganui", "Otago", "Northland"]
};

// Simplified mock data generator
const generateHistory = (base2023: number): { year: number; value: number }[] => {
  return [
    { year: 2023, value: base2023 },
    { year: 2022, value: Math.round(base2023 * 0.96) },
    { year: 2021, value: Math.round(base2023 * 0.92) },
    { year: 2020, value: Math.round(base2023 * 0.88) },
    { year: 2019, value: Math.round(base2023 * 0.90) },
    { year: 2018, value: Math.round(base2023 * 0.86) },
    { year: 2010, value: Math.round(base2023 * 0.65) },
    { year: 2000, value: Math.round(base2023 * 0.45) },
  ];
};

const generateProvinces = (countryId: string, countryName: string, totalGdp: number) => {
  const realNames = REAL_PROVINCES[countryId];
  // If no real names, generate generic ones like "Region A", "Region B"
  const count = realNames ? realNames.length : 6;
  const provinces = [];
  let remaining = totalGdp;
  
  for (let i = 0; i < count; i++) {
    // Distribute roughly: top provinces get more
    const share = i === count - 1 ? remaining : remaining * (Math.random() * (0.5 / (i + 1)) + 0.05);
    const value = Math.max(1, Math.round(share));
    remaining -= value;
    
    provinces.push({
      name: realNames ? realNames[i] : `${countryName} Province ${i + 1}`,
      gdp: value,
      percentage: Math.round((value / totalGdp) * 100)
    });
  }
  
  // Sort by GDP desc
  return provinces.sort((a, b) => b.gdp - a.gdp).map(p => ({
    ...p,
    percentage: Math.max(1, Math.round((p.gdp / totalGdp) * 100))
  }));
};

const COUNTRY_DEFINITIONS = [
  { id: "USA", name: "United States", capital: "Washington, D.C.", gdp: 27360, desc: "The world's largest economy by nominal GDP, driven by services and technology." },
  { id: "CHN", name: "China", capital: "Beijing", gdp: 17700, desc: "The world's second-largest economy, a global manufacturing and export powerhouse." },
  { id: "DEU", name: "Germany", capital: "Berlin", gdp: 4456, desc: "Europe's largest economy, famous for high-quality engineering and automotive industries." },
  { id: "JPN", name: "Japan", capital: "Tokyo", gdp: 4212, desc: "A highly developed economy known for electronics, robotics, and automotive manufacturing." },
  { id: "IND", name: "India", capital: "New Delhi", gdp: 3730, desc: "The fastest-growing major economy, with a booming tech sector and large consumer market." },
  { id: "GBR", name: "United Kingdom", capital: "London", gdp: 3332, desc: "A leading financial center with a strong focus on services, banking, and creative industries." },
  { id: "FRA", name: "France", capital: "Paris", gdp: 3051, desc: "A diversified economy with strengths in aerospace, luxury goods, agriculture, and tourism." },
  { id: "ITA", name: "Italy", capital: "Rome", gdp: 2254, desc: "Known for luxury brands, high-quality manufacturing, machinery, and tourism." },
  { id: "BRA", name: "Brazil", capital: "Brasília", gdp: 2173, desc: "Latin America's largest economy, rich in natural resources and agriculture." },
  { id: "CAN", name: "Canada", capital: "Ottawa", gdp: 2140, desc: "A highly developed economy powered by energy, mining, and manufacturing sectors." },
  { id: "RUS", name: "Russia", capital: "Moscow", gdp: 1997, desc: "An energy superpower with vast reserves of oil, natural gas, and minerals." },
  { id: "MEX", name: "Mexico", capital: "Mexico City", gdp: 1788, desc: "A major manufacturing hub deeply integrated with North American supply chains." },
  { id: "KOR", name: "South Korea", capital: "Seoul", gdp: 1712, desc: "A global leader in consumer electronics, telecommunications, and shipbuilding." },
  { id: "AUS", name: "Australia", capital: "Canberra", gdp: 1687, desc: "A wealthy economy dominated by mining, agriculture, and service sectors." },
  { id: "ESP", name: "Spain", capital: "Madrid", gdp: 1580, desc: "A major European economy with strong tourism, banking, and renewable energy sectors." },
  { id: "IDN", name: "Indonesia", capital: "Jakarta", gdp: 1371, desc: "The largest economy in Southeast Asia, with a rapidly growing industrial base." },
  { id: "TUR", name: "Turkey", capital: "Ankara", gdp: 1108, desc: "A strategic industrial and commercial hub bridging Europe and Asia." },
  { id: "SAU", name: "Saudi Arabia", capital: "Riyadh", gdp: 1069, desc: "The largest economy in the Middle East, possessing massive oil reserves." },
  { id: "NLD", name: "Netherlands", capital: "Amsterdam", gdp: 1092, desc: "A key European logistics hub with highly efficient agriculture and trade." },
  { id: "CHE", name: "Switzerland", capital: "Bern", gdp: 869, desc: "A global center for finance, banking, pharmaceuticals, and high-tech manufacturing." },
  { id: "NZL", name: "New Zealand", capital: "Wellington", gdp: 253, desc: "A highly developed free-market economy driven by agriculture, tourism, and innovation." }
];

// Generate Base MOCK_COUNTRIES object from detailed list
export const MOCK_COUNTRIES: Record<string, Country> = {};

COUNTRY_DEFINITIONS.forEach(def => {
    MOCK_COUNTRIES[def.id] = {
        id: def.id,
        name: def.name,
        capital: def.capital,
        gdpCurrent: def.gdp,
        history: generateHistory(def.gdp),
        provinces: generateProvinces(def.id, def.name, def.gdp),
        description: def.desc
    };
});

// Dynamic Data Fetcher: Falls back to generative data if not in predefined list
export const getCountryData = (id: string): Country => {
  if (MOCK_COUNTRIES[id]) {
    return MOCK_COUNTRIES[id];
  }

  // Generate data on the fly for other countries
  const name = ISO_TO_NAME[id] || id;
  // Deterministic-ish random GDP based on char codes of ID to allow consistent re-renders
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const baseGdp = Math.max(10, (hash * 1337) % 800); // Random GDP between 10B and 800B for smaller nations

  const generated = {
    id,
    name: name,
    capital: "Capital City", // Placeholder as real capitals require huge dataset
    gdpCurrent: baseGdp,
    history: generateHistory(baseGdp),
    provinces: generateProvinces(id, name, baseGdp),
    description: `${name} is a sovereign state with a developing economy. Key sectors include agriculture, local manufacturing, and services.`
  };
  
  // Cache it so it persists this session
  MOCK_COUNTRIES[id] = generated;
  
  return generated;
};