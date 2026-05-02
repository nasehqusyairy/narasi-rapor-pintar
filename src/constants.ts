export const JENJANG_DATA = [
  { id: 'SD', name: 'SD (Sekolah Dasar)', enabled: true },
  { id: 'SMP', name: 'SMP (Sekolah Menengah Pertama) - Coming Soon', enabled: false },
  { id: 'SMA', name: 'SMA (Sekolah Menengah Atas) - Coming Soon', enabled: false },
];

export const SD_DATA = {
  jenjang: "SD",
  kurikulum: "Kurikulum Merdeka 2026",
  fase_data: [
    {
      fase: "A",
      kelas: [1, 2],
      mata_pelajaran: [
        {
          nama: "Pendidikan Pancasila",
          kompetensi: ["Mengenal simbol Pancasila", "Mengidentifikasi aturan di rumah", "Mengenal identitas diri", "Menerapkan musyawarah sederhana", "Mengenal karakteristik lingkungan rumah"]
        },
        {
          nama: "Bahasa Indonesia",
          kompetensi: ["Membaca suku kata", "Menulis kalimat sederhana", "Menyimak instruksi lisan", "Menceritakan kembali isi teks", "Mengenal kata tanya", "Menanggapi instruksi sederhana"]
        },
        {
          nama: "Matematika",
          kompetensi: ["Membilang 1-100", "Penjumlahan & pengurangan s.d 20", "Mengenal bangun datar dasar", "Mengukur panjang benda (non-baku)", "Mengenal nilai tempat satuan & puluhan"]
        },
        {
          nama: "Bahasa Inggris",
          kompetensi: ["Greeting & Parting", "Introducing self", "Numbers 1-10", "Identifying Colors", "My Family members"]
        }
      ]
    },
    {
      fase: "B",
      kelas: [3, 4],
      mata_pelajaran: [
        {
          nama: "IPAS",
          kompetensi: ["Siklus hidup hewan", "Wujud benda dan perubahannya", "Bagian tubuh tumbuhan", "Penyebaran flora dan fauna", "Konsep kekekalan energi dasar", "Peta dan komponennya"]
        },
        {
          nama: "Bahasa Indonesia",
          kompetensi: ["Menulis teks narasi", "Ide pokok paragraf", "Wawancara sederhana", "Menggunakan kamus (KBBI)", "Menyampaikan pendapat", "Mengenal jenis-jenis konjungsi"]
        },
        {
          nama: "Matematika",
          kompetensi: ["Perkalian & pembagian bilangan cacah", "Konsep pecahan sederhana", "Keliling & luas bangun datar", "Penyajian data tabel & piktogram", "Sudut dan garis", "Satuan baku panjang & berat"]
        },
        {
          nama: "Bahasa Inggris",
          kompetensi: ["Prepositions of place", "Daily Activities", "Telling Time", "Identifying Animals", "Food and Drinks"]
        }
      ]
    },
    {
      fase: "C",
      kelas: [5, 6],
      mata_pelajaran: [
        {
          nama: "IPAS",
          kompetensi: ["Sistem organ manusia", "Ekosistem dan rantai makanan", "Gelombang bunyi dan cahaya", "Tata surya", "Warisan budaya daerah", "Indonesia dalam konteks dunia"]
        },
        {
          nama: "Matematika",
          kompetensi: ["Bilangan desimal & persen", "Volume bangun ruang", "Operasi hitung campuran", "Rata-rata (Mean) & Modus", "Skala dan denah", "Sistem koordinat Kartesius sederhana"]
        },
        {
          nama: "Bahasa Indonesia",
          kompetensi: ["Menganalisis teks eksplanasi", "Menulis laporan pengamatan", "Berpidato", "Membedakan fakta dan opini", "Karya sastra (Puisi/Prosa)", "Menyusun kalimat efektif"]
        },
        {
          nama: "Bahasa Inggris",
          kompetensi: ["Describing people/objects", "Giving Directions", "Simple Past Tense (events)", "Future Plans", "Comparing things"]
        }
      ]
    }
  ],
  mapel_pilihan_seni: [
    {
      nama: "Seni Rupa",
      kompetensi: ["Mencampur warna", "Membuat kolase/montase", "Perspektif dasar", "Eksplorasi bahan alam", "Mengenal anyaman"]
    },
    {
      nama: "Seni Musik",
      kompetensi: ["Mengenal irama & nada", "Bernyanyi lagu wajib nasional", "Memainkan alat musik ritmis", "Mengenal alat musik tradisional"]
    },
    {
      nama: "Seni Tari",
      kompetensi: ["Gerak dasar anggota tubuh", "Ekspresi melalui gerak", "Mengenal tari tradisional daerah", "Menari sesuai iringan"]
    }
  ],
  mapel_umum_semua_fase: [
    {
      nama: "Pendidikan Agama",
      kompetensi: ["Tata cara ibadah harian", "Membaca kitab suci", "Kisah teladan tokoh agama", "Etika dan Akhlak", "Asmaul Husna/Sejarah Agama"]
    },
    {
      nama: "PJOK",
      kompetensi: ["Gerak lokomotor & non-lokomotor", "Kebugaran jasmani", "Permainan bola besar/kecil", "Pola hidup sehat", "Bahaya narkoba & kebersihan reproduksi"]
    },
    {
      nama: "Muatan Lokal (Bahasa Daerah)",
      kompetensi: ["Unggah-ungguh/Tatakerama", "Menulis aksara daerah", "Mendengarkan cerita rakyat", "Kosakata sehari-hari"]
    }
  ]
};

