import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload } from 'lucide-react';
import { postData } from '../hooks/useApi';

const AddAssetModal = ({ isOpen, onClose, onCreated, propertyId }) => {
  const [formData, setFormData] = useState({
    property_id: propertyId,
    name: '',
    category: 'Appliance',
    purchase_date: '',
    warranty_expiry: '',
    warranty_info: '',
    manual_url: ''
  });
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      const data = new FormData();
      data.append('receipt', selectedFile);
      try {
        const response = await fetch('http://localhost:5000/api/upload-receipt', {
          method: 'POST',
          body: data,
        });
        const result = await response.json();
        setFormData({ ...formData, manual_url: `http://localhost:5000${result.url}` });
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await postData('/assets', formData);
      onCreated();
      setFormData({ property_id: propertyId, name: '', category: 'Appliance', purchase_date: '', warranty_expiry: '', warranty_info: '', manual_url: '' });
      setFile(null);
    } catch (err) {
      console.error('Failed to add asset:', err);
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
              <h2>Add Asset</h2>
              <button className="close-btn" onClick={onClose}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Asset Name</label>
                <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Dishwasher" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option value="Appliance">Appliance</option>
                    <option value="Furniture">Furniture</option>
                    <option value="System">System (HVAC/etc)</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Purchase Date</label>
                  <input type="date" value={formData.purchase_date} onChange={e => setFormData({...formData, purchase_date: e.target.value})} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Warranty Expiry</label>
                  <input type="date" value={formData.warranty_expiry} onChange={e => setFormData({...formData, warranty_expiry: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Warranty Details</label>
                  <input type="text" value={formData.warranty_info} onChange={e => setFormData({...formData, warranty_info: e.target.value})} placeholder="e.g. 5 Years Parts/Labor" />
                </div>
              </div>
              <div className="form-group">
                <label>Manual / Invoice Document</label>
                <div className="upload-box" onClick={() => document.getElementById('asset-file-input').click()} style={{ padding: '15px' }}>
                  {formData.manual_url ? (
                    <p className="success">File uploaded!</p>
                  ) : (
                    <>
                      <Upload size={24} />
                      <p>{file ? file.name : 'Upload Manual'}</p>
                    </>
                  )}
                  <input id="asset-file-input" type="file" onChange={handleFileChange} hidden />
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Adding...' : 'Add Asset'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
export default AddAssetModal;
