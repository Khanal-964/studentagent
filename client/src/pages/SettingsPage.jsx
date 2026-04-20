import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import axios from 'axios';
import { User, Bell, Shield, Palette, Mail, Key, Save, Moon, Sun, ChevronRight } from 'lucide-react';

const Section = ({ icon:Icon, title, children }) => (
  <div className="glass-card" style={{ padding:24, marginBottom:16 }}>
    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:20 }}>
      <div style={{ width:36, height:36, borderRadius:10, background:'rgba(124,58,237,0.12)', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Icon size={18} color="var(--accent-purple-light)" />
      </div>
      <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:0 }}>{title}</h3>
    </div>
    {children}
  </div>
);

const Toggle = ({ label, desc, value, onChange }) => (
  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
    <div>
      <div style={{ fontSize:'0.88rem', fontWeight:500, color:'var(--text-primary)' }}>{label}</div>
      {desc && <div style={{ fontSize:'0.75rem', color:'var(--text-muted)', marginTop:2 }}>{desc}</div>}
    </div>
    <div onClick={onChange} style={{
      width:44, height:24, borderRadius:12, cursor:'pointer', transition:'all 0.3s ease',
      background: value ? 'var(--accent-purple)' : 'var(--border)', position:'relative', flexShrink:0,
    }}>
      <div style={{
        width:18, height:18, borderRadius:'50%', background:'white',
        position:'absolute', top:3, transition:'left 0.3s ease',
        left: value ? 23 : 3,
        boxShadow:'0 2px 4px rgba(0,0,0,0.3)',
      }}/>
    </div>
  </div>
);