export const PLACEHOLDERS = {
  NAMA: '[NAMA]',
  MAPEL: '[MAPEL]',
  NILAI: '[NILAI]',
  KUASAI: '[KUASAI]',
  BIMBINGAN: '[BIMBINGAN]',
  KELAS: '[KELAS]',
  FASE: '[FASE]',
};

export const TEMPLATES = [
  {
    id: 'tmpl-1',
    category: 'Sangat Memuaskan',
    text: 'Ananda [NAMA] menunjukkan capaian yang sangat luar biasa dalam mata pelajaran [MAPEL]. Ia telah menguasai [KUASAI] dengan sangat baik. Pencapaian ini diharapkan dapat dipertahankan dan terus ditingkatkan pada fase selanjutnya.',
    condition: (grade: number) => grade >= 90,
  },
  {
    id: 'tmpl-2',
    category: 'Baik & Berkembang',
    text: 'Dalam pembelajaran [MAPEL], [NAMA] menunjukkan perkembangan yang positif, terutama dalam hal [KUASAI]. Meskipun demikian, [NAMA] masih memerlukan pendampingan lebih lanjut untuk meningkatkan pemahaman pada materi [BIMBINGAN].',
    condition: (grade: number) => grade < 90 && grade >= 75,
  },
  {
    id: 'tmpl-3',
    category: 'Perlu Pendampingan',
    text: '[NAMA] telah mulai mengenal konsep dasar [MAPEL], terlihat dari kemampuannya dalam [KUASAI]. Namun, untuk mencapai kompetensi yang diharapkan, [NAMA] perlu bimbingan intensif dan latihan mandiri khususnya pada aspek [BIMBINGAN].',
    condition: (grade: number) => grade < 75,
  },
  {
    id: 'tmpl-general',
    category: 'Umum/Standar',
    text: 'Ananda [NAMA] telah menyelesaikan pembelajaran [MAPEL] kelas [KELAS] dengan hasil yang baik. Capaian tertinggi yang diraih adalah pada kompetensi [KUASAI]. Teruslah berlatih agar kemampuan dalam [BIMBINGAN] dapat semakin berkembang optimal.',
    condition: () => true,
  }
];

export const SENTENCE_FRAGMENTS = {
  openings: [
    "Ananda [NAMA] menunjukkan kemampuan yang mumpuni dalam hal [KUASAI].",
    "Dalam mata pelajaran [MAPEL], [NAMA] terlihat sangat menonjol pada kompetensi [KUASAI].",
    "[NAMA] telah berhasil menguasai kompetensi dasar [KUASAI] dengan sangat baik.",
    "Perkembangan belajar [NAMA] pada [MAPEL] menunjukkan hasil yang memuaskan, terutama dalam [KUASAI]."
  ],
  connectors: [
    "Selain itu, ia juga mampu menunjukkan antusiasme yang tinggi.",
    "Hal ini menjadi modal berharga bagi [NAMA] untuk tantangan berikutnya.",
    "Partisipasi aktif dalam kelas sangat mendukung penguasaan materi ini."
  ],
  guidance_sections: [
    "Namun, [NAMA] masih perlu didampingi dalam meningkatkan kualitas pemahaman tentang [BIMBINGAN].",
    "Untuk area yang masih memerlukan bimbingan khusus adalah pada bagian [BIMBINGAN].",
    "Diharapkan orang tua dapat mendukung [NAMA] dalam melatih kemampuan [BIMBINGAN].",
    "Capaian yang perlu terus dipacu ke depannya meliputi aspek [BIMBINGAN]."
  ],
  closings: [
    "Semangat terus untuk [NAMA] dalam belajar!",
    "Teruslah konsisten dalam berlatih agar prestasi semakin gemilang.",
    "Bimbingan di rumah akan sangat membantu progres [NAMA] ke depan.",
    "Pertahankan motivasi belajar ini untuk hasil yang lebih baik lagi."
  ]
};
