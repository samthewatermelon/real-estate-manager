import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save } from 'lucide-react';
import { useApi, postData } from '../hooks/useApi';

const UserSettingsModal = ({ isOpen, onClose, onUpdated }) => {
  const { data: settings, loading } = useApi('/settings');
  const [formData, setFormData] = useState({ combined_income: '0', income_frequency: 'annual' });

  useEffect(() => {
    if (settings && !loading) {
      setFormData({
        combined_income: settings.combined_income || '0',
        income_frequency: settings.income_frequency || 'annual'
      });
    }
  }, [settings, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('http://localhost:5000/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      onUpdated();
      onClose();
    } catch (err) {
      console.error('Failed to update settings:', err);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay" onClick={onClose}>
          <motion.div 
            className="modal-content"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>My Profile & Settings</h2>
              <button className="close-btn" onClick={onClose}><X size={24} /></button>
            </div>
            
            {loading ? <p>Loading...</p> : (
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Current Combined Income ($)</label>
                <div style={{ display: 'flex', gap: 16 }}>
                  <input 
                    type="number" 
                    value={formData.combined_income} 
                    onChange={e => setFormData({...formData, combined_income: e.target.value})} 
                    style={{ flex: 2 }}
                    required 
                  />
                  <select 
                    value={formData.income_frequency} 
                    onChange={e => setFormData({...formData, income_frequency: e.target.value})}
                    style={{ flex: 1 }}
                  >
                    <option value="annual">Annual</option>
                    <option value="monthly">Monthly</option>
                    <option value="fortnightly">Fortnightly</option>
                  </select>
                </div>
                <p style={{fontSize: 12, color: '#717171', marginTop: 4}}>Used across the dashboard to estimate your net tax and out of pocket figures.</p>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: 24 }}>
                <Save size={18} /> Update Profile
              </button>
            </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
export default UserSettingsModal;
