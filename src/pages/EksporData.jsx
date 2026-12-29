import { useState } from 'react'
import { supabase } from '../config/supabase'

const TABEL = { menus: 'id', pesanan_masuk: 'id_pesanan', pembayaran_tempo: 'id', pengeluaran: 'id', pelanggan: 'id', admin_profile: 'id' }

const sel = v => v == null ? '' : `"${String(typeof v === 'object' ? JSON.stringify(v) : v).replace(/"/g, '""')}"`

export default function EksporData() {
  const [info, setInfo] = useState('')

  const ekspor = async (nama) => {
    setInfo(`Mengambil ${nama}...`)
    const rows = []
    for (let dari = 0; ; dari += 1000) {
      const { data, error } = await supabase.from(nama).select('*').order(TABEL[nama]).range(dari, dari + 999)
      if (error) return setInfo(`${nama} gagal: ${error.message}`)
      rows.push(...data)
      if (data.length < 1000) break
    }
    if (!rows.length) return setInfo(`${nama}: 0 baris (kosong atau tidak diizinkan dibaca)`)
    const kolom = Object.keys(rows[0])
    const csv = [kolom.join(','), ...rows.map(r => kolom.map(k => sel(r[k])).join(','))].join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = `${nama}.csv`
    a.click()
    setInfo(`${nama}: ${rows.length} baris diunduh`)
  }

  return (
    <div style={{ background: 'white', padding: 20, borderRadius: 16, display: 'grid', gap: 8, fontSize: 15 }}>
      {Object.keys(TABEL).map(n => <button key={n} onClick={() => ekspor(n)}>Unduh {n}</button>)}
      <p>{info}</p>
    </div>
  )
}