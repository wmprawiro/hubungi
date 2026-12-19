export interface FaqEntry {
  question: string;
  answer: string;
}

/** Isi FAQ beranda. */
export function getFaq(): FaqEntry[] {
  return [
    {
      question: 'Hubungi itu apa?',
      answer:
        'Tempat cari nomor CS layanan di Indonesia, biar kamu nggak salah telepon ke nomor palsu yang banyak beredar di internet.',
    },
    {
      question: 'Nomornya bisa dipercaya?',
      answer:
        'Setiap nomor kami cek langsung ke situs layanannya. Di halaman tiap layanan ada link sumber dan tanggal terakhir dicek, jadi kamu bisa lihat sendiri.',
    },
    {
      question: 'Seberapa sering data dicek ulang?',
      answer:
        'Data dicek ulang secara berkala, dan nomor yang terakhir dicek lebih dari 180 hari lalu otomatis ditandai buat dicek lagi. Tanggal cek terakhirnya selalu ada di halaman layanan.',
    },
    {
      question: 'Gimana cara tahu nomor yang nelepon saya benar atau bukan?',
      answer:
        'Cari nama layanannya di Hubungi lalu bandingkan nomornya. Kalau beda, jangan dilayani, dan telepon balik lewat nomor yang ada di halaman layanannya.',
    },
    {
      question: 'Gimana kalau sudah terlanjur kasih OTP atau PIN?',
      answer:
        'Segera hubungi bank atau layanan terkait lewat nomor di halaman layanannya buat blokir akun atau kartu. Kamu juga bisa lapor ke IASC (Indonesia Anti-Scam Centre) lewat Kontak OJK 157.',
    },
    {
      question: 'Kalau nomornya ternyata salah?',
      answer:
        'Klik tombol Lapor Nomor Salah di halaman layanan itu. Laporannya masuk ke GitHub dan bisa dilihat publik, jadi jangan tulis data pribadi ya.',
    },
    {
      question: 'Layanan yang saya cari belum ada, gimana?',
      answer:
        'Kamu bisa usulkan lewat GitHub dengan menyertakan link sumber nomornya. Panduannya ada di halaman kontribusi.',
    },
    {
      question: 'Apakah Hubungi pernah minta data saya?',
      answer:
        'Nggak pernah. Kami tidak menelepon dan tidak pernah minta PIN, OTP, password, atau nomor rekening, dan CS asli juga nggak akan minta itu.',
    },
  ];
}

/** Data terstruktur FAQPage (schema.org) dari isi yang sama. */
export function faqJsonLd(entries: FaqEntry[]): string {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
