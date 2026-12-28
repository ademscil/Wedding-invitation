import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description:
    'Bagaimana WedInvite mengumpulkan, menggunakan, dan melindungi data Anda dan data tamu undangan.',
};

const SECTIONS = [
  { id: 'data-dikumpulkan', title: '1. Data yang Kami Kumpulkan' },
  { id: 'data-tamu', title: '2. Data Tamu Adalah Tanggung Jawab Anda' },
  { id: 'penggunaan', title: '3. Penggunaan Data' },
  { id: 'pihak-ketiga', title: '4. Pihak Ketiga' },
  { id: 'penyimpanan', title: '5. Penyimpanan & Penghapusan' },
  { id: 'keamanan', title: '6. Keamanan' },
  { id: 'hak-anda', title: '7. Hak Anda' },
  { id: 'cookie', title: '8. Cookie' },
  { id: 'kontak', title: '9. Kontak' },
];

export default function PrivacyPage() {
  const updated = '23 Agustus 2026';

  return (
    <div className="bg-[#f8f8f3] pt-20">
      <header className="border-b border-[#e6e6dd] bg-[#faf8f1] px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#255b4a] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke beranda
          </Link>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#776340]">
            Dokumen Legal
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.03em] text-[#1d3d33] sm:text-5xl">
            Kebijakan Privasi
          </h1>
          <p className="mt-3 text-sm text-[#647168]">
            Terakhir diperbarui: {updated}
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-4xl gap-8 px-6 py-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-16">
        <nav
          aria-label="Daftar isi kebijakan privasi"
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#776340]">
            Daftar Isi
          </p>
          <ul className="space-y-1.5 text-xs">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="block rounded-lg px-2 py-1 text-[#57635b] transition-colors hover:bg-[#e6e6dd]/50 hover:text-[#1d3d33]"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="space-y-8 rounded-[22px] border border-[#e6e6dd] bg-[#fffefa] p-7 text-sm leading-relaxed text-[#42524a] shadow-sm sm:p-10">
          <section id="data-dikumpulkan" className="scroll-mt-24">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              1. Data yang Kami Kumpulkan
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                <strong className="text-[#1d3d33]">Data akun:</strong> nama, alamat email,
                nomor telepon, dan password yang disimpan dalam bentuk terenkripsi satu
                arah (hash).
              </li>
              <li>
                <strong className="text-[#1d3d33]">Data undangan:</strong> nama mempelai,
                tanggal dan lokasi acara, foto, serta informasi lain yang Anda isi sendiri.
              </li>
              <li>
                <strong className="text-[#1d3d33]">Data tamu:</strong> nama, nomor telepon,
                dan email tamu yang <em>Anda</em> masukkan, beserta status kehadiran dan
                ucapan mereka.
              </li>
              <li>
                <strong className="text-[#1d3d33]">Data kunjungan:</strong> waktu akses,
                jenis perangkat, dan sumber kunjungan undangan, untuk menampilkan statistik
                kepada Anda.
              </li>
            </ul>
          </section>

          <section id="data-tamu" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              2. Data Tamu Adalah Tanggung Jawab Anda
            </h2>
            <p className="mt-3">
              Untuk daftar tamu, Anda adalah pihak yang menentukan data apa yang
              dikumpulkan; kami hanya menyimpannya atas nama Anda. Pastikan Anda memiliki
              dasar yang wajar untuk menyimpan nomor telepon dan email tamu, dan gunakan
              hanya untuk keperluan undangan Anda.
            </p>
          </section>

          <section id="penggunaan" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              3. Penggunaan Data
            </h2>
            <p className="mt-3">
              Data digunakan untuk menjalankan layanan: menampilkan undangan, mencatat
              RSVP, mengirim notifikasi yang Anda aktifkan, memproses pembayaran, dan
              menyediakan statistik. Kami <strong className="text-[#1d3d33]">tidak</strong>{' '}
              menjual data Anda maupun data tamu Anda kepada pihak mana pun.
            </p>
          </section>

          <section id="pihak-ketiga" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              4. Pihak Ketiga
            </h2>
            <p className="mt-3">
              Kami menggunakan penyedia layanan berikut, yang hanya menerima data
              seperlunya untuk menjalankan fungsinya:
            </p>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Penyedia hosting dan basis data untuk menyimpan data layanan.</li>
              <li>
                Penyedia pembayaran untuk memproses transaksi. Data kartu diproses
                langsung oleh mereka dan tidak pernah menyentuh server kami.
              </li>
              <li>Penyedia pengiriman email untuk notifikasi dan verifikasi akun.</li>
              <li>
                Penyedia penyimpanan berkas untuk foto dan musik yang Anda unggah.
              </li>
            </ul>
          </section>

          <section id="penyimpanan" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              5. Penyimpanan &amp; Penghapusan
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Data undangan dan tamu disimpan selama akun Anda aktif.</li>
              <li>
                Menghapus sebuah undangan akan menghapus seluruh data tamu, ucapan, dan
                statistik yang terkait secara permanen.
              </li>
              <li>
                Anda dapat meminta penghapusan seluruh akun beserta datanya dengan
                menghubungi kami. Permintaan diproses dalam 30 hari.
              </li>
            </ul>
          </section>

          <section id="keamanan" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              6. Keamanan
            </h2>
            <p className="mt-3">
              Password disimpan sebagai hash dan tidak dapat dibaca kembali, termasuk oleh
              kami. Koneksi ke layanan dienkripsi (HTTPS). Meski demikian, tidak ada sistem
              yang sepenuhnya kebal — gunakan password yang kuat dan unik.
            </p>
          </section>

          <section id="hak-anda" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              7. Hak Anda
            </h2>
            <p className="mt-3">
              Anda berhak mengakses, memperbaiki, mengunduh, dan menghapus data Anda.
              Sebagian besar dapat dilakukan sendiri melalui dashboard; sisanya dapat
              diminta melalui kontak di bawah.
            </p>
          </section>

          <section id="cookie" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              8. Cookie
            </h2>
            <p className="mt-3">
              Kami menggunakan cookie yang diperlukan untuk menjaga sesi login Anda tetap
              aktif. Kami tidak menggunakan cookie iklan maupun pelacak pihak ketiga.
            </p>
          </section>

          <section id="kontak" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              9. Kontak
            </h2>
            <p className="mt-3">
              Pertanyaan atau permintaan terkait data dapat dikirim ke{' '}
              {siteConfig.supportEmail ? (
                <a
                  href={`mailto:${siteConfig.supportEmail}`}
                  className="font-medium text-[#255b4a] hover:underline"
                >
                  {siteConfig.supportEmail}
                </a>
              ) : (
                <span>alamat dukungan kami</span>
              )}
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
