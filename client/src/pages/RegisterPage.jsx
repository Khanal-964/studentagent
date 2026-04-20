import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookOpen, Eye, EyeOff, ArrowRight, User } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm]       = useState({ name:'', email:'', password:'', confirm:'' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome to StudyAI 🚀');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:'100vh', background:'var(--bg-primary)',
      display:'flex', alignItems:'center', justifyContent:'center',
      position:'relative', overflow:'hidden',
    }}>
      <div style={{ position:'absolute', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(6,182,212,0.12),transparent)', top:-100, right:-100, pointerEvents:'none' }} />
      <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(236,72,153,0.1),transparent)', bottom:-80, left:-80, pointerEvents:'none' }} />

      <div className="fade-in" style={{ width:'100%', maxWidth:460, padding:'0 20px' }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{
            width:56, height:56, borderRadius:16, margin:'0 auto 16px',
            background:'linear-gradient(135deg,#06b6d4,#10b981)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 8px 30px rgba(6,182,212,0.4)',
          }}>
            <BookOpen size={28} color="white" />
          </div>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.8rem', fontWeight:700, color:'var(--text-primary)', margin:'0 0 6px' }}>
            Create account
          </h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>Start your AI-powered learning journey</p>
        </div>

        <div className="glass-card" style={{ padding:32 }}>
          <form onSubmit={handleSubmit}>
            {[
              { id:'reg-name', label:'Full Name', key:'name', type:'text', placeholder:'John Doe', icon:<User size={16}/> },
              { id:'reg-email', label:'Email Address', key:'email', type:'email', placeholder:'you@example.com' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom:16 }}>
                <label style={{ display:'block', marginBottom:6, fontSize:'0.85rem', fontWeight:500, color:'var(--text-secondary)' }}>{f.label}</label>
                <input
                  id={f.id}
                  type={f.type}
                  className="input-field"
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  required
                />
              </div>
            ))}

            {['password','confirm'].map(key => (
              <div key={key} style={{ marginBottom: key==='confirm' ? 24 : 16 }}>
                <label style={{ display:'block', marginBottom:6, fontSize:'0.85rem', fontWeight:500, color:'var(--text-secondary)' }}>
                  {key === 'password' ? 'Password' : 'Confirm Password'}
                </label>
                <div style={{ position:'relative' }}>
                  <input
                    id={`reg-${key}`}
                    type={showPass ? 'text' : 'password'}
                    className="input-field"
                    placeholder="••••••••"
                    value={form[key]}
                    onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                    style={{ paddingRight:44 }}
                    required
                  />
                  {key === 'password' && (
                    <button type="button" onClick={() => setShowPass(p => !p)}
                      style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)' }}>
                      {showPass ? <EyeOff size={16}/> : <Eye size={16}/>}
                    </button>
                  )}
                </div>
              </div>
            ))}

            <button id="register-submit" type="submit" className="btn-primary" style={{ width:'100%', justifyContent:'center', padding:'13px 20px', background:'linear-gradient(135deg,#06b6d4,#10b981)' }} disabled={loading}>
              {loading ? <><div className="spinner"/><span>Creating account...</span></> : <><span>Create Account</span><ArrowRight size={16}/></>}
            </button>
          </form>

          <div style={{ textAlign:'center', marginTop:20, fontSize:'0.875rem', color:'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color:'var(--accent-cyan)', fontWeight:600, textDecoration:'none' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
