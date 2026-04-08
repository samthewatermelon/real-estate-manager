import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApi, postData } from '../hooks/useApi'
import PropertyCard from '../components/PropertyCard'
import { LayoutGrid, List, TrendingUp, TrendingDown, DollarSign, Briefcase, PieChart as PieChartIcon } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const Home = () => {
  const location = useLocation()
  const isDashboard = location.pathname === '/'
  const { data: properties, loading: propLoading, error: propError } = useApi('/properties')
  const { data: stats, loading: statsLoading } = useApi('/dashboard-stats')
  const { data: valuationsHistory } = useApi('/dashboard-valuations')
  
  const [viewMode, setViewMode] = useState('grid')

  const containerVariants = {

    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  if (propLoading || statsLoading) return (
    <div className="container loading-state">
      <div className="spinner"></div>
      <p>Loading your cosy properties and stats...</p>
    </div>
  )

  if (propError) return <div className="container error-state">Error: {propError}</div>

  return (
    <div className="container">
      <header className="home-header">
        <div className="header-text">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            {isDashboard ? 'Welcome back, host.' : 'Your Properties'}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            {isDashboard ? 'Here is your financial overview and portfolio performance.' : 'Manage your real estate listings and properties here.'}
          </motion.p>
        </div>
        
        {!isDashboard && (
          <div className="view-toggle">
            <button className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}><LayoutGrid size={18} /></button>
            <button className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}><List size={18} /></button>
          </div>
        )}
      </header>

      {/* Dashboard Stats Panel */}
      {isDashboard && stats && (
        <>
          <motion.div className="dashboard-metrics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div className="metric-card wide-card" style={{ gridColumn: 'span 2' }}>
            <div style={{ width: '100%', height: 260, display: 'flex', flexDirection: 'column' }}>
              <h4 style={{ color: '#717171', marginBottom: 16 }}>Asset Valuation vs Net Income ($)</h4>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={(!valuationsHistory || valuationsHistory.length < 2) ? [
                  { year: 2020, total: 450000, net_income: 90000 },
                  { year: 2021, total: 480000, net_income: 95000 },
                  { year: 2022, total: 540000, net_income: 110000 },
                  { year: 2023, total: 580000, net_income: 115000 },
                  { year: 2024, total: 610000, net_income: 125000 },
                  { year: 2025, total: 650000, net_income: 140000 },
                  { year: 2026, total: 685000, net_income: 145000 },
                ] : valuationsHistory}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                  <XAxis dataKey="year" tickLine={false} axisLine={false} />
                  <YAxis yAxisId="left" tickFormatter={(val) => `$${val/1000}k`} tickLine={false} axisLine={false} />
                  <YAxis yAxisId="right" orientation="right" tickFormatter={(val) => `$${val/1000}k`} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="total" name="Valuation" stroke="#FF385C" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line yAxisId="right" type="monotone" dataKey="net_income" name="Net Income" stroke="#00a699" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
              {(!valuationsHistory || valuationsHistory.length < 2) && <p style={{fontSize: 12, color: '#aaa', textAlign: 'center', marginTop: 10}}>* Displaying placeholder data due to insufficient history logged.</p>}
            </div>
          </div>

          <div className="metric-card wide-card">
            <div style={{ width: '100%', height: 260, display: 'flex', flexDirection: 'column' }}>
              <h4 style={{ color: '#717171', marginBottom: 16 }}>Revenue vs Losses Overview</h4>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={(stats.total_revenue === 0 && stats.total_losses === 0) ? [
                      { name: 'Revenue', value: 36000 },
                      { name: 'Losses', value: 4500 }
                    ] : [
                      { name: 'Revenue', value: stats.total_revenue },
                      { name: 'Losses', value: stats.total_losses }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#00a699" />
                    <Cell fill="#FF385C" />
                  </Pie>
                  <Tooltip formatter={(val) => `$${Number(val).toLocaleString()}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
              {(stats.total_revenue === 0 && stats.total_losses === 0) && <p style={{fontSize: 12, color: '#aaa', textAlign: 'center', marginTop: 10}}>* Displaying placeholder data due to 0 logged transactions.</p>}
            </div>
          </div>
        </motion.div>
        
        <motion.div className="dashboard-metrics" style={{ marginTop: 20 }} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <div className="metric-card highlight">
            <div className="metric-icon"><Briefcase size={20} /></div>
            <div className="metric-details">
              <h4>Total Asset Value</h4>
              <p>${Number(stats.total_asset_value || 0).toLocaleString()}</p>
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-icon"><TrendingUp size={20} color="#00a699" /></div>
            <div className="metric-details">
              <h4>Annual Revenue</h4>
              <p>${Number(stats.total_revenue || 0).toLocaleString()}</p>
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-icon"><TrendingDown size={20} color="#FF385C" /></div>
            <div className="metric-details">
              <h4>Maintenance Losses</h4>
              <p>${Number(stats.total_losses || 0).toLocaleString()}</p>
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-icon"><TrendingDown size={20} color="#FF385C" /></div>
            <div className="metric-details">
              <h4>Depreciation (Est 2.5%)</h4>
              <p>${Number(stats.total_depreciation || 0).toLocaleString()}</p>
            </div>
          </div>
          <div className="metric-card wide-card">
            <div className="metric-icon"><DollarSign size={20} /></div>
            <div className="metric-details">
              <h4 style={{ textTransform: 'capitalize' }}>Current Combined Income ({stats.income_frequency || 'annual'})</h4>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ cursor: 'text' }}>
                  Base: ${Number(stats.combined_income || 0).toLocaleString()} <span style={{fontSize: 12, color: '#717171'}}>(See Profile)</span>
                </span>
                <span style={{ fontWeight: 600, color: stats.out_of_pocket > 0 ? '#00a699' : '#FF385C', marginTop: '4px' }}>
                  Net Est: ${Number(stats.out_of_pocket || 0).toLocaleString()} (Includes Property)
                </span>
              </div>
            </div>
          </div>

        </motion.div>
        </>
      )}

      {!isDashboard && (
        <motion.div 
          className={viewMode === 'grid' ? "property-grid" : "property-list"}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {properties?.map(property => (
            <div key={property.id} className={viewMode === 'list' ? "list-item-wrapper" : ""}>
              <PropertyCard property={property} />
            </div>
          ))}
        </motion.div>
      )}
    </div>
  )
}

export default Home
