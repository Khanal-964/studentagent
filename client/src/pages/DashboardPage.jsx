import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { BookOpen, CheckCircle, Clock, Flame, Target, TrendingUp, Calendar, Bot, ArrowRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const COLORS = ['#7c3aed','#3b82f6','#10b981','#f59e0b'];

const weekData = [
  { day:'Mon', hours:2.5 }, { day:'Tue', hours:3.8 }, { day:'Wed', hours:1.5 },
  { day:'Thu', hours:4.2 }, { day:'Fri', hours:3.0 }, { day:'Sat', hours:5.1 }, { day:'Sun', hours:2.0 },
];

const taskStatus = [
  { name:'Completed', value:12 }, { name:'In Progress', value:5 },
  { name:'Pending', value:8 }, { name:'Missed', value:2 },
];

const quickActions = [
  { to:'/assistant', icon:Bot, label:'Ask AI', desc:'Get instant explanations', color:'#7c3aed', bg:'rgba(124,58,237,0.1)' },
  { to:'/planner',   icon:Calendar, label:'Add Task', desc:'Schedule your study', color:'#3b82f6', bg:'rgba(59,130,246,0.1)' },
  { to:'/tracker',   icon:Flame, label:'Start Timer', desc:'Track study session', color:'#f59e0b', bg:'rgba(245,158,11,0.1)' },
  { to:'/location',  icon:Target, label:'Find Spot', desc:'Nearby study places', color:'#10b981', bg:'rgba(16,185,129,0.1)' },
];

const activities = [
  { icon:'🤖', text:'AI generated a quiz on Calculus', time:'2 min ago', color:'var(--accent-purple)' },
  { icon:'✅', text:'Completed: Chapter 5 – Physics', time:'1 hr ago', color:'var(--accent-green)' },
  { icon:'⏰', text:'Study session: 45 minutes logged', time:'3 hrs ago', color:'var(--accent-orange)' },
  { icon:'🔥', text:'7-day streak achieved!', time:'Yesterday', color:'var(--accent-pink)' },
  { icon:'📅', text:'New task added: Math Assignment', time:'Yesterday', color:'var(--accent-blue)' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ tasks:27, hours:22.1, streak:7, score:84 });

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const statCards = [
    { icon:CheckCircle, label:'Tasks Completed', value:'12/27', sub:'+3 this week', color:'#7c3aed', bg:'rgba(124,58,237,0.1)', gradient:'linear-gradient(135deg,#7c3aed,#3b82f6)' },
    { icon:Clock,       label:'Study Hours',     value:'22.1h', sub:'This week',   color:'#06b6d4', bg:'rgba(6,182,212,0.1)',  gradient:'linear-gradient(135deg,#06b6d4,#10b981)' },
    { icon:Flame,       label:'Day Streak',      value:`${stats.streak} 🔥`, sub:'Keep it up!', color:'#f59e0b', bg:'rgba(245,158,11,0.1)', gradient:'linear-gradient(135deg,#f59e0b,#ec4899)' },
    { icon:Star,        label:'Performance',     value:`${stats.score}%`, sub:'+6% vs last week', color:'#10b981', bg:'rgba(16,185,129,0.1)', gradient:'linear-gradient(135deg,#10b981,#06b6d4)' },
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) return (
      <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:10, padding:'8px 14px' }}>
        <p style={{ margin:0, fontSize:'0.8rem', color:'var(--text-secondary)' }}>{label}</p>
        <p style={{ margin:0, fontSize:'0.9rem', fontWeight:700, color:'var(--accent-purple-light)' }}>{payload[0].value}h</p>
      </div>
    );
    return null;
  };

  return (
    <div className="fade-in">
      {/* Hero greeting */}
      <div style={{
        background:'linear-gradient(135deg,rgba(124,58,237,0.15),rgba(59,130,246,0.08))',
        border:'1px solid rgba(124,58,237,0.2)',
        borderRadius:20, padding:'28px 32px', marginBottom:24,
        display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:16,
      }}>
        <div>
          <p style={{ fontSize:'0.85rem', color:'var(--accent-purple-light)', fontWeight:600, marginBottom:4 }}>
            {now.toLocaleDateString('en-US',{ weekday:'long', month:'long', day:'numeric' })}
          </p>
          <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.6rem', fontWeight:700, margin:'0 0 6px', color:'var(--text-primary)' }}>
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h2>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem', margin:0 }}>
            You've studied <strong style={{color:'var(--accent-purple-light)'}}>22.1 hours</strong> this week. 
            <span style={{color:'var(--accent-green)'}}> You're on a 7-day streak!</span>
          </p>
        </div>
        <Link to="/assistant" className="btn-primary" style={{ textDecoration:'none' }}>
          <Bot size={18} /> Ask AI Assistant <ArrowRight size={16} />
        </Link>
      </div>

      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16, marginBottom:24 }}>
        {statCards.map(({ icon:Icon, label, value, sub, color, bg, gradient }) => (
          <div key={label} className="stat-card">
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:16 }}>
              <div style={{ width:44, height:44, borderRadius:12, background:bg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                <Icon size={22} color={color} />
              </div>
              <span className="badge badge-purple" style={{ fontSize:'0.68rem' }}>↑ Week</span>
            </div>
            <div style={{ fontSize:'1.8rem', fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", color:'var(--text-primary)', lineHeight:1 }}>{value}</div>
            <div style={{ fontSize:'0.82rem', color:'var(--text-secondary)', marginTop:4 }}>{label}</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:2 }}>{sub}</div>
            <div className="progress-bar" style={{ marginTop:12 }}>
              <div className="progress-fill" style={{ width:`${Math.random()*40+50}%`, background:gradient }} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:24 }}>
        {/* Bar chart */}
        <div className="glass-card" style={{ padding:24 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
            <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:0 }}>
              <TrendingUp size={16} style={{ marginRight:8, color:'var(--accent-purple-light)', verticalAlign:'middle' }} />
              Weekly Study Hours
            </h3>
            <span className="badge badge-purple">This Week</span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekData} margin={{ top:0, right:0, left:-20, bottom:0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill:'var(--text-muted)', fontSize:12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill:'rgba(124,58,237,0.05)' }} />
              <Bar dataKey="hours" fill="url(#barGrad)" radius={[6,6,0,0]} maxBarSize={40}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="glass-card" style={{ padding:24 }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:'0 0 16px' }}>
            <CheckCircle size={16} style={{ marginRight:8, color:'var(--accent-green)', verticalAlign:'middle' }} />
            Task Status
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={taskStatus} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                {taskStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:10 }} />
              <Legend iconType="circle" iconSize={8} formatter={v => <span style={{ color:'var(--text-secondary)', fontSize:'0.78rem' }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions + Activity */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        {/* Quick actions */}
        <div className="glass-card" style={{ padding:24 }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:'0 0 16px' }}>⚡ Quick Actions</h3>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            {quickActions.map(({ to, icon:Icon, label, desc, color, bg }) => (
              <Link key={to} to={to} style={{ textDecoration:'none' }}>
                <div style={{
                  padding:16, borderRadius:12, background:bg, border:`1px solid ${color}30`,
                  cursor:'pointer', transition:'all 0.2s ease', display:'flex', flexDirection:'column', gap:8,
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow=`0 8px 20px ${color}25`; }}
                  onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}
                >
                  <Icon size={22} color={color} />
                  <div>
                    <div style={{ fontWeight:600, fontSize:'0.85rem', color:'var(--text-primary)' }}>{label}</div>
                    <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{desc}</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Activity feed */}
        <div className="glass-card" style={{ padding:24 }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:'0 0 16px' }}>📋 Recent Activity</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {activities.map((a, i) => (
              <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
                <div style={{ width:34, height:34, borderRadius:10, background:'var(--bg-secondary)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, fontSize:'1rem' }}>
                  {a.icon}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:'0.82rem', color:'var(--text-primary)', fontWeight:500 }}>{a.text}</div>
                  <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginTop:2 }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
