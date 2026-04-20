import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame, Play, Pause, RotateCcw, Plus, CheckCircle, X } from 'lucide-react';
import { format, subDays } from 'date-fns';

function Pomodoro() {
  const [mode, setMode]       = useState('focus'); // focus | short | long
  const DURATIONS = { focus:25*60, short:5*60, long:15*60 };
  const [secs, setSecs]       = useState(DURATIONS.focus);
  const [running, setRunning] = useState(false);
  const intervalRef           = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecs(s => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            toast.success(mode==='focus' ? '🎉 Focus session complete! Take a break.' : '⏰ Break over! Time to focus.');
            return DURATIONS[mode];
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  const switchMode = (m) => { setMode(m); setSecs(DURATIONS[m]); setRunning(false); };
  const mins = String(Math.floor(secs/60)).padStart(2,'0');
  const secStr = String(secs%60).padStart(2,'0');
  const pct = ((DURATIONS[mode]-secs)/DURATIONS[mode])*100;
  const modeColors = { focus:'#7c3aed', short:'#10b981', long:'#3b82f6' };
  const c = modeColors[mode];
  const circumference = 2 * Math.PI * 70;

  return (
    <div className="glass-card" style={{ padding:28, display:'flex', flexDirection:'column', alignItems:'center' }}>
      <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:'0 0 16px' }}>⏱ Pomodoro Timer</h3>
      <div style={{ display:'flex', gap:6, marginBottom:24 }}>
        {Object.keys(DURATIONS).map(m => (
          <button key={m} onClick={() => switchMode(m)} style={{
            padding:'5px 14px', borderRadius:20, border:'1px solid var(--border)', cursor:'pointer',
            background: mode===m ? `${modeColors[m]}20` : 'var(--bg-secondary)',
            color: mode===m ? modeColors[m] : 'var(--text-muted)', fontSize:'0.78rem', fontWeight:500,
          }}>
            {m==='focus'?'Focus':m==='short'?'Short Break':'Long Break'}
          </button>
        ))}
      </div>

      {/* Circle timer */}
      <div style={{ position:'relative', width:180, height:180, marginBottom:24 }}>
        <svg width={180} height={180} style={{ transform:'rotate(-90deg)' }}>
          <circle cx={90} cy={90} r={70} fill="none" stroke="var(--border)" strokeWidth={8}/>
          <circle cx={90} cy={90} r={70} fill="none" stroke={c} strokeWidth={8}
            strokeDasharray={circumference} strokeDashoffset={circumference * (1 - pct/100)}
            strokeLinecap="round" style={{ transition:'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ fontSize:'2.2rem', fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", color:'var(--text-primary)', lineHeight:1 }}>{mins}:{secStr}</div>
          <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', marginTop:4 }}>{mode==='focus'?'Focus Time':mode==='short'?'Short Break':'Long Break'}</div>
        </div>
      </div>

      <div style={{ display:'flex', gap:10 }}>
        <button onClick={() => { setSecs(DURATIONS[mode]); setRunning(false); }} className="btn-secondary" style={{ padding:'10px 16px' }}>
          <RotateCcw size={16}/>
        </button>
        <button onClick={() => setRunning(r => !r)} className="btn-primary" style={{ padding:'10px 24px', background:`linear-gradient(135deg,${c},${c}bb)` }}>
          {running ? <><Pause size={16}/> Pause</> : <><Play size={16}/> {secs===DURATIONS[mode]?'Start':'Resume'}</>}
        </button>
      </div>
    </div>
  );
}

function HabitHeatmap({ data }) {
  const levels = [0,'rgba(124,58,237,0.2)','rgba(124,58,237,0.4)','rgba(124,58,237,0.65)','#7c3aed'];
  return (
    <div style={{ display:'flex', gap:3, flexWrap:'wrap' }}>
      {data.map((d, i) => (
        <div key={i} title={`${d.date}: ${d.count} check-ins`}
          className="heatmap-cell"
          style={{ background: levels[Math.min(d.count, 4)] || levels[0] }}
        />
      ))}
    </div>
  );
}

export default function TrackerPage() {
  const [habits, setHabits]     = useState([]);
  const [sessions, setSessions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newHabit, setNewHabit] = useState({ name:'', target_minutes:30, color:'#7c3aed' });
  const COLORS = ['#7c3aed','#3b82f6','#10b981','#f59e0b','#ec4899','#06b6d4'];

  // Generate 10 weeks of heatmap data
  const heatmapData = Array.from({ length:70 }, (_, i) => ({
    date: format(subDays(new Date(), 69-i), 'MMM d'),
    count: Math.floor(Math.random() * 4 + (i > 55 ? 1 : 0)),
  }));

  const weeklyHours = [
    { day:'Mon', hours:2.5 }, { day:'Tue', hours:3.8 }, { day:'Wed', hours:1.5 },
    { day:'Thu', hours:4.2 }, { day:'Fri', hours:3.0 }, { day:'Sat', hours:5.1 }, { day:'Sun', hours:2.0 },
  ];

  useEffect(() => {
    loadHabits();
  }, []);

  const loadHabits = async () => {
    try {
      const { data } = await axios.get('/api/habits');
      setHabits(data.habits || []);
    } catch {
      setHabits([
        { id:1, name:'Daily Reading', target_minutes:30, color:'#7c3aed', streak:7, checked_today:false },
        { id:2, name:'Exercise', target_minutes:45, color:'#10b981', streak:3, checked_today:true },
        { id:3, name:'Revision Notes', target_minutes:20, color:'#f59e0b', streak:12, checked_today:false },
        { id:4, name:'Practice Problems', target_minutes:60, color:'#3b82f6', streak:5, checked_today:true },
      ]);
    }
  };

  const checkIn = async (habit) => {
    if (habit.checked_today) { toast('Already checked in today! ✅'); return; }
    try { await axios.post(`/api/habits/${habit.id}/checkin`); } catch {}
    setHabits(p => p.map(h => h.id===habit.id ? { ...h, checked_today:true, streak:h.streak+1 } : h));
    toast.success(`🔥 ${habit.name} checked in! Streak: ${habit.streak+1}`);
  };

  const addHabit = async () => {
    if (!newHabit.name.trim()) { toast.error('Habit name required'); return; }
    try {
      const { data } = await axios.post('/api/habits', newHabit);
      setHabits(p => [...p, { ...newHabit, id: data.id || Date.now(), streak:0, checked_today:false }]);
    } catch {
      setHabits(p => [...p, { ...newHabit, id:Date.now(), streak:0, checked_today:false }]);
    }
    toast.success('Habit added!');
    setShowForm(false);
    setNewHabit({ name:'', target_minutes:30, color:'#7c3aed' });
  };

  const totalStreak = habits.reduce((a,h) => a + (h.streak||0), 0);
  const completedToday = habits.filter(h => h.checked_today).length;

  return (
    <div className="fade-in">
      {/* Stats row */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14, marginBottom:20 }}>
        {[
          { label:'Total Streak Days', value:totalStreak, icon:'🔥', color:'#f59e0b' },
          { label:'Habits Today', value:`${completedToday}/${habits.length}`, icon:'✅', color:'#10b981' },
          { label:'Study Hours (Week)', value:'22.1h', icon:'⏱', color:'#7c3aed' },
          { label:'Best Streak', value:'12 days', icon:'⭐', color:'#3b82f6' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ padding:16 }}>
            <div style={{ fontSize:'1.6rem', marginBottom:6 }}>{s.icon}</div>
            <div style={{ fontSize:'1.5rem', fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", color:s.color }}>{s.value}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        <Pomodoro />

        {/* Habits */}
        <div className="glass-card" style={{ padding:22 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:0 }}>🎯 Daily Habits</h3>
            <button onClick={() => setShowForm(p => !p)} className="btn-primary" style={{ padding:'6px 14px' }}>
              <Plus size={14}/> Add
            </button>
          </div>

          {showForm && (
            <div style={{ background:'var(--bg-secondary)', borderRadius:10, padding:14, marginBottom:14 }}>
              <input className="input-field" placeholder="Habit name..." value={newHabit.name} onChange={e => setNewHabit(p=>({...p,name:e.target.value}))} style={{ marginBottom:8 }} />
              <div style={{ display:'flex', gap:8, alignItems:'center', marginBottom:8 }}>
                <input type="number" className="input-field" placeholder="Minutes/day" value={newHabit.target_minutes} onChange={e => setNewHabit(p=>({...p,target_minutes:+e.target.value}))} style={{ flex:1 }} />
                <div style={{ display:'flex', gap:5 }}>
                  {COLORS.map(c => (
                    <div key={c} onClick={() => setNewHabit(p=>({...p,color:c}))}
                      style={{ width:20, height:20, borderRadius:'50%', background:c, cursor:'pointer', border: newHabit.color===c ? '2px solid white' : '2px solid transparent' }}/>
                  ))}
                </div>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <button onClick={() => setShowForm(false)} className="btn-secondary" style={{ flex:1, justifyContent:'center', padding:'8px' }}>Cancel</button>
                <button onClick={addHabit} className="btn-primary" style={{ flex:1, justifyContent:'center', padding:'8px' }}>Add Habit</button>
              </div>
            </div>
          )}

          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {habits.map(h => (
              <div key={h.id} style={{
                display:'flex', alignItems:'center', gap:12, padding:'12px 14px',
                background:'var(--bg-secondary)', borderRadius:10,
                borderLeft:`3px solid ${h.color}`,
              }}>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:'0.85rem', fontWeight:600, color:'var(--text-primary)', marginBottom:2 }}>{h.name}</div>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{h.target_minutes} min/day</span>
                    <span style={{ fontSize:'0.72rem', color:'var(--accent-orange)', fontWeight:600 }}>🔥 {h.streak} days</span>
                  </div>
                </div>
                <button onClick={() => checkIn(h)} style={{
                  width:32, height:32, borderRadius:'50%', border:'none', cursor:'pointer',
                  background: h.checked_today ? h.color : 'var(--border)',
                  display:'flex', alignItems:'center', justifyContent:'center', transition:'all 0.2s',
                }}>
                  <CheckCircle size={16} color={h.checked_today ? 'white' : 'var(--text-muted)'} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Study hours chart */}
        <div className="glass-card" style={{ padding:22 }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:'0 0 16px' }}>📊 Weekly Study Hours</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyHours} margin={{ top:0, right:0, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:10 }} />
              <Bar dataKey="hours" fill="url(#tGrad)" radius={[5,5,0,0]} maxBarSize={36}>
                <defs>
                  <linearGradient id="tGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" /><stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Heatmap */}
        <div className="glass-card" style={{ padding:22 }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:'0 0 6px' }}>🗓 Activity Heatmap</h3>
          <p style={{ fontSize:'0.75rem', color:'var(--text-muted)', margin:'0 0 14px' }}>Last 10 weeks of study activity</p>
          <HabitHeatmap data={heatmapData} />
          <div style={{ display:'flex', alignItems:'center', gap:6, marginTop:12 }}>
            <span style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>Less</span>
            {['var(--border)','rgba(124,58,237,0.25)','rgba(124,58,237,0.5)','rgba(124,58,237,0.75)','#7c3aed'].map((c,i) => (
              <div key={i} style={{ width:12, height:12, borderRadius:3, background:c }}/>
            ))}
            <span style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
