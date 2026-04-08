import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload } from 'lucide-react';
import { postData } from '../hooks/useApi';

const ReportIssueModal = ({ isOpen, onClose, onCreated, propertyId }) => {
  const [formData, setFormData] = useState({
    property_id: propertyId,
    issue: '',
    description: '',
    priority: 'medium',
    status: 'open',
    cost: 0,
    receipt_url: ''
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
        setFormData({ ...formData, receipt_url: `http://localhost:5000${result.url}` });
      } catch (err) {
        console.error('Upload failed:', err);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await postData('/maintenance', formData);
      onCreated();
      setFormData({ property_id: propertyId, issue: '', description: '', priority: 'medium', status: 'open', cost: 0, receipt_url: '' });
      setFile(null);
    } catch (err) {
      console.error('Failed to create issue:', err);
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
              <h2>Report Issue</h2>
              <button className="close-btn" onClick={onClose}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Issue Title</label>
                <input type="text" value={formData.issue} onChange={e => setFormData({...formData, issue: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select value={formData.priority} onChange={e => setFormData({...formData, priority: e.target.value})}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Cost ($)</label>
                  <input type="number" value={formData.cost} onChange={e => setFormData({...formData, cost: e.target.value})} />
                </div>
              </div>
              <div className="form-group">
                <label>Invoice / Receipt</label>
                <div className="upload-box" onClick={() => document.getElementById('issue-file-input').click()} style={{ padding: '15px' }}>
                  {formData.receipt_url ? (
                    <p className="success">File uploaded!</p>
                  ) : (
                    <>
                      <Upload size={24} />
                      <p>{file ? file.name : 'Upload Document'}</p>
                    </>
                  )}
                  <input id="issue-file-input" type="file" onChange={handleFileChange} hidden />
                </div>
              </div>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Issue'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
export default ReportIssueModal;
