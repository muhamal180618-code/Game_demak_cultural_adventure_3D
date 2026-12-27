// VERSI 3D v9 — Setiap zona punya jumlah bintang = nomor zona.
// Zona 1-4: 60 detik, Zona 5-7: 90 detik.
const ZONES = [
  {
    id: 1,
    name: "Jejak Kerajaan Demak",
    location: "Masjid Agung Demak",
    color: 0x8ccbd0,
    starCount: 1,
    starColor: 0xffd700,
    timeLimit: 60,
    mission:
      "Kenali Raden Patah, Wali Songo, dan peninggalan Masjid Agung Demak.",
    stages: [
      "Temui Penjaga Masjid untuk mendapatkan petunjuk.",
      "Ambil 1 Bintang di area Masjid Agung Demak.",
      "Jawab kuis sejarah Kerajaan Demak.",
    ],
    npcName: "Penjaga Masjid",
    npcDialogue:
      "Selamat datang di Masjid Agung Demak. Masjid ini didirikan oleh Raden Patah bersama Wali Songo. Bicaralah denganku agar papan pijakan dan bintang muncul. Ambil 1 bintang sebelum waktu habis, lalu jawab kuis untuk mendapatkan Simbol Jejak Kerajaan!",
    quiz: [
      {
        q: "Siapa pendiri Kerajaan Demak?",
        options: ["Raden Patah", "Sultan Agung", "Ken Arok", "Hayam Wuruk"],
        answer: 0,
        explain:
          "Kerajaan Demak didirikan oleh Raden Patah pada akhir abad ke-15.",
      },
      {
        q: "Peninggalan khas Masjid Agung Demak yang berupa pintu berukir adalah...",
        options: [
          "Pintu Bledeg",
          "Pintu Gajah",
          "Pintu Kembar",
          "Pintu Brahma",
        ],
        answer: 0,
        explain: "Pintu Bledeg dipercaya karya Ki Ageng Selo.",
      },
      {
        q: "Masjid Agung Demak merupakan peninggalan dari kerajaan...",
        options: ["Demak", "Majapahit", "Sriwijaya", "Mataram Kuno"],
        answer: 0,
        explain: "Masjid Agung Demak merupakan peninggalan Kerajaan Demak.",
      },
    ],
  },
  {
    id: 2,
    name: "Jejak Wali Songo",
    location: "Kawasan Kadilangu",
    color: 0x9fd6a8,
    starCount: 2,
    starColor: 0xc0e8c8,
    timeLimit: 60,
    mission:
      "Selesaikan kuis sejarah Sunan Kalijaga dan kenali peninggalan sejarahnya.",
    stages: [
      "Temui Juru Kunci Kadilangu untuk mendapatkan petunjuk.",
      "Ambil 2 Bintang di kawasan Kadilangu.",
      "Jawab kuis sejarah Sunan Kalijaga.",
    ],
    npcName: "Juru Kunci Kadilangu",
    npcDialogue:
      "Kadilangu erat dengan Sunan Kalijaga. Beliau berdakwah melalui wayang, tembang, dan tradisi lokal. Bicaralah denganku agar papan pijakan dan bintang muncul. Ambil 2 bintang sebelum waktu habis, lalu jawab kuis untuk memperoleh Simbol Jejak Wali Songo.",
    quiz: [
      {
        q: "Sunan Kalijaga dikenal berdakwah melalui...",
        options: [
          "Wayang dan tembang",
          "Perdagangan rempah",
          "Pelayaran",
          "Senjata api",
        ],
        answer: 0,
        explain:
          "Sunan Kalijaga menggunakan wayang, tembang, dan tradisi lokal.",
      },
      {
        q: "Kadilangu merupakan kawasan yang berkaitan dengan...",
        options: [
          "Sunan Kalijaga",
          "Sunan Ampel",
          "Sunan Bonang",
          "Sunan Giri",
        ],
        answer: 0,
        explain:
          "Kadilangu, Demak, merupakan kawasan makam dan jejak sejarah Sunan Kalijaga.",
      },
      {
        q: "Wali Songo berarti...",
        options: ["Sembilan wali", "Tujuh wali", "Lima wali", "Dua belas wali"],
        answer: 0,
        explain: "Wali Songo berarti sembilan wali penyebar Islam di Jawa.",
      },
    ],
  },
  {
    id: 3,
    name: "Festival Grebeg Besar",
    location: "Pendopo Kabupaten & Masjid Agung Demak",
    color: 0xd8b96b,
    starCount: 3,
    starColor: 0xf0d58e,
    timeLimit: 60,
    mission:
      "Ikuti simulasi kirab budaya, kenali Tumpeng Songo dan tradisi jamasan pusaka.",
    stages: [
      "Temui Panitia Grebeg untuk mendapatkan petunjuk.",
      "Ambil 3 Bintang di area festival.",
      "Jawab kuis tentang Grebeg Besar.",
    ],
    npcName: "Panitia Grebeg",
    npcDialogue:
      "Grebeg Besar adalah tradisi tahunan Demak. Ada kirab budaya, Tumpeng Songo, dan jamasan pusaka. Bicaralah denganku agar papan pijakan dan bintang muncul. Ambil 3 bintang sebelum waktu habis, lalu jawab kuis untuk meraih Simbol Festival Grebeg Besar.",
    quiz: [
      {
        q: "Tradisi Grebeg Besar di Demak berkaitan dengan...",
        options: [
          "Peringatan Idul Adha",
          "Tahun baru Masehi",
          "Panen raya",
          "Festival film",
        ],
        answer: 0,
        explain: "Grebeg Besar berkaitan dengan peringatan Idul Adha.",
      },
      {
        q: "Tumpeng Songo dalam tradisi Demak melambangkan...",
        options: [
          "Sembilan Wali",
          "Tujuh zona",
          "Lima pilar",
          "Dua belas bulan",
        ],
        answer: 0,
        explain: "Tumpeng Songo melambangkan sembilan Wali Songo.",
      },
      {
        q: "Jamasan pusaka dalam tradisi Grebeg Besar berarti...",
        options: [
          "Membersihkan pusaka",
          "Menjual pusaka",
          "Membuat pusaka",
          "Mengubur pusaka",
        ],
        answer: 0,
        explain:
          "Jamasan pusaka adalah tradisi membersihkan benda-benda pusaka.",
      },
    ],
  },
  {
    id: 4,
    name: "Kampung Batik Demak",
    location: "Karangmlati",
    color: 0xc98a5b,
    starCount: 4,
    starColor: 0xe8b88a,
    timeLimit: 60,
    mission:
      "Buat pola batik digital dan cocokkan motif dengan makna atau inspirasi daerahnya.",
    stages: [
      "Temui Pengrajin Batik untuk mendapatkan petunjuk.",
      "Ambil 4 Bintang di kampung batik.",
      "Jawab kuis tentang batik Demak.",
    ],
    npcName: "Pengrajin Batik",
    npcDialogue:
      "Batik Demak memiliki motif khas seperti motif kapal dan flora pesisir. Bicaralah denganku agar papan pijakan dan bintang muncul. Ambil 4 bintang sebelum waktu habis, lalu jawab kuis untuk mendapatkan Simbol Kampung Batik.",
    quiz: [
      {
        q: "Karangmlati, Demak, dikenal sebagai kawasan...",
        options: [
          "Pengrajin batik",
          "Penambang batu bara",
          "Pusat elektronik",
          "Pelabuhan internasional",
        ],
        answer: 0,
        explain: "Karangmlati dikenal sebagai kampung batik di Demak.",
      },
      {
        q: "Motif batik Demak banyak terinspirasi oleh...",
        options: [
          "Kehidupan pesisir dan kapal",
          "Gunung salju",
          "Padang gurun",
          "Kota modern",
        ],
        answer: 0,
        explain:
          "Motif batik Demak terinspirasi kehidupan pesisir, kapal, dan flora lokal.",
      },
      {
        q: "Kegiatan membatik tradisional menggunakan alat bernama...",
        options: ["Canting", "Palu", "Cangkul", "Jangka"],
        answer: 0,
        explain:
          "Canting digunakan untuk menggambar motif batik dengan lilin malam.",
      },
    ],
  },
  {
    id: 5,
    name: "Panggung Seni Demak",
    location: "Sanggar Seni Budaya",
    color: 0xb07cc6,
    starCount: 5,
    starColor: 0xd8b0f0,
    timeLimit: 90,
    mission:
      "Kenali Tari Zippin Pesisiran, Kentrung, Rebana, Barongan, dan kesenian tradisional lainnya.",
    stages: [
      "Temui Maestro Seni untuk mendapatkan petunjuk.",
      "Ambil 5 Bintang di panggung seni.",
      "Jawab kuis tentang kesenian Demak.",
    ],
    npcName: "Maestro Seni",
    npcDialogue:
      "Demak kaya seni tradisional: Tari Zippin Pesisiran, Kentrung, Rebana, dan Barongan. Bicaralah denganku agar papan pijakan, bintang, dan rintangan ringan muncul. Ambil 5 bintang sebelum waktu habis, lalu jawab kuis untuk memperoleh Simbol Panggung Seni.",
    quiz: [
      {
        q: "Kesenian Barongan di Demak berkaitan erat dengan...",
        options: [
          "Tradisi dan syukur",
          "Olahraga modern",
          "Teknologi digital",
          "Perdagangan saham",
        ],
        answer: 0,
        explain: "Barongan erat dengan tradisi dan rasa syukur masyarakat.",
      },
      {
        q: "Tari Zippin Pesisiran merupakan tarian khas dari...",
        options: ["Demak", "Papua", "Sumatera Barat", "Sulawesi Utara"],
        answer: 0,
        explain: "Tari Zippin Pesisiran merupakan tarian khas Demak.",
      },
      {
        q: "Kentrung adalah kesenian yang berbentuk...",
        options: [
          "Bercerita dengan iringan",
          "Olahraga bela diri",
          "Seni lukis modern",
          "Permainan elektronik",
        ],
        answer: 0,
        explain:
          "Kentrung adalah seni bertutur dengan iringan musik tradisional.",
      },
    ],
  },
  {
    id: 6,
    name: "Kampung Kuliner & Hasil Bumi",
    location: "Kawasan Pertanian & Pesisir Demak",
    color: 0xe08a7a,
    starCount: 6,
    starColor: 0xf0b0a0,
    timeLimit: 90,
    mission:
      "Kenali kuliner, hasil pertanian, jambu air, belimbing Demak, dan potensi perikanan pesisir.",
    stages: [
      "Temui Petani & Nelayan untuk mendapatkan petunjuk.",
      "Ambil 6 Bintang di kawasan hasil bumi.",
      "Jawab kuis tentang kuliner dan hasil bumi Demak.",
    ],
    npcName: "Petani & Nelayan",
    npcDialogue:
      "Demak dikenal dengan jambu air, belimbing, dan hasil perikanan pesisir. Bicaralah denganku agar papan pijakan, bintang, dan rintangan ringan muncul. Ambil 6 bintang sebelum waktu habis, lalu jawab kuis untuk meraih Simbol Kuliner & Hasil Bumi.",
    quiz: [
      {
        q: "Buah khas yang banyak dikembangkan di Demak adalah...",
        options: [
          "Jambu air dan belimbing",
          "Apel dan pir",
          "Kurma dan zaitun",
          "Anggur dan stroberi",
        ],
        answer: 0,
        explain: "Demak dikenal dengan jambu air dan belimbing.",
      },
      {
        q: "Potensi pesisir Demak banyak menghasilkan...",
        options: [
          "Hasil perikanan",
          "Tambang emas",
          "Kopi dataran tinggi",
          "Gandum",
        ],
        answer: 0,
        explain: "Kawasan pesisir Demak memiliki potensi perikanan besar.",
      },
      {
        q: "Salah satu kuliner khas Demak yang terkenal adalah...",
        options: ["Nasi bebek", "Rendang padang", "Pempek", "Gudeg"],
        answer: 0,
        explain: "Nasi bebek merupakan salah satu kuliner khas Demak.",
      },
    ],
  },
  {
    id: 7,
    name: "Pesisir & Tradisi Lokal",
    location: "Kawasan Pesisir Demak",
    color: 0x5b8fc9,
    starCount: 7,
    starColor: 0x8ab8f0,
    timeLimit: 90,
    mission:
      "Kenali tradisi Syawalan, Sedekah Laut, Apitan/Sedekah Bumi, dan kehidupan masyarakat pesisir.",
    stages: [
      "Temui Tokoh Pesisir untuk mendapatkan petunjuk.",
      "Ambil 7 Bintang di kawasan pesisir.",
      "Jawab kuis tentang tradisi pesisir.",
    ],
    npcName: "Tokoh Pesisir",
    npcDialogue:
      "Masyarakat pesisir Demak memelihara tradisi Syawalan, Sedekah Laut, dan Apitan/Sedekah Bumi. Bicaralah denganku agar papan pijakan, bintang, dan rintangan ringan muncul. Ambil 7 bintang sebelum waktu habis, lalu jawab kuis untuk memperoleh Simbol Pesisir & Tradisi Lokal.",
    quiz: [
      {
        q: "Sedekah Laut di Demak dilakukan oleh...",
        options: [
          "Masyarakat pesisir",
          "Petani pegunungan",
          "Pegawai bank",
          "Siswa kota besar",
        ],
        answer: 0,
        explain:
          "Sedekah Laut dilakukan masyarakat pesisir sebagai bentuk syukur.",
      },
      {
        q: "Tradisi Syawalan di Demak berkaitan dengan...",
        options: [
          "Bulan Syawal",
          "Bulan Ramadan",
          "Tahun baru Masehi",
          "Musim panen kopi",
        ],
        answer: 0,
        explain: "Syawalan berkaitan dengan bulan Syawal setelah Idul Fitri.",
      },
      {
        q: "Tradisi Apitan atau Sedekah Bumi berkaitan dengan...",
        options: [
          "Rasa syukur atas hasil bumi",
          "Perayaan olahraga",
          "Festival teknologi",
          "Pameran mode",
        ],
        answer: 0,
        explain:
          "Apitan/Sedekah Bumi merupakan tradisi syukur atas hasil bumi.",
      },
    ],
  },
];

