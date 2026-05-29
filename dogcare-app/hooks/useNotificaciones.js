// src/hooks/useNotificaciones.js
import { useState, useEffect } from 'react'

export const useNotificaciones = () => {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const loadNotifications = () => {
    const stored = localStorage.getItem('dogcare_notifications')
    if (stored) {
      const notifs = JSON.parse(stored)
      setNotifications(notifs)
      setUnreadCount(notifs.filter(n => !n.leida).length)
    }
  }

  useEffect(() => {
    loadNotifications()
    
    // Escuchar nuevas notificaciones
    const handleNewNotification = (event) => {
      setNotifications(prev => [event.detail, ...prev])
      setUnreadCount(prev => prev + 1)
    }
    
    window.addEventListener('newNotification', handleNewNotification)
    
    // Recargar notificaciones cada minuto (por si hay cambios en otra pestaña)
    const interval = setInterval(loadNotifications, 60000)
    
    return () => {
      window.removeEventListener('newNotification', handleNewNotification)
      clearInterval(interval)
    }
  }, [])

  const marcarComoLeida = (id) => {
    const updated = notifications.map(notif =>
      notif.id === id ? { ...notif, leida: true } : notif
    )
    setNotifications(updated)
    setUnreadCount(updated.filter(n => !n.leida).length)
    localStorage.setItem('dogcare_notifications', JSON.stringify(updated))
  }

  const marcarTodasComoLeidas = () => {
    const updated = notifications.map(notif => ({ ...notif, leida: true }))
    setNotifications(updated)
    setUnreadCount(0)
    localStorage.setItem('dogcare_notifications', JSON.stringify(updated))
  }

  const eliminarNotificacion = (id) => {
    const updated = notifications.filter(notif => notif.id !== id)
    setNotifications(updated)
    setUnreadCount(updated.filter(n => !n.leida).length)
    localStorage.setItem('dogcare_notifications', JSON.stringify(updated))
  }

  const crearNotificacion = (tipo, titulo, mensaje, link, icon, color) => {
    const newNotification = {
      id: Date.now(),
      tipo,
      titulo,
      mensaje,
      link: link || '#',
      icon: icon || getIconByTipo(tipo),
      color: color || getColorByTipo(tipo),
      fecha: new Date().toISOString(),
      leida: false
    }
    
    const updated = [newNotification, ...notifications]
    setNotifications(updated)
    setUnreadCount(prev => prev + 1)
    localStorage.setItem('dogcare_notifications', JSON.stringify(updated))
    
    return newNotification
  }

  const getIconByTipo = (tipo) => {
    const icons = {
      cita: '📅',
      vacuna: '💉',
      promocion: '🎉',
      sistema: '🐾',
      recordatorio: '⏰',
      exito: '✅',
      error: '❌'
    }
    return icons[tipo] || '🔔'
  }

  const getColorByTipo = (tipo) => {
    const colors = {
      cita: '#2196F3',
      vacuna: '#4CAF50',
      promocion: '#FF9800',
      sistema: '#EC5B13',
      recordatorio: '#9C27B0',
      exito: '#4CAF50',
      error: '#F44336'
    }
    return colors[tipo] || '#EC5B13'
  }

  return {
    notifications,
    unreadCount,
    marcarComoLeida,
    marcarTodasComoLeidas,
    eliminarNotificacion,
    crearNotificacion
  }
}