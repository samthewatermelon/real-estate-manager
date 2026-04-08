import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Home as HomeIcon, Building2, Users, CreditCard, Wrench, Package, Plus } from 'lucide-react'
import Home from './pages/Home'
import PropertyDetails from './pages/PropertyDetails'
import Tenants from './pages/Tenants'
import Tax from './pages/Tax'
import AddPropertyModal from './components/AddPropertyModal'
import UserSettingsModal from './components/UserSettingsModal'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('Home')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const handlePropertyCreated = () => {
    setIsModalOpen(false)
    window.location.reload() // Simple refresh to see new property
  }

  return (
    <Router>
      <div className="layout">
        {/* Navigation Bar */}
        <header className="navbar">
          <div className="container nav-content">
            <div className="logo">
              <Building2 className="logo-icon" color="#FF385C" size={32} />
              <span className="logo-text">RealEstateManager</span>
            </div>
            
            <nav className="nav-links">
              <Link to="/" onClick={() => setActiveTab('Home')} className={`nav-item ${activeTab === 'Home' ? 'active' : ''}`}>Dashboard</Link>
              <Link to="/properties" onClick={() => setActiveTab('Properties')} className={`nav-item ${activeTab === 'Properties' ? 'active' : ''}`}>Properties</Link>
              <Link to="/tenants" onClick={() => setActiveTab('Tenants')} className={`nav-item ${activeTab === 'Tenants' ? 'active' : ''}`}>Tenants</Link>
              <Link to="/tax" onClick={() => setActiveTab('Tax')} className={`nav-item ${activeTab === 'Tax' ? 'active' : ''}`}>Tax</Link>
            </nav>

            <div className="user-profile" style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <button 
                className="btn-add" 
                style={{ backgroundColor: 'transparent', color: '#222', border: '1px solid #ddd' }} 
                onClick={() => setIsSettingsOpen(true)}
              >
                <Users size={20} />
                <span>My Profile</span>
              </button>
              <button className="btn-add" onClick={() => setIsModalOpen(true)}>
                <Plus size={20} />
                <span>Add Property</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/properties" element={<Home />} />
              <Route path="/tenants" element={<Tenants />} />
              <Route path="/property/:id" element={<PropertyDetails />} />
              <Route path="/tax" element={<Tax />} />
            </Routes>
          </AnimatePresence>
        </main>

        <footer className="footer">
          <div className="container">
            <p>© 2026 Real Estate Manager - "Cosy Management"</p>
          </div>
        </footer>

        <AddPropertyModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          onCreated={handlePropertyCreated}
        />
        
        <UserSettingsModal 
          isOpen={isSettingsOpen} 
          onClose={() => setIsSettingsOpen(false)}
          onUpdated={() => window.location.reload()}
        />
      </div>
    </Router>
  )
}

export default App