const TOTAL_STARS = ZONES.reduce((a, z) => a + (z.starCount || z.id), 0);

const FINAL_BOSS_QUIZ = [
  {
    q: "Kerajaan Demak didirikan oleh...",
    options: ["Raden Patah", "Sultan Agung", "Ken Arok", "Hayam Wuruk"],
    answer: 0,
    explain: "Kerajaan Demak didirikan oleh Raden Patah.",
  },
  {
    q: "Sunan Kalijaga berdakwah melalui...",
    options: [
      "Wayang dan tembang",
      "Pelayaran",
      "Perdagangan saham",
      "Senjata api",
    ],
    answer: 0,
    explain: "Sunan Kalijaga menggunakan wayang dan tembang.",
  },
  {
    q: "Tumpeng Songo melambangkan...",
    options: ["Sembilan Wali", "Tujuh zona", "Lima pilar", "Dua belas bulan"],
    answer: 0,
    explain: "Tumpeng Songo melambangkan sembilan Wali Songo.",
  },
  {
    q: "Kampung batik di Demak terletak di...",
    options: ["Karangmlati", "Kadilangu", "Pati", "Kudus"],
    answer: 0,
    explain: "Karangmlati dikenal sebagai kampung batik Demak.",
  },
  {
    q: "Tradisi Sedekah Laut dilakukan oleh masyarakat...",
    options: ["Pesisir", "Pegunungan", "Perkotaan", "Industri"],
    answer: 0,
    explain: "Sedekah Laut dilakukan masyarakat pesisir.",
  },
  {
    q: "Buah khas Demak yang terkenal adalah...",
    options: ["Jambu air", "Apel", "Anggur", "Pir"],
    answer: 0,
    explain: "Jambu air merupakan buah khas Demak.",
  },
];

