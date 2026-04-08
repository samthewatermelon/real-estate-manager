import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload } from 'lucide-react';
import { postData } from '../hooks/useApi';

const AddTenantModal = ({ isOpen, onClose, onCreated, propertyId }) => {
  const [formData, setFormData] = useState({
    property_id: propertyId,
    name: '',
    email: '',
    phone: '',
    rent_amount: '',
    lease_start: '',
    lease_end: '',
    status: 'active'
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await postData('/tenants', formData);
      onCreated();
      setFormData({ property_id: propertyId, name: '', email: '', phone: '', rent_amount: '', lease_start: '', lease_end: '', status: 'active' });
    } catch (err) {
      console.error('Failed to add tenant:', err);
    } finally {
      setLoading(false);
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
              <h2>Add Tenant</h2>
              <button className="close-btn" onClick={onClose}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. John Doe" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="john@example.com" />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+1 234 567 8900" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Monthly Rent ($)</label>
                  <input type="number" value={formData.rent_amount} onChange={e => setFormData({...formData, rent_amount: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="active">Active</option>
                    <option value="past">Past</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Lease Start</label>
                  <input type="date" value={formData.lease_start} onChange={e => setFormData({...formData, lease_start: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Lease End (Optional)</label>
                  <input type="date" value={formData.lease_end} onChange={e => setFormData({...formData, lease_end: e.target.value})} />
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Adding Tenant...' : 'Add Tenant'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
export default AddTenantModal;
