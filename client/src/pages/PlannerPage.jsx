import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, Calendar, CheckCircle, Clock, AlertCircle, Trash2, Edit2, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfWeek, addDays, isSameDay, parseISO } from 'date-fns';

const PRIORITIES = ['low','medium','high'];
const SUBJECTS   = ['Math','Physics','Chemistry','Biology','History','English','Computer Science','Other'];
const STATUS_CFG = {
  pending:     { color:'#f59e0b', label:'Pending',     icon:Clock },
  'in-progress':{ color:'#3b82f6', label:'In Progress', icon:AlertCircle },
  completed:   { color:'#10b981', label:'Completed',   icon:CheckCircle },
  missed:      { color:'#ef4444', label:'Missed',      icon:X },
};
const PRIORITY_COLOR = { low:'#10b981', medium:'#f59e0b', high:'#ef4444' };

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(task || { title:'', description:'', subject:'Math', priority:'medium', due_date:'', status:'pending' });
  const set = (k,v) => setForm(p => ({ ...p, [k]:v }));
  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    await onSave(form);
    onClose();
  };
  return (
    <div className="modal-overlay" onClick={e => { if(e.target===e.currentTarget) onClose(); }}>
      <div className="modal-box">
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24 }}>
          <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.1rem', fontWeight:700, margin:0 }}>
            {task?.id ? 'Edit Task' : 'New Task'}
          </h2>
          <button onClick={onClose} className="btn-ghost" style={{ padding:6 }}><X size={18}/></button>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <div>
            <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>Title *</label>
            <input className="input-field" placeholder="e.g. Complete Chapter 5 exercises" value={form.title} onChange={e => set('title',e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>Description</label>
            <textarea className="input-field" rows={2} placeholder="Additional notes..." value={form.description} onChange={e => set('description',e.target.value)} style={{ resize:'none' }} />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>Subject</label>
              <select className="input-field" value={form.subject} onChange={e => set('subject',e.target.value)}>
                {SUBJECTS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>Priority</label>
              <select className="input-field" value={form.priority} onChange={e => set('priority',e.target.value)}>
                {PRIORITIES.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>Due Date</label>
              <input type="date" className="input-field" value={form.due_date} onChange={e => set('due_date',e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize:'0.82rem', fontWeight:500, color:'var(--text-secondary)', display:'block', marginBottom:5 }}>Status</label>
              <select className="input-field" value={form.status} onChange={e => set('status',e.target.value)}>
                {Object.entries(STATUS_CFG).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display:'flex', gap:10, marginTop:8 }}>
            <button onClick={onClose} className="btn-secondary" style={{ flex:1, justifyContent:'center' }}>Cancel</button>
            <button onClick={handleSave} className="btn-primary" style={{ flex:1, justifyContent:'center' }}>
              {task?.id ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onToggle }) {
  const cfg = STATUS_CFG[task.status] || STATUS_CFG.pending;
  const Icon = cfg.icon;
  return (
    <div style={{
      background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:12,
      padding:'12px 14px', marginBottom:8, transition:'all 0.2s ease',
      borderLeft:`3px solid ${PRIORITY_COLOR[task.priority] || '#7c3aed'}`,
    }}
      onMouseEnter={e => e.currentTarget.style.transform='translateX(3px)'}
      onMouseLeave={e => e.currentTarget.style.transform='none'}
    >
      <div style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
        <button onClick={() => onToggle(task)} style={{ background:'none', border:'none', cursor:'pointer', padding:0, marginTop:1, color:cfg.color, flexShrink:0 }}>
          <Icon size={16} />
        </button>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontSize:'0.85rem', fontWeight:600, color: task.status==='completed' ? 'var(--text-muted)' : 'var(--text-primary)', textDecoration: task.status==='completed' ? 'line-through' : 'none', marginBottom:2 }}>
            {task.title}
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }}>
            <span className="badge badge-purple" style={{ fontSize:'0.65rem' }}>{task.subject}</span>
            <span style={{ fontSize:'0.68rem', color:'var(--text-muted)' }}>{task.due_date ? format(parseISO(task.due_date),'MMM d') : 'No date'}</span>
          </div>
        </div>
        <div style={{ display:'flex', gap:4, flexShrink:0 }}>
          <button onClick={() => onEdit(task)} className="btn-ghost" style={{ padding:5 }}><Edit2 size={12}/></button>
          <button onClick={() => onDelete(task.id)} className="btn-ghost" style={{ padding:5, color:'#ef4444' }}><Trash2 size={12}/></button>
        </div>
      </div>
    </div>
  );
}

