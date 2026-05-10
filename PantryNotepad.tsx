import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, ChevronLeft, ChevronRight, Calendar, Loader2, LogOut, Info, Sparkles } from 'lucide-react';

interface GoogleCalendarProps {
  periodStartDate: string;
  cycleLength: number;
}

interface WeeklyNote {
  id: string;
  text: string;
}

type WeeklyEventsState = { [dateStr: string]: WeeklyNote[] };

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

// Google Integration Keys
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''; 
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY || '';

// Phase dictionary with tailored contrast styling
const getPhaseInfo = (day: number) => {
  if (day >= 1 && day <= 10) {
    return {
      name: 'Follicular',
      phaseId: 'follicular',
      emoji: '',
      colBgClass: 'bg-emerald-50/50',
      textClass: 'text-emerald-700',
      bgClass: 'bg-emerald-50/75',
      borderClass: 'border-emerald-100',
      tagline: 'High energy & structural planning',
    };
  }
  if (day >= 11 && day <= 15) {
    return {
      name: 'Ovulation',
      phaseId: 'ovulation',
      emoji: '',
      colBgClass: 'bg-amber-50/50',
      textClass: 'text-amber-700',
      bgClass: 'bg-amber-50/75',
      borderClass: 'border-amber-200/50',
      tagline: 'Peak confidence & communication',
    };
  }
  if (day >= 16 && day <= 19) {
    return {
      name: 'Reset',
      phaseId: 'reset',
      emoji: '',
      colBgClass: 'bg-blue-50/50',
      textClass: 'text-blue-700',
      bgClass: 'bg-blue-50/75',
      borderClass: 'border-blue-100',
      tagline: 'Gentle recovery & wind down',
    };
  }
  return {
    name: 'Luteal',
    phaseId: 'luteal',
    emoji: '',
    colBgClass: 'bg-rose-50/50',
    textClass: 'text-rose-700',
    bgClass: 'bg-rose-50/75',
    borderClass: 'border-rose-100',
    tagline: 'Deep focus, nesting & cozy meals',
  };
};

