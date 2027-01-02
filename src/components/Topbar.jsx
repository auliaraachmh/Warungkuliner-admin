import React, { useEffect, useState } from 'react'
import { Menu, Bell } from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { ambilNotifikasi } from '../utils/notifikasi'
import { supabase } from '../config/supabase'

export default function Topbar({ title, onMenuClick }) {
  const [adminInfo, setAdminInfo] = useState({ nama: 'Admin', role: 'Admin' })

  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [jumlah, setJumlah] = useState(0)

  // Hitung ulang tiap pindah halaman dan tiap 30 detik
  useEffect(() => {
    const hitung = () => ambilNotifikasi().then(h => setJumlah(h.daftar.length))
    hitung()
    const timer = setInterval(hitung, 30000)
    return () => clearInterval(timer)
  }, [pathname])

  useEffect(() => {
    const fetchAdmin = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('admin_profile')
        .select('nama, role')
        .eq('user_id', user.id)
        .single()

      if (data) setAdminInfo({ nama: data.nama, role: data.role })
    }
    fetchAdmin()
  }, [])

  return (
    <header style={{ 
      height: 70, 
      background: 'white', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'space-between', 
      padding: '0 24px', 
      borderBottom: '1px solid var(--gray-200)' 
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button 
          onClick={onMenuClick} 
          className="menu-button"
        >
          <Menu size={22} />
        </button>
        <h1 className="header-title">{title}</h1>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button onClick={() => navigate('/notifikasi')} aria-label="Notifikasi" style={{ position: 'relative', border: 0, background: 'none', cursor: 'pointer', padding: 6 }}>
          <Bell size={20} style={{ color: 'var(--gray-500)' }} />
          {jumlah > 0 && <span style={{ position: 'absolute', top: -2, right: -2, minWidth: 18, borderRadius: 99, background: '#dc2626', color: 'white', fontSize: 11, fontWeight: 700, lineHeight: '18px' }}>{jumlah > 99 ? '99+' : jumlah}</span>}
        </button>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--gray-800)' }}>
            {adminInfo.nama}
          </div>
          <div style={{ fontSize: 11, color: 'var(--gray-500)', fontWeight: 500 }}>
            {adminInfo.role}
          </div>
        </div>
      </div>
    </header>
  )
}