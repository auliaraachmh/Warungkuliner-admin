import React, { useState, useEffect } from 'react'
import { useLocation, NavLink } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { useAuth } from '../context/AuthContext'
import './tampilan.css'

const pageTitles = {
  '/dashboard': 'Dashboard Analisis',
  '/pesanan': 'Manajemen Pemesanan',
  '/pembayaran-tempo': 'Manajemen Pembayaran Tempo',
  '/menu': 'Manajemen Menu & Stok',
  '/pelanggan': 'Data Pelanggan',
  '/profil': 'Profil Admin',
  '/pengeluaran': 'Pengeluaran & Laporan Keuangan',
  '/laporan': 'Menu Terlaris',
  '/notifikasi': 'Info Terbaru',
}

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth > 768)
  const location = useLocation()
  const { role } = useAuth()

  // Posisi scroll dipakai untuk efek parallax di CSS
  useEffect(() => {
    const geser = () => document.documentElement.style.setProperty('--scroll', window.scrollY)
    geser()
    window.addEventListener('scroll', geser, { passive: true })
    return () => window.removeEventListener('scroll', geser)
  }, [])

  // Salin judul kolom ke tiap sel, dipakai sebagai label kartu di HP
  useEffect(() => {
    const beriLabel = () => document.querySelectorAll('main table').forEach(t => {
      const judul = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim())
      t.querySelectorAll('tbody tr').forEach(tr => [...tr.children].forEach((td, i) => {
        if (judul[i] && !td.hasAttribute('colspan')) td.setAttribute('data-label', judul[i])
      }))
    })
    beriLabel()
    const pantau = new MutationObserver(beriLabel)
    pantau.observe(document.querySelector('main'), { childList: true, subtree: true })
    return () => pantau.disconnect()
  }, [location.pathname])

  // Di HP, tutup sidebar setelah pindah halaman
  useEffect(() => {
    if (window.innerWidth <= 768) setSidebarOpen(false)
  }, [location.pathname])
  const title = pageTitles[location.pathname] || 'Warung Kuliner'

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="konten" style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, marginLeft: sidebarOpen ? 260 : 0, transition: 'margin 0.3s ease' }}>
        <div className="kepala"><Topbar title={title} onMenuClick={() => setSidebarOpen(!sidebarOpen)} /></div>
        <main style={{ flex: 1, padding: 'clamp(12px, 3vw, 24px)', maxWidth: '100%' }}>
          {children}
        </main>
        <nav className="nav-bawah">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/pesanan">Pesanan</NavLink>
          {role === 'admin' && <NavLink to="/laporan">Terlaris</NavLink>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)}>Lainnya</button>
        </nav>
      </div>
    </div>
  )
}