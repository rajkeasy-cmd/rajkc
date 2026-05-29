/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Sun,
  CloudRain,
  Wind,
  Navigation,
  Calendar as CalendarIcon,
  MapPin,
  RotateCw,
  Shirt,
  Sparkles,
  Clock,
  AlertTriangle,
  LogOut,
  Check,
  Compass,
  ArrowRight,
  Shield,
  Briefcase,
  AlertCircle,
  Search,
  MessageSquare,
  Send,
  X,
  Globe,
  Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { initAuth, googleSignIn, logout, fetchGoogleCalendarEvents } from './lib/firebase';
import { WeatherData, CalendarEvent, CommuteAnalysis, WeatherHourlyDetail, WeatherDailyDetail } from './types';
import { InteractiveLuffy } from './components/InteractiveLuffy';

// Preset locations themed around the Grand Line for convenience & testing
const LOCATIONS = [
  { name: '🏴‍☠️ Pirate Territory (My Location)', icon: Navigation, lat: null, lon: null },
  { name: '🌊 Water 7 Shipyards (SF, CA)', icon: MapPin, lat: 37.7749, lon: -122.4194 },
  { name: '🏜️ Alabasta Desert (New York, NY)', icon: MapPin, lat: 40.7128, lon: -74.0060 },
  { name: '🎂 Whole Cake Island (London, UK)', icon: MapPin, lat: 51.5074, lon: -0.1278 },
  { name: '🏯 Wano Country (Tokyo, JP)', icon: MapPin, lat: 35.6762, lon: 139.6503 },
  { name: '🧜‍♀️ Fishman Island (Sydney, AU)', icon: MapPin, lat: -33.8688, lon: 151.2093 }
];

