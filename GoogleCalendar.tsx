import React, { useState, useEffect } from 'react';
import { Calendar, RefreshCw, ChevronLeft, ChevronRight, Info, Edit, Check } from 'lucide-react';

interface HormoneCycleProps {
  periodStartDate: string;
  cycleLength: number;
  onUpdateCycle: (startDate: string, length: number) => void;
}

export function HormoneCycle({ periodStartDate, cycleLength, onUpdateCycle }: HormoneCycleProps) {
  const [showCalendar, setShowCalendar] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [tempStart, setTempStart] = useState(periodStartDate);
  const [tempLength, setTempLength] = useState(cycleLength);

  // Synchronize form values with props from parent/database as they load asynchronously
  useEffect(() => {
    setTempStart(periodStartDate);
  }, [periodStartDate]);

  useEffect(() => {
    setTempLength(cycleLength);
  }, [cycleLength]);

  // Synchronize whenever editing state toggles to make sure any current changes are starting from loaded prop states
  useEffect(() => {
    if (isEditing) {
      setTempStart(periodStartDate);
      setTempLength(cycleLength);
    }
  }, [isEditing, periodStartDate, cycleLength]);

  const today = new Date();
  
  // Clean local date string builder avoiding UTC offset shifts
  const getLocalDateString = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayStr = getLocalDateString(today);

  // Compute Current Day of Cycle
  const [startYear, startMonth, startDay] = periodStartDate.split('-').map(Number);
  const startReset = new Date(startYear, startMonth - 1, startDay);
  
  // Compare pure dates to get correct day count
  const todayReset = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  
  const diffTime = todayReset.getTime() - startReset.getTime();
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  const currentDay = diffDays >= 0 ? (diffDays % cycleLength) + 1 : 1;

  // Match current day to phase
  const getPhase = (day: number) => {
    if (day >= 1 && day <= 10) return { name: 'Follicular', phaseId: 'follicular', title: 'Estrogen Support' };
    if (day >= 11 && day <= 15) return { name: 'Ovulation', phaseId: 'ovulation', title: 'Testosterone Surge' };
    if (day >= 16 && day <= 19) return { name: 'Reset (P2)', phaseId: 'reset', title: 'Metabolic Bridge' };
    return { name: 'Luteal', phaseId: 'luteal', title: 'Progesterone Protection' };
  };

  const currentPhase = getPhase(currentDay);

  // Quick Action: Reset cycle to today
  const handleResetToToday = () => {
    onUpdateCycle(todayStr, cycleLength);
    setTempStart(todayStr);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCycle(tempStart, Number(tempLength));
    setIsEditing(false);
  };

  // Monthly Verification Calendar Grid Generator
  const currentYear = today.getFullYear();
  const currentMonthIdx = today.getMonth();
  const monthName = today.toLocaleString('default', { month: 'long' });

  const firstDayOfMonth = new Date(currentYear, currentMonthIdx, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0: Sun, 1: Mon...
  const totalMonthDays = new Date(currentYear, currentMonthIdx + 1, 0).getDate();

  const calDays: (number | null)[] = [
    ...Array(startDayOfWeek).fill(null),
    ...Array.from({ length: totalMonthDays }, (_, i) => i + 1)
  ];

  return (
    <section id="cycle-tracker" className="my-8">
      {/* 🌿 Cycle Dashboard Header Card */}
      <div className="bg-brand-card hover:border-brand-dim border border-brand-border rounded-lg p-6 mb-6 shadow-sm transition-all">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-brand-border pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
              🌿
            </div>
            <div>
              <h2 className="text-[10px] uppercase tracking-[0.2em] text-brand-dim font-medium m-0 flex items-center gap-2">
                Cycle Dashboard
              </h2>
              <p className="text-xs text-brand-dim font-light">
                Optimize training & nutrition with your hormonal rhythm
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleResetToToday}
              className="text-[10px] uppercase font-semibold tracking-wider text-brand-text bg-brand-bg hover:border-brand-dim border border-brand-border px-3 py-1.5 rounded transition-colors flex items-center gap-1.5"
              title="Reset cycle day 1 to today"
            >
              <RefreshCw size={10} className="animate-spin-hover" />
              New Cycle Started Today
            </button>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-[10px] uppercase font-semibold tracking-wider text-brand-dim hover:text-brand-text bg-brand-bg hover:border-brand-dim border border-brand-border px-3 py-1.5 rounded transition-colors flex items-center gap-1.5"
            >
              <Edit size={10} />
              Setup
            </button>
            <button
              onClick={() => setShowCalendar(!showCalendar)}
              className={`text-[10px] uppercase font-semibold tracking-wider px-3 py-1.5 rounded border transition-colors flex items-center gap-1.5 ${
                showCalendar 
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' 
                  : 'bg-brand-bg border-brand-border text-brand-dim hover:text-brand-text hover:border-brand-dim'
              }`}
            >
              <Calendar size={10} />
              Verify Accuracy
            </button>
          </div>
        </div>

        {/* Edit Setup Form */}
        {isEditing && (
          <form onSubmit={handleSaveSettings} className="bg-brand-bg/50 border border-brand-border p-4 rounded-md mb-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end animate-fadeIn">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-brand-dim mb-1.5 font-medium">Start Date of Last Period</label>
              <input 
                type="date"
                value={tempStart}
                onChange={(e) => setTempStart(e.target.value)}
                className="w-full bg-brand-bg text-brand-text text-sm p-2 border border-brand-border focus:outline-none focus:border-emerald-500/50 btn-ios radius-md"
                required
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-brand-dim mb-1.5 font-medium">Average Cycle Length (Days)</label>
              <input 
                type="number"
                min="20"
                max="45"
                value={tempLength}
                onChange={(e) => setTempLength(Number(e.target.value))}
                className="w-full bg-brand-bg text-brand-text text-sm p-2 rounded border border-brand-border focus:outline-none focus:border-emerald-500/50"
                required
              />
            </div>
            <div className="flex gap-2">
              <button 
                type="submit" 
                className="flex-1 bg-brand-text text-brand-card hover:bg-emerald-500 hover:text-white text-xs font-semibold py-2 rounded transition-colors flex items-center justify-center gap-1.5 h-[38px]"
              >
                <Check size={12} /> Save Settings
              </button>
              <button 
                type="button" 
                onClick={() => setIsEditing(false)}
                className="px-3 bg-brand-bg text-brand-dim border border-brand-border hover:text-brand-text text-xs py-2 rounded transition-colors h-[38px]"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Dynamic Progression Widget */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-brand-bg/20 border border-brand-border/40 p-5 rounded-md">
          <div className="md:col-span-1 flex flex-col justify-center border-b md:border-b-0 md:border-r border-brand-border pb-4 md:pb-0 md:pr-6">
            <span className="text-[10px] uppercase tracking-[0.2em] text-brand-dim mb-1 font-medium">Status</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-light text-brand-text">Day {currentDay}</span>
              <span className="text-xs text-brand-dim font-light">of {cycleLength}</span>
            </div>
          </div>
          
          <div className="md:col-span-1 flex flex-col justify-center border-b md:border-b-0 md:border-r border-brand-border pb-4 md:pb-0 md:pr-6">
            <span className="text-[10px] uppercase tracking-[0.2em] text-brand-dim mb-1 font-medium">Current Phase</span>
            <div className="flex items-center gap-2">
              <span className={`text-base font-medium tracking-wide ${
                currentPhase.phaseId === 'follicular' ? 'text-emerald-400' :
                currentPhase.phaseId === 'ovulation' ? 'text-amber-400' :
                currentPhase.phaseId === 'reset' ? 'text-indigo-400' : 'text-rose-400'
              }`}>
                {currentPhase.name}
              </span>
              <span className="text-xs text-brand-dim">|</span>
              <span className="text-xs text-brand-dim font-light">{currentPhase.title}</span>
            </div>
          </div>

          <div className="md:col-span-1 flex flex-col justify-center">
            <span className="text-[10px] uppercase tracking-[0.2em] text-brand-dim mb-2 font-medium">Progress Through Cycle</span>
            <div className="w-full h-3 bg-brand-bg rounded-full overflow-hidden border border-brand-border/50 relative">
              <div 
                className={`h-full transition-all duration-500 rounded-full ${
                  currentPhase.phaseId === 'follicular' ? 'bg-emerald-500' :
                  currentPhase.phaseId === 'ovulation' ? 'bg-amber-500' :
                  currentPhase.phaseId === 'reset' ? 'bg-indigo-500' : 'bg-rose-500'
                }`}
                style={{ width: `${(currentDay / cycleLength) * 100}%` }}
              />
            </div>
            <div className="flex justify-between items-center mt-1.5 text-[9px] text-brand-dim font-light tracking-wider">
              <span>DAY 1</span>
              <span>MARKER</span>
              <span>DAY {cycleLength}</span>
            </div>
          </div>
        </div>

        {/* Verification Calendar View */}
        {showCalendar && (
          <div className="mt-6 border-t border-brand-border pt-6 animate-fadeIn">
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-text flex items-center gap-1.5">
                <Calendar size={13} className="text-emerald-500" />
                Accuracy Verification Month: <span className="text-emerald-400 font-light">{monthName} {currentYear}</span>
              </h4>
              <span className="text-[10px] text-brand-dim bg-brand-bg px-2 py-1 rounded border border-brand-border font-light">
                Today: {today.toDateString()}
              </span>
            </div>
            
            <div className="bg-brand-bg/30 rounded border border-brand-border p-4">
              <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold uppercase tracking-widest text-brand-dim mb-3">
                <div>Sun</div>
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
              </div>
              
              <div className="grid grid-cols-7 gap-2">
                {calDays.map((dayNum, idx) => {
                  if (dayNum === null) {
                    return <div key={`empty-${idx}`} className="h-12 bg-transparent" />;
                  }

                  const cellDate = new Date(currentYear, currentMonthIdx, dayNum);
                  const isStartDate = getLocalDateString(cellDate) === periodStartDate;
                  const isToday = getLocalDateString(cellDate) === todayStr;

                  // Compute cycle day for this calendar cell
                  const cellReset = new Date(cellDate.getFullYear(), cellDate.getMonth(), cellDate.getDate());
                  const cellDiff = Math.floor((cellReset.getTime() - startReset.getTime()) / (1000 * 60 * 60 * 24));
                  const cellCycleDay = cellDiff >= 0 ? (cellDiff % cycleLength) + 1 : null;
                  
                  // Phase for this cell day
                  let cellPhaseColor = '';
                  if (cellCycleDay !== null) {
                    const phase = getPhase(cellCycleDay).phaseId;
                    if (phase === 'follicular') cellPhaseColor = 'border-emerald-500/10 hover:border-emerald-500/40';
                    if (phase === 'ovulation') cellPhaseColor = 'border-amber-500/10 hover:border-amber-500/40';
                    if (phase === 'reset') cellPhaseColor = 'border-indigo-500/10 hover:border-indigo-500/40';
                    if (phase === 'luteal') cellPhaseColor = 'border-rose-500/10 hover:border-rose-500/40';
                  }

                  return (
                    <div 
                      key={`day-${dayNum}`} 
                      className={`h-12 border rounded p-1 flex flex-col justify-between transition-colors relative ${cellPhaseColor} bg-brand-bg/50 ${
                        isToday ? 'ring-2 ring-emerald-500 bg-emerald-500/5' : ''
                      } ${
                        isStartDate ? 'border-dashed border-emerald-500/55' : 'border-brand-border/40'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className={`text-[10px] font-semibold ${isToday ? 'text-emerald-400 font-bold' : 'text-brand-text'}`}>
                          {dayNum} {isStartDate && '🌿'}
                        </span>
                        {isToday && (
                          <span className="text-[8px] bg-emerald-500 text-brand-bg px-1 font-bold rounded">
                            TODAY
                          </span>
                        )}
                      </div>
                      
                      {cellCycleDay !== null ? (
                        <div className="text-right">
                          <span className={`text-[8px] tracking-wide font-light ${
                            getPhase(cellCycleDay).phaseId === 'follicular' ? 'text-emerald-400/80' :
                            getPhase(cellCycleDay).phaseId === 'ovulation' ? 'text-amber-400/80' :
                            getPhase(cellCycleDay).phaseId === 'reset' ? 'text-indigo-400/80' : 'text-rose-400/80'
                          }`}>
                            D{cellCycleDay}
                          </span>
                        </div>
                      ) : (
                        <div className="text-[8px] text-brand-dim/40 text-right">-</div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              <div className="mt-4 flex flex-wrap justify-center gap-4 text-[9px] uppercase tracking-wider text-brand-dim mt-2 pt-2 border-t border-brand-border/30">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Follicular (D1-10)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Ovulation (D11-15)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full" /> Reset (D16-19)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" /> Luteal (D20-Bleed)
                </span>
                <span className="flex items-center gap-1.5">
                  🌿 Last Period Start Date
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4 Interactive Phase Insight Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Follicular */}
        <div className={`bg-brand-card border rounded-md p-5 transition-all hover:border-brand-dim duration-500 ${
          currentPhase.phaseId === 'follicular' 
            ? 'ring-2 ring-emerald-500/50 border-emerald-500/70 shadow-[0_0_15px_rgba(16,185,129,0.08)] bg-emerald-500/5 translate-y-[-2px]' 
            : 'border-brand-border opacity-70 hover:opacity-100'
        }`}>
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase tracking-[0.15em] text-emerald-400 font-medium">Follicular (D1–10)</span>
            {currentPhase.phaseId === 'follicular' && (
              <span className="text-[8px] bg-emerald-500 text-brand-bg px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Active</span>
            )}
          </div>
          <p className="text-sm text-brand-text mb-2 font-medium tracking-wide">Estrogen Support</p>
          <p className="text-xs leading-relaxed text-brand-dim font-light">
            Your body craves rebuilding energy. Fuel with healthy fats, protein, and lush greens. Keep carbs low for mood and clarity. Fast 13-17 hours.
          </p>
        </div>

        {/* Ovulation */}
        <div className={`bg-brand-card border rounded-md p-5 transition-all hover:border-brand-dim duration-500 ${
          currentPhase.phaseId === 'ovulation' 
            ? 'ring-2 ring-amber-500/50 border-amber-500/70 shadow-[0_0_15px_rgba(245,158,11,0.08)] bg-amber-500/5 translate-y-[-2px]' 
            : 'border-brand-border opacity-70 hover:opacity-100'
        }`}>
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase tracking-[0.15em] text-amber-400 font-medium font-bold">Ovulation (D11–15)</span>
            {currentPhase.phaseId === 'ovulation' && (
              <span className="text-[8px] bg-amber-500 text-brand-bg px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Active</span>
            )}
          </div>
          <p className="text-sm text-brand-text mb-2 font-medium tracking-wide">Testosterone Surge</p>
          <p className="text-xs leading-relaxed text-brand-dim font-light">
            This is your power window. Fuel the fire with liver detoxification and cruciferous veggies to metabolize estrogen. Add in protein and an empowering 13-hour fast.
          </p>
        </div>

        {/* Reset */}
        <div className={`bg-brand-card border rounded-md p-5 transition-all hover:border-brand-dim duration-500 ${
          currentPhase.phaseId === 'reset' 
            ? 'ring-2 ring-indigo-500/50 border-indigo-500/70 shadow-[0_0_15px_rgba(99,102,241,0.08)] bg-indigo-500/5 translate-y-[-2px]' 
            : 'border-brand-border opacity-70 hover:opacity-100'
        }`}>
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase tracking-[0.15em] text-indigo-400 font-medium">P2 (D16–19)</span>
            {currentPhase.phaseId === 'reset' && (
              <span className="text-[8px] bg-indigo-500 text-brand-bg px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Active</span>
            )}
          </div>
          <p className="text-sm text-brand-text mb-2 font-medium tracking-wide">Reset</p>
          <p className="text-xs leading-relaxed text-brand-dim font-light">
            Ground yourself. Return to low carbs with healthy fats. This is your metabolic bridge—keeping you calm and crash-free.
          </p>
        </div>

        {/* Luteal */}
        <div className={`bg-brand-card border rounded-md p-5 transition-all hover:border-brand-dim duration-500 ${
          currentPhase.phaseId === 'luteal' 
            ? 'ring-2 ring-rose-500/50 border-rose-500/70 shadow-[0_0_15px_rgba(244,63,94,0.08)] bg-rose-500/5 translate-y-[-2px]' 
            : 'border-brand-border opacity-70 hover:opacity-100'
        }`}>
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] uppercase tracking-[0.15em] text-rose-400 font-medium">Luteal (D20-Bleed)</span>
            {currentPhase.phaseId === 'luteal' && (
              <span className="text-[8px] bg-rose-500 text-brand-bg px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">Active</span>
            )}
          </div>
          <p className="text-sm text-brand-text mb-2 font-medium tracking-wide">Progesterone Protection</p>
          <p className="text-xs leading-relaxed text-brand-dim font-light">
            Time to take extra care yourself. Embrace nourishing carbs and stay hydrated. Avoid cortisol and boost your serotonin with laughter and rest.
          </p>
        </div>
      </div>
    </section>
  );
}
