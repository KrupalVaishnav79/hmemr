import { useEffect, useState } from 'react';
import apiClient from '../shared/apiClient';

export default function Settings() {
  const [settings, setSettings] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiClient.get('/dashboard/settings').then((res) => setSettings(res.data));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    await apiClient.put('/dashboard/settings', {
      ...settings,
      taxRatePercent: Number(settings.taxRatePercent),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (!settings) return <div className="card">Loading settings...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Hospital Settings</h1>
      </div>

      <div className="card" style={{ maxWidth: 680 }}>
        {saved && (
          <div style={{ background: '#dcfce7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 14 }}>
            Settings saved successfully!
          </div>
        )}
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="form-group">
            <label>Hospital Name</label>
            <input className="input" value={settings.hospitalName} onChange={(e) => setSettings({ ...settings, hospitalName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Tagline</label>
            <input className="input" value={settings.tagline} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Phone</label>
              <input className="input" value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input className="input" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Address</label>
            <input className="input" value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label>Currency Symbol</label>
              <input className="input" value={settings.currencySymbol} onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Tax Rate (%)</label>
              <input className="input" type="number" value={settings.taxRatePercent} onChange={(e) => setSettings({ ...settings, taxRatePercent: e.target.value })} />
            </div>
          </div>
          <button className="btn" type="submit" style={{ alignSelf: 'flex-start' }}>Save Settings</button>
        </form>
      </div>
    </div>
  );
}
