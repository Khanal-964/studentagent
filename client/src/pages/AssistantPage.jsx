import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import toast from 'react-hot-toast';
import { Bot, Send, BookOpen, Lightbulb, ClipboardList, BarChart2, Trash2, Copy, RefreshCw } from 'lucide-react';

const MODES = [
  { id:'ask',      icon:Lightbulb,    label:'Ask AI',       color:'#7c3aed', desc:'Get explanations on any topic' },
  { id:'quiz',     icon:ClipboardList,label:'Generate Quiz', color:'#3b82f6', desc:'Create MCQ quizzes for practice' },
  { id:'summarize',icon:BookOpen,     label:'Summarize',    color:'#10b981', desc:'Paste notes & get a summary' },
  { id:'plan',     icon:BarChart2,    label:'Study Plan',   color:'#f59e0b', desc:'Get a personalized schedule' },
];

const SUGGESTIONS = {
  ask:      ['Explain quantum entanglement simply','What is dynamic programming?','How does the immune system work?'],
  quiz:     ['Quiz me on World War II','10 MCQs on Photosynthesis','Python basics quiz'],
  summarize:['Paste your lecture notes here to get a concise summary...'],
  plan:     ['I have a Math exam in 2 weeks. Build me a study plan.','Create a 30-day DSA preparation plan'],
};

function TypingIndicator() {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:8, padding:'12px 16px' }}>
      <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#7c3aed,#3b82f6)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
        <Bot size={16} color="white" />
      </div>
      <div className="chat-bubble-ai" style={{ padding:'12px 18px' }}>
        <span className="typing-dot"/><span className="typing-dot"/><span className="typing-dot"/>
      </div>
    </div>
  );
}

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user';
  const copyText = () => { navigator.clipboard.writeText(msg.content); toast.success('Copied!'); };
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems: isUser ? 'flex-end' : 'flex-start', marginBottom:16, padding:'0 16px' }}>
      <div style={{ display:'flex', alignItems:'flex-end', gap:8, flexDirection: isUser ? 'row-reverse' : 'row' }}>
        {!isUser && (
          <div style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#7c3aed,#3b82f6)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <Bot size={16} color="white" />
          </div>
        )}
        <div className={isUser ? 'chat-bubble-user' : 'chat-bubble-ai'} style={{ fontSize:'0.9rem', lineHeight:1.6 }}>
          {isUser ? msg.content : (
            <ReactMarkdown remarkPlugins={[remarkGfm]}
              components={{
                code({ inline, children }) {
                  return inline
                    ? <code style={{ background:'rgba(124,58,237,0.2)', padding:'2px 6px', borderRadius:4, fontSize:'0.85em', color:'var(--accent-purple-light)' }}>{children}</code>
                    : <pre style={{ background:'var(--bg-primary)', padding:12, borderRadius:8, overflow:'auto', marginTop:8 }}><code style={{ fontSize:'0.82rem' }}>{children}</code></pre>;
                },
                p({ children }) { return <p style={{ margin:'4px 0' }}>{children}</p>; },
                ul({ children }) { return <ul style={{ paddingLeft:20, margin:'6px 0' }}>{children}</ul>; },
                li({ children }) { return <li style={{ marginBottom:2 }}>{children}</li>; },
                h3({ children }) { return <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", margin:'10px 0 4px', color:'var(--accent-purple-light)' }}>{children}</h3>; },
              }}
            >
              {msg.content}
            </ReactMarkdown>
          )}
        </div>
      </div>
      {!isUser && (
        <button onClick={copyText} className="btn-ghost" style={{ marginTop:4, marginLeft:40, padding:'3px 10px', fontSize:'0.72rem' }}>
          <Copy size={11}/> Copy
        </button>
      )}
    </div>
  );
}

