import { supabase } from '../config/supabase'

const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID')

export async function ambilNotifikasi() {
  const [pesanan, tempo] = await Promise.all([
    supabase.from('pesanan_masuk').select('*').eq('status', 'menunggu_konfirmasi').order('created_at', { ascending: false }),
    supabase.from('pembayaran_tempo').select('*').eq('status', 'Belum Lunas').order('jatuh_tempo'),
  ])

  const daftar = (pesanan.data || []).map(p => ({
    id: 'p' + p.id_pesanan, ke: '/pesanan', waktu: p.created_at,
    judul: `Pesanan menunggu konfirmasi: ${p.nama_pelanggan}`,
    isi: `${p.detail_pesanan} • ${rp(p.total_harga)}`,
  }))

  ;(tempo.data || []).forEach(t => {
    const lewat = new Date(t.jatuh_tempo) < new Date()
    if (!t.bukti_bayar && !lewat) return
    daftar.push({
      id: 't' + t.id, ke: '/pembayaran-tempo', waktu: t.bukti_bayar ? t.tanggal_order : t.jatuh_tempo,
      judul: `${t.bukti_bayar ? 'Bukti bayar tempo masuk' : 'Tagihan lewat jatuh tempo'}: ${t.nama_pelanggan}`,
      isi: rp(t.total_tagihan),
    })
  })

  return { daftar, error: pesanan.error || tempo.error }
}