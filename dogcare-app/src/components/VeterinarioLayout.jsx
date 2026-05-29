// src/components/VeterinarioLayout.jsx
import React from 'react'
import { Outlet } from 'react-router-dom'
import MenuLateral from './MenuLateral'  // ← CAMBIAR a MenuLateral

const VeterinarioLayout = () => {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative', background: 'linear-gradient(135deg, #FFF5F0 0%, #FFFFFF 100%)' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(circle at 20% 50%, rgba(236,91,19,0.03) 0%, transparent 50%)', zIndex: 0 }} />

      <MenuLateral />  {/* ← CAMBIADO */}

      <div style={{ flex: 1, padding: '32px 40px', overflowY: 'auto', maxHeight: '100vh', position: 'relative', zIndex: 5 }}>
        <Outlet />
      </div>
    </div>
  )
}

export default VeterinarioLayout