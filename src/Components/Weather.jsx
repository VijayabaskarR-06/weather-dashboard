import React, { useState, useEffect } from 'react';
import { 
  Cloud, Droplets, Wind, Eye, Gauge, Sun, Zap, 
  MapPin, Trash2, BarChart3, Activity, AlertCircle, 
  TrendingUp 
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area 
} from 'recharts';

const SmartCityDashboard = () => {
  const [selectedCity, setSelectedCity] = useState('Delhi');
  const [weatherData, setWeatherData] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [energyData, setEnergyData] = useState(null);
  const [wasteData, setWasteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const indianCities = [
    { name: 'Delhi', lat: 28.6139, lon: 77.2090 },
    { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
    { name: 'Bangalore', lat: 12.9716, lon: 77.5946 },
    { name: 'Kolkata', lat: 22.5726, lon: 88.3639 },
    { name: 'Chennai', lat: 13.0827, lon: 80.2707 },
    { name: 'Hyderabad', lat: 17.3850, lon: 78.4867 },
    { name: 'Pune', lat: 18.5204, lon: 73.8567 },
    { name: 'Ahmedabad', lat: 23.0225, lon: 72.5714 },
    { name: 'Jaipur', lat: 26.9124, lon: 75.7873 },
    { name: 'Lucknow', lat: 26.8467, lon: 80.9462 }
  ];

  // Mock data generators for fallback
  const generateMockWeatherData = (city) => {
    const baseTemp = city.name === 'Delhi' ? 28 : 
                    city.name === 'Mumbai' ? 30 : 
                    city.name === 'Bangalore' ? 25 : 26;
    
    return {
      current: {
        temperature_2m: baseTemp + Math.random() * 5,
        apparent_temperature: baseTemp + Math.random() * 3,
        relative_humidity_2m: Math.floor(Math.random() * 40) + 50,
        wind_speed_10m: Math.floor(Math.random() * 15) + 5,
        pressure_msl: Math.floor(Math.random() * 50) + 1000,
        cloud_cover: Math.floor(Math.random() * 100),
        weather_code: Math.floor(Math.random() * 10)
      },
      hourly: {
        time: Array.from({ length: 24 }, (_, i) => 
          new Date(Date.now() + i * 3600000).toISOString()
        ),
        temperature_2m: Array.from({ length: 24 }, () => 
          baseTemp + Math.random() * 8 - 4
        ),
        relative_humidity_2m: Array.from({ length: 24 }, () => 
          Math.floor(Math.random() * 40) + 50
        ),
        precipitation_probability: Array.from({ length: 24 }, () => 
          Math.floor(Math.random() * 30)
        )
      }
    };
  };

  const generateMockAirQuality = () => {
    return {
      current: {
        pm2_5: Math.floor(Math.random() * 150) + 20,
        pm10: Math.floor(Math.random() * 200) + 30,
        nitrogen_dioxide: Math.floor(Math.random() * 80) + 10,
        ozone: Math.floor(Math.random() * 60) + 20,
        carbon_monoxide: Math.floor(Math.random() * 200) + 100
      }
    };
  };

  const generateEnergyData = () => {
    return {
      consumption: Math.floor(Math.random() * 500) + 200,
      renewable: Math.floor(Math.random() * 150) + 50,
      demand: Math.floor(Math.random() * 600) + 250,
      efficiency: Math.floor(Math.random() * 30) + 70,
      hourly: Array.from({ length: 24 }, (_, i) => ({
        time: `${i}:00`,
        consumption: Math.floor(Math.random() * 400) + 150,
        renewable: Math.floor(Math.random() * 120) + 40
      }))
    };
  };

  const generateWasteData = () => {
    const recycled = Math.floor(Math.random() * 200) + 80;
    const organic = Math.floor(Math.random() * 150) + 50;
    const landfill = Math.floor(Math.random() * 200) + 100;
    const total = recycled + organic + landfill;
    const recycleRate = Math.round((recycled / total) * 100);

    return {
      total,
      recycled,
      organic,
      landfill,
      recycleRate,
      distribution: [
        { name: 'Recycled', value: recycled, color: '#10b981' },
        { name: 'Organic', value: organic, color: '#f59e0b' },
        { name: 'Landfill', value: landfill, color: '#6b7280' }
      ]
    };
  };

  const fetchCityData = async (cityName) => {
    setLoading(true);
    setError(null);
    
    const city = indianCities.find(c => c.name === cityName);
    
    try {
      // Try real API first
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,cloud_cover,pressure_msl&hourly=temperature_2m,relative_humidity_2m,precipitation_probability&timezone=Asia/Kolkata&forecast_days=1`
      );
      
      if (!weatherResponse.ok) throw new Error('Weather API failed');
      
      const weatherJson = await weatherResponse.json();
      
      const apiResponse = await fetch(
        `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.lat}&longitude=${city.lon}&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,ozone,dust&hourly=pm2_5&timezone=Asia/Kolkata`
      );
      
      let apiJson;
      if (apiResponse.ok) {
        apiJson = await apiResponse.json();
      } else {
        // Fallback to mock data
        apiJson = generateMockAirQuality();
      }
      
      setWeatherData(weatherJson);
      setAirQuality(apiJson);
      setEnergyData(generateEnergyData());
      setWasteData(generateWasteData());
      setLastUpdated(new Date());
      
    } catch (err) {
      console.log('Using mock data due to API error:', err.message);
      // Fallback to mock data
      setWeatherData(generateMockWeatherData(city));
      setAirQuality(generateMockAirQuality());
      setEnergyData(generateEnergyData());
      setWasteData(generateWasteData());
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCityData(selectedCity);
    const interval = setInterval(() => {
      fetchCityData(selectedCity);
    }, 300000); // 5 minutes

    return () => clearInterval(interval);
  }, [selectedCity]);

  const getWeatherIcon = (code) => {
    if (code === 0) return <Sun style={{ width: '48px', height: '48px', color: '#facc15' }} />;
    if (code <= 3) return <Cloud style={{ width: '48px', height: '48px', color: '#9ca3af' }} />;
    return <Cloud style={{ width: '48px', height: '48px', color: '#60a5fa' }} />;
  };

  const getapiLevel = (pm25) => {
    if (pm25 <= 12) return { level: 'Good', color: '#22c55e', textColor: '#16a34a' };
    if (pm25 <= 35.4) return { level: 'Moderate', color: '#eab308', textColor: '#ca8a04' };
    if (pm25 <= 55.4) return { level: 'Unhealthy for Sensitive', color: '#f97316', textColor: '#ea580c' };
    if (pm25 <= 150.4) return { level: 'Unhealthy', color: '#ef4444', textColor: '#dc2626' };
    return { level: 'Very Unhealthy', color: '#a855f7', textColor: '#9333ea' };
  };

  const prepareHourlyData = () => {
    if (!weatherData?.hourly) return [];
    
    return weatherData.hourly.time.slice(0, 24).map((time, idx) => ({
      time: new Date(time).getHours() + ':00',
      temperature: Math.round(weatherData.hourly.temperature_2m[idx]),
      humidity: weatherData.hourly.relative_humidity_2m[idx],
      precipitation: weatherData.hourly.precipitation_probability?.[idx] || 0
    }));
  };

  const prepareapiData = () => {
    if (!airQuality?.current) return [];
    
    return [
      { name: 'PM2.5', value: airQuality.current.pm2_5 || 0, color: '#ef4444' },
      { name: 'PM10', value: airQuality.current.pm10 || 0, color: '#f97316' },
      { name: 'NO₂', value: airQuality.current.nitrogen_dioxide || 0, color: '#eab308' },
      { name: 'O₃', value: airQuality.current.ozone || 0, color: '#22c55e' },
      { name: 'CO', value: (airQuality.current.carbon_monoxide || 0) / 10, color: '#3b82f6' }
    ];
  };

  // Styles
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #312e81, #581c87, #9d174d)',
      padding: '1rem'
    },
    maxWidth: {
      maxWidth: '1400px',
      margin: '0 auto'
    },
    headerCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(12px)',
      borderRadius: '1rem',
      padding: '1.5rem',
      marginBottom: '2rem',
      border: '1px solid rgba(255, 255, 255, 0.2)',
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '1.5rem',
      marginBottom: '2rem'
    },
    card: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(12px)',
      borderRadius: '1rem',
      padding: '1.5rem',
      border: '1px solid rgba(255, 255, 255, 0.2)',
    },
    cardTitle: {
      fontSize: '1.25rem',
      fontWeight: 'bold',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginBottom: '1rem'
    },
    temperature: {
      textAlign: 'center',
      margin: '1.5rem 0'
    },
    tempValue: {
      fontSize: '3rem',
      fontWeight: 'bold',
      color: 'white',
      marginBottom: '0.5rem'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1rem',
      marginTop: '1rem'
    },
    statCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderRadius: '0.75rem',
      padding: '0.75rem'
    },
    statValue: {
      fontSize: '1.25rem',
      fontWeight: 'bold',
      color: 'white',
      margin: '0.25rem 0'
    },
    statLabel: {
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '0.875rem'
    }
  };

  if (loading && !weatherData) {
    return (
      <div style={styles.container}>
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '50vh',
          color: 'white',
          fontSize: '1.25rem'
        }}>
          Loading Smart City Data...
        </div>
      </div>
    );
  }

  const current = weatherData?.current;
  const apiLevel = airQuality?.current ? getapiLevel(airQuality.current.pm2_5) : null;

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        
        {/* Header */}
        <div style={styles.headerCard}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
              <h1 style={{ 
                fontSize: '2rem', 
                fontWeight: 'bold', 
                color: 'white', 
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <Activity style={{ width: '32px', height: '32px' }} />
                Smart City Dashboard
              </h1>
              <p style={{ color: 'rgba(255, 255, 255, 0.8)', margin: 0 }}>
                Real-time monitoring for {selectedCity}
              </p>
            </div>
            
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: 'black',
                borderRadius: '0.75rem',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                fontSize: '1rem'
              }}
            >
              {indianCities.map(city => (
                <option key={city.name} value={city.name}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Main Grid */}
        <div style={styles.grid}>
          
          {/* Weather Card */}
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={styles.cardTitle}>
                <MapPin style={{ width: '20px', height: '20px' }} />
                {selectedCity} Weather
              </h2>
              {getWeatherIcon(current?.weather_code)}
            </div>
            
            <div style={styles.temperature}>
              <div style={styles.tempValue}>
                {Math.round(current?.temperature_2m)}°C
              </div>
            </div>

            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Humidity</div>
                <div style={styles.statValue}>{current?.relative_humidity_2m}%</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Wind Speed</div>
                <div style={styles.statValue}>{Math.round(current?.wind_speed_10m)} km/h</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Pressure</div>
                <div style={styles.statValue}>{Math.round(current?.pressure_msl)} hPa</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Cloud Cover</div>
                <div style={styles.statValue}>{current?.cloud_cover}%</div>
              </div>
            </div>
          </div>

          {/* Air Quality Card */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>
              <Eye style={{ width: '20px', height: '20px' }} />
              Air Quality
            </h3>
            
            {apiLevel && (
              <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                <div style={{ 
                  display: 'inline-block',
                  padding: '0.5rem 1rem',
                  backgroundColor: apiLevel.color,
                  borderRadius: '0.75rem',
                  color: 'white',
                  fontWeight: 'bold'
                }}>
                  {apiLevel.level}
                </div>
                <p style={{ color: 'rgba(255, 255, 255, 0.8)', margin: '0.5rem 0' }}>
                  PM2.5: {Math.round(airQuality?.current?.pm2_5 || 0)} µg/m³
                </p>
              </div>
            )}

            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={prepareapiData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="name" stroke="#fff" fontSize={12} />
                <YAxis stroke="#fff" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: 'none', 
                    color: '#fff'
                  }} 
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {prepareapiData().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Energy Card */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>
              <Zap style={{ width: '20px', height: '20px' }} />
              Energy
            </h3>
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Consumption</div>
                <div style={styles.statValue}>{energyData?.consumption} MW</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Renewable</div>
                <div style={styles.statValue}>{energyData?.renewable} MW</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Efficiency</div>
                <div style={styles.statValue}>{energyData?.efficiency}%</div>
              </div>
            </div>
          </div>

          {/* Waste Card */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>
              <Trash2 style={{ width: '20px', height: '20px' }} />
              Waste Management
            </h3>
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Total Waste</div>
                <div style={styles.statValue}>{wasteData?.total} tons</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Recycled</div>
                <div style={styles.statValue}>{wasteData?.recycled} tons</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statLabel}>Recycle Rate</div>
                <div style={styles.statValue}>{wasteData?.recycleRate}%</div>
              </div>
            </div>
          </div>

        </div>

        {/* Charts Section */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2rem'
        }}>
          
          {/* Weather Chart */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>
              <TrendingUp style={{ width: '20px', height: '20px' }} />
              24-Hour Forecast
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={prepareHourlyData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis dataKey="time" stroke="#fff" fontSize={12} />
                <YAxis stroke="#fff" fontSize={12} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: 'none', 
                    color: '#fff'
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#f59e0b" 
                  fill="#f59e0b" 
                  fillOpacity={0.3}
                  name="Temperature (°C)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Waste Distribution */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>
              <BarChart3 style={{ width: '20px', height: '20px' }} />
              Waste Distribution
            </h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={wasteData?.distribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}t`}
                >
                  {wasteData?.distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.8)', 
                    border: 'none', 
                    color: '#fff'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

        </div>

        {/* Footer */}
        <div style={{
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          borderRadius: '1rem',
          padding: '1rem',
          textAlign: 'center',
          color: 'rgba(255, 255, 255, 0.6)',
          fontSize: '0.875rem'
        }}>
          Last updated: {lastUpdated.toLocaleString()}
        </div>

      </div>
    </div>
  );
};

export default SmartCityDashboard;