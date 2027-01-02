import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ambilNotifikasi } from '../utils/notifikasi'

export default function Notifikasi() {
  const [hasil, setHasil] = useState(null)

  useEffect(() => {
    const muat = () => ambilNotifikasi().then(setHasil)
    muat()
    const timer = setInterval(muat, 30000)
    return () => clearInterval(timer)
  }, [])

  const kartu = { display: 'block', background: 'white', border: '1px solid #e2e8f0', borderLeft: '4px solid var(--orange)', borderRadius: 12, padding: 16, textDecoration: 'none', color: 'var(--gray-900)', fontSize: 14 }

  if (!hasil) return <p>Memuat...</p>
  if (hasil.error) return <p>Gagal memuat info: {hasil.error.message}</p>
  if (!hasil.daftar.length) return <div style={kartu}>Belum ada info baru.</div>

  return (
    <div style={{ display: 'grid', gap: 10, maxWidth: 720 }}>
      {hasil.daftar.map(n => (
        <Link key={n.id} to={n.ke} style={kartu}>
          <b>{n.judul}</b>
          <div style={{ margin: '4px 0' }}>{n.isi}</div>
          <small style={{ color: '#64748b' }}>{n.waktu && new Date(n.waktu).toLocaleString('id-ID')}</small>
        </Link>
      ))}
    </div>
  )
}