// Pure helper function for rendering simple inline Markdown highlights (bold and lists)
const renderMessageText = (text: string) => {
  return text.split('\n').map((line, idx) => {
    let content = line;
    const isBulletCheck = content.trim().startsWith('* ') || content.trim().startsWith('- ');
    if (isBulletCheck) {
      content = content.trim().substring(2).trim();
    }
    
    // Parse bold text pairs containing **
    const parts = content.split(/\*\*(.*?)\*\*/g);
    const parsedLine = parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-bold text-[#3A413C]">{part}</strong>;
      }
      return part;
    });

    if (isBulletCheck) {
      return (
        <span key={idx} className="flex items-start space-x-2 my-1 pl-2">
          <span className="text-[#879483] font-bold select-none">•</span>
          <span className="text-xs leading-relaxed text-[#4A554F]">{parsedLine}</span>
        </span>
      );
    }

    return (
      <p key={idx} className="text-xs leading-relaxed text-[#4A554F] my-0.5">
        {parsedLine}
      </p>
    );
  });
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(false);

  const chatEndRef = React.useRef<HTMLDivElement>(null);
  
  // Weather selection & inputs
  const [selectedPreset, setSelectedPreset] = useState(LOCATIONS[1]); // Default to SF
  const [customLat, setCustomLat] = useState('37.7749');
  const [customLon, setCustomLon] = useState('-122.4194');
  const [transitMode, setTransitMode] = useState<'driving' | 'transit' | 'walking' | 'bicycling'>('driving');
  const [homeLocation, setHomeLocation] = useState('My Residence');

  // Location search states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showResultsDropdown, setShowResultsDropdown] = useState(false);

  // App API state
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [showWeatherDetailModal, setShowWeatherDetailModal] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number>(15);
  const [rawCalendarEvents, setRawCalendarEvents] = useState<any[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  
  // Smart Analysis Core
  const [analysis, setAnalysis] = useState<CommuteAnalysis | null>(null);
  const [analyzingCommute, setAnalyzingCommute] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Clothing checkboxes for personal checklists
  const [checkedItems, setCheckedItems] = useState<string[]>([]);

  // Companion Chat Bot States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      sender: 'bot',
      text: "Ahoy, Nakama! 🏴‍☠️ I am Luffy, captain of the Straw Hats, joined by Nami, our navigator! Feed our sniper telescope any picture, or search for island coordinates, and Nami will calculate the perfect weather outfits, clothing checksheets, and voyage log safety advice!",
      timestamp: new Date()
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatPersona, setChatPersona] = useState<'standard' | 'onepiece'>('onepiece');

  // Interactive Luffy external step control triggers
  const [luffyStepTrigger, setLuffyStepTrigger] = useState<{ step: number; timestamp: number } | null>(null);

  const handleStepClick = (stepNum: number, event: React.MouseEvent) => {
    const target = event.target as HTMLElement;
    if (
      target.closest('button') || 
      target.closest('input') || 
      target.closest('select') || 
      target.closest('a') || 
      target.closest('label')
    ) {
      return;
    }
    setLuffyStepTrigger({ step: stepNum, timestamp: Date.now() });
  };

  // Photo vision detector states
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const [detectedLandmark, setDetectedLandmark] = useState<{
    landmarkName: string;
    city: string;
    country: string;
    latitude: number;
    longitude: number;
    description: string;
    funTrivia: string;
  } | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Check login state on initial render
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, cachedToken) => {
        setUser(currentUser);
        setToken(cachedToken);
        setNeedsAuth(false);
        // Automatically fetch events with our recovered token
        handleFetchEvents(cachedToken);
      },
      () => {
        setNeedsAuth(true);
        setUser(null);
        setToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch forecast weather using Open-Meteo
  useEffect(() => {
    fetchWeather();
    if (selectedPreset.lat !== null && selectedPreset.lat !== undefined) {
      setCustomLat(selectedPreset.lat.toString());
      setCustomLon(selectedPreset.lon.toString());
    }
  }, [selectedPreset]);

  // Handle manual coordinate changes
  const handleCustomCoordSearch = () => {
    const latNum = parseFloat(customLat);
    const lonNum = parseFloat(customLon);
    if (isNaN(latNum) || isNaN(lonNum)) {
      setWeatherError('Please enter valid numerical latitude and longitude.');
      return;
    }
    const tempPreset = {
      name: `Custom Location (${latNum.toFixed(2)}, ${lonNum.toFixed(2)})`,
      icon: MapPin,
      lat: latNum,
      lon: lonNum
    };
    setSelectedPreset(tempPreset);
  };

  const handleLocationSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query || query.trim().length < 2) {
      setSearchResults([]);
      setSearchError(null);
      return;
    }

    setSearching(true);
    setSearchError(null);
    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`
      );
      if (!response.ok) {
        throw new Error('Geocoding service unavailable');
      }
      const data = await response.json();
      if (data.results && Array.isArray(data.results)) {
        setSearchResults(data.results);
        setShowResultsDropdown(true);
      } else {
        setSearchResults([]);
      }
    } catch (err: any) {
      console.error(err);
      setSearchError('Error finding locations');
    } finally {
      setSearching(false);
    }
  };

  const selectSearchResult = (result: any) => {
    const name = `${result.name}${result.admin1 ? ', ' + result.admin1 : ''}${result.country ? ', ' + result.country : ''}`;
    const lat = result.latitude;
    const lon = result.longitude;
    
    setCustomLat(lat.toString());
    setCustomLon(lon.toString());
    
    setSelectedPreset({
      name: name,
      icon: MapPin,
      lat: lat,
      lon: lon
    });
    
    setSearchQuery(name);
    setShowResultsDropdown(false);
    setSearchResults([]);
  };

  const fetchWeather = async () => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      let lat = selectedPreset.lat;
      let lon = selectedPreset.lon;

      // Handle custom request for exact geolocation
      if (lat === null || lon === null) {
        if (!navigator.geolocation) {
          throw new Error('Geolocation is not supported by your browser.');
        }
        
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject);
        });
        lat = pos.coords.latitude;
        lon = pos.coords.longitude;
        setCustomLat(lat.toString());
        setCustomLon(lon.toString());
      }

      const response = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,uv_index&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,uv_index_max,weather_code&timezone=auto`
      );

      if (!response.ok) {
        throw new Error('Unresponsive weather server.');
      }

      const data = await response.json();
      const current = data.current;
      const daily = data.daily;

      // Extract helper to map WMO codes to conditions
      const getCodeText = (c: number): string => {
        if (c === 0) return 'Sunny & Clear';
        if (c >= 1 && c <= 3) return 'Partly Cloudy';
        if (c >= 45 && c <= 48) return 'Foggy conditions';
        if (c >= 51 && c <= 55) return 'Drizzling precipitation';
        if (c >= 61 && c <= 65) return 'Raining';
        if (c >= 71 && c <= 75) return 'Snowing';
        if (c >= 80 && c <= 82) return 'Passing Showers';
        if (c >= 95 && c <= 99) return 'Stormy weather';
        return 'Clear';
      };

      const code = current.weather_code;
      const conditionText = getCodeText(code);

      // Compile hourly statistics
      const parsedHourly: WeatherHourlyDetail[] = [];
      if (data.hourly && data.hourly.time) {
        const hourlyTimes = data.hourly.time;
        const now = new Date();
        const currentHourStr = now.toISOString().substring(0, 13); // format: YYYY-MM-DDTHH
        
        let startIndex = 0;
        for (let i = 0; i < hourlyTimes.length; i++) {
          if (hourlyTimes[i].startsWith(currentHourStr)) {
            startIndex = i;
            break;
          }
        }
        
        const limit = Math.min(hourlyTimes.length, startIndex + 24);
        for (let i = startIndex; i < limit; i++) {
          const timeStr = hourlyTimes[i];
          const hourNum = new Date(timeStr).getHours();
          const formattedHour = `${hourNum.toString().padStart(2, '0')}:00`;
          parsedHourly.push({
            time: formattedHour,
            temp: Math.round(data.hourly.temperature_2m[i]),
            conditionText: getCodeText(data.hourly.weather_code[i]),
            rainProbability: data.hourly.precipitation_probability?.[i] ?? 0,
            windSpeed: Math.round(data.hourly.wind_speed_10m[i]),
            weatherCode: data.hourly.weather_code[i]
          });
        }
      }

      // Compile daily statistics
      const parsedDaily: WeatherDailyDetail[] = [];
      if (data.daily && data.daily.time) {
        const dailyTimes = data.daily.time;
        for (let i = 0; i < dailyTimes.length; i++) {
          const dateObj = new Date(dailyTimes[i]);
          const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
          parsedDaily.push({
            date: weekday,
            tempMax: Math.round(data.daily.temperature_2m_max[i]),
            tempMin: Math.round(data.daily.temperature_2m_min[i]),
            conditionText: getCodeText(data.daily.weather_code[i]),
            uvIndexMax: data.daily.uv_index_max[i],
            weatherCode: data.daily.weather_code[i]
          });
        }
      }

      const resolvedUV = current.uv_index !== undefined ? current.uv_index : (daily?.uv_index_max?.[0] || 0);

      const parsedWeather: WeatherData = {
        temp: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        humidity: current.relative_humidity_2m,
        windSpeed: Math.round(current.wind_speed_10m),
        uvIndex: resolvedUV,
        rainProbability: current.precipitation > 0 ? 100 : (current.rain > 0 ? 90 : 10),
        conditionCode: code,
        conditionText: conditionText,
        isRaining: current.rain > 0 || current.precipitation > 0 || code >= 51,
        isHighUV: resolvedUV >= 6,
        locationName: selectedPreset.name,
        hourly: parsedHourly,
        daily: parsedDaily
      };

      setWeatherData(parsedWeather);
    } catch (err: any) {
      console.error(err);
      setWeatherError(err.message || 'Error occurred while loading hyper-local stats.');
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
        handleFetchEvents(result.accessToken);
      }
    } catch (err) {
      console.error('Sign-in failure:', err);
    }
  };

  const handleFetchEvents = async (accessToken: string) => {
    setLoadingEvents(true);
    try {
      const googleEvents = await fetchGoogleCalendarEvents(accessToken);
      setRawCalendarEvents(googleEvents);
      
      const mapped: CalendarEvent[] = googleEvents
        .filter((item: any) => item.start?.dateTime || item.start?.date)
        .map((item: any) => {
          const startDate = new Date(item.start.dateTime || item.start.date);
          const endDate = new Date(item.end?.dateTime || item.end?.date || startDate);
          return {
            id: item.id,
            title: item.summary || 'Unscheduled Event',
            description: item.description,
            location: item.location,
            start: startDate,
            end: endDate,
            formattedTime: startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        });

      setEvents(mapped);
    } catch (err: any) {
      console.error(err);
      if (err.message === 'unauthorized') {
        setNeedsAuth(true);
      }
    } finally {
      setLoadingEvents(false);
    }
  };

  // Trigger Gemini smart advisor backend proxy
  const analyzeCommuteWithGemini = async () => {
    if (!weatherData) return;
    setAnalyzingCommute(true);
    setAnalysisError(null);
    try {
      const response = await fetch('/api/analyze-commute', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          weather: weatherData,
          events: events,
          homeLocation: homeLocation,
          transitMode: transitMode
        })
      });

      if (!response.ok) {
        throw new Error('Gemini endpoint rejected the commute data.');
      }

      const result = await response.json();
      setAnalysis(result);
      // Reset items checks
      setCheckedItems([]);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || 'Failed to generate tailored smart advice.');
    } finally {
      setAnalyzingCommute(false);
    }
  };

  // Run analysis automatically when items are fully retrieved
  useEffect(() => {
    if (weatherData && !needsAuth && events.length >= 0 && !analysis) {
      analyzeCommuteWithGemini();
    }
  }, [weatherData, needsAuth, events]);

  // Auto-scroll chat window when messages occur or viewport opens
  useEffect(() => {
    if (isChatOpen) {
      // Delay slightly to allow DOM mount cycles to finish
      const timer = setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [chatMessages, isChatOpen]);

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setEvents([]);
    setAnalysis(null);
  };

  const toggleCheckItem = (item: string) => {
    setCheckedItems(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  // Togglers for Chatbot Persona
  const handleTogglePersona = (newPersona: 'standard' | 'onepiece') => {
    setChatPersona(newPersona);
    if (newPersona === 'onepiece') {
      setChatMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: '☠️ **[SYSTEM] STRAW HAT WEATHER NAVIGATION ENGAGED!**\n\nNami: "Welcome aboard! I am Nami, navigator of the Straw Hat crew. We are monitoring live weather stats from your forecast station. Ask me about sailing safety or ideal stylings!"\n\nLuffy: "[Luffy]: HOORAY! Sailing is awesome! Nami, is there any grand beef or chicken at this coordinate? Let\'s set sail right away!"',
          timestamp: new Date()
        }
      ]);
    } else {
      setChatMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: '🍃 **[SYSTEM] STANDARD COMPANION RESTORED**\n\nAura: "I am back! Let me know how I can assist you with your day\'s outfits, route planning, and checklist schedules."',
          timestamp: new Date()
        }
      ]);
    }
  };

  // Upload photo & run Gemini Vision model server-side to detect landmark
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setPhotoError('Image file is too heavy. Maximum allowed size is 10MB.');
      return;
    }

    setAnalyzingPhoto(true);
    setPhotoError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64String = reader.result?.toString().split(',')[1];
        if (!base64String) {
          throw new Error('Could not read image byte buffer.');
        }

        const response = await fetch('/api/detect-landmark', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image: base64String,
            mimeType: file.type || 'image/jpeg'
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || 'Server failed to identify this landmark.');
        }

        const data = await response.json();
        if (data.latitude !== undefined && data.longitude !== undefined) {
          setDetectedLandmark(data);
          
          setCustomLat(data.latitude.toString());
          setCustomLon(data.longitude.toString());

          const newPoint = {
            name: `${data.landmarkName} (${data.city})`,
            icon: Sparkles,
            lat: data.latitude,
            lon: data.longitude
          };
          setSelectedPreset(newPoint);
          setSearchQuery(data.landmarkName);
        } else {
          throw new Error('Could not extract location markers from this photo.');
        }
      };

      reader.onerror = () => {
        throw new Error('Buffer reading stream error.');
      };

    } catch (err: any) {
      console.error("Geological photo error:", err);
      setPhotoError(err.message || 'Apologies, your satellite signal faded. Could not search landmark.');
    } finally {
      setAnalyzingPhoto(false);
    }
  };

  // Chat message submission API call
  const handleSendChatMessage = async (presetText?: string) => {
    const textToSend = presetText || chatMessage;
    if (!textToSend || !textToSend.trim()) return;

    // Reset input field
    if (!presetText) {
      setChatMessage('');
    }

    const currentHistory = [...chatMessages];
    const userTurn = { sender: 'user', text: textToSend, timestamp: new Date() };
    
    // Optimistically update message buffer
    setChatMessages(prev => [...prev, userTurn]);
    setChatLoading(true);
    setChatError(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: currentHistory, // Pass previous session turns for conversational context
          weather: weatherData,
          events: events,
          homeLocation: homeLocation,
          transitMode: transitMode,
          persona: chatPersona
        })
      });

      if (!response.ok) {
        throw new Error('Chat companion refused response.');
      }

      const result = await response.json();
      setChatMessages(prev => [
        ...prev,
        { sender: 'bot', text: result.text, timestamp: new Date() }
      ]);
    } catch (err: any) {
      console.error("Chat error:", err);
      setChatError(err.message || 'Apologies, my satellite communication link timed out.');
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div id="smart-weather-assistant-container" className="min-h-screen bg-[#F6EDE2] text-[#2C302E] font-sans selection:bg-[#EADEC9] selection:text-[#2C302E]">
      
      {/* Top Brand Nav */}
      <header id="assistant-header" className="sticky top-0 z-40 bg-[#F6EDE2]/85 backdrop-blur-md border-b border-[#C2410C]/15 px-4 sm:px-6 lg:px-8 py-4.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[10px] font-bold tracking-widest uppercase text-[#C2410C] flex items-center gap-1.5">
                <span>☠️ STRAW HAT LOG POSE NAVIGATION</span>
                <span className="h-1 text-xs select-none">&bull;</span>
                <span className="text-[#D97706]">GRAND LINE VOYAGE</span>
              </span>
              {weatherData && weatherData.windSpeed > 40 && (
                <span id="header-storm-alert-indic" className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider bg-[#DC2626] text-white rounded-md animate-pulse shadow border border-[#EF4444]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white"></span>
                  </span>
                  <span>⚠️ Storm Alert {weatherData.windSpeed} km/h! 🌀</span>
                </span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold serif italic text-[#1E1C1A] tracking-tight flex items-center gap-2">
              ⚓ {user ? `Captain ${user.displayName || 'Nakama'}, set sail!` : 'Ahoy, Nakama!'}
            </h1>
            <p className="text-xs text-[#5C6460] font-medium">
              {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} &mdash; Adjust sails, dress light, and plot sailing routes based on marine climate!
            </p>
          </div>
          
          <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 border-[#C2410C]/10 pt-3 sm:pt-0">
            <div className="text-left sm:text-right">
              <span className="text-[9px] font-bold tracking-widest uppercase text-[#D97706] block">Pose Lock Status</span>
              <div className="flex items-center space-x-2 mt-0.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse"></span>
                <p className="text-xs font-bold text-[#C2410C]">Clima-Tact &amp; Sea Map Synced</p>
              </div>
            </div>

            {user && (
              <div className="flex items-center space-x-2.5 bg-white/70 backdrop-blur px-3 py-1.5 rounded-full border border-[#C2410C]/15 shadow-sm">
                <span className="text-[10px] font-semibold text-[#1E1C1A] max-w-[120px] truncate">🏴‍☠️ {user.email}</span>
                <button
                  onClick={handleSignOut}
                  className="bg-red-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 p-1.5 rounded-full border border-rose-200 transition-colors cursor-pointer"
                  title="Abandon Ship / Logout"
                >
                  <LogOut className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro Alert Warning using the brand Clay / Terracotta palette */}
        <AnimatePresence>
          {weatherData && (weatherData.isRaining || weatherData.isHighUV) && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              id="active-weather-alerts"
              className="p-6 rounded-[24px] bg-[#D6A88C]/10 border border-[#D6A88C]/20 flex items-start space-x-3.5 shadow-sm"
            >
              <div className="p-2 bg-[#D6A88C]/20 rounded-xl text-[#B58564]">
                <AlertCircle className="h-5 w-5 shrink-0" />
              </div>
              <div className="flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B58564] block">Active Route Concerns</span>
                <p className="text-xs text-[#3A413C] mt-1 leading-relaxed">
                  {weatherData.isRaining && "☔ Rain active for this region. Speed reductions and slippery roadway conditions are calculated. Carry an umbrella."}
                  {weatherData.isRaining && weatherData.isHighUV && " | "}
                  {weatherData.isHighUV && `☀️ Elevated solar radiation detected (UV Index: ${weatherData.uvIndex}). Apply defensive sunscreen and secure eye protection before setting out.`}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT SIDE: INPUT CONTROLS & SYNC */}
          <div className="lg:col-span-4 space-y-6">
               {/* Calendar Integration syncing panel */}
            <div 
              id="calendar-sync-box" 
              onClick={(e) => handleStepClick(1, e)}
              className="nature-card p-6 relative overflow-hidden bg-white/80 border border-[#C2410C]/20 cursor-pointer hover:border-[#C2410C]/40 transition-[border-color] group"
              title="Click anywhere on this card and Nico Robin will guide your navigation plans!"
            >
              <div className="relative z-10 space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-[#DFD3C3] flex items-center justify-center text-[#C2410C]">
                    <CalendarIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">Step 1</span>
                      <span className="text-[9px] bg-[#C2410C]/10 text-[#C2410C] font-mono px-1 rounded hover:bg-[#C2410C]/20 transition-all font-black select-none group-hover:scale-105">🌸 Ask Robin</span>
                    </div>
                    <h2 className="font-bold text-sm text-[#1E1C1A]">Nakama Schedule Sync</h2>
                  </div>
                </div>

                {needsAuth ? (
                  <div className="space-y-4 pt-1">
                    <p className="text-xs text-[#5C6460] leading-relaxed font-medium">
                      Securely assemble your sailing plans! Synchronize your Google Calendar to lock in island destination meetings, travel times, and pirate coordinates.
                    </p>
                    <button
                      onClick={handleLogin}
                      className="w-full flex items-center justify-center space-x-2.5 py-3 border border-[#C2410C]/25 rounded-[18px] bg-[#C2410C] hover:bg-[#A83204] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                    >
                      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-4.5 w-4.5 bg-white p-0.5 rounded-full">
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                      </svg>
                      <span>Connect Nakama Calendar</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3.5 pt-1">
                    <div className="flex justify-between items-center bg-[#C2410C]/10 text-[#C2410C] p-3 rounded-2xl border border-[#C2410C]/20 text-xs shadow-inner">
                      <span className="flex items-center space-x-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#C2410C] animate-pulse"></span>
                        <span className="font-bold text-[11px] uppercase tracking-wide">Voyage Log Synced</span>
                      </span>
                      <button
                        onClick={() => handleFetchEvents(token || '')}
                        disabled={loadingEvents}
                        className="bg-white hover:bg-[#DFD3C3] p-1.5 rounded-lg text-[#1E1C1A] cursor-pointer border border-[#C2410C]/20 transition-all disabled:opacity-50 shadow-sm"
                        title="Re-chart voyage directories"
                      >
                        <RotateCw className={`h-3 w-3 ${loadingEvents ? 'animate-spin' : ''}`} />
                      </button>
                    </div>

                    <div className="text-xs border border-[#C2410C]/15 bg-white/50 rounded-2xl p-3 max-h-40 overflow-y-auto space-y-2">
                      <p className="font-bold text-[10px] text-[#D97706] uppercase tracking-wider">Scheduled Voyages & Island Calls ({events.length})</p>
                      {events.length === 0 ? (
                        <p className="text-[#5C6460] italic text-[11px]">No pirate events scheduled for the next 48 hours.</p>
                      ) : (
                        <ul className="space-y-2">
                          {events.map(ev => (
                            <li key={ev.id} className="border-b border-[#C2410C]/10 pb-2 last:border-none last:pb-0">
                              <p className="font-bold text-[#1E1C1A] truncate text-xs">{ev.title}</p>
                              <div className="flex items-center justify-between text-[10px] text-[#5C6460] mt-1 gap-2">
                                <span className="flex items-center space-x-1 font-mono">
                                  <Clock className="h-3 w-3 text-[#D97706]" />
                                  <span>{ev.formattedTime}</span>
                                </span>
                                <span className={ev.location ? 'text-[#C2410C] font-bold truncate max-w-[120px]' : 'italic text-[9px] text-[#D97706]'}>
                                  ⚓ {ev.location || 'At Sea / Secret Cove'}
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Photo Landmark Detection & Navigation Trigger */}
            <div 
              id="landmark-photo-explorer" 
              onClick={(e) => handleStepClick(3, e)}
              className="nature-card p-6 bg-white/80 border border-[#C2410C]/20 cursor-pointer hover:border-[#C2410C]/40 transition-[border-color] group"
              title="Click anywhere on this card and Usopp will zoom in with sniper calculations!"
            >
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-[#DFD3C3] flex items-center justify-center text-[#C2410C]">
                    <Camera className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">Step 3</span>
                      <span className="text-[9px] bg-[#C2410C]/10 text-[#C2410C] font-mono px-1 rounded hover:bg-[#C2410C]/20 transition-all font-black select-none group-hover:scale-105">🎯 Ask Usopp</span>
                    </div>
                    <h2 className="font-bold text-sm text-[#1E1C1A]">Sniper Telescope Geoguesser</h2>
                  </div>
                </div>

                <p className="text-xs text-[#5C6460] leading-relaxed font-medium">
                  Spied a mysterious island or tower? Feed the photograph to sniper Usopp's telescope goggles! Gemini Vision maps the exact coordinates and updates your Log Pose instantly!
                </p>

                {detectedLandmark && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-[#C2410C]/10 border border-[#C2410C]/20 rounded-2xl p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[9px] font-bold tracking-wider text-[#C2410C] uppercase">Identified Territory</p>
                        <h4 className="font-extrabold text-xs text-[#1E1C1A]">{detectedLandmark.landmarkName}</h4>
                        <p className="text-[10px] text-[#5C6460] font-bold">{detectedLandmark.city}, {detectedLandmark.country}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDetectedLandmark(null)}
                        className="text-[#D97706] hover:text-[#C2410C] font-semibold text-xs cursor-pointer"
                        title="Reset telescope map"
                      >
                        ✕
                      </button>
                    </div>

                    <p className="text-[11px] text-[#2C302E] leading-relaxed font-light border-t border-[#C2410C]/10 pt-2 italic">
                      &ldquo;{detectedLandmark.description}&rdquo;
                    </p>

                    <div className="bg-[#DFD3C3]/30 p-2.5 rounded-xl text-[10px] text-[#C2410C] leading-normal font-bold flex items-start space-x-1.5 shadow-sm border border-[#C2410C]/10">
                      <span className="shrink-0">🍖</span>
                      <span>{detectedLandmark.funTrivia}</span>
                    </div>
                  </motion.div>
                )}

                <div className="space-y-2">
                  <label
                    className={`border-2 border-dashed border-[#C2410C]/25 hover:border-[#C2410C]/50 cursor-pointer rounded-2xl p-4.5 flex flex-col items-center justify-center gap-2.5 bg-white/50 hover:bg-[#F6EDE2]/70 transition-all text-center relative ${
                      analyzingPhoto ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
                    }`}
                  >
                    <input
                      type="file"
                      accept="image/*"
                      disabled={analyzingPhoto}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    {analyzingPhoto ? (
                      <>
                        <RotateCw className="h-6 w-6 text-[#C2410C] animate-spin" />
                        <div className="space-y-0.5">
                          <span className="text-[11px] font-extrabold text-[#1E1C1A] block">Usopp Visual Analysis...</span>
                          <span className="text-[9px] text-[#5C6460] block font-mono font-bold">Matching tectonic elevations</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <Camera className="h-6 w-6 text-[#C2410C]" />
                        <div className="space-y-0.5">
                          <span className="text-[11px] font-bold text-[#1E1C1A] block">Airlift Photo to Telescope</span>
                          <span className="text-[9px] text-[#D97706] block font-mono font-bold">Accepts JPG / PNG up to 10MB</span>
                        </div>
                      </>
                    )}
                  </label>

                  {photoError && (
                    <p className="text-[10px] text-amber-900 text-center font-bold bg-amber-50 rounded-xl p-2.5 border border-amber-200">
                      ✕ {photoError}
                    </p>
                  )}
                </div>
              </div>
            </div>

          </div>

          {/* RIGHT SIDE: PRIMARY FORECAST & STYLING OUTCOMES */}
          <div className="lg:col-span-8 space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Step 2: Weather Preset coordinates controller */}
              <div 
                id="weather-location-selector" 
                onClick={(e) => handleStepClick(2, e)}
                className="nature-card p-6 bg-white/80 border border-[#C2410C]/20 cursor-pointer hover:border-[#C2410C]/40 transition-[border-color] group flex flex-col justify-between"
                title="Click anywhere on this card and Nami will calibrate the Log Pose coordinates!"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-[#DFD3C3] flex items-center justify-center text-[#C2410C]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#D97706]">Step 2</span>
                        <span className="text-[9px] bg-[#C2410C]/10 text-[#C2410C] font-mono px-1 rounded hover:bg-[#C2410C]/20 transition-all font-black select-none group-hover:scale-105">🧭 Ask Nami</span>
                      </div>
                      <h2 className="font-bold text-sm text-[#1E1C1A]">Log Pose Destination</h2>
                    </div>
                  </div>

                  {/* Location Autocomplete Search Feature */}
                  <div className="relative pt-0.5">
                    <label className="block text-[9.5px] font-bold text-[#D97706] uppercase tracking-wider mb-1">Direct Log Pose Search</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => handleLocationSearch(e.target.value)}
                        onFocus={() => { if (searchResults.length > 0) setShowResultsDropdown(true); }}
                        placeholder="Type Grand Line coords or real city..."
                        className="w-full bg-white/85 border border-[#C2410C]/20 rounded-xl pl-8 pr-8 py-2 text-xs focus:border-[#C2410C] focus:ring-1 focus:ring-[#C2410C] outline-none transition-all placeholder-[#D97706]/70 font-semibold"
                      />
                      <div className="absolute left-2.5 top-2.5 text-[#C2410C]">
                        <Search className="h-3.5 w-3.5" />
                      </div>
                      {searching ? (
                        <div className="absolute right-2.5 top-2.5">
                          <RotateCw className="h-3 w-3 text-[#C2410C] animate-spin" />
                        </div>
                      ) : searchQuery && (
                        <button
                          onClick={() => {
                            setSearchQuery('');
                            setSearchResults([]);
                            setShowResultsDropdown(false);
                          }}
                          className="absolute right-2.5 top-2.5 text-[#D97706] hover:text-[#C2410C] cursor-pointer"
                          title="Clear search"
                          type="button"
                        >
                          <span className="text-[10px] font-bold">✕</span>
                        </button>
                      )}
                    </div>

                    {/* Geocoder Results Dropdown Container */}
                    {showResultsDropdown && searchResults.length > 0 && (
                      <>
                        <div 
                          className="fixed inset-0 z-40 bg-transparent" 
                          onClick={() => setShowResultsDropdown(false)}
                        />
                        <div className="absolute z-50 left-0 right-0 mt-1 bg-white border border-[#C2410C]/20 rounded-2xl shadow-xl overflow-hidden max-h-48 overflow-y-auto divide-y divide-[#C2410C]/5">
                          {searchResults.map((res) => (
                            <button
                              key={res.id}
                              type="button"
                              onClick={() => selectSearchResult(res)}
                              className="w-full text-left px-3 py-2 text-xs hover:bg-[#F6EDE2] text-[#1E1C1A] transition-colors flex flex-col gap-0.5 cursor-pointer font-bold"
                            >
                              <span className="font-extrabold text-[#C2410C]">{res.name}</span>
                              <span className="text-[9.5px] text-[#5C6460]">
                                {res.admin1 ? `${res.admin1}, ` : ''}{res.country || ''} &bull; Lat: {res.latitude.toFixed(2)}°, Lon: {res.longitude.toFixed(2)}°
                              </span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {searchError && (
                      <p className="text-[9px] font-bold text-amber-700 mt-0.5">{searchError}</p>
                    )}
                  </div>

                  <div className="border-t border-[#C2410C]/15 pt-2.5">
                    <span className="text-[9.5px] font-bold text-[#D97706] uppercase tracking-wider block mb-1.5">Preset Grand Line Islands</span>
                    <div className="grid grid-cols-2 gap-1 bg-[#F6EDE2]/40 p-1.5 rounded-xl border border-[#C2410C]/10">
                      {LOCATIONS.map(pres => {
                        const IconComp = pres.icon;
                        const active = selectedPreset.name === pres.name;
                        return (
                          <button
                            key={pres.name}
                            type="button"
                            onClick={() => {
                              setSelectedPreset(pres);
                              setSearchQuery(''); // clear search on preset pick
                            }}
                            className={`flex items-center space-x-1 p-1 rounded border text-left cursor-pointer transition-all ${
                              active
                                ? 'bg-[#C2410C]/15 text-[#C2410C] border-[#C2410C]/35 font-extrabold'
                                : 'bg-white/75 text-[#5C6460] border-[#C2410C]/10 hover:bg-[#F6EDE2]'
                            }`}
                          >
                            <IconComp className="h-2.5 w-2.5 shrink-0 text-[#C2410C]" />
                            <span className="text-[8.5px] truncate font-bold">{pres.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[#C2410C]/15 pt-2.5">
                    <span className="text-[9px] font-bold text-[#D97706] uppercase tracking-wider block mb-1">Absolute Coordinates Log</span>
                    <div className="grid grid-cols-2 gap-1.5 mb-1.5">
                      <div>
                        <span className="text-[8px] text-[#5C6460] font-mono block font-bold">LATITUDE</span>
                        <input
                          type="text"
                          value={customLat}
                          onChange={(e) => setCustomLat(e.target.value)}
                          className="w-full bg-white/80 border border-[#C2410C]/20 rounded-lg px-2 py-1 text-[10px] font-mono text-[#1E1C1A] focus:border-[#C2410C]"
                        />
                      </div>
                      <div>
                        <span className="text-[8px] text-[#5C6460] font-mono block font-bold">LONGITUDE</span>
                        <input
                          type="text"
                          value={customLon}
                          onChange={(e) => setCustomLon(e.target.value)}
                          className="w-full bg-white/80 border border-[#C2410C]/20 rounded-lg px-2 py-1 text-[10px] font-mono text-[#1E1C1A] focus:border-[#C2410C]"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleCustomCoordSearch}
                      className="w-full bg-[#C2410C] hover:bg-[#A83204] text-white text-[11px] py-1.5 rounded-lg transition-all font-bold shadow-md cursor-pointer text-center"
                    >
                      Lock Pose Coordinates
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Climate stats details nature card */}
              <div 
                id="weather-details-card" 
                onClick={() => setShowWeatherDetailModal(true)}
                className="nature-card p-6 flex flex-col justify-between min-h-[280px] bg-white/85 border border-[#C2410C]/20 cursor-pointer hover:bg-gradient-to-br hover:from-white hover:to-orange-50/40 hover:border-[#C2410C]/40 hover:shadow-lg transition-all active:scale-[0.99] group relative overflow-hidden"
                title="Click to view full day details & weekly prognosis"
              >
                {/* Visual ripple background element */}
                <span className="absolute right-0 top-0 w-32 h-32 bg-orange-100/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500 pointer-events-none"></span>

                {weatherLoading ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-10">
                    <RotateCw className="h-6 w-6 text-[#C2410C] animate-spin" />
                    <p className="text-xs text-[#5C6460] mt-2 font-mono font-bold">Consulting Grand Line sea charts...</p>
                  </div>
                ) : weatherError ? (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-150 text-red-850 text-xs text-center my-auto">
                    <AlertTriangle className="h-5 w-5 mx-auto mb-2 text-red-650" />
                    <p className="font-bold">{weatherError}</p>
                    <button onClick={fetchWeather} className="mt-2 text-[#C2410C] font-extrabold underline cursor-pointer">Re-fire Clima-Tact</button>
                  </div>
                ) : weatherData ? (
                  <div className="space-y-6">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#D97706] block">Marine Log Pose Forecast</span>
                        <span className="text-[9px] font-extrabold text-[#C2410C] bg-orange-100/70 border border-orange-200/50 px-2 py-0.5 rounded-full select-none animate-pulse">
                          Click for Full Day Plan ⚡
                        </span>
                      </div>
                      <div className="flex items-start justify-between mt-2">
                        <div className="space-y-1">
                          <h2 className="text-6xl font-extrabold font-sans tracking-tight text-[#1E1C1A]">{weatherData.temp}°C</h2>
                          <p className="text-sm font-extrabold text-[#C2410C]">{weatherData.conditionText}</p>
                          <p className="text-xs text-[#5C6460] font-medium">Heat sensation around {weatherData.feelsLike}°C</p>
                        </div>
                        
                        <div className="w-16 h-16 flex items-center justify-center rounded-full bg-[#DFD3C3] text-[#C2410C]">
                          {weatherData.isRaining ? (
                            <CloudRain className="w-9 h-9 text-[#C2410C] animate-bounce" />
                          ) : (
                            <Sun className="w-9 h-9 text-[#D97706] animate-spin" />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3.5 pt-4 border-t border-[#C2410C]/15">
                      <div className="bg-[#F6EDE2] rounded-2xl p-3 border border-[#C2410C]/10 flex items-center space-x-2.5">
                        <Wind className="h-4 w-4 text-[#C2410C] shrink-0" />
                        <div>
                          <span className="block text-[8px] font-bold text-[#D97706] uppercase tracking-wider">Sea Winds</span>
                          <span className="block text-[11px] font-extrabold text-[#1E1C1A]">{weatherData.windSpeed} km/h</span>
                        </div>
                      </div>

                      <div className="bg-[#F6EDE2] rounded-2xl p-3 border border-[#C2410C]/10 flex items-center space-x-2.5">
                        <Sun className="h-4 w-4 text-[#D97706] shrink-0" />
                        <div>
                          <span className="block text-[8px] font-bold text-[#D97706] uppercase tracking-wider">UV Ray Risk</span>
                          <span className={`block text-[11px] font-extrabold ${weatherData.isHighUV ? 'text-[#C2410C]' : 'text-[#1E1C1A]'}`}>
                            {weatherData.uvIndex} ({weatherData.isHighUV ? 'High Danger' : 'Muted'})
                          </span>
                        </div>
                      </div>

                      <div className="bg-[#F6EDE2] rounded-2xl p-3 border border-[#C2410C]/10 flex items-center space-x-2.5">
                        <CloudRain className="h-4 w-4 text-[#C2410C] shrink-0" />
                        <div>
                          <span className="block text-[8px] font-bold text-[#D97706] uppercase tracking-wider">Rain Chance</span>
                          <span className="block text-[11px] font-extrabold text-[#1E1C1A]">{weatherData.rainProbability}%</span>
                        </div>
                      </div>

                      <div className="bg-[#F6EDE2] rounded-2xl p-3 border border-[#C2410C]/10 flex items-center space-x-2.5">
                        <Clock className="h-4 w-4 text-[#C2410C] shrink-0" />
                        <div>
                          <span className="block text-[8px] font-bold text-[#D97706] uppercase tracking-wider">Sea Humidity</span>
                          <span className="block text-[11px] font-extrabold text-[#1E1C1A]">{weatherData.humidity}% rH</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

            </div>

            {/* Smart Summary Desk: elegant charcoal paper block */}
            {analysis && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                id="smart-insights-summary"
                className="bg-[#2C302E] text-[#F8F7F2] p-6 rounded-2xl relative overflow-hidden shadow-md border-2 border-[#C2410C]"
              >
                <div className="absolute top-0 right-0 w-36 h-36 bg-[#C2410C]/10 rounded-full blur-2xl"></div>
                
                <div className="relative z-10 space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full status-dot bg-[#D97706] animate-ping"></span>
                    <h3 className="font-extrabold text-xs tracking-wider uppercase text-[#D97706]">Captain Luffy's Voyage Decree</h3>
                  </div>
                  <p className="text-sm font-sans underline-offset-4 leading-relaxed font-semibold text-[#DFD3C3]">
                    {analysis.commuteSummary}
                  </p>
                </div>
              </motion.div>
            )}

            {/* ROW 2: Nami's dress/outfit guide & Going Merry map tracker side-by-side! */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Protective Styling advisory card */}
              <div id="clothing-advisory-card" className="nature-card p-6 flex flex-col justify-between bg-white/80 border border-[#C2410C]/20">
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="flex items-center space-x-2">
                      <div className="p-1.5 bg-[#F6EDE2] text-[#C2410C] rounded-full">
                        <Shirt className="h-4.5 w-4.5" />
                      </div>
                      <h3 className="font-bold text-xs text-[#1E1C1A]">Nami's Clima-Tact Outfit Guide</h3>
                    </span>
                    <span className="text-[8.5px] bg-[#DFD3C3] text-[#C2410C] px-1.5 py-0.5 rounded-full font-mono font-extrabold select-none">Straw Hat Coach</span>
                  </div>

                  {!analysis ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                      <Sparkles className="h-4 w-4 text-[#C2410C] animate-pulse mb-1.5" />
                      {analyzingCommute ? (
                        <p className="text-xs text-[#5C6460] font-semibold">Gemini is sketching clothes fit for a pirate journey...</p>
                      ) : (
                        <p className="text-[11px] text-[#5C6460] font-semibold max-w-[200px] mx-auto leading-relaxed">Provide your destination using the Log Pose to lock style guide.</p>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <div>
                        <p className="text-[8.5px] font-bold uppercase tracking-wider text-[#D97706] mb-1 font-mono">Suggested Crew Gear</p>
                        <p className="text-[11.5px] font-bold leading-relaxed italic serif text-[#1E1C1A] bg-[#F6EDE2] p-2.5 rounded-xl border border-[#C2410C]/15">
                          &ldquo; {analysis.clothingSuggestion.outfit} &rdquo;
                        </p>
                      </div>

                      <div>
                        <p className="text-[8.5px] font-bold uppercase tracking-wider text-[#D97706] mb-1.5 font-mono">Voyage Duffel Bag Checklist</p>
                        <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                          {[
                            ...analysis.clothingSuggestion.layers,
                            ...analysis.clothingSuggestion.accessories
                          ].map((item, idx) => {
                            const isChecked = checkedItems.includes(item);
                            return (
                              <button
                                key={idx}
                                onClick={() => toggleCheckItem(item)}
                                className={`flex items-center space-x-1.5 text-left p-1.5 rounded-lg border transition-all text-xs cursor-pointer ${
                                  isChecked 
                                    ? 'bg-[#F6EDE2] text-[#5C6460]/70 border-[#C2410C]/10 line-through' 
                                    : 'bg-white text-[#1E1C1A] border-[#C2410C]/20 hover:border-[#C2410C]/40 font-bold'
                                }`}
                              >
                                <span className={`h-4 w-4 rounded-md flex items-center justify-center border shrink-0 ${
                                  isChecked ? 'bg-[#C2410C] border-[#C2410C] text-white' : 'border-[#C2410C]/30 bg-white'
                                }`}>
                                  {isChecked && <Check className="h-2.5 w-2.5" />}
                                </span>
                                <span className="truncate text-[10px] font-bold">{item}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {weatherData && (
                  <button
                    onClick={analyzeCommuteWithGemini}
                    disabled={analyzingCommute}
                    className="w-full mt-4 bg-[#C2410C] hover:bg-[#A83204] text-white text-[11px] py-2 px-3 rounded-lg transition-all font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 shadow-md"
                  >
                    <Sparkles className="h-3 w-3 text-white/90" />
                    <span>{analyzingCommute ? 'Rethinking attire guides...' : 'Re-optimize Gear'}</span>
                  </button>
                )}
              </div>

              {/* Google Earth Integration Satellite View */}
              <div id="google-earth-satellite-view" className="nature-card p-6 bg-white/80 border border-[#C2410C]/20 flex flex-col justify-between">
                <div className="space-y-3 h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[#C2410C]/15">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-[#DFD3C3] flex items-center justify-center text-[#C2410C]">
                        <Globe className="h-4 w-4" />
                      </div>
                      <div>
                        <span className="text-[8px] font-bold uppercase tracking-wider text-[#D97706] block">Going Merry Telescope</span>
                        <h3 className="font-bold text-xs text-[#1E1C1A] line-clamp-1">Google Earth Space Tracker</h3>
                      </div>
                    </div>
                    
                    <span className="text-[7.5px] bg-[#C2410C]/10 text-[#C2410C] font-mono py-0.5 px-2 rounded-full font-extrabold select-none whitespace-nowrap shrink-0">
                      🛰️ live
                    </span>
                  </div>

                  <div className="relative w-full h-[120px] rounded-xl overflow-hidden border border-[#C2410C]/20 shadow-inner bg-[#DFD3C3]/30">
                    <iframe
                      key={`${
                        selectedPreset.lat !== null && selectedPreset.lat !== undefined
                          ? selectedPreset.lat
                          : customLat || '37.7749'
                      }-${
                        selectedPreset.lon !== null && selectedPreset.lon !== undefined
                          ? selectedPreset.lon
                          : customLon || '-122.4194'
                      }-${zoomLevel}`}
                      title="Google Earth Embedded Satellite Map"
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      loading="lazy"
                      allowFullScreen
                      referrerPolicy="no-referrer"
                      src={`https://maps.google.com/maps?q=${
                        selectedPreset.lat !== null && selectedPreset.lat !== undefined
                          ? selectedPreset.lat
                          : customLat || '37.7749'
                      },${
                        selectedPreset.lon !== null && selectedPreset.lon !== undefined
                          ? selectedPreset.lon
                          : customLon || '-122.4194'
                      }&t=k&z=${zoomLevel}&output=embed`}
                    />
                  </div>

                  {/* Telescope Spotting Zoom Magnifier Slider */}
                  <div id="telescope-magnification-slider" className="bg-[#F6EDE2] border border-[#C2410C]/15 rounded-xl p-2 flex flex-col sm:flex-row items-center justify-between gap-1.5 shadow-inner">
                    <div className="flex items-center space-x-1.5 self-start sm:self-center">
                      <span className="text-base select-none">🔭</span>
                      <div>
                        <span className="block text-[7.5px] font-extrabold text-[#D97706] uppercase tracking-wider font-mono leading-none">Focus zoom</span>
                        <span className="text-[10.5px] font-black text-[#1E1C1A]">{zoomLevel}x</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-1.5 w-full sm:w-36">
                      <span className="text-[8px] font-bold text-[#5C6460] font-mono shrink-0 select-none">1x</span>
                      <input
                        id="satellite-zoom-slider"
                        type="range"
                        min="1"
                        max="21"
                        step="1"
                        value={zoomLevel}
                        onChange={(e) => setZoomLevel(parseInt(e.target.value))}
                        className="w-full accent-[#C2410C] h-1.5 bg-[#DFD3C3] rounded-lg cursor-pointer outline-none"
                      />
                      <span className="text-[8px] font-bold text-[#5C6460] font-mono shrink-0 select-none">21x</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[9px] text-[#5C6460] font-bold gap-1 pt-0.5">
                    <span>Elevation ~1.5km</span>
                    <span className="font-mono bg-[#F6EDE2] px-1.5 py-0.5 rounded border border-[#C2410C]/10 font-bold text-[#C2410C]">
                      Coords: {
                        (selectedPreset.lat !== null && selectedPreset.lat !== undefined ? selectedPreset.lat : parseFloat(customLat || '37.7749')).toFixed(2)
                      }°, {
                        (selectedPreset.lon !== null && selectedPreset.lon !== undefined ? selectedPreset.lon : parseFloat(customLon || '-122.4194')).toFixed(2)
                      }°
                    </span>
                  </div>
                </div>
              </div>

            </div>



          </div>

        </div>

      </main>

      <footer className="border-t border-[#C2410C]/15 bg-white/40 py-8 mt-16 text-center text-[10px] uppercase font-bold tracking-[0.2em] text-[#C2410C]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© 2026 Straw Hat Weather Pose & Navigation Log. Nakama Power secured.</p>
          <div className="flex items-center space-x-2 text-[#C2410C] font-semibold">
            <Shield className="h-3.5 w-3.5" />
            <span>Google Workspace Safe Sync</span>
          </div>
        </div>
      </footer>

      {/* Marine Weather Log Pose Details Modal */}
      <AnimatePresence>
        {showWeatherDetailModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-stone-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6"
            onClick={() => setShowWeatherDetailModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-[#FFFBF5] rounded-[32px] border-2 border-[#C2410C]/35 w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#E55B13] p-6 text-white flex justify-between items-center relative overflow-hidden">
                <span className="absolute -right-4 -top-6 text-9xl text-white/5 font-extrabold select-none pointer-events-none">POSE</span>
                <div className="flex items-center space-x-3 relative z-10">
                  <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center shadow-inner border border-white/10 text-xl font-bold">
                    🗺️
                  </div>
                  <div>
                    <h3 className="font-sans font-extrabold text-sm tracking-wider uppercase leading-none">Grand Line Weather Atlas</h3>
                    <p className="text-[10px] text-orange-100 font-bold tracking-tight mt-1">
                      Target Coordinates: {weatherData?.locationName || 'Pirate Territory'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowWeatherDetailModal(false)}
                  className="bg-white/10 hover:bg-white/20 p-2 rounded-full text-white cursor-pointer transition-colors relative z-10 shadow-sm"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 md:p-8 overflow-y-auto space-y-6 flex-1">
                {weatherData ? (
                  <>
                    {/* Top Row: Current Conditions Overview */}
                    <div className="bg-[#F6EDE2] rounded-3xl p-6 border border-[#C2410C]/15 relative overflow-hidden">
                      <div className="absolute right-6 top-6 opacity-10 font-bold text-5xl">⚓</div>
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        <div className="md:col-span-5 space-y-2">
                          <span className="text-[10px] font-extrabold text-[#D97706] tracking-wider uppercase bg-white/60 px-2.5 py-0.5 rounded-full border border-orange-200/50">
                            Current Atmosphere
                          </span>
                          <h1 className="text-5xl font-extrabold text-[#1E1C1A] tracking-tighter mt-1">
                            {weatherData.temp}°C
                          </h1>
                          <p className="text-sm font-extrabold text-[#C2410C] flex items-center">
                            <span className="mr-1.5 font-bold text-base">👒</span>
                            {weatherData.conditionText}
                          </p>
                          <p className="text-xs text-[#5C6460] font-semibold">
                            Sinks down to a feels-like temperature around {weatherData.feelsLike}°C
                          </p>
                        </div>

                        {/* Mid detailed metrics columns */}
                        <div className="md:col-span-7 grid grid-cols-2 gap-3.5">
                          <div className="bg-white/70 rounded-2xl p-3 border border-[#C2410C]/10">
                            <span className="block text-[8px] font-bold text-[#D97706] uppercase tracking-wider">Typhoon Wind Gusts</span>
                            <span className="font-extrabold text-[#1E1C1A] text-xs block mt-0.5">{weatherData.windSpeed} km/h</span>
                          </div>
                          <div className="bg-white/70 rounded-2xl p-3 border border-[#C2410C]/10">
                            <span className="block text-[8px] font-bold text-[#D97706] uppercase tracking-wider">Haki UV Strength</span>
                            <span className="font-extrabold text-[#1E1C1A] text-xs block mt-0.5">{weatherData.uvIndex} index</span>
                          </div>
                          <div className="bg-white/70 rounded-2xl p-3 border border-[#C2410C]/10">
                            <span className="block text-[8px] font-bold text-[#D97706] uppercase tracking-wider">Precipitation Chance</span>
                            <span className="font-extrabold text-[#1E1C1A] text-xs block mt-0.5">{weatherData.rainProbability}% Probability</span>
                          </div>
                          <div className="bg-white/70 rounded-2xl p-3 border border-[#C2410C]/10">
                            <span className="block text-[8px] font-bold text-[#D97706] uppercase tracking-wider">Atmospheric Humidity</span>
                            <span className="font-extrabold text-[#1E1C1A] text-xs block mt-0.5">{weatherData.humidity}% rH</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Hourly Timeline - Horizontally Scrollable (24h) */}
                    <div>
                      <div className="flex items-center space-x-2 mb-3.5">
                        <span className="text-base select-none">⏰</span>
                        <h4 className="font-extrabold text-xs text-[#1E1C1A] uppercase tracking-wider">
                          24-Hour Ship's Log Timeline
                        </h4>
                      </div>

                      {weatherData.hourly && weatherData.hourly.length > 0 ? (
                        <div className="flex space-x-3.5 overflow-x-auto pb-4.5 scrollbar-thin scrollbar-thumb-orange-200">
                          {weatherData.hourly.map((hr, idx) => {
                            const isRain = hr.rainProbability > 30 || hr.weatherCode >= 51;
                            return (
                              <div
                                key={idx}
                                className="bg-white rounded-3xl p-4.5 border border-[#C2410C]/15 flex flex-col items-center space-y-2.5 min-w-[105px] shrink-0 text-center shadow-sm relative overflow-hidden"
                              >
                                <span className="text-[10px] font-extrabold text-[#5C6460] block uppercase font-mono tracking-tight">{hr.time}</span>
                                
                                <div className="text-2xl py-1.5 animate-pulse">
                                  {isRain ? '🌧️' : hr.temp >= 25 ? '☀️' : '⛅'}
                                </div>
                                
                                <span className="text-sm font-extrabold text-[#1E1C1A] block font-mono">{hr.temp}°C</span>
                                
                                <div className="space-y-0.5">
                                  <span className="text-[9px] font-bold text-[#C2410C] block leading-none truncate max-w-[85px]" title={hr.conditionText}>
                                    {hr.conditionText}
                                  </span>
                                  <span className="text-[8px] text-[#5C6460] block font-mono">
                                    💧 {hr.rainProbability}% rP
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-6 bg-white border border-[#C2410C]/10 rounded-2xl text-center">
                          <p className="text-xs text-[#5C6460]">Chronological log poses were not populated. Direct weather re-fire Clima-Tact of Nami should update it.</p>
                        </div>
                      )}
                    </div>

                    {/* 7-Day Sea Voyage Prognosis Grid */}
                    <div>
                      <div className="flex items-center space-x-2 mb-3.5">
                        <span className="text-base select-none">🗺️</span>
                        <h4 className="font-extrabold text-xs text-[#1E1C1A] uppercase tracking-wider">
                          7-Day Sea Voyage Log Pose Prognosis
                        </h4>
                      </div>

                      {weatherData.daily && weatherData.daily.length > 0 ? (
                        <div className="bg-white border border-[#C2410C]/15 rounded-3xl shadow-sm overflow-hidden divide-y divide-[#C2410C]/10">
                          {weatherData.daily.map((day, idx) => {
                            const isR = day.weatherCode >= 51;
                            return (
                              <div
                                key={idx}
                                className="p-4.5 flex items-center justify-between hover:bg-orange-50/15 transition-colors gap-4"
                              >
                                <div className="w-24 shrink-0">
                                  <span className="text-xs font-extrabold text-[#1E1C1A] block">{day.date}</span>
                                  <span className="text-[8px] text-[#5C6460] font-mono block mt-0.5">
                                    Day {idx + 1}
                                  </span>
                                </div>

                                <div className="flex items-center space-x-2.5 max-w-[200px] flex-1">
                                  <span className="text-xl shrink-0">{isR ? '🌧️' : day.tempMax >= 25 ? '☀️' : '⛅'}</span>
                                  <span className="text-xs font-bold text-[#1E1C1A] truncate">{day.conditionText}</span>
                                </div>

                                <div className="flex items-center space-x-4">
                                  <div className="text-right">
                                    <span className="text-xs font-extrabold text-[#C2410C] block">H: {day.tempMax}°C</span>
                                    <span className="text-[10px] font-bold text-gray-400 block">L: {day.tempMin}°C</span>
                                  </div>
                                  <div className="text-center w-14 bg-orange-100/40 border border-orange-200/50 rounded-xl py-1">
                                    <span className="text-[7.5px] font-mono text-[#D97706] uppercase block font-extrabold leading-none">UV Index</span>
                                    <span className="text-xs font-extrabold text-[#1E1C1A] block mt-0.5">{day.uvIndexMax}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-6 bg-white border border-[#C2410C]/10 rounded-2xl text-center">
                          <p className="text-xs text-[#5C6460]">Prognosis pose limits exceeded.</p>
                        </div>
                      )}
                    </div>

                    {/* Ship Captain's Log note */}
                    <div className="bg-[#DFD3C3]/30 rounded-2xl p-4.5 border border-[#C2410C]/10 flex gap-3 text-xs leading-relaxed text-[#1E1C1A]">
                      <span className="text-2xl shrink-0">🍖</span>
                      <div>
                        <strong className="block text-[#C2410C] text-[10px] uppercase font-mono tracking-wider font-extrabold">Straw Hat Captain's Assessment:</strong>
                        <p className="mt-1 font-bold text-[#1E1C1A] italic">
                          {weatherData.isRaining 
                            ? "“Yuck, water is coming from the skies! Put on Nami's raincoat! Don't let my straw hat get soaked! Let's get to shelter where cooking fires are burning!”"
                            : "“The sun is cooking like a prime cut of meat! Shishishi! The ocean wind is super refreshing! Ready the sails, nakama! Grand Line awaits!”"}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-10 space-y-2">
                    <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto" />
                    <p className="text-xs text-[#5C6460] font-bold">Please click 'Re-fire Clima-Tact' or search for island coordinates to capture your initial weather charts first!</p>
                  </div>
                )}
              </div>

              {/* Close footer */}
              <div className="p-4 bg-[#F6EDE2] border-t border-[#C2410C]/15 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowWeatherDetailModal(false)}
                  className="px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white bg-[#C2410C] hover:bg-[#A83204] rounded-full shadow-md transition-colors cursor-pointer"
                >
                  Close Sea Chart
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Luffy Companion Figure */}
      <InteractiveLuffy stepTrigger={luffyStepTrigger} />

      {/* Floating Chat Bot Companion Widget */}
      <div id="aura-companion-chatbot" className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              transition={{ type: 'spring', damping: 20 }}
              className="w-[90vw] sm:w-[390px] h-[525px] bg-[#F8F7F2] border border-[#C2410C]/35 rounded-[28px] shadow-2xl overflow-hidden flex flex-col mb-4"
            >
              {/* Header with Persona Toggling */}
              <div className="px-5 py-4 text-white flex items-center justify-between shadow-sm transition-all duration-300 bg-gradient-to-r from-[#C2410C] via-[#EA580C] to-[#F97316] border-b border-amber-800">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="h-9 w-9 rounded-full bg-white/20 flex items-center justify-center border border-white/10 shadow-inner">
                      <span className="text-sm select-none">☠️</span>
                    </div>
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-amber-400 border-2 border-[#C2410C] animate-pulse"></span>
                  </div>
                  <div>
                    <h3 className="font-bold text-xs leading-none tracking-medium text-white uppercase font-sans">
                      Straw Hat Crew Bot
                    </h3>
                    <span className="text-[10px] text-[#DFD3C3]/90 mt-1 block font-bold">
                      Luffy & Nami Coaching
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsChatOpen(false)}
                    className="p-1 rounded-full hover:bg-white/15 text-white hover:text-amber-100 transition-colors cursor-pointer"
                    title="Minimize"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {chatMessages.map((msg, index) => {
                  const isUser = msg.sender === 'user';
                  const isSystem = msg.text.includes('[SYSTEM]');
                  return (
                    <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-[20px] px-4 py-2.5 shadow-sm text-xs ${
                        isUser
                          ? 'bg-[#879483] text-white rounded-tr-none shadow-sm'
                          : isSystem
                            ? 'bg-[#E3DCD2]/50 text-[#3A413C] border border-[#879483]/15 rounded-tl-none font-sans font-light'
                            : chatPersona === 'onepiece'
                              ? 'bg-amber-50 text-[#3A413C] border border-amber-200 rounded-tl-none font-sans'
                              : 'bg-white text-[#3A413C] border border-[#879483]/10 rounded-tl-none'
                      }`}>
                        {isUser ? (
                          <p className="leading-relaxed font-sans">{msg.text}</p>
                        ) : (
                          <div className="space-y-1">
                            {renderMessageText(msg.text)}
                          </div>
                        )}
                        <span className={`block text-[8px] mt-1 text-right font-mono ${isUser ? 'text-[#E3DCD2]/70' : 'text-[#7A827D]/65'}`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-[#C2410C]/25 text-xs rounded-[20px] rounded-tl-none px-4 py-3 shadow-sm text-[#5C6460] flex items-center space-x-2">
                      <RotateCw className="h-3.5 w-3.5 animate-spin text-[#C2410C]" />
                      <span className="font-extrabold animate-pulse text-[11px]">
                        Straw Hat crew is planning voyage...
                      </span>
                    </div>
                  </div>
                )}

                {chatError && (
                  <p className="text-[10px] text-amber-800 text-center font-semibold bg-amber-50 rounded-xl p-2 border border-amber-200">
                    ✕ {chatError}
                  </p>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Suggestions Chips Area */}
              <div className="px-5 py-2.5 bg-white/40 border-t border-[#C2410C]/5 flex flex-wrap gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSendChatMessage("Nami, what is the Grand Line equivalent of today's weather?")}
                  className="text-[9px] font-bold bg-amber-50 hover:bg-amber-100/50 border border-amber-300 text-amber-800 px-2.5 py-1 rounded-full cursor-pointer transition-all"
                >
                  🍊 Grand Line Weather
                </button>
                <button
                  type="button"
                  onClick={() => handleSendChatMessage("Luffy, can we outrun these commute delays to find food?")}
                  className="text-[9px] font-bold bg-amber-50 hover:bg-amber-100/50 border border-amber-300 text-amber-800 px-2.5 py-1 rounded-full cursor-pointer transition-all"
                >
                  🍖 Ask Luffy about Delays
                </button>
                <button
                  type="button"
                  onClick={() => handleSendChatMessage("How should a Straw Hat pirate dress for today's temperature?")}
                  className="text-[9px] font-bold bg-amber-50 hover:bg-amber-100/50 border border-amber-300 text-amber-800 px-2.5 py-1 rounded-full cursor-pointer transition-all"
                >
                  👒 Straw Hat Outfits
                </button>
              </div>

              {/* Input Form Footer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChatMessage();
                }}
                className="p-3 bg-white border-t border-[#C2410C]/15 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  disabled={chatLoading}
                  placeholder="Ask Nami & Luffy about physical coordinates..."
                  className="flex-1 bg-[#F8F7F2] border border-[#C2410C]/20 rounded-full px-4 py-2 text-xs focus:border-[#C2410C] focus:ring-1 focus:ring-[#C2410C] outline-none disabled:opacity-50 transition-all font-bold text-[#1E1C1A]"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatMessage.trim()}
                  className="h-8 w-8 rounded-full disabled:opacity-40 text-white flex items-center justify-center shadow-md transition-all cursor-pointer grow-0 shrink-0 bg-[#C2410C] hover:bg-[#A83204]"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Bubble Toggle Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="h-14 w-14 rounded-full bg-gradient-to-tr from-[#C2410C] to-[#EA580C] hover:shadow-2xl text-white flex items-center justify-center cursor-pointer shadow-xl relative group border border-white/10"
          title="Toggle companion chat"
        >
          <AnimatePresence mode="wait">
            {isChatOpen ? (
              <motion.div
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X className="h-6 w-6" />
              </motion.div>
            ) : (
              <motion.div
                key="open"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <MessageSquare className="h-6 w-6" />
              </motion.div>
            )}
          </AnimatePresence>
          {/* Unread Alert Dot indicator */}
          {!isChatOpen && (
            <span className="absolute top-0 right-0 h-3.5 w-3.5 bg-[#C2410C] rounded-full border-2 border-[#F8F7F2] animate-[#C2410C] animate-bounce"></span>
          )}
        </motion.button>
      </div>

    </div>
  );
}