const ENCYCLOPEDIA = [
  {
    title: "Masjid Agung Demak",
    body: "Masjid Agung Demak merupakan salah satu peninggalan Kerajaan Demak. Didirikan oleh Raden Patah bersama Wali Songo. Memiliki Pintu Bledeg dan Soko Tatal.",
  },
  {
    title: "Sunan Kalijaga & Kadilangu",
    body: "Sunan Kalijaga berdakwah melalui wayang, tembang, dan tradisi lokal. Kadilangu menjadi kawasan penting yang berkaitan dengan jejak beliau.",
  },
  {
    title: "Grebeg Besar",
    body: "Tradisi tahunan di Demak yang berkaitan dengan Idul Adha, kirab budaya, Tumpeng Songo, dan jamasan pusaka.",
  },
  {
    title: "Batik Demak",
    body: "Karangmlati dikenal sebagai kampung batik. Motifnya banyak terinspirasi kehidupan pesisir, kapal, dan flora lokal.",
  },
  {
    title: "Seni Tradisional Demak",
    body: "Meliputi Tari Zippin Pesisiran, Kentrung, Rebana, dan Barongan yang masih dilestarikan masyarakat.",
  },
  {
    title: "Kuliner & Hasil Bumi",
    body: "Demak dikenal dengan jambu air, belimbing, serta hasil perikanan pesisir.",
  },
  {
    title: "Tradisi Pesisir",
    body: "Syawalan, Sedekah Laut, dan Apitan/Sedekah Bumi merupakan tradisi masyarakat pesisir Demak.",
  },
];

window.ZONES = ZONES;
window.TOTAL_STARS = TOTAL_STARS;
window.FINAL_BOSS_QUIZ = FINAL_BOSS_QUIZ;
window.ENCYCLOPEDIA = ENCYCLOPEDIA;
console.log("[Demak 3D] zones.js v9 dimuat — total bintang:", TOTAL_STARS);