export default function PlannerPage() {
  const [tasks, setTasks]       = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask]  = useState(null);
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn:1 }));
  const [filter, setFilter]      = useState('all');
  const [loading, setLoading]    = useState(true);

  useEffect(() => { loadTasks(); }, []);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/planner/tasks');
      setTasks(data.tasks || []);
    } catch {
      // Demo data
      setTasks([
        { id:1, title:'Complete Calculus Assignment', subject:'Math', priority:'high', due_date: new Date().toISOString().split('T')[0], status:'pending', description:'' },
        { id:2, title:'Read Physics Chapter 6', subject:'Physics', priority:'medium', due_date: addDays(new Date(),1).toISOString().split('T')[0], status:'in-progress', description:'' },
        { id:3, title:'Practice Python Problems', subject:'Computer Science', priority:'low', due_date: addDays(new Date(),2).toISOString().split('T')[0], status:'completed', description:'' },
        { id:4, title:'Write History Essay Draft', subject:'History', priority:'high', due_date: addDays(new Date(),3).toISOString().split('T')[0], status:'pending', description:'' },
      ]);
    } finally { setLoading(false); }
  };

  const saveTask = async (form) => {
    try {
      if (form.id) {
        await axios.put(`/api/planner/tasks/${form.id}`, form);
        setTasks(p => p.map(t => t.id===form.id ? { ...t, ...form } : t));
        toast.success('Task updated!');
      } else {
        const { data } = await axios.post('/api/planner/tasks', form);
        setTasks(p => [...p, { ...form, id: data.id || Date.now() }]);
        toast.success('Task added!');
      }
    } catch {
      setTasks(p => form.id ? p.map(t=>t.id===form.id?{...t,...form}:t) : [...p, { ...form, id:Date.now() }]);
      toast.success(form.id ? 'Task updated!' : 'Task added!');
    }
  };

  const deleteTask = async (id) => {
    try { await axios.delete(`/api/planner/tasks/${id}`); } catch {}
    setTasks(p => p.filter(t => t.id !== id));
    toast.success('Task deleted');
  };

  const toggleTask = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await saveTask({ ...task, status: newStatus });
  };

  const weekDays = Array.from({ length:7 }, (_, i) => addDays(weekStart, i));
  const filtered = filter==='all' ? tasks : tasks.filter(t => t.status===filter);
  const statusCounts = Object.fromEntries(Object.keys(STATUS_CFG).map(k => [k, tasks.filter(t=>t.status===k).length]));

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:24, flexWrap:'wrap', gap:12 }}>
        <div style={{ display:'flex', gap:8 }}>
          {Object.entries(STATUS_CFG).map(([k,v]) => (
            <button key={k} onClick={() => setFilter(k==='all'?'all':k)}
              style={{ padding:'6px 12px', borderRadius:20, border:'1px solid var(--border)', background: filter===k?`${v.color}18`:'var(--bg-card)', color: filter===k?v.color:'var(--text-secondary)', fontSize:'0.78rem', fontWeight:500, cursor:'pointer', transition:'all 0.2s' }}>
              {v.label} ({statusCounts[k]||0})
            </button>
          ))}
          <button onClick={() => setFilter('all')} style={{ padding:'6px 12px', borderRadius:20, border:'1px solid var(--border)', background: filter==='all'?'rgba(124,58,237,0.15)':'var(--bg-card)', color: filter==='all'?'var(--accent-purple-light)':'var(--text-secondary)', fontSize:'0.78rem', fontWeight:500, cursor:'pointer' }}>
            All ({tasks.length})
          </button>
        </div>
        <button id="add-task-btn" onClick={() => { setEditTask(null); setShowModal(true); }} className="btn-primary">
          <Plus size={16}/> Add Task
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:20 }}>
        {/* Weekly calendar */}
        <div className="glass-card" style={{ padding:20 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
            <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:0 }}>
              <Calendar size={16} style={{ marginRight:8, verticalAlign:'middle', color:'var(--accent-blue)' }}/>
              Week of {format(weekStart,'MMM d')}
            </h3>
            <div style={{ display:'flex', gap:6 }}>
              <button onClick={() => setWeekStart(d => addDays(d,-7))} className="btn-ghost" style={{ padding:'5px 8px' }}><ChevronLeft size={16}/></button>
              <button onClick={() => setWeekStart(startOfWeek(new Date(),{weekStartsOn:1}))} className="btn-ghost" style={{ padding:'5px 10px', fontSize:'0.75rem' }}>Today</button>
              <button onClick={() => setWeekStart(d => addDays(d,7))} className="btn-ghost" style={{ padding:'5px 8px' }}><ChevronRight size={16}/></button>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:8 }}>
            {weekDays.map(day => {
              const dayTasks = tasks.filter(t => t.due_date && isSameDay(parseISO(t.due_date), day));
              const isToday  = isSameDay(day, new Date());
              return (
                <div key={day.toISOString()} style={{
                  minHeight:120, borderRadius:10, padding:'8px 6px',
                  background: isToday ? 'rgba(124,58,237,0.1)' : 'var(--bg-secondary)',
                  border: isToday ? '1px solid rgba(124,58,237,0.4)' : '1px solid var(--border)',
                }}>
                  <div style={{ textAlign:'center', marginBottom:6 }}>
                    <div style={{ fontSize:'0.65rem', color:'var(--text-muted)', textTransform:'uppercase' }}>{format(day,'EEE')}</div>
                    <div style={{ width:24, height:24, borderRadius:'50%', margin:'2px auto', display:'flex', alignItems:'center', justifyContent:'center', background: isToday ? 'var(--accent-purple)' : 'transparent', fontSize:'0.8rem', fontWeight: isToday ? 700 : 400, color: isToday ? 'white' : 'var(--text-primary)' }}>
                      {format(day,'d')}
                    </div>
                  </div>
                  {dayTasks.map(t => (
                    <div key={t.id} onClick={() => { setEditTask(t); setShowModal(true); }}
                      style={{ padding:'3px 6px', borderRadius:5, marginBottom:3, fontSize:'0.65rem', fontWeight:500, cursor:'pointer', background: `${PRIORITY_COLOR[t.priority]}20`, color: PRIORITY_COLOR[t.priority], overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', border:`1px solid ${PRIORITY_COLOR[t.priority]}30` }}>
                      {t.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Task list */}
        <div className="glass-card" style={{ padding:20 }}>
          <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1rem', fontWeight:600, margin:'0 0 16px' }}>
            All Tasks ({filtered.length})
          </h3>
          {loading ? (
            <div style={{ textAlign:'center', padding:'40px 0' }}><div className="spinner" style={{ margin:'0 auto' }}/></div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:'40px 0', color:'var(--text-muted)' }}>
              <Calendar size={40} style={{ margin:'0 auto 12px', opacity:0.3 }}/>
              <p style={{ margin:0, fontSize:'0.85rem' }}>No tasks yet</p>
              <p style={{ margin:'4px 0 0', fontSize:'0.75rem' }}>Click "Add Task" to get started</p>
            </div>
          ) : filtered.map(t => (
            <TaskCard key={t.id} task={t}
              onEdit={t => { setEditTask(t); setShowModal(true); }}
              onDelete={deleteTask}
              onToggle={toggleTask}
            />
          ))}
        </div>
      </div>

      {showModal && <TaskModal task={editTask} onClose={() => { setShowModal(false); setEditTask(null); }} onSave={saveTask} />}
    </div>
  );
}
