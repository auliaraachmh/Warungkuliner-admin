export const tanggalLokal = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Awal hari "dari" sampai awal hari setelah "sampai", menurut jam lokal
export const rentangHari = (dari, sampai = dari) => {
  const akhir = new Date(sampai + 'T00:00:00')
  akhir.setDate(akhir.getDate() + 1)
  return [new Date(dari + 'T00:00:00').toISOString(), akhir.toISOString()]
}

const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID')
const baris = (a, b) => `<div class="r"><span>${a}</span><span>${b}</span></div>`

export function cetakStruk(o) {
  const items = String(o.detail_pesanan || '').split(',').map(i => `<div>${esc(i.trim())}</div>`).join('')
  const html = `<style>
    @page { size: 58mm auto; margin: 0 }
    body { width: 48mm; margin: 0 auto; padding: 2mm 0; font: 11px monospace; color: #000 }
    .c { text-align: center } .r { display: flex; justify-content: space-between }
    hr { border: 0; border-top: 1px dashed #000 }
  </style>
  <div class="c"><b>Warung Kuliner 3 Putri</b></div><hr>
  <div>${new Date(o.created_at).toLocaleString('id-ID')}</div>
  <div>Nama: ${esc(o.nama_pelanggan)}</div><div>Meja/Kamar: ${esc(o.no_meja || o.kamar || '-')}</div><hr>
  ${items}<hr>
  <b>${baris('Total', rp(o.total_harga))}</b>
  ${baris('Bayar', esc((o.tipe_pembayaran || '-').toUpperCase()))}
  ${o.uang_diterima != null ? baris('Diterima', rp(o.uang_diterima)) + baris('Kembali', rp(o.kembalian)) : ''}
  <hr><div class="c">Terima kasih</div>`

  const f = document.createElement('iframe')
  f.style.cssText = 'position:fixed;width:0;height:0;border:0'
  document.body.appendChild(f)
  f.contentDocument.write(html)
  f.contentDocument.close()
  f.contentWindow.onafterprint = () => f.remove()
  setTimeout(() => f.contentWindow.print(), 200)
}