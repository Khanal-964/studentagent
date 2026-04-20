import React, { useState } from 'react';
import { MapPin, Navigation, Star, Clock, ExternalLink, Search } from 'lucide-react';

const SAMPLE_PLACES = [
  { id:1, name:'City Public Library', type:'Library', rating:4.8, distance:'0.3 km', duration:'5 min walk', hours:'8AM – 9PM', tags:['Quiet','Free WiFi','Study Rooms'], color:'#7c3aed' },
  { id:2, name:'Brew & Study Café', type:'Café', rating:4.5, distance:'0.6 km', duration:'8 min walk', hours:'7AM – 10PM', tags:['Coffee','WiFi','Outlets'], color:'#f59e0b' },
  { id:3, name:'University Reading Room', type:'Library', rating:4.7, distance:'1.2 km', duration:'15 min walk', hours:'24/7', tags:['24/7','Silent','AC'], color:'#3b82f6' },
  { id:4, name:'The Focus Hub', type:'Co-working', rating:4.6, distance:'1.5 km', duration:'18 min walk', hours:'6AM – 11PM', tags:['Quiet Pods','Whiteboard','Printing'], color:'#10b981' },
  { id:5, name:'Lakeside Study Park', type:'Outdoor', rating:4.3, distance:'0.8 km', duration:'10 min walk', hours:'6AM – 8PM', tags:['Fresh Air','Scenic','Peaceful'], color:'#ec4899' },
];

const TYPE_ICONS = { Library:'📚', Café:'☕', 'Co-working':'💼', Outdoor:'🌿', Default:'📍' };

