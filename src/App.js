import React from 'react';
import './App.css';

function App() {
  const [slots] = React.useState([
    { id: 's1', name: 'Skin disease', booked: false },
    { id: 's2', name: 'Vitamin', booked: false },
    { id: 's3', name: 'Fractures', booked: false },
    { id: 's4', name: 'Pains Killers', booked: false },
    { id: 's5', name: 'Blood Disease', booked: false },
    { id: 's6', name: 'Infections', booked: false },
    { id: 's7', name: 'Fever', booked: false },
    { id: 's8', name: 'Cold', booked: false }
  ]);
  
  // State for showing booking success message
  const [bookingStatus, setBookingStatus] = React.useState({ slotId: null, success: false });

  // Function to handle slot booking
  const bookSlot = (slotId) => {
    setBookingStatus({ slotId, success: true });
    // Reset success message after 3 seconds
    setTimeout(() => {
      setBookingStatus({ slotId: null, success: false });
    }, 3000);
  };

  // sample tablets include manufactured_at and expiry_at (ISO)
  const nowIso = new Date().toISOString();
  const daysToMs = d => d * 24 * 3600 * 1000;
  const [tablets, setTablets] = React.useState([
    { id:'t1', slot_id:'s1', name:'Amoxicillin', expiry_duration_days:230, manufactured_at: nowIso, expiry_at: new Date(Date.now()+daysToMs(230)).toISOString(), added_at: nowIso },
    { id:'t2', slot_id:'s2', name:'Multivitamin', expiry_duration_days:120, manufactured_at: nowIso, expiry_at: new Date(Date.now()+daysToMs(120)).toISOString(), added_at: nowIso },
    { id:'t3', slot_id:'s3', name:'Acetaminophen', expiry_duration_days:50, manufactured_at: nowIso, expiry_at: new Date(Date.now()+daysToMs(50)).toISOString(), added_at: nowIso },
    { id:'t4', slot_id:'s4', name:'Aspirin', expiry_duration_days:300, manufactured_at: nowIso, expiry_at: new Date(Date.now()+daysToMs(300)).toISOString(), added_at: nowIso },
    { id:'t5', slot_id:'s5', name:'heparin ', expiry_duration_days:65, manufactured_at: nowIso, expiry_at: new Date(Date.now()+daysToMs(65)).toISOString(), added_at: nowIso },
    { id:'t6', slot_id:'s6', name:'Azithromycin', expiry_duration_days:45, manufactured_at: nowIso, expiry_at: new Date(Date.now()+daysToMs(45)).toISOString(), added_at: nowIso },
    { id:'t7', slot_id:'s7', name:'Paracitamol ', expiry_duration_days:80, manufactured_at: nowIso, expiry_at: new Date(Date.now()+daysToMs(80)).toISOString(), added_at: nowIso },
    { id:'t8', slot_id:'s8', name:'Crocin', expiry_duration_days:15, manufactured_at: nowIso, expiry_at: new Date(Date.now()+daysToMs(15)).toISOString(), added_at: nowIso }
  ]);

  // live current time
  const [currentTime, setCurrentTime] = React.useState(new Date());
  React.useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);


  // add-form state (includes calendar inputs)
  const [newTabletName, setNewTabletName] = React.useState('');
  const [newTabletSlotId, setNewTabletSlotId] = React.useState(slots[0]?.id || '');
  const [newManufacturedDate, setNewManufacturedDate] = React.useState('');
  const [newExpiryDate, setNewExpiryDate] = React.useState('');
  const [newExpiryDuration, setNewExpiryDuration] = React.useState(7);

  const takeTablet = (id) => {
    setTablets(prev => prev.map(t => t.id === id ? { ...t, last_taken_at: new Date().toISOString() } : t));
  };

  const addTablet = () => {
    const name = newTabletName.trim();
    const slotId = newTabletSlotId || (slots.length ? slots[0].id : null);
    if (!name || !slotId) return;

    const manufacturedAt = newManufacturedDate ? new Date(newManufacturedDate).toISOString() : new Date().toISOString();
    let expiryAt;
    if (newExpiryDate) {
      expiryAt = new Date(newExpiryDate).toISOString();
    } else {
      expiryAt = new Date(new Date(manufacturedAt).getTime() + daysToMs(newExpiryDuration)).toISOString();
    }

    const newTablet = {
      id: 't' + Date.now(),
      slot_id: slotId,
      name,
      expiry_duration_days: Number(newExpiryDuration),
      manufactured_at: manufacturedAt,
      expiry_at: expiryAt,
      added_at: new Date().toISOString()
    };
    setTablets(prev => [...prev, newTablet]);
    setNewTabletName('');
    setNewManufacturedDate('');
    setNewExpiryDate('');
    setNewExpiryDuration(7);
  };

  const calculateStatus = (t) => {
    const expiryMs = new Date(t.expiry_at).getTime();
    const diffMs = expiryMs - currentTime.getTime();
    const daysLeft = Math.ceil(diffMs / (24*3600*1000));
    const status = daysLeft < 0 ? 'Expired' : (daysLeft <= 2 ? 'Expiring soon' : 'OK');
    return { daysLeft, status, expiryDate: new Date(expiryMs) };
  };

  // Summary stats for sidebar
  const totalTablets = tablets.length;
  const expiredTablets = tablets.filter(t => new Date(t.expiry_at).getTime() < currentTime.getTime()).length;
  const expiringSoonTablets = tablets.filter(t => {
    const daysLeft = Math.ceil((new Date(t.expiry_at).getTime() - currentTime.getTime())/(24*3600*1000));
    return daysLeft >= 0 && daysLeft <= 2;
  }).length;
  const availableTablets = totalTablets - expiredTablets;

  return (
    <>
    <div className="app-shell">
      <div className="app-container">
      <div className="app-header">
        <div className="logo-container">
          <img src="/logo.svg" alt="MediGo Logo" className="app-logo" />
          <h1 className="app-title">MediGo</h1>
        </div>
      </div>
      <div className="grid" style={{gap:20}}>
        <div>
          <div className="card">
            <h3>Slots & Tablets</h3>

            {/* Add form: name, slot, manufactured (calendar), expiry (calendar) or duration */}
            <div className="form-group">
              <input
                type="text"
                placeholder="Enter tablet name..."
                value={newTabletName}
                onChange={e => setNewTabletName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addTablet(); }}
                className="form-input"
              />
              <select className="form-input" value={newTabletSlotId} onChange={e => setNewTabletSlotId(e.target.value)}>
                {slots.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>

              {/* calendar inputs */}
              <label className="form-label">
                Mfg:
                <input type="date" className="form-input" value={newManufacturedDate} onChange={e => setNewManufacturedDate(e.target.value)} />
              </label>

              <label className="form-label">
                Expiry:
                <input type="date" className="form-input" value={newExpiryDate} onChange={e => setNewExpiryDate(e.target.value)} />
              </label>

              <label className="form-label">
                Duration (days):
                <input type="number" className="form-input form-input-small" min="1" value={newExpiryDuration} onChange={e => setNewExpiryDuration(e.target.value)} />
              </label>

              <button className="btn btn-primary" onClick={addTablet}>Add</button>
            </div>

            <div className="current-time">Current Time: {currentTime.toLocaleString()}</div>

            <div className="slots-grid">
              {[0, 1, 2].map(row => (
                <div key={row} className="slots-row">
                  {slots.slice(row * 3, (row + 1) * 3).map(slot => (
                    <div key={slot.id} className="card slot-card">
                      <div className="slot-header">
                        <strong>{slot.name}</strong>
                        
                      </div>
                      {bookingStatus.slotId === slot.id && bookingStatus.success && (
                        <div className="booking-success">
                          Booking successful! ✓
                        </div>
                      )}
                      <div>
                        {tablets.filter(t => t.slot_id === slot.id).map(t => {
                          const { daysLeft, status, expiryDate } = calculateStatus(t);
                          return (
                            <div key={t.id} className="tablet-row">
                              <div className="tablet-meta">
                                <div><strong>{t.name}</strong> ({t.expiry_duration_days}d)</div>
                                <div style={{fontSize:12,color:'#666',marginTop:4}}>
                                  Days left: {daysLeft} — {status}
                                  <div>Expires: {expiryDate.toLocaleString()}</div>
                                  <div>Manufactured: {t.manufactured_at ? new Date(t.manufactured_at).toLocaleDateString() : '—'}</div>
                                  {t.last_taken_at && <div>Last taken: {new Date(t.last_taken_at).toLocaleString()}</div>}
                                </div>
                              </div>
                              <div className="button-group">
                                <button className="btn btn-primary" onClick={() => takeTablet(t.id)}>Received</button>
                                <button className="btn btn-ghost" onClick={() => bookSlot(slot.id)}>Order</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right sidebar: details */}
        <div>
          <div className="card">
            <h3>Details</h3>
            <div className="sidebar-stats">
              <div className="stat-row">
                <div className="stat-label">Total tablets</div>
                <div className="stat-value">{totalTablets}</div>
              </div>
              <div className="stat-row">
                <div className="stat-label">Expiring soon</div>
                <div className="stat-value">{expiringSoonTablets}</div>
              </div>
              <div className="stat-row">
                <div className="stat-label">Available</div>
                <div className="stat-value">{availableTablets}</div>
              </div>
              <div className="stat-row">
                <div className="stat-label">Expired</div>
                <div className="stat-value">{expiredTablets}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
    <div className="footer">
      Created by TAB
    </div>
    </>
  );
}
  // end of App component

  export default App;