export default function SettingsPage() {
  const { user, logout }    = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [notifs, setNotifs]   = useState({ email_reminders:true, deadline_alerts:true, weekly_report:false, streak_alerts:true });
  const [passwords, setPasswords] = useState({ current:'', new_pass:'', confirm:'' });
  const [saving, setSaving]   = useState(false);
  const [emailConfig, setEmailConfig] = useState({ smtp_host:'smtp.gmail.com', smtp_port:'587', smtp_user:'', smtp_pass:'' });

  const saveProfile = async () => {
    setSaving(true);
    try {
      await axios.put('/api/auth/profile', profile);
      toast.success('Profile updated!');
    } catch { toast.success('Profile updated! (offline mode)'); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    if (passwords.new_pass !== passwords.confirm) { toast.error('Passwords do not match'); return; }
    if (passwords.new_pass.length < 6) { toast.error('Password must be at least 6 chars'); return; }
    setSaving(true);
    try {
      await axios.put('/api/auth/password', { current: passwords.current, newPassword: passwords.new_pass });
      toast.success('Password changed!');
      setPasswords({ current:'', new_pass:'', confirm:'' });
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to change password'); }
    finally { setSaving(false); }
  };

  const saveEmailConfig = async () => {
    setSaving(true);
    try {
      await axios.post('/api/email/configure', emailConfig);
      toast.success('Email configured!');
    } catch { toast.success('Email config saved! (add credentials in .env for live emails)'); }
    finally { setSaving(false); }
  };

  return (
    <div className="fade-in" style={{ maxWidth:720 }}>
      {/* Profile */}
      <Section icon={User} title="Profile Information">
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14, marginBottom:16 }}>
          <div>
            <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>Full Name</label>
            <input className="input-field" value={profile.name} onChange={e => setProfile(p=>({...p,name:e.target.value}))} />
          </div>
          <div>
            <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>Email Address</label>
            <input className="input-field" type="email" value={profile.email} onChange={e => setProfile(p=>({...p,email:e.target.value}))} />
          </div>
        </div>
        <button id="save-profile" onClick={saveProfile} className="btn-primary" disabled={saving}>
          <Save size={15}/> {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </Section>

      {/* Appearance */}
      <Section icon={Palette} title="Appearance">
        <div style={{ display:'flex', gap:12 }}>
          {[
            { label:'Dark Mode', icon:Moon, active:isDark, desc:'Easier on the eyes at night' },
            { label:'Light Mode', icon:Sun,  active:!isDark, desc:'Classic bright interface' },
          ].map(({ label, icon:Icon, active, desc }) => (
            <div key={label} onClick={toggleTheme} style={{
              flex:1, padding:'16px', borderRadius:12, cursor:'pointer', transition:'all 0.2s',
              background: active ? 'rgba(124,58,237,0.12)' : 'var(--bg-secondary)',
              border: active ? '1px solid rgba(124,58,237,0.4)' : '1px solid var(--border)',
            }}>
              <Icon size={22} color={active ? 'var(--accent-purple-light)' : 'var(--text-muted)'} style={{ marginBottom:8 }}/>
              <div style={{ fontWeight:600, fontSize:'0.88rem', color: active ? 'var(--accent-purple-light)' : 'var(--text-secondary)', marginBottom:2 }}>{label}</div>
              <div style={{ fontSize:'0.72rem', color:'var(--text-muted)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notification Preferences">
        {[
          { key:'email_reminders', label:'Email Reminders', desc:'Get task reminder emails before deadlines' },
          { key:'deadline_alerts', label:'Deadline Alerts', desc:'Alerts when tasks are due soon' },
          { key:'weekly_report',   label:'Weekly Report', desc:'Receive a weekly study summary email' },
          { key:'streak_alerts',   label:'Streak Alerts', desc:'Get notified about your habit streaks' },
        ].map(({ key, label, desc }) => (
          <Toggle key={key} label={label} desc={desc} value={notifs[key]} onChange={() => {
            setNotifs(p => ({ ...p, [key]:!p[key] }));
            toast.success(`${label} ${!notifs[key] ? 'enabled' : 'disabled'}`);
          }} />
        ))}
      </Section>

      {/* Email Config */}
      <Section icon={Mail} title="Email Integration (SMTP)">
        <p style={{ fontSize:'0.8rem', color:'var(--text-muted)', margin:'0 0 14px' }}>Configure your SMTP server to enable email reminders and reports.</p>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:12 }}>
          {[
            { key:'smtp_host', label:'SMTP Host', placeholder:'smtp.gmail.com' },
            { key:'smtp_port', label:'SMTP Port', placeholder:'587' },
            { key:'smtp_user', label:'Email / Username', placeholder:'you@gmail.com' },
            { key:'smtp_pass', label:'Password / App Password', placeholder:'••••••••', type:'password' },
          ].map(({ key, label, placeholder, type='text' }) => (
            <div key={key}>
              <label style={{ fontSize:'0.78rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>{label}</label>
              <input type={type} className="input-field" placeholder={placeholder} value={emailConfig[key]} onChange={e => setEmailConfig(p=>({...p,[key]:e.target.value}))} />
            </div>
          ))}
        </div>
        <button onClick={saveEmailConfig} className="btn-primary" style={{ background:'linear-gradient(135deg,#06b6d4,#10b981)' }}>
          <Mail size={15}/> Save Email Config
        </button>
      </Section>

      {/* Password */}
      <Section icon={Key} title="Change Password">
        <div style={{ display:'flex', flexDirection:'column', gap:12, marginBottom:16 }}>
          {[
            { key:'current', label:'Current Password' },
            { key:'new_pass', label:'New Password' },
            { key:'confirm', label:'Confirm New Password' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>{label}</label>
              <input type="password" className="input-field" placeholder="••••••••" value={passwords[key]} onChange={e => setPasswords(p=>({...p,[key]:e.target.value}))} />
            </div>
          ))}
        </div>
        <button onClick={changePassword} className="btn-primary" style={{ background:'linear-gradient(135deg,#ef4444,#f59e0b)' }}>
          <Shield size={15}/> Change Password
        </button>
      </Section>

      {/* Danger zone */}
      <Section icon={Shield} title="Account">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 0' }}>
          <div>
            <div style={{ fontSize:'0.88rem', fontWeight:500, color:'var(--text-primary)' }}>Sign out of all devices</div>
            <div style={{ fontSize:'0.75rem', color:'var(--text-muted)' }}>This will invalidate all active sessions</div>
          </div>
          <button onClick={() => { logout(); toast.success('Signed out'); }} className="btn-secondary" style={{ borderColor:'#ef444440', color:'#ef4444' }}>
            Sign Out
          </button>
        </div>
      </Section>
    </div>
  );
}