export default function AssistantPage() {
  const [mode, setMode]         = useState('ask');
  const [input, setInput]       = useState('');
  const [messages, setMessages] = useState([
    { role:'assistant', content:"👋 Hi! I'm your AI Study Assistant. I can **explain topics**, **generate quizzes**, **summarize notes**, and **build study plans**.\n\nWhat would you like to learn today?" }
  ]);
  const [loading, setLoading]   = useState(false);
  const bottomRef               = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput('');
    setMessages(p => [...p, { role:'user', content:userText }]);
    setLoading(true);
    try {
      const endpoints = { ask:'/api/ai/ask', quiz:'/api/ai/quiz', summarize:'/api/ai/summarize', plan:'/api/ai/study-plan' };
      const { data } = await axios.post(endpoints[mode], { message: userText });
      setMessages(p => [...p, { role:'assistant', content: data.response }]);
    } catch (err) {
      setMessages(p => [...p, { role:'assistant', content:`⚠️ ${err.response?.data?.message || 'AI service unavailable. Add your Gemini API key in server/.env'}` }]);
    } finally {
      setLoading(false);
    }
  };

  const currentMode = MODES.find(m => m.id === mode);

  return (
    <div className="fade-in" style={{ display:'flex', gap:20, height:'calc(100vh - 112px)' }}>
      {/* Sidebar */}
      <div style={{ width:210, flexShrink:0, display:'flex', flexDirection:'column', gap:8 }}>
        <p style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', margin:'0 0 4px' }}>Mode</p>
        {MODES.map(({ id, icon:Icon, label, color, desc }) => (
          <button key={id} onClick={() => setMode(id)} style={{
            padding:'11px 14px', borderRadius:12, textAlign:'left', cursor:'pointer',
            background: mode===id ? `${color}18` : 'var(--bg-card)',
            border: mode===id ? `1px solid ${color}50` : '1px solid var(--border)',
            transition:'all 0.2s ease',
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:3 }}>
              <Icon size={15} color={mode===id ? color : 'var(--text-muted)'} />
              <span style={{ fontSize:'0.83rem', fontWeight:600, color: mode===id ? color : 'var(--text-primary)' }}>{label}</span>
            </div>
            <p style={{ fontSize:'0.7rem', color:'var(--text-muted)', margin:0, lineHeight:1.3 }}>{desc}</p>
          </button>
        ))}
        <p style={{ fontSize:'0.72rem', fontWeight:600, color:'var(--text-muted)', textTransform:'uppercase', letterSpacing:'0.06em', margin:'8px 0 4px' }}>Try</p>
        {(SUGGESTIONS[mode] || []).map((s, i) => (
          <button key={i} onClick={() => sendMessage(s)} style={{
            width:'100%', marginBottom:5, padding:'8px 10px', borderRadius:8, textAlign:'left',
            cursor:'pointer', background:'var(--bg-card)', border:'1px solid var(--border)',
            color:'var(--text-secondary)', fontSize:'0.75rem', lineHeight:1.4, transition:'all 0.2s ease',
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor=currentMode.color; e.currentTarget.style.color='var(--text-primary)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor='var(--border)'; e.currentTarget.style.color='var(--text-secondary)'; }}
          >{s}</button>
        ))}
      </div>

      {/* Chat */}
      <div className="glass-card" style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', padding:0 }}>
        <div style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:34, height:34, borderRadius:10, background:'linear-gradient(135deg,#7c3aed,#3b82f6)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <Bot size={17} color="white" />
            </div>
            <div>
              <div style={{ fontWeight:600, fontSize:'0.88rem' }}>Gemini Study Assistant</div>
              <div style={{ fontSize:'0.7rem', color:'var(--accent-green)', display:'flex', alignItems:'center', gap:4 }}>
                <span style={{ width:5, height:5, borderRadius:'50%', background:'var(--accent-green)', display:'inline-block' }}/>
                {currentMode.label} mode
              </div>
            </div>
          </div>
          <button onClick={() => setMessages([{ role:'assistant', content:'Chat cleared! How can I help? 📚' }])} className="btn-ghost" style={{ padding:'5px 10px' }}>
            <Trash2 size={13}/> Clear
          </button>
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:'16px 0' }}>
          {messages.map((msg, i) => <ChatMessage key={i} msg={msg} />)}
          {loading && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        <div style={{ padding:'14px 20px', borderTop:'1px solid var(--border)' }}>
          <div style={{ display:'flex', gap:10, alignItems:'flex-end' }}>
            <textarea id="ai-input" rows={1} className="input-field"
              placeholder={`${currentMode.label}: type your message...`}
              value={input}
              onChange={e => { setInput(e.target.value); e.target.style.height='auto'; e.target.style.height=Math.min(e.target.scrollHeight,120)+'px'; }}
              onKeyDown={e => { if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); sendMessage(); } }}
              style={{ resize:'none', lineHeight:1.5, minHeight:44, maxHeight:120 }}
            />
            <button id="ai-send" onClick={() => sendMessage()} className="btn-primary"
              disabled={loading || !input.trim()}
              style={{ padding:'11px 16px', flexShrink:0, opacity:(!input.trim()||loading)?0.5:1 }}>
              {loading ? <RefreshCw size={17} style={{ animation:'spin 1s linear infinite' }}/> : <Send size={17}/>}
            </button>
          </div>
          <p style={{ fontSize:'0.7rem', color:'var(--text-muted)', margin:'5px 0 0', textAlign:'center' }}>
            Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
}
