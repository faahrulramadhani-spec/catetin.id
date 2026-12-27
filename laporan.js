/* catetin.id — laporan bulanan PDF, 3 halaman A4: pengeluaran, pemasukan dan tabungan, lalu saran keuangan.
   PDF disusun langsung di HP (vektor, tanpa server dan tanpa pustaka luar). */
(function(){
'use strict';
var WR = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584], WB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584], WX = {"–":[556,556],"·":[278,278],"×":[584,584],"…":[1000,1000],"±":[584,584],"é":[556,556],"’":[222,278],"“":[333,500],"”":[333,500]};
var HITAM = '#111111', ABU = '#6E6E73', TIPIS = '#E4E3E0', DASAR = '#F4F3F1', MERAH = '#C8372D';

/* ---------- angka & teks (tidak ikut disamarkan saat saldo disembunyikan) ---------- */
function ribu(n){ return String(Math.round(Math.abs(n))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function duit(n){ return (Math.round(n) < 0 ? '-' : '') + 'Rp' + ribu(n); }
function pendek(n){
  var a = Math.abs(n), s = n < 0 ? '-' : '';
  if (a >= 999500) return s + 'Rp' + (a / 1e6).toFixed(a >= 99.95e6 ? 0 : 1).replace('.0', '').replace('.', ',') + ' jt';
  if (a >= 1000) return s + 'Rp' + Math.round(a / 1e3) + ' rb';
  return s + 'Rp' + Math.round(a);
}
function tgl(s, th){ return +s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1] + (th ? ' ' + s.slice(0, 4) : ''); }
function selisih(a, b){ return Math.round((tglObj(b) - tglObj(a)) / 864e5); }

/* ---------- mesin PDF kecil ---------- */
function Pdf(){ this.c = []; this.hal = [this.c]; this.H = 842; this.W = 595; }
var CP = {'–':'\\226', '·':'\\267', '×':'\\327', '…':'\\205', '±':'\\261', 'é':'\\351', '’':'\\222', '“':'\\223', '”':'\\224'};
function bersih(t){
  return String(t == null ? '' : t).replace(/[—−]/g, '–').replace(/‘/g, '’').replace(/\s+/g, ' ').split('').filter(function(ch){ var k = ch.charCodeAt(0); return (k >= 32 && k < 127) || WX[ch]; }).join('').trim();
}
function lebar(t, u, tebal){
  var n = 0, W = tebal ? WB : WR;
  for (var i = 0; i < t.length; i++) { var k = t.charCodeAt(i); n += k < 127 ? W[k - 32] : WX[t[i]] ? WX[t[i]][tebal ? 1 : 0] : 0; }
  return n * u / 1000;
}
function muat(t, u, tebal, maks){ t = bersih(t); if (lebar(t, u, tebal) <= maks) return t; while (t && lebar(t + '…', u, tebal) > maks) t = t.slice(0, -1); return t.trim() + '…'; }
function pecah(t, u, tebal, maks){
  var out = [], b = ''; bersih(t).split(' ').forEach(function(k){ var c = b ? b + ' ' + k : k; if (b && lebar(c, u, tebal) > maks) { out.push(b); b = k; } else b = c; });
  if (b) out.push(b); return out;
}
function f(n){ return (Math.round(n * 100) / 100).toString(); }
function rgb(hx){ var n = parseInt(hx.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(function(x){ return f(x / 255); }).join(' '); }
Pdf.prototype = {
  halaman: function(){ this.c = []; this.hal.push(this.c); },
  teks: function(t, x, y, u, o){
    o = o || {}; t = o.maks ? muat(t, u, o.b, o.maks) : bersih(t); var w = lebar(t, u, o.b);
    if (o.rata === 'kanan') x -= w; else if (o.rata === 'tengah') x -= w / 2;
    var esc = t.replace(/[\\()]/g, '\\$&').split('').map(function(ch){ return CP[ch] || ch; }).join('');
    this.c.push('BT /' + (o.b ? 'B' : 'R') + ' ' + f(u) + ' Tf ' + rgb(o.w || HITAM) + ' rg ' + f(x) + ' ' + f(this.H - y) + ' Td (' + esc + ') Tj ET');
    return x + w;
  },
  jalur: function(x, y, w, h, r){
    r = Math.min(r || 0, w / 2, h / 2); var H = this.H, k = r * .5523, X = x + w, a = H - y, b = H - y - h;
    if (!r) return [x, b, w, h].map(f).join(' ') + ' re';
    var P = function(){ return [].map.call(arguments, f).join(' '); };
    return P(x + r, a) + ' m ' + P(X - r, a) + ' l ' + P(X - r + k, a, X, a - r + k, X, a - r) + ' c ' + P(X, b + r) + ' l ' + P(X, b + r - k, X - r + k, b, X - r, b) + ' c ' +
      P(x + r, b) + ' l ' + P(x + r - k, b, x, b + r - k, x, b + r) + ' c ' + P(x, a - r) + ' l ' + P(x, a - r + k, x + r - k, a, x + r, a) + ' c h';
  },
  kotak: function(x, y, w, h, warna, r){ if (w > 0 && h > 0) this.c.push(rgb(warna) + ' rg ' + this.jalur(x, y, w, h, r) + ' f'); },
  garis: function(x1, y1, x2, y2, warna, t, putus){ this.c.push('q ' + rgb(warna) + ' RG ' + f(t || .6) + ' w ' + (putus ? '[2 2] 0 d ' : '') + f(x1) + ' ' + f(this.H - y1) + ' m ' + f(x2) + ' ' + f(this.H - y2) + ' l S Q'); },
  segitiga: function(x, y, s, naik, warna){ var H = this.H, a = naik ? y - s : y, b = naik ? y : y - s; this.c.push(rgb(warna) + ' rg ' + [f(x), f(H - b), 'm', f(x + s * 1.15), f(H - b), 'l', f(x + s * .575), f(H - a), 'l h f'].join(' ')); },
  /* roset ukiran uang kertas */
  roset: function(cx, cy, daftar, warna){
    var o = 'q ' + rgb(warna) + ' RG .35 w ', H = this.H;
    daftar.forEach(function(d){
      for (var i = 0; i < d[0]; i++) {
        var th = Math.PI * 2 / d[0] * i, C = Math.cos(th), Z = Math.sin(th), k = .5523, rx = d[2], ry = d[3], m = d[1];
        var p = function(x, y){ return f(cx + (m + x) * C - y * Z) + ' ' + f(H - cy + (m + x) * Z + y * C); };
        o += p(rx, 0) + ' m ' + p(rx, ry * k) + ' ' + p(rx * k, ry) + ' ' + p(0, ry) + ' c ' + p(-rx * k, ry) + ' ' + p(-rx, ry * k) + ' ' + p(-rx, 0) + ' c ' + p(-rx, -ry * k) + ' ' + p(-rx * k, -ry) + ' ' + p(0, -ry) + ' c ' + p(rx * k, -ry) + ' ' + p(rx, -ry * k) + ' ' + p(rx, 0) + ' c S ';
      }
    });
    this.c.push(o + 'Q');
  },
  jadi: function(judul){
    // objek: 1 katalog, 2 daftar halaman, 3-4 huruf, 5 info, lalu sepasang (halaman, isi) per halaman
    var W = this.W, H = this.H, ob = ['<</Type/Catalog/Pages 2 0 R>>',
      '<</Type/Pages/Kids[' + this.hal.map(function(x, i){ return (6 + i * 2) + ' 0 R'; }).join(' ') + ']/Count ' + this.hal.length + '>>',
      '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>',
      '<</Title(' + bersih(judul).replace(/[\\()]/g, '').replace(/[^\x20-\x7e]/g, '-') + ')/Creator(catetin.id)>>'];
    this.hal.forEach(function(c, i){
      var isi = c.join('\n');
      ob.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + W + ' ' + H + ']/Contents ' + (7 + i * 2) + ' 0 R/Resources<</Font<</R 3 0 R/B 4 0 R>>>>>>', '<</Length ' + isi.length + '>>\nstream\n' + isi + '\nendstream');
    });
    var o = '%PDF-1.4\n', pos = [];
    ob.forEach(function(b, i){ pos.push(o.length); o += (i + 1) + ' 0 obj\n' + b + '\nendobj\n'; });
    var xr = o.length; o += 'xref\n0 ' + (ob.length + 1) + '\n0000000000 65535 f \n' + pos.map(function(p){ return ('000000000' + p).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<</Size ' + (ob.length + 1) + '/Root 1 0 R/Info 5 0 R>>\nstartxref\n' + xr + '\n%%EOF';
    var u = new Uint8Array(o.length); for (var i = 0; i < o.length; i++) u[i] = o.charCodeAt(i) & 255;
    return u;
  }
};

/* ---------- hitungan ---------- */
/* transfer dari dompet biasa ke dompet khusus sebuah tujuan = setoran tujuan itu, walau tujuannya tidak dipilih saat mencatat */
function targetSetoran(t, a){
  if (t.jenis !== 'Transfer' || t.target) return '';
  var xs = targetMilik(a), punya = function(d){ return xs.filter(function(x){ return x.dompet && x.dompet === d; }); }, tj = punya(t.tujuan);
  return tj.length === 1 && !punya(t.dompet).length ? tj[0].id : '';
}
/* tujuan bertenggat yang paling dekat (sampai 4 bulan ke depan) dan belum dibayar */
function rencana(a){
  var t0 = today(), g = targetMilik(a).filter(function(t){ return t.tenggat && t.tenggat >= t0 && t.tenggat <= geserTgl(t0, 120) && Number(t.nominal); }).sort(function(x, y){ return x.tenggat < y.tenggat ? -1 : 1; })[0];
  if (!g) return null;
  var ada = Math.max(0, progresTarget(g.id)), kurang = Math.max(0, Number(g.nominal) - ada), k = kurang, cukup = kurang ? '' : t0;
  var masuk = (S.cfg.harap || []).filter(function(x){ return x.akun === a && x.tgl >= t0 && x.tgl <= g.tenggat; }).sort(function(x, y){ return x.tgl < y.tgl ? -1 : 1; }).map(function(x){
    var ambil = Math.min(k, Number(x.jumlah) || 0); k -= ambil; if (!k && !cukup) cukup = x.tgl; return {nama:x.nama, tgl:x.tgl, jumlah:Number(x.jumlah) || 0, ambil:ambil, sisa:(Number(x.jumlah) || 0) - ambil}; });
  // batas aman menjual reksa dana: 7 hari kerja sebelum tenggat, ditambah satu hari
  var cair = g.tenggat; for (var n = 0; n < 8;) { cair = geserTgl(cair, -1); var h = tglObj(cair).getDay(); if (h && h < 6) n++; }
  return {id:g.id, nama:g.nama, tenggat:g.tenggat, hari:selisih(t0, g.tenggat), nominal:Number(g.nominal), ada:ada, kurang:kurang, masuk:masuk, akhir:k, cukup:cukup, inv:isInv(D[g.dompet]), cair:cair};
}
function langkahRencana(f){
  var lk = [], u = f.masuk.filter(function(x){ return x.ambil; }), a0 = u[0], cadang = f.masuk.reduce(function(x, y){ return x + (y === a0 ? 0 : y.jumlah); }, 0) - f.kurang;
  if (f.kurang && a0) lk.push(['Sisihkan ' + duit(a0.ambil) + ' untuk ' + f.nama + ' begitu ' + a0.nama + ' cair', 'Perkiraan ' + tgl(a0.tgl) + '. ' + (a0.sisa ? 'Sisanya ' + duit(a0.sisa) + ' boleh menambah belanja. ' : '') + (f.inv ? 'Simpan di rekening bank saja, tidak perlu masuk investasi dulu. ' : '') +
    (cadang >= 0 ? 'Kalau uang ini telat, pemasukan lain sebelum tenggat masih cukup, tapi hanya tersisa ' + duit(cadang) + '.' : 'Kalau uang ini telat, kamu kurang ' + duit(-cadang) + ', jadi siapkan cadangan.')]);
  if (f.akhir) lk.push(['Cari tambahan ' + duit(f.akhir) + ' sebelum ' + tgl(f.tenggat), 'Setara ' + pendek(f.akhir / Math.max(1, f.hari / 7)) + ' per minggu. Kalau ada pemasukan yang sedang ditunggu, tambahkan di Laporan bulanan.']);
  if (f.inv && f.ada) lk.push([f.cair >= today() ? 'Cairkan uang ' + f.nama + ' paling lambat ' + tgl(f.cair) : 'Cairkan uang ' + f.nama + ' sekarang', 'Pencairan reksa dana bisa sampai 7 hari kerja.' + (tglObj(f.tenggat).getDay() % 6 ? '' : ' Tenggatnya jatuh di akhir pekan, jadi bayar sebelum Jumat sore.')]);
  else if (!f.kurang) lk.push(['Bayar ' + f.nama + ' sebelum ' + tgl(f.tenggat), 'Uangnya sudah cukup.']);
  return lk;
}
function data(a, m, kalender){
  var P = kalender ? {mulai:m + '-01', akhir:m + '-' + pad(daysIn(m))} : periodeAng(a, m + '-01');
  var t0 = today(), jalan = t0 >= P.mulai && t0 < P.akhir, sampai = jalan ? t0 : P.akhir;
  var hari = selisih(P.mulai, sampai) + 1, hariPenuh = selisih(P.mulai, P.akhir) + 1, mL = shiftM(m, -1);
  var PL = kalender ? {mulai:mL + '-01', akhir:mL + '-' + pad(daysIn(mL))} : periodeAng(a, mL + '-01');
  var sL = geserTgl(PL.mulai, hari - 1); if (!jalan || sL > PL.akhir) sL = PL.akhir;
  var ambil = function(x, y){ return S.tx.filter(function(t){ return t.tanggal >= x && t.tanggal <= y; }); };
  var kini = ambil(P.mulai, sampai), lalu = ambil(PL.mulai, sL), punya = function(t){ return t.akun === a; };
  var jml = function(xs, jn){ return jumlahBy(xs, function(t){ return punya(t) && t.jenis === jn; }); };
  var tab = function(xs){ return jumlahBy(xs, function(t){
    if (t.jenis !== 'Transfer') return false;
    if (t.target && T[t.target] && (targetAkun(T[t.target]) === a || (D[t.dompet] && D[t.dompet].akun === a))) return true;
    if (targetSetoran(t, a)) return true;
    var tj = D[t.tujuan], dr = D[t.dompet]; return !!(tj && A[tj.akun] && A[tj.akun].bersama && dr && (dr.akun === a || A[a].bersama) && dr.akun !== tj.akun); }); };
  var out = kini.filter(function(t){ return punya(t) && t.jenis === 'Pengeluaran'; }), outL = lalu.filter(function(t){ return punya(t) && t.jenis === 'Pengeluaran'; });
  // pembanding hanya dipakai kalau periode lalu memang tercatat dari awal
  var awal = S.tx.reduce(function(x, t){ return punya(t) && t.tanggal < x ? t.tanggal : x; }, '9999'), utuh = awal <= geserTgl(PL.mulai, 3);
  if (!utuh) { lalu = []; outL = []; }
  var r = {a:a, m:m, kal:!!kalender, P:P, jalan:jalan, sampai:sampai, hari:hari, hariPenuh:hariPenuh, adaLalu:outL.length > 0,
    masuk:jml(kini, 'Pemasukan'), keluar:jml(kini, 'Pengeluaran'), nabung:tab(kini), masukL:jml(lalu, 'Pemasukan'), keluarL:jml(lalu, 'Pengeluaran'), nabungL:tab(lalu), n:out.length};
  r.sisa = r.masuk - r.keluar; r.sisaL = r.masukL - r.keluarL;
  var kel = function(xs, kunci){ var o = {}; xs.forEach(function(t){ var k = kunci(t); if (!k) return; var g = o[k] = o[k] || {k:k, v:0, n:0}; g.v += t.jumlah; g.n++; }); return Object.keys(o).map(function(k){ return o[k]; }); };
  var kl = {}; kel(outL, function(t){ return t.kantong || '-'; }).forEach(function(x){ kl[x.k] = x.v; });
  var kn = {}; S.cfg.kantong.forEach(function(k){ kn[k.id] = k; });
  r.kat = kel(out, function(t){ return t.kantong || '-'; }).map(function(x){ var k = kn[x.k]; return {nama:k ? k.nama : 'Tanpa kategori', v:x.v, n:x.n, lalu:kl[x.k] || 0, batas:k ? batasKantong(k) : 0}; }).sort(function(x, y){ return y.v - x.v; });
  r.sub = kel(out, function(t){ return t.sub; }).map(function(x){ return {nama:SB[x.k] ? SB[x.k].s.nama : '', v:x.v, n:x.n}; }).filter(function(x){ return x.nama; }).sort(function(x, y){ return y.v - x.v; });
  r.dompet = kel(out, function(t){ return t.dompet; }).map(function(x){ var d = D[x.k] || {}; return {nama:d.nama || 'Dompet terhapus', warna:/^#[0-9a-f]{6}$/i.test(d.warna || '') ? d.warna : '#77777C', ini:String(d.inisial || d.nama || '?').slice(0, 3), kredit:d.jenis === 'kredit', v:x.v, n:x.n}; }).sort(function(x, y){ return y.n - x.n || y.v - x.v; });
  r.kredit = r.dompet.reduce(function(x, d){ return x + (d.kredit ? d.v : 0); }, 0);
  r.tempat = kel(out, function(t){ var k = tokoDari(t); return k && k.nama; }).map(function(x){ return {nama:x.k, v:x.v, n:x.n}; }).sort(function(x, y){ return y.n - x.n || y.v - x.v; });
  r.besar = out.slice().sort(function(x, y){ return y.jumlah - x.jumlah; }).slice(0, 5).map(function(t){ var c = String(t.catatan || '').trim(); return {tgl:t.tanggal, nama:c && c.length < 60 ? c : txJudul(t), v:t.jumlah}; });
  r.harian = []; for (var i = 0; i < hariPenuh; i++) { var d = geserTgl(P.mulai, i); r.harian.push({d:d, v:jumlahBy(out, function(t){ return t.tanggal === d; }), nanti:d > sampai}); }
  var we = [0, 0], wd = [0, 0]; r.harian.forEach(function(x){ if (x.nanti) return; var g = tglObj(x.d).getDay(), z = g === 0 || g === 6 ? we : wd; z[0] += x.v; z[1]++; });
  r.akhirPekan = we[1] ? we[0] / we[1] : 0; r.hariKerja = wd[1] ? wd[0] / wd[1] : 0;
  r.nol = r.harian.filter(function(x){ return !x.nanti && !x.v; }).length; r.rata = r.keluar / Math.max(1, hari);
  r.tagihan = a === S.me ? daftarTagihanBulan(m) : []; r.tagihanDepan = a === S.me ? daftarTagihanBulan(shiftM(m, 1)).reduce(function(x, y){ return x + y.nom; }, 0) : 0;
  // pemasukan: sumbernya, dompet penerimanya, dan catatannya satu per satu
  var inn = kini.filter(function(t){ return punya(t) && t.jenis === 'Pemasukan'; }), innL = lalu.filter(function(t){ return punya(t) && t.jenis === 'Pemasukan'; });
  var sumber = function(t){ return SB[t.sub] ? SB[t.sub].s.nama : kn[t.kantong] ? kn[t.kantong].nama : 'Tanpa kategori'; }, sl = {};
  kel(innL, sumber).forEach(function(x){ sl[x.k] = x.v; });
  r.sumber = kel(inn, sumber).map(function(x){ return {nama:x.k, v:x.v, n:x.n, lalu:sl[x.k] || 0}; }).sort(function(x, y){ return y.v - x.v; });
  r.terima = kel(inn, function(t){ return t.dompet || '-'; }).map(function(x){ var d = D[x.k] || {}; return {nama:d.nama || 'Dompet terhapus', warna:/^#[0-9a-f]{6}$/i.test(d.warna || '') ? d.warna : '#77777C', ini:String(d.inisial || d.nama || '?').slice(0, 3), v:x.v, n:x.n}; }).sort(function(x, y){ return y.v - x.v; });
  r.masukList = urut(inn).map(function(t){ var c = String(t.catatan || '').trim(), sb = sumber(t); return {tgl:t.tanggal, nama:c || sb, sumber:sb, dompet:D[t.dompet] ? D[t.dompet].nama : '', v:t.jumlah}; });
  r.tujuan = targetMilik(a).map(function(t){ return {nama:t.nama, setor:jumlahBy(kini, function(x){ return x.jenis === 'Transfer' && (x.target === t.id || targetSetoran(x, a) === t.id); }), kumpul:Math.max(0, progresTarget(t.id)), nominal:Number(t.nominal) || 0}; });
  var sal = saldoMap(); r.saldo = dompetAkun(a).map(function(d){ return {nama:d.nama, v:Math.round(sal[d.id] || 0), kredit:d.jenis === 'kredit'}; }).sort(function(x, y){ return y.v - x.v; });
  r.sisaSaran = saranSisa(a, P); r.ekonom = ekonom(r, a); r.nHal = r.ekonom ? 3 : 2;
  r.kalimat = kalimat(r); r.saran = saran(r);
  return r;
}
/* belanja harian biasa: 30 hari terakhir tanpa tagihan, 10% hari terboros tidak ikut */
function harianBiasa(a){
  var t0 = today(), kn = {}; S.cfg.kantong.forEach(function(k){ kn[k.id] = k; });
  var mulai = geserTgl(t0, -29), awal = S.tx.reduce(function(x, t){ return t.akun === a && t.tanggal < x ? t.tanggal : x; }, t0); if (awal > mulai) mulai = awal;
  var hr = [], per = {}; S.tx.forEach(function(t){ if (t.akun === a && t.jenis === 'Pengeluaran' && t.tanggal >= mulai && t.tanggal <= t0 && !(kn[t.kantong] && tanpaHarian(kn[t.kantong]))) per[t.tanggal] = (per[t.tanggal] || 0) + t.jumlah; });
  for (var d = mulai; d <= t0; d = geserTgl(d, 1)) hr.push(per[d] || 0);
  hr.sort(function(x, y){ return x - y; }); hr = hr.slice(0, Math.max(1, Math.ceil(hr.length * .9)));
  return hr.reduce(function(x, y){ return x + y; }, 0) / hr.length;
}
function danaDarurat(a){ return targetMilik(a).filter(function(t){ return /darurat/i.test(t.nama); })[0]; }
/* kebutuhan sebulan: belanja harian biasa ditambah tagihan rutin */
function butuhBulanan(a){ return Math.round(harianBiasa(a) * 30 + tagihanAkun(a).reduce(function(x, t){ return x + (t.kredit ? 0 : Number(t.nominal) || 0); }, 0)); }
/* saran untuk uang yang ada di dompet HARI INI: yang wajib dulu, lalu belanja sampai gajian, baru sisanya dibagi.
   Jumlah semua baris selalu sama dengan uang di dompet (di luar tabungan dan investasi). */
function saranSisa(a, P){
  var t0 = today(); if (A[a].bersama || P.akhir < geserTgl(t0, -31)) return null;
  var sal = saldoMap(), ds = dompetAkun(a), utang = 0, total = 0;
  ds.forEach(function(d){ var v = sal[d.id] || 0; total += v; if (d.jenis === 'kredit') utang += Math.max(0, -v); });
  var bebas = Math.round(total - totalTabungan(a) - asetLepas(a)), kas = bebas + Math.round(utang); utang = Math.round(utang);
  if (kas <= 0) return null;
  var pk = periodeAng(a), nh = Math.max(1, sisaHari(pk)), smp = hariMulai(a) > 1 ? 'sampai gajian' : 'sampai akhir bulan';
  var tg = 0, nm = []; tagihanAkun(a).forEach(function(x){ if (x.kredit) return; [shiftM(ym(t0), -1), ym(t0), shiftM(ym(t0), 1)].forEach(function(m){
    var due = jatuhTempo(x, m); if ((x.lunas || {})[m] || !berlakuTg(x, m) || due > pk.akhir || due < geserTgl(t0, -20)) return; tg += Number(x.nominal) || 0; if (nm.indexOf(x.nama) < 0) nm.push(x.nama); }); });
  var biasa = harianBiasa(a), butuh = Math.ceil(biasa * nh / 1e4) * 1e4;
  var b = [], sisa = kas; if (utang) b.push(['Lunasi paylater', utang, 'dahulukan utang supaya tidak kena bunga atau denda']);
  if (tg) b.push(['Sisihkan untuk tagihan', tg, nm.slice(0, 3).join(', ') + (nm.length > 3 ? ', dan lainnya' : '') + ' ' + smp]);
  sisa -= utang + tg;
  if (sisa < 0) return {kas:kas, aman:0, baris:b, judul:'Uang di dompetmu ' + duit(kas) + ', kurang ' + duit(-sisa) + ' untuk utang dan tagihan ' + smp + '. Tahan belanja dulu.'};
  var fk = rencana(a); if (fk && !fk.kurang) fk = null;
  var aman = Math.floor((sisa - butuh) / 1e4) * 1e4;
  if (aman < 5e4) {
    var mk = mingguKurang(a).filter(function(x){ return x.ini; })[0], kecil = !fk && mk && mk.kurang <= sisa * .1 ? mk.kurang : 0;
    if (kecil) { b.push(['Nabung minggu ini', kecil, 'cukup segini dulu, sesuai target mingguanmu']); sisa -= kecil; }
    b.push(['Belanja ' + smp, sisa, 'jatah ' + pendek(sisa / nh) + ' per hari untuk ' + nh + ' hari, biasanya ' + pendek(biasa)]);
    return {kas:kas, aman:0, baris:b, judul:'Belum ada sisa yang aman untuk dipakai lebih. Uang di dompetmu ' + duit(kas) + ' masih dibutuhkan ' + smp + '.' + (fk ? ' Menabung lain ditunda dulu, ' + fk.nama + ' didahulukan.' : '')};
  }
  b.push(['Belanja ' + smp, sisa - aman, 'sekitar ' + pendek((sisa - aman) / nh) + ' per hari untuk ' + nh + ' hari, sesuai kebiasaanmu']);
  var kurangT = function(t){ var n = Number(t.nominal) || 0; return n ? Math.max(0, n - progresTarget(t.id)) : Infinity; };
  var ts = targetMilik(a).filter(function(t){ return kurangT(t) > 0 && !(fk && t.id === fk.id); }), dd = ts.filter(function(t){ return /darurat/i.test(t.nama); })[0], ln = ts.filter(function(t){ return t !== dd; }), left = aman;
  if (fk) { var vf = Math.min(aman, fk.kurang); b.push(['Tabung ke ' + fk.nama, vf, 'didahulukan, tenggat ' + tgl(fk.tenggat)]); left -= vf; }
  var bagi = left;
  var bln = dd && butuhBulanan(a) ? progresTarget(dd.id) / butuhBulanan(a) : 0, pd = bln < 1 ? .6 : bln < 3 ? .45 : .2, pl = .85 - pd;
  var isi = function(t, porsi, ket){ var v = Math.min(Math.round(bagi * porsi / 1e4) * 1e4, kurangT(t), left); if (v > 0) { b.push(['Tabung ke ' + t.nama, v, ket]); left -= v; } };
  if (dd) isi(dd, ln.length ? pd : .85, bln < 1 ? 'didahulukan, belum cukup untuk 1 bulan' : bln < 3 ? 'menuju cukup untuk 3 bulan' : 'sudah aman, cukup dijaga');
  ln.slice(0, 2).forEach(function(t, i, xs){ isi(t, (dd ? pl : .85) / xs.length, 'supaya tetap jalan tiap bulan'); });
  if (!ts.length && bagi >= 1e4) { var v = Math.round(bagi * .85 / 1e4) * 1e4; b.push([targetMilik(a).length ? 'Tambah tabungan' : 'Mulai dana darurat', v, targetMilik(a).length ? 'semua targetmu sudah tercapai, buat tujuan baru' : 'buat tujuannya di Ringkasin']); left -= v; }
  if (left > 0) b.push(['Bebas dipakai', left, 'untuk jajan atau keinginan']);
  return {kas:kas, aman:aman, baris:b, judul:'Dari ' + duit(kas) + ' di dompetmu, ' + duit(aman) + ' aman ditabung atau dipakai lebih.'};
}
/* cek kesehatan keuangan dengan patokan umum: menabung 10-20%, dana darurat 3 bulan, utang paling banyak 30% */
function ekonom(r, a){
  if (!r.sisaSaran) return null;
  // periode yang masih berjalan belum adil dinilai, jadi pakai periode terakhir yang sudah selesai kalau ada
  if (r.jalan) { var q = data(a, shiftM(r.m, -1), r.kal); if (q.masuk) r = q; }
  var fk = rencana(a), cek = [], lk = [], sal = saldoMap(), bl = butuhBulanan(a), dd = danaDarurat(a), ada = dd ? Math.max(0, progresTarget(dd.id)) : 0;
  var utang = Math.round(dompetAkun(a).reduce(function(x, d){ return x + (d.kredit || d.jenis === 'kredit' ? Math.max(0, -(sal[d.id] || 0)) : 0); }, 0)), gj = periodeAng(a).akhir;
  if (r.masuk) {
    var tb = r.nabung / r.masuk;
    cek.push({nama:'Tabungan', nilai:Math.round(tb * 100) + '%', acuan:'patokan 10–20% pemasukan', isi:tb / .2, batas:.5, ok:tb >= .1, ket:tb >= .2 ? 'Bagus sekali, pertahankan.' : tb >= .1 ? 'Sudah sehat, naikkan pelan-pelan.' : 'Masih kecil. Idealnya paling sedikit ' + pendek(r.masuk * .1) + ' sebulan.'});
  }
  if (fk) cek.push({nama:fk.nama, nilai:Math.min(100, Math.floor(fk.ada / fk.nominal * 100)) + '%', acuan:'tenggat ' + tgl(fk.tenggat) + ', ' + fk.hari + ' hari lagi', isi:fk.ada / fk.nominal, batas:1, ok:!fk.akhir, ket:!fk.kurang ? 'Sudah cukup, tinggal dibayar.' : fk.akhir ? 'Masih kurang ' + duit(fk.akhir) + ' setelah semua uang masuk.' : 'Kurang ' + duit(fk.kurang) + ', tertutup ' + tgl(fk.cukup) + '.'});
  else if (bl) {
    var n = ada / bl;
    cek.push({nama:'Dana darurat', nilai:n >= 1 ? n.toFixed(1).replace('.0', '').replace('.', ',') + ' bulan' : Math.floor(n * 30) + ' hari', acuan:'patokan 3 bulan kebutuhan', isi:n / 3, batas:1, ok:n >= 3, ket:n >= 3 ? 'Sudah cukup untuk keadaan mendesak.' : 'Kebutuhanmu ' + pendek(bl) + ' sebulan, jadi patokannya ' + pendek(bl * 3) + '.'});
  }
  if (r.masuk) {
    var ut = utang / r.masuk;
    cek.push({nama:'Utang paylater', nilai:Math.round(ut * 100) + '%', acuan:'batas 30% pemasukan', isi:ut / .3, batas:1, ok:ut <= .3, ket:!utang ? 'Tidak ada utang.' : ut <= .3 ? duit(utang) + ', masih aman asal dilunasi penuh.' : duit(utang) + ', terlalu besar. Berhenti menambah dulu.'});
  }
  // langkah
  var pot = {}, kn = {}; S.cfg.kantong.forEach(function(k){ kn[k.id] = k; });
  S.tx.forEach(function(t){ var k = kn[t.kantong]; if (t.akun !== a || t.jenis !== 'Pengeluaran' || !k || tanpaHarian(k) || t.tanggal < r.P.mulai || t.tanggal > r.sampai) return; var g = pot[t.kantong] = pot[t.kantong] || {nama:k.nama, v:0, n:0, mx:0}; g.v += t.jumlah; g.n++; g.mx = Math.max(g.mx, t.jumlah); });
  // belanja terbesar yang sekali saja tidak ikut, supaya yang dipotong memang kebiasaan
  var top = Object.keys(pot).map(function(k){ var g = pot[k]; return {nama:g.nama, v:g.v - g.mx, n:g.n}; }).filter(function(g){ return g.n >= 4; }).sort(function(x, y){ return y.v - x.v; })[0];
  var hemat = top ? Math.floor(top.v * .2 / 1e4) * 1e4 : 0, setor = Math.floor(Math.min(r.masuk * .1, Math.max(0, r.sisa) || r.masuk * .05) / 1e4) * 1e4;
  if (utang) lk.push(['Lunasi paylater ' + duit(utang) + ' secara penuh', 'Bayar sebelum jatuh tempo dan jangan bayar minimum saja. Sesudah itu, pakai paylater hanya kalau uangnya memang sudah ada.']);
  if (fk) {
    lk = langkahRencana(fk).concat(lk); if (dd) lk.push(['Setelah ' + fk.nama + ' beres, lanjut Dana Darurat', 'Sisihkan sekitar 10% setiap ' + (hariMulai(a) > 1 ? 'gajian' : 'awal bulan') + (bl ? ', sampai cukup 3 bulan kebutuhan (' + pendek(bl * 3) + ').' : '.')]);
    return {cek:cek, langkah:lk.slice(0, 5), rencana:fk, dari:tgl(r.P.mulai) + ' – ' + tgl(r.P.akhir)};
  }
  if (setor >= 1e4) lk.push(['Pindahkan ' + duit(setor) + ' ke tabungan pada ' + (hariMulai(a) > 1 ? 'hari gajian, ' : '') + tgl(geserTgl(gj, 1)), 'Nabung di awal, bukan menunggu sisa.' + (dd && bl && ada < bl * 3 ? ' Dahulukan Dana Darurat sampai cukup 3 bulan.' : '')]);
  if (hemat >= 2e4) lk.push(['Kurangi ' + top.nama + ' 20%', 'Hemat sekitar ' + duit(hemat) + ' per periode, dihitung dari ' + top.n + ' kali belanja tanpa yang paling besar.' + (bl && ada < bl ? ' Ditambah setoran gajian, Dana Darurat untuk 1 bulan kebutuhan tercapai dalam ' + Math.ceil((bl - ada) / (hemat + setor)) + ' bulan.' : '')]);
  if (dd && Number(dd.nominal) && bl && dd.nominal < bl * 2.7) lk.push(['Naikkan target Dana Darurat', 'Targetmu ' + pendek(dd.nominal) + ', setara ' + (dd.nominal / bl).toFixed(1).replace('.', ',') + ' bulan kebutuhan. Setelah tercapai, naikkan bertahap ke ' + pendek(bl * 3) + '.']);
  if (!dd) lk.push(['Buat tujuan Dana Darurat', 'Mulai dari 1 bulan kebutuhan, ' + pendek(bl) + ', lalu naikkan ke 3 bulan.']);
  return {cek:cek, langkah:lk.slice(0, 4), dari:tgl(r.P.mulai) + ' – ' + tgl(r.P.akhir)};
}
function kalimat(r){
  if (!r.n) return 'Belum ada pengeluaran yang tercatat di periode ini.';
  var s = r.masuk ? (r.sisa >= 0 ? 'Masih ada sisa ' + pendek(r.sisa) + ' dari pemasukan.' : 'Pengeluaran lebih besar ' + pendek(-r.sisa) + ' dari pemasukan.') : 'Total pengeluaran ' + pendek(r.keluar) + '.';
  var k = r.kat[0], lw = r.kat.filter(function(x){ return x.batas && x.v > x.batas; });
  s += ' Paling besar di ' + k.nama + ', ' + Math.round(k.v / r.keluar * 100) + '% dari semua pengeluaran';
  return s + (lw.length ? ', dan ' + lw.length + ' kategori lewat anggaran.' : '.');
}
function saran(r){
  var o = [], lw = r.kat.filter(function(x){ return x.batas && x.v > x.batas; }).sort(function(x, y){ return (y.v - y.batas) - (x.v - x.batas); });
  var dua = lw.filter(function(x){ return x.lalu > x.batas * 1.15 && x.v > x.batas * 1.15; })[0];
  if (dua) { var rt = Math.round((dua.v + dua.lalu) / 2 * .9 / 5e4) * 5e4; o.push(['Sesuaikan anggaran', dua.nama + ' lewat dari ' + pendek(dua.batas) + ' dua periode berturut-turut. Coba ' + pendek(rt) + ', sekitar 10% di bawah rata-ratamu.']); }
  else if (lw[0]) o.push(['Rem ' + lw[0].nama, 'Lewat ' + pendek(lw[0].v - lw[0].batas) + ' dari anggaran ' + pendek(lw[0].batas) + '. Jatah amannya sekitar ' + pendek(lw[0].batas / r.hariPenuh) + ' per hari.']);
  var sr = r.sub.filter(function(x){ return x.n >= 8 && !/tagihan|listrik|pulsa|internet|bpjs|pelunasan/i.test(x.nama); })[0];
  if (sr) { var k4 = Math.min(8, Math.round(sr.n / 3)); o.push(['Kurangi ' + sr.nama, 'Tercatat ' + sr.n + ' kali, rata-rata ' + pendek(sr.v / sr.n) + '. Berkurang ' + k4 + ' kali saja sudah hemat sekitar ' + pendek(sr.v / sr.n * k4) + '.']); }
  if (r.tagihanDepan) o.push(['Siapkan tagihan ' + BULAN[+shiftM(r.m, 1).slice(5, 7) - 1], 'Perkiraan totalnya ' + duit(r.tagihanDepan) + '. Sisihkan ' + pendek(r.tagihanDepan / 4) + ' per minggu supaya tidak berat di akhir.']);
  if (!r.nabung && r.masuk) o.push(['Mulai setor tabungan', 'Belum ada setoran di periode ini. 5% dari pemasukan berarti ' + pendek(r.masuk * .05) + '.']);
  if (r.akhirPekan > r.hariKerja * 1.6 && r.hariKerja) o.push(['Jaga akhir pekan', 'Sabtu dan Minggu rata-rata ' + pendek(r.akhirPekan) + ' per hari, hari kerja hanya ' + pendek(r.hariKerja) + '.']);
  return o.slice(0, 3);
}

/* ---------- tata letak ---------- */
function buat(r){
  var p = new Pdf(), L = 36, R = 559, K = R - L, i;
  // kepala
  p.kotak(0, 0, 595, 104, '#131314'); p.c.push('q 0 738 595 104 re W n');
  p.roset(520, 30, [[40, 62, 44, 19], [54, 118, 20, 27], [66, 176, 28, 34]], '#3B3B3E'); p.roset(-20, 120, [[40, 62, 44, 19], [54, 118, 20, 27]], '#2B2B2D'); p.c.push('Q');
  p.teks('catetin.id', L, 32, 10, {b:1, w:'#B9B9BC'});
  p.teks('Laporan ' + namaBulan(r.m), L, 62, 25, {b:1, w:'#FFFFFF'});
  p.teks(A[r.a].nama + '  ·  ' + tgl(r.P.mulai) + ' – ' + tgl(r.P.akhir, 1) + (r.jalan ? '  ·  sampai hari ini, ' + tgl(r.sampai) : ''), L, 82, 10.5, {w:'#D0D0D2'});
  // kalimat utama
  var y = 128, bar = pecah(r.kalimat, 13, true, K).slice(0, 2); bar.forEach(function(b){ p.teks(b, L, y, 13, {b:1}); y += 17; });
  // empat angka
  var yS = 166, w4 = (K - 24) / 4, ket = 'periode lalu' + (r.jalan ? ' (hari yang sama)' : '');
  [['Pemasukan', r.masuk, r.masukL, 0], ['Pengeluaran', r.keluar, r.keluarL, 1], ['Sisa', r.sisa, r.sisaL, 2], ['Ditabung', r.nabung, r.nabungL, 0]].forEach(function(x, j){
    var X = L + j * (w4 + 8), gelap = j === 1; p.kotak(X, yS, w4, 58, gelap ? '#1B1B1D' : DASAR, 9);
    p.teks(x[0], X + 11, yS + 17, 9, {w:gelap ? '#BDBDC0' : ABU}); p.teks(duit(x[1]), X + 11, yS + 34, 14, {b:1, w:gelap ? '#FFFFFF' : x[1] < 0 ? MERAH : HITAM, maks:w4 - 16});
    if (r.adaLalu) {
      var s = x[1] - x[2];
      if (!Math.round(s)) p.teks('sama seperti lalu', X + 11, yS + 49, 8.5, {w:gelap ? '#BDBDC0' : ABU});
      else { p.segitiga(X + 11, yS + 48.5, 5, s > 0, gelap ? '#FFFFFF' : HITAM); p.teks(pendek(Math.abs(s)) + (s > 0 ? ' lebih banyak' : ' lebih sedikit'), X + 20, yS + 49, 8.5, {w:gelap ? '#D8D8DA' : ABU, maks:w4 - 26}); }
    } else p.teks(!j && r.sumber[0] ? (r.sumber.length > 1 ? 'terbesar ' : 'dari ') + r.sumber[0].nama : 'belum ada pembanding', X + 11, yS + 49, 8.5, {w:gelap ? '#BDBDC0' : ABU, maks:w4 - 18});
  });
  if (r.adaLalu) p.teks('Dibandingkan ' + ket, R, yS + 70, 8, {w:'#8E8E93', rata:'kanan'});
  // kategori
  var yK = 254, wK = 308, xD = L + wK + 26, wD = R - xD;
  p.teks('Kategori paling boros', L, yK, 12.5, {b:1});
  var ks = r.kat.slice(0, r.kat.length > 6 ? 5 : 6); if (r.kat.length > 6) { var ln = r.kat.slice(5); ks.push({nama:'Lainnya (' + ln.length + ' kategori)', v:ln.reduce(function(x, z){ return x + z.v; }, 0), lalu:ln.reduce(function(x, z){ return x + z.lalu; }, 0), batas:0}); }
  var mx = ks.reduce(function(x, z){ return Math.max(x, z.v, z.batas); }, 1); y = yK + 20;
  ks.forEach(function(x){
    var lewat = x.batas && x.v > x.batas, wv = wK * x.v / mx;
    var ux = p.teks(duit(x.v), L + wK, y, 10, {b:1, rata:'kanan'}); p.teks(x.nama, L, y, 10, {b:1, maks:wK - 90});
    p.kotak(L, y + 5, wK, 6, '#E9E8E5', 3); p.kotak(L, y + 5, Math.max(6, wv), 6, '#1B1B1D', 3);
    if (lewat) { var bt = wK * x.batas / mx; p.kotak(L + Math.max(3, bt), y + 5, Math.max(3, wv - bt), 6, MERAH, 3); p.kotak(L + Math.max(3, bt), y + 5, Math.min(3, wv - bt), 6, MERAH); }
    if (x.batas) p.kotak(L + Math.min(wK - 1.4, wK * x.batas / mx), y + 3, 1.4, 10, HITAM);
    var e = p.teks(Math.round(x.v / Math.max(1, r.keluar) * 100) + '% dari total', L, y + 21, 8.5, {w:ABU});
    if (x.batas) p.teks(lewat ? 'lewat ' + pendek(x.v - x.batas) + ' dari anggaran ' + pendek(x.batas) : 'aman, sisa ' + pendek(x.batas - x.v) + ' dari ' + pendek(x.batas), e + 7, y + 21, 8.5, {w:lewat ? MERAH : ABU, b:lewat, maks:wK - 125});
    if (x.lalu) { var pr = Math.round((x.v - x.lalu) / x.lalu * 100), s = Math.abs(pr) > 300 ? (x.v / x.lalu).toFixed(0) + '× lipat' : Math.abs(pr) + '%'; if (pr) { var lx = L + wK - lebar(s, 8.5); p.teks(s, L + wK, y + 21, 8.5, {rata:'kanan', w:ABU}); p.segitiga(lx - 8, y + 20.5, 4.6, pr > 0, pr > 0 ? MERAH : HITAM); } }
    else if (r.adaLalu && x.v) p.teks('baru', L + wK, y + 21, 8.5, {rata:'kanan', w:ABU});
    y += 34;
  });
  if (!ks.length) p.teks('Belum ada pengeluaran.', L, y, 10, {w:ABU});
  // dompet
  p.teks('Dompet paling sering dipakai', xD, yK, 12.5, {b:1}); y = yK + 20;
  var mn = r.dompet.length ? r.dompet[0].n : 1; if (!r.dompet.length) p.teks('Belum ada dompet yang dipakai.', xD, y, 10, {w:ABU});
  r.dompet.slice(0, 5).forEach(function(x, j){
    p.kotak(xD, y - 8.5, 23, 23, x.warna, 6); p.teks(x.ini, xD + 11.5, y + 5.5, x.ini.length > 2 ? 7.5 : 9, {b:1, w:'#FFFFFF', rata:'tengah'});
    p.teks(x.nama, xD + 31, y, 10, {b:1, maks:wD - 31 - 38}); p.teks(x.n + ' kali', R, y, 10, {b:1, rata:'kanan'});
    p.kotak(xD + 31, y + 5, wD - 31, 4, '#E9E8E5', 2); p.kotak(xD + 31, y + 5, Math.max(4, (wD - 31) * x.n / mn), 4, '#1B1B1D', 2);
    p.teks(duit(x.v), xD + 31, y + 19, 8.5, {w:ABU}); y += 34;
  });
  if (r.kredit) { p.kotak(xD, yK + 183, wD, 29, DASAR, 7); p.teks(Math.round(r.kredit / r.keluar * 100) + '% belanja pakai paylater', xD + 10, yK + 195, 9, {b:1}); p.teks(duit(r.kredit) + ', dibayar belakangan', xD + 10, yK + 206, 8.5, {w:ABU, maks:wD - 16}); }
  // harian
  var yH = 494, yB = 574, tg = 54, mh = r.harian.reduce(function(x, z){ return Math.max(x, z.v); }, 1), gw = K / r.harian.length;
  p.teks('Pengeluaran per hari', L, yH, 12.5, {b:1});
  p.teks('rata-rata ' + pendek(r.rata) + '  ·  akhir pekan ' + pendek(r.akhirPekan) + '  ·  hari kerja ' + pendek(r.hariKerja) + '  ·  ' + r.nol + ' hari tanpa belanja', R, yH, 8.5, {w:ABU, rata:'kanan'});
  r.harian.forEach(function(x, j){
    var X = L + j * gw, hh = x.v / mh * tg, pk = x.v === mh && x.v > 1, g = tglObj(x.d).getDay();
    p.kotak(X + gw * .16, yB - Math.max(1.2, hh), gw * .68, Math.max(1.2, hh), pk ? MERAH : x.nanti ? '#EFEEEC' : x.v ? (g === 0 || g === 6 ? '#8B8B90' : '#1B1B1D') : '#D5D4D1', hh > 6 ? 2 : 0);
    if (pk) { var tx = pendek(x.v), hw = lebar(tx, 8.5, 1) / 2; p.teks(tx, Math.max(L + hw, Math.min(R - hw, X + gw / 2)), yB - hh - 4, 8.5, {b:1, w:MERAH, rata:'tengah'}); }
    var tt = +x.d.slice(8, 10); if (j === 0 || tt === 1 || (tt % 5 === 0 && tt < 30 && j > 1)) p.teks(j === 0 || tt === 1 ? tgl(x.d) : String(tt), X + gw / 2, yB + 11, 8, {w:'#8E8E93', rata:j === 0 ? '' : 'tengah'});
  });
  var yr = yB - r.rata / mh * tg; if (r.rata) p.garis(L, yr, R, yr, '#9A9A9F', .6, true);
  p.kotak(L, yB + 17.5, 6, 6, '#1B1B1D', 1.5); p.teks('hari kerja', L + 9, yB + 23.3, 8, {w:ABU}); p.kotak(L + 54, yB + 17.5, 6, 6, '#8B8B90', 1.5); p.teks('Sabtu, Minggu', L + 63, yB + 23.3, 8, {w:ABU}); p.kotak(L + 124, yB + 17.5, 6, 6, MERAH, 1.5); p.teks('hari paling boros', L + 133, yB + 23.3, 8, {w:ABU}); p.garis(L + 206, yB + 20.5, L + 220, yB + 20.5, '#9A9A9F', .8, true); p.teks('rata-rata', L + 224, yB + 23.3, 8, {w:ABU});
  // tiga kolom
  var yT = 624, w3 = (K - 36) / 3, kol = [L, L + w3 + 18, L + 2 * (w3 + 18)];
  p.garis(L, yT - 14, R, yT - 14, TIPIS, .8);
  var daftar = function(X, judul, xs, kosong){
    p.teks(judul, X, yT + 2, 11, {b:1}); var yy = yT + 19;
    if (!xs.length) p.teks(kosong, X, yy, 9, {w:ABU, maks:w3});
    xs.slice(0, 5).forEach(function(x){ var wv = lebar(bersih(x[2]), 9, 1); p.teks(x[2], X + w3, yy, 9, {b:1, rata:'kanan', w:x[3] || HITAM}); var e = p.teks(x[0], X, yy, 9, {maks:w3 - wv - 8 - (x[1] ? lebar(x[1], 8) + 5 : 0)}); if (x[1]) p.teks(x[1], e + 5, yy, 8, {w:'#8E8E93'}); yy += 15; });
  };
  daftar(kol[0], 'Belanja terbesar', r.besar.map(function(x){ return [x.nama, tgl(x.tgl), duit(x.v)]; }), 'Belum ada.');
  daftar(kol[1], 'Tempat tersering', r.tempat.map(function(x){ return [x.nama, x.n + '×', duit(x.v)]; }), 'Belum ada tempat yang tercatat.');
  var bl = r.tagihan.filter(function(x){ return !x.lunas; }), nl = r.tagihan.length - bl.length;
  daftar(kol[2], r.tagihan.length ? 'Tagihan: ' + nl + ' dari ' + r.tagihan.length + ' lunas' : 'Tagihan', bl.length ? bl.map(function(x){ return [x.tg.nama, tgl(x.due), x.nom ? duit(x.nom) : 'belum diisi', x.due < today() ? MERAH : HITAM]; }) : r.tagihan.map(function(x){ return [x.tg.nama, '', 'lunas']; }), 'Tidak ada tagihan rutin.');
  // saran
  var yA = 726; p.kotak(L, yA, K, 82, DASAR, 10); p.teks('Yang bisa dicoba bulan depan', L + 13, yA + 18, 11, {b:1});
  var wa = (K - 26 - 28) / 3;
  if (!r.saran.length) p.teks('Belum ada saran. Catat lebih rutin supaya polanya terbaca.', L + 13, yA + 36, 9, {w:ABU});
  r.saran.forEach(function(x, j){ var X = L + 13 + j * (wa + 14), yy = yA + 33; pecah(x[0], 9, true, wa).slice(0, 1).forEach(function(b){ p.teks(b, X, yy, 9, {b:1, maks:wa}); yy += 11.5; }); pecah(x[1], 8.5, false, wa).slice(0, 4).forEach(function(b){ p.teks(b, X, yy, 8.5, {w:'#48484C'}); yy += 10.6; }); });
  p.teks('Dibuat ' + tgl(today(), 1) + ' dari ' + r.n + ' catatan pengeluaran. Transfer antar dompet tidak dihitung sebagai pengeluaran.', L, 824, 8, {w:'#8E8E93'});
  p.teks('Halaman 1 dari ' + r.nHal, R, 824, 8, {w:'#8E8E93', rata:'kanan'});
  halamanMasuk(p, r); if (r.ekonom) halamanSaran(p, r);
  return p.jadi('Laporan ' + namaBulan(r.m) + ' - ' + A[r.a].nama);
}
/* halaman 3: kesehatan keuangan, pembagian uang hari ini, dan langkah berikutnya */
function halamanSaran(p, r){
  var L = 36, R = 559, K = R - L, y = 112, e = r.ekonom, ss = r.sisaSaran; p.halaman();
  p.kotak(0, 0, 595, 84, '#131314'); p.c.push('q 0 758 595 84 re W n'); p.roset(520, 20, [[40, 62, 44, 19], [54, 118, 20, 27], [66, 176, 28, 34]], '#3B3B3E'); p.c.push('Q');
  p.teks('Saran keuangan', L, 44, 20, {b:1, w:'#FFFFFF'}); p.teks(A[r.a].nama + '  ·  keadaan per ' + tgl(today(), 1), L, 63, 10.5, {w:'#D0D0D2'});
  p.teks('Kesehatan keuanganmu', L, y, 12.5, {b:1}); p.teks('dibandingkan pemasukan ' + e.dari, R, y, 8.5, {w:ABU, rata:'kanan'}); y += 14;
  var n = Math.max(1, e.cek.length), w = (K - (n - 1) * 10) / n;
  e.cek.forEach(function(c, j){
    var X = L + j * (w + 10), wb = w - 24; p.kotak(X, y, w, 104, DASAR, 9);
    p.teks(c.nama, X + 12, y + 18, 9.5, {w:ABU}); p.teks(c.ok ? 'aman' : 'perlu dibenahi', X + w - 12, y + 18, 8.5, {b:1, rata:'kanan', w:c.ok ? HITAM : MERAH});
    p.teks(c.nilai, X + 12, y + 39, 17, {b:1});
    p.kotak(X + 12, y + 48, wb, 5, '#DCDAD6', 2.5); if (c.isi > 0) p.kotak(X + 12, y + 48, Math.max(5, Math.min(1, c.isi) * wb), 5, c.ok ? '#1B1B1D' : MERAH, 2.5);
    if (c.batas < 1) p.kotak(X + 12 + c.batas * wb - .7, y + 46, 1.4, 9, HITAM);
    p.teks(c.acuan, X + 12, y + 65, 8, {w:'#8E8E93', maks:wb}); pecah(c.ket, 8.5, false, wb).slice(0, 2).forEach(function(q, i){ p.teks(q, X + 12, y + 80 + i * 10.5, 8.5, {w:'#48484C'}); });
  });
  y += e.cek.length ? 134 : 20;
  if (e.rencana) {
    var q = e.rencana, br = [['Hari ini', 'Sudah terkumpul', '', duit(q.ada)]].concat(q.masuk.slice(0, 4).map(function(x){ return [tgl(x.tgl), x.nama + ' ' + duit(x.jumlah), x.ambil ? (x.sisa ? 'sisa ' + duit(x.sisa) : 'dipakai semua') : 'tidak perlu dipakai', x.ambil ? '+ ' + duit(x.ambil) : '–']; }));
    p.teks('Rencana ' + q.nama + ', ' + duit(q.nominal) + ' sebelum ' + tgl(q.tenggat, 1), L, y, 12.5, {b:1, maks:K}); y += 20;
    br.forEach(function(x){ p.teks(x[0], L, y, 9.5, {w:ABU}); p.teks(x[1], L + 54, y, 9.5, {b:1, maks:235}); p.teks(x[2], L + 300, y, 9, {w:ABU, maks:125}); p.teks(x[3], R, y, 9.5, {b:1, rata:'kanan'}); y += 16; });
    p.garis(L, y - 9, R, y - 9, TIPIS, .8); p.teks(q.akhir ? 'Masih kurang' : 'Cukup' + (q.kurang ? ' per ' + tgl(q.cukup) : ''), L + 54, y + 4, 9.5, {b:1, w:q.akhir ? MERAH : HITAM}); p.teks(duit(q.akhir || q.nominal), R, y + 4, 9.5, {b:1, rata:'kanan', w:q.akhir ? MERAH : HITAM}); y += 32;
  }
  p.teks('Pembagian uangmu sekarang', L, y, 12.5, {b:1}); y += 17;
  pecah(ss.judul, 10, false, K).slice(0, 2).forEach(function(q){ p.teks(q, L, y, 10, {w:'#48484C'}); y += 13; }); y += 8;
  ss.baris.forEach(function(x, j){
    p.kotak(L, y - 10, 15, 15, '#1B1B1D', 7.5); p.teks(String(j + 1), L + 7.5, y + .8, 8.5, {b:1, w:'#FFFFFF', rata:'tengah'});
    p.teks(x[0], L + 24, y + 1, 10, {b:1, maks:160}); p.teks(x[2], L + 190, y + 1, 9, {w:ABU, maks:245}); p.teks(duit(x[1]), R, y + 1, 10, {b:1, rata:'kanan'});
    p.garis(L + 24, y + 10, R, y + 10, TIPIS, .6); y += e.rencana ? 22 : 25;
  });
  y += 14;
  if (e.langkah.length) {
    p.teks('Langkah berikutnya', L, y, 12.5, {b:1}); y += 20;
    e.langkah.forEach(function(x, j){ p.teks((j + 1) + '.', L, y, 10, {b:1}); p.teks(x[0], L + 16, y, 10, {b:1, maks:K - 16}); y += 13; pecah(x[1], 9.5, false, K - 16).slice(0, 3).forEach(function(q){ p.teks(q, L + 16, y, 9.5, {w:'#48484C'}); y += 12; }); y += e.rencana ? 5 : 8; });
  }
  p.teks('Patokan umum perencanaan keuangan, dihitung dari catatanmu. Bukan nasihat investasi.', L, 824, 8, {w:'#8E8E93'}); p.teks('Halaman 3 dari 3', R, 824, 8, {w:'#8E8E93', rata:'kanan'});
}
/* halaman 2: dari mana uang masuk, masuk ke dompet mana, dipakai untuk apa, dan tabungan */
function halamanMasuk(p, r){
  var L = 36, R = 559, K = R - L, y; p.halaman();
  p.kotak(0, 0, 595, 84, '#131314'); p.c.push('q 0 758 595 84 re W n'); p.roset(520, 20, [[40, 62, 44, 19], [54, 118, 20, 27], [66, 176, 28, 34]], '#3B3B3E'); p.c.push('Q');
  p.teks('Pemasukan dan tabungan', L, 44, 20, {b:1, w:'#FFFFFF'});
  p.teks(A[r.a].nama + '  ·  ' + tgl(r.P.mulai) + ' – ' + tgl(r.P.akhir, 1), L, 63, 10.5, {w:'#D0D0D2'});
  var s0 = r.sumber[0], kal = !s0 ? 'Belum ada pemasukan yang tercatat di periode ini.' : r.sumber.length === 1 ? 'Pemasukan ' + duit(r.masuk) + ', semuanya dari ' + s0.nama + '.' :
    'Pemasukan ' + duit(r.masuk) + ' dari ' + r.sumber.length + ' sumber. Paling besar ' + s0.nama + ', ' + Math.round(s0.v / r.masuk * 100) + '%.';
  y = 110; pecah(kal, 13, true, K).slice(0, 2).forEach(function(b){ p.teks(b, L, y, 13, {b:1}); y += 17; });
  // sumber (kiri) dan dompet penerima (kanan)
  var yA = y + 14, wK = 308, xD = L + wK + 26, wD = R - xD, yL = yA + 20, yR = yA + 20;
  p.teks('Dari mana pemasukannya', L, yA, 12.5, {b:1}); p.teks('Masuk ke dompet mana', xD, yA, 12.5, {b:1});
  var ss = r.sumber.slice(0, r.sumber.length > 6 ? 5 : 6);
  if (r.sumber.length > 6) { var ln = r.sumber.slice(5), jm = function(q){ return ln.reduce(function(x, z){ return x + z[q]; }, 0); }; ss.push({nama:'Lainnya (' + ln.length + ' sumber)', v:jm('v'), n:jm('n'), lalu:jm('lalu')}); }
  var mx = ss.reduce(function(x, z){ return Math.max(x, z.v); }, 1);
  ss.forEach(function(x){
    p.teks(duit(x.v), L + wK, yL, 10, {b:1, rata:'kanan'}); p.teks(x.nama, L, yL, 10, {b:1, maks:wK - 90});
    p.kotak(L, yL + 5, wK, 6, '#E9E8E5', 3); p.kotak(L, yL + 5, Math.max(6, wK * x.v / mx), 6, '#1B1B1D', 3);
    p.teks(Math.round(x.v / Math.max(1, r.masuk) * 100) + '% dari pemasukan  ·  ' + x.n + ' kali', L, yL + 21, 8.5, {w:ABU});
    if (x.lalu) p.teks('periode lalu ' + pendek(x.lalu), L + wK, yL + 21, 8.5, {w:ABU, rata:'kanan'});
    yL += 34;
  });
  if (!ss.length) { p.teks('Belum ada pemasukan.', L, yL, 10, {w:ABU}); p.teks('Belum ada.', xD, yR, 10, {w:ABU}); yL += 20; }
  var mt = r.terima.length ? r.terima[0].v : 1;
  r.terima.slice(0, 6).forEach(function(x){
    p.kotak(xD, yR - 8.5, 23, 23, x.warna, 6); p.teks(x.ini, xD + 11.5, yR + 5.5, x.ini.length > 2 ? 7.5 : 9, {b:1, w:'#FFFFFF', rata:'tengah'});
    p.teks(x.nama, xD + 31, yR, 10, {b:1, maks:wD - 31 - 38}); p.teks(x.n + ' kali', R, yR, 10, {b:1, rata:'kanan'});
    p.kotak(xD + 31, yR + 5, wD - 31, 4, '#E9E8E5', 2); p.kotak(xD + 31, yR + 5, Math.max(4, (wD - 31) * x.v / mt), 4, '#1B1B1D', 2);
    p.teks(duit(x.v), xD + 31, yR + 19, 8.5, {w:ABU}); yR += 34;
  });
  y = Math.max(yL, yR) + 14;
  // dipakai untuk apa
  if (r.masuk) {
    var kurang = r.keluar > r.masuk, nb = Math.max(0, Math.min(r.nabung, r.masuk - r.keluar)), sisa = Math.max(0, r.masuk - r.keluar - nb), X = L;
    p.teks('Dipakai untuk apa', L, y, 12.5, {b:1});
    if (kurang) p.teks('Pengeluaran lebih besar ' + duit(r.keluar - r.masuk) + ' dari pemasukan', R, y, 9, {b:1, w:MERAH, rata:'kanan'});
    var bg = [['Dibelanjakan', r.keluar, kurang ? MERAH : '#1B1B1D'], ['Ditabung', r.nabung, '#8B8B90', nb], ['Belum terpakai', sisa, '#D5D4D1']], w3 = K / 3;
    p.kotak(L, y + 10, K, 14, '#E9E8E5');
    bg.forEach(function(b, j){
      var w = Math.min(K, K * (b.length > 3 ? b[3] : b[1]) / r.masuk); p.kotak(X, y + 10, w, 14, b[2]); X += w;
      var xx = L + j * w3; p.kotak(xx, y + 33, 7, 7, b[2], 2); p.teks(b[0], xx + 11, y + 39.5, 9, {w:ABU});
      p.teks(duit(b[1]), xx + 11, y + 54, 11, {b:1}); p.teks(Math.round(b[1] / r.masuk * 100) + '% dari pemasukan', xx + 11, y + 65, 8.5, {w:ABU});
    });
    y += 92;
  }
  // tabungan dihitung dulu tingginya supaya daftar pemasukan memakai sisa ruang
  var tj = r.tujuan.slice(0, 5), tT = tj.length ? 40 + tj.length * 17 : 0, bawah = 806;
  if (r.masukList.length) {
    p.garis(L, y - 12, R, y - 12, TIPIS, .8); p.teks('Catatan pemasukan', L, y + 5, 12.5, {b:1}); y += 24;
    var muatN = Math.max(3, Math.floor((bawah - tT - y - 6) / 16)), n = r.masukList.length, tampil = r.masukList.slice(0, n > muatN ? muatN - 1 : n);
    tampil.forEach(function(x){
      p.teks(tgl(x.tgl), L, y, 9, {w:ABU}); p.teks(x.nama, L + 44, y, 9, {b:1, maks:188});
      p.teks(x.sumber === x.nama ? '' : x.sumber, L + 240, y, 9, {w:ABU, maks:95}); p.teks(x.dompet, L + 343, y, 9, {w:ABU, maks:95}); p.teks(duit(x.v), R, y, 9, {b:1, rata:'kanan'}); y += 16;
    });
    if (tampil.length < n) { var lb = r.masukList.slice(tampil.length); p.teks('dan ' + lb.length + ' catatan lebih lama', L + 44, y, 9, {w:ABU}); p.teks(duit(lb.reduce(function(q, x){ return q + x.v; }, 0)), R, y, 9, {b:1, rata:'kanan'}); y += 16; }
    y += 12;
  }
  if (tj.length) {
    p.garis(L, y - 8, R, y - 8, TIPIS, .8); p.teks('Tabungan per tujuan', L, y + 9, 12.5, {b:1});
    p.teks('disetor periode ini', L + 330, y + 9, 8.5, {w:ABU, rata:'kanan'}); p.teks('terkumpul sampai hari ini', R, y + 9, 8.5, {w:ABU, rata:'kanan'}); y += 27;
    tj.forEach(function(x){
      p.teks(x.nama, L, y, 9.5, {b:1, maks:200}); p.teks(duit(x.setor), L + 330, y, 9.5, {b:1, rata:'kanan', w:x.setor ? HITAM : ABU});
      p.teks(duit(x.kumpul) + (x.nominal ? ' dari ' + duit(x.nominal) + ' (' + Math.min(100, Math.round(x.kumpul / x.nominal * 100)) + '%)' : ''), R, y, 9.5, {rata:'kanan'}); y += 17;
    });
  }
  // saldo semua dompet, hanya kalau masih muat
  var sd = r.saldo.filter(function(x){ return x.v; }), brs = Math.ceil(sd.length / 2), wS = (K - 26) / 2;
  if (sd.length && y + 36 + brs * 17 < bawah) {
    y += 10; p.garis(L, y - 8, R, y - 8, TIPIS, .8); p.teks('Saldo dompet per ' + tgl(today(), 1), L, y + 9, 12.5, {b:1});
    p.teks('total ' + duit(sd.reduce(function(q, x){ return q + x.v; }, 0)), R, y + 9, 9.5, {b:1, rata:'kanan'}); y += 27;
    sd.forEach(function(x, j){ var X = L + (j < brs ? 0 : wS + 26), yy = y + (j < brs ? j : j - brs) * 17; p.teks(x.nama + (x.kredit && x.v < 0 ? ' (utang)' : ''), X, yy, 9.5, {maks:wS - 90}); p.teks(duit(x.v), X + wS, yy, 9.5, {b:1, rata:'kanan', w:x.v < 0 ? MERAH : HITAM}); });
  }
  p.teks('Pindah uang antar dompet sendiri tidak dihitung sebagai pemasukan.', L, 824, 8, {w:'#8E8E93'}); p.teks('Halaman 2 dari ' + r.nHal, R, 824, 8, {w:'#8E8E93', rata:'kanan'});
}
window.LaporanPDF = {data:data, buat:buat, nama:function(r){ return 'Laporan ' + A[r.a].nama.replace(/[^\w ]/g, '') + ' ' + namaBulan(r.m) + '.pdf'; }};
})();