export function GoogleCalendar({ periodStartDate, cycleLength }: GoogleCalendarProps) {
  // Offline Local Plans
  const [weeklyEvents, setWeeklyEvents] = useState<WeeklyEventsState>(() => {
    try {
      const saved = localStorage.getItem('hormone_weekly_meals');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [activeInputDate, setActiveInputDate] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [weekOffset, setWeekOffset] = useState(0);

  // Google Scripts States
  const [gapiInited, setGapiInited] = useState(false);
  const [gisLoaded, setGisLoaded] = useState(false);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [googleEvents, setGoogleEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tokenClientRef = useRef<any>(null);

  useEffect(() => {
    localStorage.setItem('hormone_weekly_meals', JSON.stringify(weeklyEvents));
  }, [weeklyEvents]);

  // Load Google Scripts and Pinterest
  useEffect(() => {
    let gapiScript = document.getElementById('gapi-script') as HTMLScriptElement;
    let gisScript = document.getElementById('gis-script') as HTMLScriptElement;
    let pinScript = document.getElementById('pinterest-script') as HTMLScriptElement;

    const initGapi = () => {
      window.gapi.load('client', async () => {
        try {
          await window.gapi.client.init({
            apiKey: API_KEY,
            discoveryDocs: ["https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest"],
          });
          setGapiInited(true);
        } catch (err) {
          console.error("GAPI initialization failed:", err);
          setError("GAPI client could not be initialized");
        }
      });
    };

    if (!gapiScript) {
      gapiScript = document.createElement('script');
      gapiScript.id = 'gapi-script';
      gapiScript.src = 'https://apis.google.com/js/api.js';
      gapiScript.async = true;
      gapiScript.defer = true;
      gapiScript.onload = initGapi;
      document.body.appendChild(gapiScript);
    } else if (window.gapi) {
      initGapi();
    }

    const initGis = () => {
      setGisLoaded(true);
    };

    if (!gisScript) {
      gisScript = document.createElement('script');
      gisScript.id = 'gis-script';
      gisScript.src = 'https://accounts.google.com/gsi/client';
      gisScript.async = true;
      gisScript.defer = true;
      gisScript.onload = initGis;
      document.body.appendChild(gisScript);
    } else if (window.google?.accounts?.oauth2) {
      initGis();
    }

    if (!pinScript) {
      pinScript = document.createElement('script');
      pinScript.id = 'pinterest-script';
      pinScript.src = 'https://assets.pinterest.com/js/pinit.js';
      pinScript.async = true;
      pinScript.defer = true;
      document.body.appendChild(pinScript);
    } else {
      // Re-run pinterest parse if script already loaded
      if ((window as any).PinUtils?.build) {
        (window as any).PinUtils.build();
      }
    }

    // Restore login session if saved
    const cachedToken = sessionStorage.getItem('google_cal_token');
    if (cachedToken) {
      setAccessToken(cachedToken);
      setIsAuthenticated(true);
    }
  }, []);

  // Format Date key
  const formatDateISO = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = formatDateISO(new Date());

  // Generate Mon to Sun Dates of weekly range
  const getMonToSunDates = (offset: number) => {
    const dates = [];
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + offset * 7);
    
    const day = targetDate.getDay();
    const diffToMonday = targetDate.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(targetDate);
    monday.setDate(diffToMonday);
    monday.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const activeDate = new Date(monday);
      activeDate.setDate(monday.getDate() + i);
      dates.push(activeDate);
    }
    return dates;
  };

  const currentWeekDays = getMonToSunDates(weekOffset);

  // Fetch from Calendar API
  const fetchCalendarEvents = async (token: string, dates: Date[]) => {
    if (!token || !gapiInited || !window.gapi?.client) return;
    setIsLoading(true);
    setError(null);
    try {
      window.gapi.client.setToken({ access_token: token });
      
      const timeMin = dates[0].toISOString();
      const timeMax = new Date(dates[dates.length - 1].getTime() + 24 * 60 * 60 * 1000 - 1).toISOString();

      const response = await window.gapi.client.calendar.events.list({
        calendarId: 'primary',
        timeMin: timeMin,
        timeMax: timeMax,
        singleEvents: true,
        orderBy: 'startTime',
      });

      if (response?.result?.items) {
        setGoogleEvents(response.result.items);
      } else {
        setGoogleEvents([]);
      }
    } catch (err: any) {
      console.error('Error fetching calendar events:', err);
      if (err.status === 401) {
        setAccessToken(null);
        setIsAuthenticated(false);
        sessionStorage.removeItem('google_cal_token');
        setError('Google Calendar session expired. Please connect again.');
      } else {
        setError('Access denied or mismatch. Did you add redirect links to your Cloud Console?');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Automatically fetch calendar events when scripts/tokens/week range changes
  useEffect(() => {
    if (isAuthenticated && accessToken && gapiInited) {
      fetchCalendarEvents(accessToken, currentWeekDays);
    }
  }, [accessToken, gapiInited, weekOffset, isAuthenticated]);

  const handleConnect = () => {
    if (!gisLoaded || !window.google?.accounts?.oauth2) {
      setError('Google Identity Service is loading, please try dynamically in 2 seconds.');
      return;
    }
    setAuthLoading(true);
    setError(null);

    try {
      tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/calendar.readonly',
        callback: (resp: any) => {
          setAuthLoading(false);
          if (resp.error) {
            setError(`Authentication failed: ${resp.error_description || resp.error}`);
            return;
          }
          setAccessToken(resp.access_token);
          setIsAuthenticated(true);
          sessionStorage.setItem('google_cal_token', resp.access_token);
        },
      });

      tokenClientRef.current.requestAccessToken({ prompt: 'consent' });
    } catch (e: any) {
      setAuthLoading(false);
      setError(`Auth attempt error: ${e.message || e}`);
    }
  };

  const handleDisconnect = () => {
    setAccessToken(null);
    setIsAuthenticated(false);
    setGoogleEvents([]);
    sessionStorage.removeItem('google_cal_token');
  };

  const handleAddEvent = (dateStr: string) => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      setActiveInputDate(null);
      return;
    }
    const newNote: WeeklyNote = {
      id: Math.random().toString(36).substring(2, 9),
      text: trimmed,
    };
    setWeeklyEvents((prev) => ({
      ...prev,
      [dateStr]: [...(prev[dateStr] || []), newNote],
    }));
    setInputText('');
    setActiveInputDate(null);
  };

  const handleRemoveEvent = (dateStr: string, eventId: string) => {
    setWeeklyEvents((prev) => ({
      ...prev,
      [dateStr]: (prev[dateStr] || []).filter((e) => e.id !== eventId),
    }));
  };

  // Convert time to elegant HH:MM format if applicable
  const getEventTime = (e: any) => {
    if (!e.start?.dateTime) return '';
    try {
      const dt = new Date(e.start.dateTime);
      return dt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="w-full bg-brand-card shadow-sm border border-brand-border rounded-md overflow-hidden flex flex-col hover:border-brand-dim transition-colors relative">
      {/* Auth overlay logic embedded closely as asked, integrated smoothly */}
      {!isAuthenticated && (
        <div className="absolute inset-0 z-50 bg-brand-card/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-[14px] uppercase tracking-[0.2em] text-brand-dim mb-4 font-medium m-0">Google Calendar</h2>
          <p className="text-[13px] text-brand-dim max-w-md mb-6 leading-relaxed">
            Connect your primary Google Calendar to seamlessly view your daily events alongside your hormonal phases.
          </p>
          <button
            onClick={handleConnect}
            disabled={authLoading}
            className="bg-brand-accent-primary hover:bg-brand-accent-secondary text-white px-5 py-2.5 rounded text-[13px] font-medium transition-colors cursor-pointer flex items-center gap-2"
          >
            {authLoading ? (
              <><Loader2 size={16} className="animate-spin" /> Authorizing...</>
            ) : (
              'Connect Google Calendar'
            )}
          </button>
          
          <button
             onClick={() => setIsAuthenticated(true)} /* User can skip */
             className="text-[12px] text-brand-dim/60 mt-4 underline hover:text-brand-dim transition-colors"
          >
             Continue without calendar
          </button>
        </div>
      )}

      {/* Top Navigation Bar */}
      <div className="flex justify-between items-center px-5 py-4 border-b border-brand-border relative z-10">
        <h3 className="text-[10px] uppercase tracking-[0.2em] text-brand-dim font-medium m-0 flex items-center gap-3">
          Google Calendar
          {isLoading && <Loader2 size={12} className="animate-spin text-brand-dim" />}
        </h3>
        
        <div className="flex items-center gap-2">
          {error && <span className="text-[11px] text-red-500 mr-2">{error}</span>}
          {isAuthenticated && accessToken && (
            <button
               onClick={handleDisconnect}
               className="bg-transparent text-brand-dim/60 hover:text-red-500 px-3 py-1 rounded text-[11px] uppercase tracking-wider font-medium cursor-pointer transition-colors"
               title="Disconnect Calendar"
            >
               Disconnect
            </button>
          )}

          <button
            onClick={() => setWeekOffset(prev => prev - 1)}
            className="bg-[#f5f5f7] hover:bg-[#e8e8ed] px-4 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer"
          >
            ← Prev
          </button>
          <button
            onClick={() => setWeekOffset(0)}
            className="bg-[#f5f5f7] hover:bg-[#e8e8ed] px-4 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer"
          >
            Today
          </button>
          <button
            onClick={() => setWeekOffset(prev => prev + 1)}
            className="bg-[#f5f5f7] hover:bg-[#e8e8ed] px-4 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Main View Split */}
      <div className="flex relative z-10 w-full h-[250px] mb-2">
        {/* Calendar Side */}
        <div className="flex w-full relative h-[250px] overflow-hidden">
          {currentWeekDays.map((day, idx) => {
            const dateStr = formatDateISO(day);
            const isToday = dateStr === todayStr;

            const [startYear, startMonth, startDay] = periodStartDate.split('-').map(Number);
            const startReset = new Date(startYear, startMonth - 1, startDay);
            const cellReset = new Date(day.getFullYear(), day.getMonth(), day.getDate());
            const cellDiff = Math.round((cellReset.getTime() - startReset.getTime()) / (1000 * 60 * 60 * 24));

            const cycleDay = cellDiff >= 0 ? (cellDiff % cycleLength) + 1 : 1;
            const phaseInfo = getPhaseInfo(cycleDay);
            
            const dayPlans = weeklyEvents[dateStr] || [];
            const dayGoogleEvents = isAuthenticated && accessToken
              ? googleEvents.filter((e: any) => {
                  if (!e.start) return false;
                  const eDate = new Date(e.start.dateTime || e.start.date);
                  return eDate.toDateString() === day.toDateString();
                })
              : [];

            const dayLabel = day.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
            const isEntering = activeInputDate === dateStr;

            return (
              <div
                key={idx}
                className={`flex-1 min-w-0 flex flex-col p-3 xl:p-4 border-r border-[#f5f5f7] last:border-r-0 transition-colors group relative ${
                  isToday ? 'ring-1 ring-inset ring-black/5' : ''
                } ${phaseInfo.colBgClass}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`text-[11px] font-semibold tracking-[0.5px] ${isToday ? 'text-[#0071e3]' : 'text-[#86868b]'}`}>
                    {dayLabel}
                  </div>
                  <button
                    onClick={() => {
                      setActiveInputDate(dateStr);
                      setInputText('');
                    }}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-[#0071e3] transition-opacity cursor-pointer"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto mb-3 scrollbar-none">
                  {dayGoogleEvents.map((e, eIdx) => {
                    const timeStr = getEventTime(e);
                    return (
                      <div
                        key={`google-${eIdx}`}
                        className="text-[13px] p-2 bg-[#f5f5f7] rounded-md whitespace-nowrap overflow-hidden text-ellipsis text-[#1d1d1f]"
                        title={e.summary || '(No Title)'}
                      >
                        <span className="font-medium mr-1.5 opacity-80">{timeStr}</span>
                        {e.summary || '(No Title)'}
                      </div>
                    );
                  })}

                  {dayPlans.map((ev) => (
                    <div
                      key={ev.id}
                      className="text-[13px] p-2 bg-emerald-50 text-emerald-900 rounded-md flex items-start justify-between group/item gap-1"
                    >
                      <span className="flex-1 whitespace-normal break-words">{ev.text}</span>
                      <button
                        onClick={() => handleRemoveEvent(dateStr, ev.id)}
                        className="opacity-0 group-[.group\\/item]:hover:opacity-100 text-emerald-400 hover:text-emerald-700 p-0.5 cursor-pointer shrink-0"
                      >
                        <X size={10} />
                      </button>
                    </div>
                  ))}

                  {isEntering && (
                    <div className="flex flex-col gap-1 mt-1">
                      <input
                        type="text"
                        autoFocus
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddEvent(dateStr);
                          if (e.key === 'Escape') setActiveInputDate(null);
                        }}
                        className="w-full text-[13px] p-1.5 border border-[#d2d2d7] rounded focus:outline-none focus:border-[#0071e3] bg-white"
                        placeholder="Add note..."
                      />
                    </div>
                  )}
                </div>

                <div 
                  className={`mt-auto text-[11px] p-2 rounded-md transition-colors text-center font-medium truncate ${phaseInfo.bgClass} ${phaseInfo.textClass}`}
                  title={`${phaseInfo.name}: ${phaseInfo.tagline}`}
                >
                  {phaseInfo.emoji && <span className="mr-1">{phaseInfo.emoji}</span>}
                  {phaseInfo.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
