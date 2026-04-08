import React from 'react'
import { motion } from 'framer-motion'
import { useApi } from '../hooks/useApi'
import { Users, Mail, Phone, CreditCard, Home } from 'lucide-react'

const Tenants = () => {
  const { data: tenants, loading, error } = useApi('/tenants')

  if (loading) return (
    <div className="container loading-state">
      <div className="spinner"></div>
      <p>Loading tenants...</p>
    </div>
  )

  if (error) return <div className="container error-state">Error connecting to server: {error}</div>

  const hasTenants = tenants && tenants.length > 0

  return (
    <div className="container">
      <header className="home-header">
        <div className="header-text">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            Tenants Registry
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Overview of all current residents and lease statuses.
          </motion.p>
        </div>
      </header>

      {!hasTenants ? (
        <div className="empty-state">
          <Users size={48} color="#dddddd" />
          <h3>No tenants yet</h3>
          <p>Add a tenant to a property to see them listed here.</p>
        </div>
      ) : (
        <div className="tenant-list">
          {tenants.map((tenant, i) => (
            <motion.div
              key={tenant.id}
              className="tenant-card card"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
            >
              <div className="tenant-header">
                <div className="avatar">{tenant.name.charAt(0).toUpperCase()}</div>
                <div className="info">
                  <h3>{tenant.name}</h3>
                  <p className="property-ref">📍 {tenant.property_name || 'Unassigned'}</p>
                </div>
                <span className={`status-pill ${tenant.status || 'active'}`} style={{ marginLeft: 'auto' }}>
                  {tenant.status || 'active'}
                </span>
              </div>

              <div className="tenant-body">
                {tenant.email && <div className="contact-item"><Mail size={16} /> {tenant.email}</div>}
                {tenant.phone && <div className="contact-item"><Phone size={16} /> {tenant.phone}</div>}
                {tenant.rent_amount && (
                  <div className="rent-info">
                    <CreditCard size={16} />
                    <span>${Number(tenant.rent_amount).toLocaleString()}/month</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Tenants
