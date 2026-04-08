import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Home as HomeIcon } from 'lucide-react';
import { postData } from '../hooks/useApi';

const AddPropertyModal = ({ isOpen, onClose, onCreated }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    type: 'Apartment',
    status: 'available',
    image_url: '',
    evaluation: '',
    evaluation_year: new Date().getFullYear()
  });
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const handleFileChange = async (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      // Automatically upload
      const data = new FormData();
      data.append('receipt', selectedFile);

      try {
        const response = await fetch('http://localhost:5000/api/upload-receipt', {
          method: 'POST',
          body: data,
        });
        const result = await response.json();
        setFormData({ ...formData, image_url: `http://localhost:5000${result.url}` });
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await postData('/properties', formData);
      onCreated();
      setFormData({ name: '', address: '', type: 'Apartment', status: 'available', image_url: '', evaluation: '', evaluation_year: new Date().getFullYear() });
      setFile(null);
    } catch (err) {
      console.error('Failed to create property:', err);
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
              <h2>Add New Property</h2>
              <button className="close-btn" onClick={onClose}><X size={24} /></button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Property Name</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={(e) => setFormData({...formData, name: e.target.value})} 
                  placeholder="e.g. Waterfront Villa"
                  required
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <input 
                  type="text" 
                  value={formData.address} 
                  onChange={(e) => setFormData({...formData, address: e.target.value})} 
                  placeholder="Full address"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}>
                    <option value="Apartment">Apartment</option>
                    <option value="House">House</option>
                    <option value="Studio">Studio</option>
                    <option value="Villa">Villa</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Initial Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}>
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Property Evaluation ($)</label>
                  <input 
                    type="number" 
                    value={formData.evaluation} 
                    onChange={(e) => setFormData({...formData, evaluation: e.target.value})} 
                    placeholder="e.g. 500000"
                  />
                </div>
                <div className="form-group">
                  <label>Evaluation Year</label>
                  <input 
                    type="number" 
                    value={formData.evaluation_year} 
                    onChange={(e) => setFormData({...formData, evaluation_year: e.target.value})} 
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Property Image / Receipt</label>
                <div className="upload-box" onClick={() => document.getElementById('file-input').click()}>
                  {formData.image_url ? (
                    <img src={formData.image_url} alt="Preview" className="upload-preview" />
                  ) : (
                    <>
                      <Upload size={32} />
                      <p>{file ? file.name : 'Click to upload property image'}</p>
                    </>
                  )}
                  <input 
                    id="file-input" 
                    type="file" 
                    onChange={handleFileChange} 
                    hidden 
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Creating...' : 'Create Property'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AddPropertyModal;
