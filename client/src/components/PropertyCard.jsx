import React from 'react'
import { motion } from 'framer-motion'
import { MapPin, Home as HomeIcon, CheckCircle, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const PropertyCard = ({ property }) => {
  const navigate = useNavigate();
  
  // Use professional placeholders if none provided
  const imageUrl = property.image_url || `https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80`;

  return (
    <motion.div 
      className="property-card"
      whileHover={{ y: -5 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onClick={() => navigate(`/property/${property.id}`)}
    >
      <div className="property-image-container">
        <img src={imageUrl} alt={property.name} className="property-image" />
        <div className={`status-badge ${property.status}`}>
          {property.status === 'occupied' ? <CheckCircle size={14} /> : <Clock size={14} />}
          <span>{property.status}</span>
        </div>
      </div>
      
      <div className="property-info">
        <h3 className="property-name">{property.name}</h3>
        <p className="property-address">
          <MapPin size={14} />
          {property.address}
        </p>
        <div className="property-meta">
          <span className="property-type">{property.type}</span>
          <span className="dot">•</span>
          <span className="property-tasks">2 Maintenance Tasks</span>
        </div>
      </div>
    </motion.div>
  )
}

export default PropertyCard
