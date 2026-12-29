import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { supabase } from '../config/supabase'
import logo from '../assets/logo.jpeg'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [lihat, setLihat] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const masuk = async (e) => {
    e.preventDefault()
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return setError('Email atau password salah.')
    navigate('/dashboard')
  }

  const input = { width: '100%', boxSizing: 'border-box', padding: '12px 44px 12px 12px', marginBottom: 12, borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 15 }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16, background: 'linear-gradient(#fff7ed, #f8fafc 60%)' }}>
      <form onSubmit={masuk} style={{ width: '100%', maxWidth: 360, boxSizing: 'border-box', background: 'white', padding: 28, borderRadius: 12, border: '1px solid #e2e8f0', borderTop: '4px solid var(--orange)', textAlign: 'center' }}>
        <img src={logo} alt="Logo" style={{ width: 64, height: 64, borderRadius: 16, objectFit: 'cover' }} />
        <h2 style={{ margin: '12px 0 4px', fontSize: 20 }}>Warung Kuliner 3 Putri</h2>
        <p style={{ margin: '0 0 20px', fontSize: 14, color: '#64748b' }}>Masuk untuk mengelola warung</p>
        <input type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={input} />
        <div style={{ position: 'relative' }}>
          <input type={lihat ? 'text' : 'password'} required placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} style={input} />
          <button type="button" aria-label={lihat ? 'Sembunyikan password' : 'Lihat password'} onClick={() => setLihat(!lihat)} style={{ position: 'absolute', right: 8, top: 10, border: 0, background: 'none', cursor: 'pointer', color: '#64748b' }}>
            {lihat ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {error && <p style={{ color: '#dc2626', fontSize: 13 }}>{error}</p>}
        <button type="submit" style={{ width: '100%', padding: 12, border: 0, borderRadius: 8, background: 'var(--orange)', color: 'white', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>Masuk</button>
      </form>
    </div>
  )
}