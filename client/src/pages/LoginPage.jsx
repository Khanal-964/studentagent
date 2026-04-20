import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { BookOpen, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg-primary)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Background orbs */}
      <div style={{ position:'absolute', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,0.15),transparent)', top:-100, left:-100, pointerEvents:'none' }} />
      <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(59,130,246,0.1),transparent)', bottom:-80, right:-80, pointerEvents:'none' }} />

      <div className="fade-in" style={{ width:'100%', maxWidth:440, padding:'0 20px' }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{
            width:56, height:56, borderRadius:16, margin:'0 auto 16px',
            background:'linear-gradient(135deg,#7c3aed,#3b82f6)',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 8px 30px rgba(124,58,237,0.4)',
          }}>
            <BookOpen size={28} color="white" />
          </div>
          <h1 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.8rem', fontWeight:700, color:'var(--text-primary)', margin:'0 0 6px' }}>
            Welcome back
          </h1>
          <p style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>Sign in to your Study<span style={{color:'var(--accent-purple-light)'}}>AI</span> account</p>
        </div>

        <div className="glass-card" style={{ padding:32 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom:16 }}>
              <label style={{ display:'block', marginBottom:6, fontSize:'0.85rem', fontWeight:500, color:'var(--text-secondary)' }}>Email address</label>
              <input
                id="login-email"
                type="email"
                className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                required
              />
            </div>
            <div style={{ marginBottom:24 }}>
              <label style={{ display:'block', marginBottom:6, fontSize:'0.85rem', fontWeight:500, color:'var(--text-secondary)' }}>Password</label>
              <div style={{ position:'relative' }}>
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="input-field"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  style={{ paddingRight:44 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  style={{ position:'absolute', right:14, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'var(--text-muted)' }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button id="login-submit" type="submit" className="btn-primary" style={{ width:'100%', justifyContent:'center', padding:'13px 20px' }} disabled={loading}>
              {loading ? <><div className="spinner" /><span>Signing in...</span></> : <><span>Sign In</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <div style={{ textAlign:'center', marginTop:20, fontSize:'0.875rem', color:'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color:'var(--accent-purple-light)', fontWeight:600, textDecoration:'none' }}>Create one free</Link>
          </div>
        </div>

        {/* Demo credentials */}
        <div style={{ textAlign:'center', marginTop:16, padding:'12px 16px', borderRadius:10, background:'rgba(124,58,237,0.08)', border:'1px solid rgba(124,58,237,0.2)' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, marginBottom:4 }}>
            <Sparkles size={12} color="var(--accent-purple-light)" />
            <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--accent-purple-light)' }}>Demo Credentials</span>
          </div>
          <p style={{ fontSize:'0.75rem', color:'var(--text-muted)', margin:0 }}>Email: <strong style={{color:'var(--text-secondary)'}}>demo@studyai.com</strong> · Password: <strong style={{color:'var(--text-secondary)'}}>demo123</strong></p>
        </div>
      </div>
    </div>
  );
}
