import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useApi } from '../hooks/useApi';
import { FileText, Upload, Plus } from 'lucide-react';

const Tax = () => {
  const { data: taxes, loading, error, refetch } = useApi('/taxes');
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ year: new Date().getFullYear() - 1, net_income: '' });
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      let noa_url = '';
      if (file) {
        const fileData = new FormData();
        fileData.append('receipt', file);
        const uploadRes = await fetch('http://localhost:5000/api/upload-receipt', { method: 'POST', body: fileData });
        const result = await uploadRes.json();
        noa_url = `http://localhost:5000${result.url}`;
      }

      await fetch('http://localhost:5000/api/taxes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, noa_url })
      });

      setIsAdding(false);
      setFormData({ year: new Date().getFullYear() - 1, net_income: '' });
      setFile(null);
      refetch();
    } catch (err) {
      console.error('Error adding tax record:', err);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="container loading-state"><div className="spinner"></div><p>Loading tax history...</p></div>;
  if (error) return <div className="container error-state">Error: {error}</div>;

  return (
    <div className="container">
      <header className="home-header">
        <div className="header-text">
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>Tax & Income Assessment</motion.h1>
          <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            Manage previous years' Notice of Assessments and net income declarations.
          </motion.p>
        </div>
        <button className="btn-add" onClick={() => setIsAdding(!isAdding)} style={{ backgroundColor: '#222', color: '#fff' }}>
          <Plus size={20} /> Add Assessment
        </button>
      </header>

      {isAdding && (
        <motion.div className="card" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 32 }}>
          <form className="edit-form" onSubmit={handleSubmit}>
            <h3>Log Historical Notice of Assessment</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Tax Year</label>
                <input type="number" required value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Net Income ($)</label>
                <input type="number" required value={formData.net_income} onChange={e => setFormData({...formData, net_income: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label>Upload NOA (PDF/Image)</label>
              <div className="upload-box" onClick={() => document.getElementById('noa-input').click()} style={{ padding: '15px' }}>
                <Upload size={24} />
                <p>{file ? file.name : 'Select File'}</p>
                <input id="noa-input" type="file" onChange={e => setFile(e.target.files[0])} hidden />
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={uploading}>
              {uploading ? 'Saving Data...' : 'Save Assessment'}
            </button>
          </form>
        </motion.div>
      )}

      <div className="tenant-list">
        {(!taxes || taxes.length === 0) && (
          <div className="empty-state" style={{ padding: 40, textAlign: 'center', backgroundColor: '#fff', borderRadius: 16 }}>
            <FileText size={48} color="#ddd" />
            <h3 style={{ marginTop: 16, color: '#222' }}>No tax records yet</h3>
            <p style={{ color: '#717171' }}>Add an assessment to see them mapped on your Dashboard.</p>
          </div>
        )}
        {taxes?.map((tax, i) => (
          <motion.div key={tax.id} className="tenant-card card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="tenant-header" style={{ marginBottom: 0, flex: 1 }}>
              <div className="avatar" style={{ backgroundColor: '#00a699' }}><FileText size={20} color="#fff" /></div>
              <div className="info">
                <h3>Financial Year {tax.year}</h3>
                <p className="property-ref">Net Income: ${Number(tax.net_income).toLocaleString()}</p>
              </div>
            </div>
            {tax.noa_url && (
              <a href={tax.noa_url} target="_blank" rel="noreferrer" className="btn-small" style={{ backgroundColor: '#f0f0f0', color: '#222' }}>
                View NOA Document
              </a>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Tax;
