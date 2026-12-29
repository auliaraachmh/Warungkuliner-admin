import React, { useEffect, useState } from 'react'
import { supabase } from '../config/supabase'
import { tanggalLokal, rentangHari } from '../utils/struk'

const hariLalu = n => { const d = new Date(); d.setDate(d.getDate() - n); return tanggalLokal(d) }

export default function LaporanTerlaris() {
  const [dari, setDari] = useState(tanggalLokal())
  const [sampai, setSampai] = useState(tanggalLokal())
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let batal = false
    const muat = async () => {
      setHasil(null); setError('')
      const [mulai, akhir] = rentangHari(dari, sampai)
      const [pesanan, menu] = await Promise.all([
        supabase.from('pesanan_masuk').select('detail_pesanan').gte('created_at', mulai).lt('created_at', akhir).not('status', 'eq', 'dibatalkan'),
        supabase.from('menus').select('nama, kategori'),
      ])
      if (batal) return
      if (pesanan.error || menu.error) return setError((pesanan.error || menu.error).message)
      const kategori = Object.fromEntries(menu.data.map(m => [m.nama.trim().toLowerCase(), m.kategori]))
      const total = {}
      pesanan.data.forEach(p => String(p.detail_pesanan || '').split(',').forEach(teks => {
        const cocok = teks.trim().match(/^(.*?)\s+x\s*(\d+)$/i)
        const nama = (cocok ? cocok[1] : teks).trim()
        if (!nama) return
        const key = nama.toLowerCase()
        total[key] ||= { nama, qty: 0, minuman: kategori[key] === 'minuman' }
        total[key].qty += cocok ? Number(cocok[2]) : 1
      }))
      setHasil(Object.values(total).sort((a, b) => b.qty - a.qty))
    }
    if (dari && sampai) muat()
    return () => { batal = true }
  }, [dari, sampai])

  const pilih = n => { setDari(hariLalu(n)); setSampai(hariLalu(n)) }

  return (
    <div className="laporan">
      <div className="panel toolbar">
        {['Hari ini', 'Kemarin', '2 hari lalu'].map((label, n) => (
          <button key={n} className={'chip' + (dari === hariLalu(n) && sampai === hariLalu(n) ? ' aktif' : '')} onClick={() => pilih(n)}>{label}</button>
        ))}
        <input type="date" value={dari} max={sampai} onChange={e => setDari(e.target.value)} />
        <span>sampai</span>
        <input type="date" value={sampai} min={dari} onChange={e => setSampai(e.target.value)} />
      </div>
      {error && <div className="panel">Gagal memuat laporan: {error}</div>}
      <div className="dua">
        {[['Makanan terlaris', false], ['Minuman terlaris', true]].map(([judul, minum]) => {
          const list = hasil?.filter(h => h.minuman === minum)
          return (
            <div key={judul} className="panel">
              <h3>{judul}</h3>
              {!list ? <p>Memuat...</p> : list.length === 0 ? <p>Belum ada penjualan di tanggal ini.</p> : list.slice(0, 10).map((h, i) => (
                <div key={h.nama} className="baris">
                  <b className="urut">{i + 1}</b>
                  <div style={{ flex: 1 }}>
                    <div className="atas"><span>{h.nama}</span><b>{h.qty} terjual</b></div>
                    <div className="batang"><i style={{ width: `${(h.qty / list[0].qty) * 100}%` }} /></div>
                  </div>
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}