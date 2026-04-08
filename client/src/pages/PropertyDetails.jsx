import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApi } from '../hooks/useApi'
import {
  ArrowLeft, Users, Wrench, Package, Building2,
  Phone, Mail, AlertTriangle, CheckSquare, Plus, FileText,
  CreditCard, LayoutGrid, Edit, Save, X, Upload
} from 'lucide-react'

import ReportIssueModal from '../components/ReportIssueModal'
import AddAssetModal from '../components/AddAssetModal'
import AddTenantModal from '../components/AddTenantModal'

const PropertyDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: properties, loading } = useApi('/properties')
  const [activeTab, setActiveTab] = useState('Overview')
  const [isEditing, setIsEditing] = useState(false)
  
  const property = properties?.find(p => p.id === parseInt(id))
  const [editData, setEditData] = useState(null)

  // Initialize edit data when property is loaded
  React.useEffect(() => {
    if (property) setEditData(property)
  }, [property])

  const [editFile, setEditFile] = useState(null)

  const handleEditFileChange = async (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setEditFile(selectedFile)
      const data = new FormData()
      data.append('receipt', selectedFile)
      try {
        const response = await fetch('http://localhost:5000/api/upload-receipt', {
          method: 'POST',
          body: data,
        })
        const result = await response.json()
        setEditData({ ...editData, image_url: `http://localhost:5000${result.url}` })
      } catch (err) {
        console.error('Upload failed:', err)
      }
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      await fetch(`http://localhost:5000/api/properties/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData),
      })
      setIsEditing(false)
      window.location.reload()
    } catch (err) {
      console.error('Update failed:', err)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this property? This action cannot be undone.")) return;
    try {
      await fetch(`http://localhost:5000/api/properties/${id}`, { method: 'DELETE' });
      navigate('/');
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  }

  const [historyYear, setHistoryYear] = useState('')
  const [historyValuation, setHistoryValuation] = useState('')

  const handleAddHistory = async (e) => {
    e.preventDefault();
    if (!historyYear || !historyValuation) return;
    try {
      await fetch(`http://localhost:5000/api/properties/${id}/valuations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year: historyYear, evaluation: historyValuation }),
      });
      setHistoryYear('');
      setHistoryValuation('');
      alert('Valuation history added! It will now appear on the dashboard line graph.');
    } catch (err) {
      console.error('Failed to add valuation history:', err);
    }
  }

  if (loading) return (
    <div className="container loading-state">
      <div className="spinner"></div>
      <p>Loading property details...</p>
    </div>
  )

  if (!property) return (
    <div className="container error-state">
      <p>Property not found.</p>
      <button onClick={() => navigate('/')} className="back-btn" style={{ marginTop: 16 }}>
        <ArrowLeft size={18} /> Back to Dashboard
      </button>
    </div>
  )

  const tabs = [
    { name: 'Overview', icon: <LayoutGrid size={18} /> },
    { name: 'Tenant',   icon: <Users size={18} /> },
    { name: 'Maintenance', icon: <Wrench size={18} /> },
    { name: 'Assets',  icon: <Package size={18} /> },
  ]

  return (
    <div className="container">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <header className="details-header">
        <div className="details-main">
          <h1>{property.name}</h1>
          <p className="address">{property.address}</p>
        </div>
        <div className="header-actions">
          <div className={`status-pill ${property.status}`}>
            {property.status}
          </div>
          <button className="edit-icon-btn" onClick={() => setIsEditing(!isEditing)}>
            {isEditing ? <X size={20} /> : <Edit size={20} />}
          </button>
        </div>
      </header>

      {isEditing ? (
        <form className="edit-form card" onSubmit={handleUpdate}>
          <div className="form-group">
            <label>Name</label>
            <input value={editData.name} onChange={e => setEditData({...editData, name: e.target.value})} />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input value={editData.address} onChange={e => setEditData({...editData, address: e.target.value})} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Type</label>
              <select value={editData.type} onChange={e => setEditData({...editData, type: e.target.value})}>
                <option value="Apartment">Apartment</option>
                <option value="House">House</option>
                <option value="Studio">Studio</option>
                <option value="Villa">Villa</option>
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={editData.status} onChange={e => setEditData({...editData, status: e.target.value})}>
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Valuation ($)</label>
              <input type="number" value={editData.evaluation} onChange={e => setEditData({...editData, evaluation: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Valuation Year</label>
              <input type="number" value={editData.evaluation_year} onChange={e => setEditData({...editData, evaluation_year: e.target.value})} />
            </div>
          </div>
          <div className="form-group">
            <label>Property Image</label>
            <div className="upload-box" onClick={() => document.getElementById('edit-file-input').click()} style={{ padding: '15px' }}>
              {editData.image_url ? (
                <img src={editData.image_url} alt="Preview" className="upload-preview" style={{ height: '100px' }} />
              ) : (
                <>
                  <Upload size={24} />
                  <p>{editFile ? editFile.name : 'Upload New Image'}</p>
                </>
              )}
              <input id="edit-file-input" type="file" onChange={handleEditFileChange} hidden />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, borderTop: '1px solid #eee', paddingTop: 24 }}>
            <button type="button" onClick={handleDelete} className="btn-small" style={{ backgroundColor: '#fff', color: '#FF385C', border: '1px solid #FF385C' }}>
              Delete Property
            </button>
            <button type="submit" className="btn-primary"><Save size={18} /> Save Changes</button>
          </div>

          <div className="form-group" style={{ marginTop: 40, borderTop: '1px solid #eee', paddingTop: 24 }}>
            <label>Add Historical Valuation (For Dashboard Graph)</label>
            <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
              <input type="number" placeholder="Year i.e. 2024" value={historyYear} onChange={e => setHistoryYear(e.target.value)} style={{ flex: 1 }} />
              <input type="number" placeholder="Valuation ($)" value={historyValuation} onChange={e => setHistoryValuation(e.target.value)} style={{ flex: 2 }} />
              <button type="button" onClick={handleAddHistory} className="btn-small">Add History</button>
            </div>
          </div>
        </form>
      ) : (
        <div className="details-grid">
          {/* ... existing details grid content ... */}
        <section className="details-sidebar">
          <div className="details-image">
            <img
              src={property.image_url || `https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80`}
              alt={property.name}
            />
          </div>

          <nav className="details-nav">
            {tabs.map(tab => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`details-nav-item ${activeTab === tab.name ? 'active' : ''}`}
              >
                {tab.icon}
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </section>

        <section className="details-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'Overview'     && <OverviewTab property={property} />}
              {activeTab === 'Tenant'       && <TenantTab propertyId={property.id} />}
              {activeTab === 'Maintenance'  && <MaintenanceTab propertyId={property.id} />}
              {activeTab === 'Assets'       && <AssetsTab propertyId={property.id} />}
            </motion.div>
          </AnimatePresence>
        </section>
        </div>
      )}
    </div>
  )
}

/* ─────────────────────── Tab sub-components ─────────────────────── */

const OverviewTab = ({ property }) => {
  const { data: tenants } = useApi('/tenants');
  const { data: maintenance } = useApi('/maintenance');
  
  const propertyTenants = tenants?.filter(t => t.property_id === property?.id) || [];
  const propertyTasks = maintenance?.filter(m => m.property_id === property?.id && m.status !== 'completed') || [];
  
  const currentTenant = propertyTenants.find(t => t.status === 'active');
  
  return (
    <div className="tab-pane">
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Monthly Rent</div>
          <div className="stat-value">{currentTenant ? `$${Number(currentTenant.rent_amount).toLocaleString()}` : '-'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Tasks</div>
          <div className="stat-value">{propertyTasks.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Valuation ({property.evaluation_year || 'N/A'})</div>
          <div className="stat-value">{property.evaluation ? `$${Number(property.evaluation).toLocaleString()}` : '-'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Lease Ends</div>
          <div className="stat-value">{currentTenant && currentTenant.lease_end ? new Date(currentTenant.lease_end).toLocaleDateString() : '-'}</div>
        </div>
      </div>

      <div className="info-block">
        <h3>Description</h3>
        <p>
          This {property.type ? property.type.toLowerCase() : 'property'} offers a cosy atmosphere
          with modern amenities. Perfect for long-term rentals.
        </p>
      </div>
    </div>
  )
}

const TenantTab = ({ propertyId }) => {
  const { data: tenants, loading, error, refetch } = useApi('/tenants');
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading tenants</div>;
  
  const propertyTenants = tenants?.filter(t => t.property_id === propertyId);
  const currentTenant = propertyTenants?.find(t => t.status === 'active');

  return (
    <div className="tab-pane">
      <div className="info-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3>Current Tenant</h3>
          {!currentTenant && <button className="btn-small" onClick={() => setIsModalOpen(true)}><Plus size={14} /> Add Tenant</button>}
        </div>
        
        {currentTenant ? (
          <div className="tenant-info-card">
            <div className="avatar">{currentTenant.name.charAt(0).toUpperCase()}</div>
            <div className="details">
              <h4>{currentTenant.name}</h4>
              {currentTenant.email && <p><Mail size={14} /> {currentTenant.email}</p>}
              {currentTenant.phone && <p><Phone size={14} /> {currentTenant.phone}</p>}
            </div>
          </div>
        ) : (
          <p style={{ color: '#717171', marginBottom: 24 }}>No active tenant for this property.</p>
        )}

        <h3>Past Tenants</h3>
        {propertyTenants?.filter(t => t.status !== 'active').length === 0 && <p style={{ color: '#717171' }}>No past tenants.</p>}
        {propertyTenants?.filter(t => t.status !== 'active').map(t => (
          <div key={t.id} style={{ padding: '12px 0', borderBottom: '1px solid #eee' }}>{t.name} (Lease ended: {t.lease_end || 'N/A'})</div>
        ))}
      </div>
      <AddTenantModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onCreated={refetch} propertyId={propertyId} />
    </div>
  )
}

const MaintenanceTab = ({ propertyId }) => {
  const { data: maintenance, loading, error, refetch } = useApi('/maintenance');
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading maintenance</div>;
  
  const propertyTasks = maintenance?.filter(m => m.property_id === propertyId) || [];

  return (
    <div className="tab-pane">
      <div className="section-header">
        <h3>Maintenance Log</h3>
        <button className="btn-small" onClick={() => setIsModalOpen(true)}><Plus size={14} /> Report Issue</button>
      </div>

      <div className="task-list">
        {propertyTasks.length === 0 && <p style={{ color: '#717171' }}>No maintenance issues reported.</p>}
        {propertyTasks.map(task => (
          <div key={task.id} className={`task-item ${task.priority === 'urgent' || task.priority === 'high' ? 'high' : ''}`}>
            <div className="task-icon">
              {task.status === 'completed' ? <CheckSquare size={18} /> : <AlertTriangle size={18} />}
            </div>
            <div className="task-details">
              <h4>{task.issue} - {task.priority.toUpperCase()}</h4>
              <p>Reported on {new Date(task.reported_date).toLocaleDateString()} {task.cost ? `| Cost: $${task.cost}` : ''}</p>
              {task.receipt_url && <a href={task.receipt_url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#FF385C' }}>View Receipt</a>}
            </div>
            <div className="task-status">{task.status.toUpperCase()}</div>
          </div>
        ))}
      </div>
      <ReportIssueModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onCreated={refetch} propertyId={propertyId} />
    </div>
  )
}

const AssetsTab = ({ propertyId }) => {
  const { data: assets, loading, error, refetch } = useApi('/assets');
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error loading assets</div>;
  
  const propertyAssets = assets?.filter(a => a.property_id === propertyId) || [];

  return (
    <div className="tab-pane">
      <div className="section-header" style={{ marginBottom: 20 }}>
        <h3>Consumables &amp; Assets</h3>
        <button className="btn-small" onClick={() => setIsModalOpen(true)}><Plus size={14} /> Add Asset</button>
      </div>
      
      <div className="asset-grid">
        {propertyAssets.length === 0 && <p style={{ color: '#717171', gridColumn: 'span 2' }}>No assets added yet.</p>}
        {propertyAssets.map(asset => (
           <div key={asset.id} className="asset-card">
              <div className="asset-icon"><Package size={20} /></div>
              <div className="asset-info">
                <h4>{asset.name}</h4>
                <p>Warranty: {new Date(asset.warranty_expiry).toLocaleDateString()}</p>
                {asset.manual_url && <a href={asset.manual_url} target="_blank" rel="noreferrer">View Manual / Inv</a>}
              </div>
           </div>
        ))}
      </div>
      <AddAssetModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onCreated={refetch} propertyId={propertyId} />
    </div>
  )
}

export default PropertyDetails
