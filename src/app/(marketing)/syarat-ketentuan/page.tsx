import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan',
  description:
    'Syarat dan ketentuan penggunaan layanan undangan pernikahan digital WedInvite.',
};

const SECTIONS = [
  { id: 'penerimaan', title: '1. Penerimaan Ketentuan' },
  { id: 'layanan', title: '2. Layanan' },
  { id: 'akun', title: '3. Akun Pengguna' },
  { id: 'langganan', title: '4. Paket & Pembayaran' },
  { id: 'refund', title: '5. Pengembalian Dana' },
  { id: 'konten', title: '6. Konten Anda' },
  { id: 'larangan', title: '7. Larangan' },
  { id: 'ketersediaan', title: '8. Ketersediaan Layanan' },
  { id: 'tanggung-jawab', title: '9. Batasan Tanggung Jawab' },
  { id: 'kontak', title: '10. Kontak' },
  { id: 'hukum', title: '11. Hukum yang Berlaku' },
];

export default function TermsPage() {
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
            Syarat &amp; Ketentuan
          </h1>
          <p className="mt-3 text-sm text-[#647168]">
            Terakhir diperbarui: {updated}
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-4xl gap-8 px-6 py-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-16">
        <nav
          aria-label="Daftar isi syarat dan ketentuan"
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
          <section id="penerimaan" className="scroll-mt-24">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              1. Penerimaan Ketentuan
            </h2>
            <p className="mt-3">
              Dengan membuat akun atau menggunakan layanan {siteConfig.name}, Anda
              menyatakan telah membaca, memahami, dan menyetujui syarat dan ketentuan
              ini. Jika Anda tidak menyetujuinya, mohon tidak menggunakan layanan kami.
            </p>
          </section>

          <section id="layanan" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              2. Layanan
            </h2>
            <p className="mt-3">
              {siteConfig.name} menyediakan platform untuk membuat, mengelola, dan
              membagikan undangan pernikahan digital, termasuk pengelolaan daftar tamu,
              konfirmasi kehadiran (RSVP), buku tamu, dan fitur lain sesuai paket
              langganan yang Anda pilih.
            </p>
          </section>

          <section id="akun" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              3. Akun Pengguna
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Anda bertanggung jawab menjaga kerahasiaan password akun Anda.</li>
              <li>
                Anda bertanggung jawab atas seluruh aktivitas yang terjadi melalui akun
                Anda.
              </li>
              <li>
                Data yang Anda masukkan harus benar dan tidak melanggar hak pihak lain.
              </li>
              <li>
                Segera hubungi kami jika Anda menduga akun Anda diakses pihak lain.
              </li>
            </ul>
          </section>

          <section id="langganan" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              4. Paket Langganan &amp; Pembayaran
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>
                Harga setiap paket ditampilkan pada halaman Harga dan sudah termasuk pajak
                yang berlaku, kecuali dinyatakan lain.
              </li>
              <li>
                Pembayaran diproses melalui penyedia pembayaran pihak ketiga. Kami tidak
                menyimpan data kartu atau kredensial pembayaran Anda.
              </li>
              <li>
                Paket berlaku selama jangka waktu yang tertera pada paket, terhitung sejak
                pembayaran berhasil dikonfirmasi.
              </li>
              <li>
                Setelah masa aktif berakhir, undangan yang sudah tayang tidak lagi dapat
                diakses publik sampai paket diperpanjang.
              </li>
            </ul>
          </section>

          <section id="refund" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              5. Pengembalian Dana
            </h2>
            <p className="mt-3">
              Permintaan pengembalian dana dapat diajukan dalam{' '}
              <strong className="text-[#1d3d33]">7 hari</strong> sejak pembayaran, selama
              undangan belum ditayangkan dan belum dibagikan kepada tamu. Setelah undangan
              ditayangkan, layanan dianggap telah digunakan dan pembayaran tidak dapat
              dikembalikan. Ajukan permintaan melalui kontak pada bagian 10.
            </p>
          </section>

          <section id="konten" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              6. Konten Anda
            </h2>
            <p className="mt-3">
              Foto, teks, musik, dan data tamu yang Anda unggah tetap menjadi milik Anda.
              Anda memberi kami izin terbatas untuk menyimpan dan menampilkannya
              semata-mata untuk menjalankan layanan. Anda menjamin memiliki hak atas
              konten yang diunggah, termasuk hak atas musik dan foto.
            </p>
          </section>

          <section id="larangan" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              7. Larangan
            </h2>
            <p className="mt-3">
              Anda dilarang menggunakan layanan untuk menyebarkan konten yang melanggar
              hukum, menyinggung SARA, bersifat pornografi, menipu, melanggar hak cipta,
              atau mengirim pesan massal yang tidak diminta. Kami berhak menonaktifkan akun
              yang melanggar tanpa pengembalian dana.
            </p>
          </section>

          <section id="ketersediaan" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              8. Ketersediaan Layanan
            </h2>
            <p className="mt-3">
              Kami berupaya menjaga layanan tetap tersedia, namun tidak menjamin bebas
              gangguan. Pemeliharaan terjadwal akan diinformasikan sebelumnya bila
              memungkinkan.
            </p>
          </section>

          <section id="tanggung-jawab" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              9. Batasan Tanggung Jawab
            </h2>
            <p className="mt-3">
              Tanggung jawab kami atas kerugian yang timbul dari penggunaan layanan
              dibatasi maksimal sebesar biaya yang Anda bayarkan dalam 12 bulan terakhir.
              Kami tidak bertanggung jawab atas kerugian tidak langsung.
            </p>
          </section>

          <section id="kontak" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              10. Kontak
            </h2>
            <p className="mt-3">
              Pertanyaan mengenai ketentuan ini dapat dikirim ke{' '}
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

          <section id="hukum" className="scroll-mt-24 border-t border-[#e6e6dd] pt-8">
            <h2 className="font-display text-xl font-medium text-[#1d3d33]">
              11. Hukum yang Berlaku
            </h2>
            <p className="mt-3">
              Syarat dan ketentuan ini tunduk pada hukum Republik Indonesia.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