export default function LocationPage() {
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('All');
  const [selected, setSelected] = useState(null);
  const [locating, setLocating] = useState(false);

  const types = ['All', ...new Set(SAMPLE_PLACES.map(p => p.type))];
  const filtered = SAMPLE_PLACES.filter(p =>
    (filter === 'All' || p.type === filter) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const locate = () => {
    setLocating(true);
    setTimeout(() => { setLocating(false); }, 2000);
  };

  return (
    <div className="fade-in">
      {/* Header */}
      <div className="glass-card" style={{ padding:'20px 24px', marginBottom:20, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:12 }}>
        <div>
          <h2 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.1rem', fontWeight:700, margin:'0 0 4px' }}>
            📍 Find Study Spots Near You
          </h2>
          <p style={{ fontSize:'0.82rem', color:'var(--text-secondary)', margin:0 }}>Libraries, cafés, and co-working spaces to boost your focus</p>
        </div>
        <button id="locate-btn" onClick={locate} className="btn-primary" disabled={locating}>
          <Navigation size={16}/> {locating ? 'Locating...' : 'Use My Location'}
        </button>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'380px 1fr', gap:20 }}>
        {/* Left: Search + list */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Search */}
          <div style={{ position:'relative' }}>
            <Search size={16} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }}/>
            <input className="input-field" placeholder="Search study spots..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft:42 }} />
          </div>

          {/* Type filters */}
          <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
            {types.map(t => (
              <button key={t} onClick={() => setFilter(t)} style={{
                padding:'5px 12px', borderRadius:20, border:'1px solid var(--border)', cursor:'pointer', fontSize:'0.78rem', fontWeight:500,
                background: filter===t ? 'rgba(124,58,237,0.15)' : 'var(--bg-card)',
                color: filter===t ? 'var(--accent-purple-light)' : 'var(--text-secondary)',
              }}>{t}</button>
            ))}
          </div>

          {/* Results */}
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {filtered.map(place => (
              <div key={place.id} onClick={() => setSelected(place)}
                className="glass-card" style={{
                  padding:'14px 16px', cursor:'pointer',
                  border: selected?.id===place.id ? `1px solid ${place.color}60` : '1px solid var(--border)',
                  background: selected?.id===place.id ? `${place.color}08` : 'var(--bg-card)',
                }}
              >
                <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
                  <div style={{ width:42, height:42, borderRadius:12, background:`${place.color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.2rem', flexShrink:0 }}>
                    {TYPE_ICONS[place.type] || TYPE_ICONS.Default}
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:600, fontSize:'0.88rem', color:'var(--text-primary)', marginBottom:3 }}>{place.name}</div>
                    <div style={{ display:'flex', alignItems:'center', gap:10, fontSize:'0.75rem', color:'var(--text-muted)', marginBottom:6 }}>
                      <span style={{ display:'flex', alignItems:'center', gap:3 }}><MapPin size={11}/>{place.distance}</span>
                      <span style={{ display:'flex', alignItems:'center', gap:3 }}><Clock size={11}/>{place.duration}</span>
                      <span style={{ display:'flex', alignItems:'center', gap:3 }}><Star size={11} color='#f59e0b' fill='#f59e0b'/>{place.rating}</span>
                    </div>
                    <div style={{ display:'flex', gap:5, flexWrap:'wrap' }}>
                      {place.tags.map(tag => (
                        <span key={tag} className="badge" style={{ background:`${place.color}15`, color:place.color, fontSize:'0.63rem' }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Map + detail */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Map embed */}
          <div className="glass-card" style={{ overflow:'hidden', borderRadius:16, flex:'0 0 340px' }}>
            <iframe
              title="map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.4605!2d85.3240!3d27.7172!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39eb190a74cc8b29%3A0x3e3699f4a5e7f4e1!2sKathmandu%2C+Nepal!5e0!3m2!1sen!2s!4v1&libraries=places"
              width="100%" height="340"
              style={{ border:0, display:'block', filter:'invert(0.9) hue-rotate(180deg)' }}
              loading="lazy"
              allowFullScreen
            />
          </div>

          {/* Selected detail */}
          {selected ? (
            <div className="glass-card" style={{ padding:22 }}>
              <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:16 }}>
                <div style={{ width:52, height:52, borderRadius:14, background:`${selected.color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.6rem' }}>
                  {TYPE_ICONS[selected.type]}
                </div>
                <div>
                  <h3 style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:'1.1rem', fontWeight:700, margin:'0 0 4px', color:'var(--text-primary)' }}>{selected.name}</h3>
                  <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                    <span className="badge" style={{ background:`${selected.color}15`, color:selected.color }}>{selected.type}</span>
                    <span style={{ display:'flex', alignItems:'center', gap:4, fontSize:'0.8rem', color:'#f59e0b' }}>
                      <Star size={12} fill="#f59e0b"/> {selected.rating}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:16 }}>
                {[
                  { icon:MapPin, label:'Distance', val:selected.distance },
                  { icon:Navigation, label:'Walk Time', val:selected.duration },
                  { icon:Clock, label:'Open Hours', val:selected.hours },
                  { icon:Star, label:'Rating', val:`${selected.rating}/5.0` },
                ].map(({ icon:Icon, label, val }) => (
                  <div key={label} style={{ padding:'10px 14px', borderRadius:10, background:'var(--bg-secondary)', display:'flex', alignItems:'center', gap:10 }}>
                    <Icon size={15} color={selected.color}/>
                    <div>
                      <div style={{ fontSize:'0.7rem', color:'var(--text-muted)' }}>{label}</div>
                      <div style={{ fontSize:'0.85rem', fontWeight:600, color:'var(--text-primary)' }}>{val}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:16 }}>
                {selected.tags.map(t => <span key={t} className="badge" style={{ background:`${selected.color}15`, color:selected.color }}>{t}</span>)}
              </div>
              <a href={`https://www.google.com/maps/search/${encodeURIComponent(selected.name)}`} target="_blank" rel="noreferrer" className="btn-primary" style={{ display:'inline-flex', textDecoration:'none', background:`linear-gradient(135deg,${selected.color},${selected.color}aa)` }}>
                <ExternalLink size={15}/> Open in Google Maps
              </a>
            </div>
          ) : (
            <div className="glass-card" style={{ padding:30, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:10 }}>
              <MapPin size={40} style={{ opacity:0.2 }}/>
              <p style={{ color:'var(--text-muted)', margin:0, fontSize:'0.88rem', textAlign:'center' }}>Select a study spot from the list to see details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
