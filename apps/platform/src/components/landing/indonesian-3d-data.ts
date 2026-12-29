export type ConceptId =
  | "javanese-royal"
  | "luxury-muslim"
  | "nusantara-heritage"
  | "tropical-garden"
  | "modern-luxury";

export type InvitationSectionKey =
  | "opening"
  | "cover"
  | "pembuka"
  | "pasangan"
  | "story"
  | "acara"
  | "lokasi"
  | "galeri"
  | "rsvp"
  | "wishes"
  | "closing";

export interface CoupleParty3D {
  nick: string;
  full: string;
  role: string;
  parents: string;
  instagram: string;
  initials: string;
}

export interface StoryMilestone3D {
  year: string;
  title: string;
  note: string;
}

export interface EventSchedule3D {
  title: string;
  date: string;
  time: string;
  venue: string;
  dressCode: string;
}

export interface WishEntry3D {
  id: string;
  name: string;
  status: "hadir" | "berhalangan";
  message: string;
  timeAgo: string;
}

export interface Indonesian3DConcept {
  id: ConceptId;
  tabLabel: string;
  title: string;
  subtitle: string;
  regionTag: string;
  description: string;
  craftHighlights: readonly string[];
  targetSlug: string;
  previewNote?: string;
  stageImage: string;
  stageAlt: string;
  stageObjectPos: string;
  palette: {
    canvas: string;
    surface: string;
    surfaceAlt: string;
    primary: string;
    accent: string;
    accentBright: string;
    ink: string;
    muted: string;
    doorBg: string;
    doorBorder: string;
    glow: string;
    particle: string;
    coverTextTone: "dark" | "light";
  };
  monogram: string;
  kicker: string;
  dateDisplay: string;
  city: string;
  countdown: {
    days: string;
    hours: string;
    mins: string;
  };
  greetingHeader: string;
  quoteText: string;
  quoteSource: string;
  groom: CoupleParty3D;
  bride: CoupleParty3D;
  story: readonly StoryMilestone3D[];
  events: readonly EventSchedule3D[];
  location: {
    venueName: string;
    address: string;
    coordinates: string;
    mapsUrl: string;
  };
  gallery: ReadonlyArray<{ src: string; alt: string; span?: "wide" | "tall" }>;
  initialWishes: readonly WishEntry3D[];
  closingMessage: string;
}

export const INVITATION_SECTION_NAV: ReadonlyArray<{
  key: InvitationSectionKey;
  label: string;
  shortLabel: string;
}> = [
  { key: "opening", label: "Pembuka 3D", shortLabel: "Pembuka 3D" },
  { key: "cover", label: "Sampul Undangan", shortLabel: "Sampul" },
  { key: "pembuka", label: "Salam & Doa", shortLabel: "Salam" },
  { key: "pasangan", label: "Profil Mempelai", shortLabel: "Mempelai" },
  { key: "story", label: "Kisah Cinta", shortLabel: "Cerita" },
  { key: "acara", label: "Akad & Resepsi", shortLabel: "Acara" },
  { key: "lokasi", label: "Lokasi & Peta", shortLabel: "Peta" },
  { key: "galeri", label: "Galeri Foto", shortLabel: "Galeri" },
  { key: "rsvp", label: "Konfirmasi Hadir", shortLabel: "RSVP" },
  { key: "wishes", label: "Ucapan & Doa", shortLabel: "Ucapan" },
  { key: "closing", label: "Penutup", shortLabel: "Penutup" },
];

export const INDONESIAN_3D_CONCEPTS: readonly Indonesian3DConcept[] = [
  {
    id: "javanese-royal",
    tabLabel: "Adat Jawa",
    title: "Adat Jawa Keraton",
    subtitle: "Pendopo Joglo, Ukiran Gebyok & Melati",
    regionTag: "Yogyakarta & Solo",
    description:
      "Cocok untuk pasangan yang menggelar akad dan resepsi bernuansa adat Jawa. Tamu langsung disambut pintu kayu ukir yang terbuka perlahan menuju pendopo keemasan, lengkap dengan hitung mundur, peta lokasi, amplop digital, dan RSVP.",
    craftHighlights: [
      "Pintu ukir pendopo 3D terbuka saat tombol diklik",
      "Ornamen Gunungan & motif kawung halus di tiap halaman",
      "Siap dipakai langsung — tinggal ganti nama, foto & jadwal",
    ],
    targetSlug: "traditional-java",
    stageImage: "/images/invitations-3d/javanese-royal.jpg",
    stageAlt:
      "Panggung 3D Pendopo Joglo Jawa dengan tiang jati ukir, roncean melati, dan lentera kuningan keemasan",
    stageObjectPos: "object-center",
    palette: {
      canvas: "#F6EFE4",
      surface: "#FAF5EC",
      surfaceAlt: "#EDE2D0",
      primary: "#341E11",
      accent: "#7D581D",
      accentBright: "#E3C27A",
      ink: "#2A180D",
      muted: "#543D2C",
      doorBg: "#2E1A0E",
      doorBorder: "#D4B06A",
      glow: "rgba(212,176,106,0.34)",
      particle: "#F2DBA9",
      coverTextTone: "light",
    },
    monogram: "B & S",
    kicker: "Undangan Pernikahan Adat",
    dateDisplay: "24 Januari 2027",
    city: "Yogyakarta",
    countdown: { days: "26", hours: "09", mins: "18" },
    greetingHeader: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    quoteText:
      "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan untukmu pasangan hidup agar kamu merasa tenteram di sampingnya.",
    quoteSource: "QS. Ar-Rum: 21",
    groom: {
      nick: "Bagas",
      full: "Raden Bagas Wirawan, S.Ars.",
      role: "Putra Kedua",
      parents: "Bpk. KRT. Hendro Wirawan & Ibu Hj. Sri Lestari",
      instagram: "@bagaswirawan",
      initials: "BW",
    },
    bride: {
      nick: "Sekar",
      full: "Rara Sekar Arum, S.Sn.",
      role: "Putri Pertama",
      parents: "Bpk. Drs. Suryo Wibowo & Ibu Dra. Endang Lestari",
      instagram: "@sekararum",
      initials: "SA",
    },
    story: [
      {
        year: "2021",
        title: "Pertemuan di Yogyakarta",
        note: "Berawal dari obrolan singkat soal arsitektur dan budaya di sore yang teduh.",
      },
      {
        year: "2024",
        title: "Tumbuh Bersama",
        note: "Saling mendukung mimpi, mengenal keluarga, dan merencanakan masa depan.",
      },
      {
        year: "2026",
        title: "Lamaran & Restu",
        note: "Doa kedua orang tua mempersatukan langkah kami menuju pelaminan.",
      },
    ],
    events: [
      {
        title: "Akad Nikah",
        date: "Minggu, 24 Jan 2027",
        time: "08.00 – 10.00 WIB",
        venue: "Ndhalem Ambarrukmo",
        dressCode: "Kebaya / Beskap Gading",
      },
      {
        title: "Resepsi Adat",
        date: "Minggu, 24 Jan 2027",
        time: "11.30 – 14.30 WIB",
        venue: "Pendopo Ageng",
        dressCode: "Batik Sogan / Tenun Emas",
      },
    ],
    location: {
      venueName: "Pendopo Ageng Ambarrukmo",
      address: "Jl. Laksda Adisucipto No.81, Caturtunggal, Sleman, DI Yogyakarta",
      coordinates: "-7.7829, 110.4021",
      mapsUrl: "https://maps.google.com/?q=Pendopo+Ageng+Ambarrukmo+Yogyakarta",
    },
    gallery: [
      { src: "/images/landing/scene-04-main.jpg", alt: "Pengantin berkebaya putih & beskap batik di lorong Pendopo Joglo", span: "wide" },
      { src: "/images/landing/scene-03-main.jpg", alt: "Potret lamaran berkebaya gading dan batik sogan", span: "tall" },
      { src: "/images/invitations-3d/luxurious-javanese.jpg", alt: "Pendopo porselen emas berhias anggrek bulan putih", span: "tall" },
    ],
    initialWishes: [
      {
        id: "w-jv-1",
        name: "Bpk. H. Nugroho",
        status: "hadir",
        message: "Nderek mangayubagya, mugi Bagas lan Sekar tansah pinaringan berkah.",
        timeAgo: "2 jam lalu",
      },
      {
        id: "w-jv-2",
        name: "Dinda Permata",
        status: "hadir",
        message: "Turut berbahagia, undangannya elegan dan terasa hangat sekali.",
        timeAgo: "5 jam lalu",
      },
    ],
    closingMessage:
      "Atas kehadiran dan doa restu Bapak/Ibu/Saudara/i, kami menghaturkan terima kasih yang sebesar-besarnya.",
  },
  {
    id: "luxury-muslim",
    tabLabel: "Islami Elegan",
    title: "Islami Elegan Champagne",
    subtitle: "Gerbang Bunga 3D & Kisi Geometris",
    regionTag: "Walimatul Ursy",
    description:
      "Dirancang khusus untuk akad dan walimatul ursy yang sakral dan modern. Gerbang lengkung berhias bunga putih, anggrek, dan kisi geometris emas terbuka menuju halaman marmer yang bersih dan nyaman dibaca di layar HP.",
    craftHighlights: [
      "Pembuka gerbang geometris emas 3D yang anggun",
      "Cocok untuk tema putih, champagne, dan soft gold",
      "Tersedia opsi tanpa foto prewedding (tetap rapi)",
    ],
    targetSlug: "luxurious-javanese",
    previewNote: "Tersedia lewat pemesanan tema khusus / konsultasi WhatsApp.",
    stageImage: "/images/invitations-3d/luxury-muslim.jpg",
    stageAlt:
      "Gerbang lengkung Islami 3D berhias kisi geometris champagne gold dan bunga mawar putih serta anggrek menuju kubah marmer",
    stageObjectPos: "object-center",
    palette: {
      canvas: "#FAF6F0",
      surface: "#FFFFFF",
      surfaceAlt: "#EFE5D6",
      primary: "#3D3126",
      accent: "#755522",
      accentBright: "#E0C48D",
      ink: "#2C241E",
      muted: "#574B3F",
      doorBg: "#33281F",
      doorBorder: "#DEC189",
      glow: "rgba(204,176,122,0.36)",
      particle: "#F2DFB8",
      coverTextTone: "light",
    },
    monogram: "R & Z",
    kicker: "Walimatul Ursy",
    dateDisplay: "06 Februari 2027",
    city: "Bandung",
    countdown: { days: "39", hours: "08", mins: "15" },
    greetingHeader: "Bismillahirrahmanirrahim",
    quoteText:
      "Semoga Allah menghimpun yang terserak dari keduanya, memberkahi keduanya, dan menjadikan keduanya pembuka pintu rahmat.",
    quoteSource: "Doa Pengantin",
    groom: {
      nick: "Reyhan",
      full: "Reyhan Putra Pratama, S.T.",
      role: "Putra Pertama",
      parents: "Bpk. H. Ahmad Hidayat & Ibu Hj. Ratna Kusuma",
      instagram: "@reyhanpratama",
      initials: "RP",
    },
    bride: {
      nick: "Zahra",
      full: "Azzahra Putri Kamilah, S.Farm.",
      role: "Putri Bungsu",
      parents: "Bpk. H. Yusuf Mansur & Ibu Hj. Aminah",
      instagram: "@azzahrakamilah",
      initials: "ZK",
    },
    story: [
      {
        year: "2022",
        title: "Ta'aruf & Niat Baik",
        note: "Diperkenalkan melalui keluarga dengan niat membangun rumah tangga sakinah.",
      },
      {
        year: "2025",
        title: "Khitbah di Bandung",
        note: "Silaturahmi kedua keluarga membawa ketenangan di setiap langkah kami.",
      },
      {
        year: "2027",
        title: "Akad & Walimah",
        note: "Memulai ibadah terpanjang bersama restu keluarga dan sahabat terdekat.",
      },
    ],
    events: [
      {
        title: "Akad Nikah",
        date: "Sabtu, 06 Feb 2027",
        time: "08.30 – 10.30 WIB",
        venue: "Masjid Al-Irsyad Gallery",
        dressCode: "Putih Gading / Champagne",
      },
      {
        title: "Walimatul Ursy",
        date: "Sabtu, 06 Feb 2027",
        time: "12.00 – 15.00 WIB",
        venue: "Serambi Marmer Ballroom",
        dressCode: "Soft Gold / Taupe",
      },
    ],
    location: {
      venueName: "Serambi Marmer Ballroom",
      address: "Jl. Parahyangan Raya Kav. 12, Padalarang, Bandung Barat",
      coordinates: "-6.8547, 107.4718",
      mapsUrl: "https://maps.google.com/?q=Kota+Baru+Parahyangan+Bandung",
    },
    gallery: [
      { src: "/images/invitations-3d/classic-paper.jpg", alt: "Gebyok putih berhias roncean melati dan lampu kuningan", span: "wide" },
      { src: "/images/invitations-3d/modern-minimal.jpg", alt: "Lengkung gading minimalis dan anggrek bulan putih", span: "tall" },
      { src: "/images/landing/hero-stationery.jpg", alt: "Undangan dengan pita batik sogan, melati, dan anggrek", span: "tall" },
    ],
    initialWishes: [
      {
        id: "w-ms-1",
        name: "Ustadz Farhan & Kel.",
        status: "hadir",
        message: "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fii khair.",
        timeAgo: "1 jam lalu",
      },
      {
        id: "w-ms-2",
        name: "Nadia Khairunnisa",
        status: "hadir",
        message: "MasyaAllah indah dan syahdu sekali desainnya. InsyaAllah hadir!",
        timeAgo: "4 jam lalu",
      },
    ],
    closingMessage:
      "Jazakumullah khairan katsiran atas kehadiran serta doa terbaik untuk perjalanan rumah tangga kami.",
  },
  {
    id: "nusantara-heritage",
    tabLabel: "Nusantara",
    title: "Adat Nusantara Songket",
    subtitle: "Rumah Gadang & Ornamen Emas Tenun",
    regionTag: "Minang & Sumatera",
    description:
      "Menonjolkan kekayaan rumah adat Indonesia dalam tampilan mewah dan modern. Perpaduan warna rosewood, tenun songket emas, dan atap gonjong cocok untuk pesta adat yang berkesan bagi keluarga besar.",
    craftHighlights: [
      "Pembuka gerbang motif songket emas 3D",
      "Warna hangat merah bata, emas tua & pasir gading",
      "Mudah dibagikan ke tamu perantau lewat link WhatsApp",
    ],
    targetSlug: "seri-kesuma",
    stageImage: "/images/invitations-3d/nusantara-heritage.jpg",
    stageAlt:
      "Panggung 3D gerbang kayu rosewood bermotif songket emas menghadap atap gonjong Rumah Gadang dengan lentera kuningan",
    stageObjectPos: "object-center",
    palette: {
      canvas: "#F6EAE0",
      surface: "#FCF6F0",
      surfaceAlt: "#EAD5C7",
      primary: "#6B3027",
      accent: "#7E5618",
      accentBright: "#E7CA87",
      ink: "#361A15",
      muted: "#5C372F",
      doorBg: "#491F19",
      doorBorder: "#DEC07D",
      glow: "rgba(208,168,92,0.34)",
      particle: "#F2D79B",
      coverTextTone: "light",
    },
    monogram: "F & N",
    kicker: "Baralek Gadang",
    dateDisplay: "16 Januari 2027",
    city: "Padang",
    countdown: { days: "18", hours: "14", mins: "40" },
    greetingHeader: "Dengan Penuh Rasa Syukur",
    quoteText:
      "Adat basandi syarak, syarak basandi Kitabullah — dua keluarga menyatu dalam langkah yang saling memuliakan.",
    quoteSource: "Falsafah Minangkabau",
    groom: {
      nick: "Fajar",
      full: "Fajar Ramadhan Sutan, S.E.",
      role: "Putra Sulung",
      parents: "Bpk. H. Darmawan Sutan & Ibu Hj. Marlina",
      instagram: "@fajarrsutan",
      initials: "FR",
    },
    bride: {
      nick: "Naya",
      full: "Naya Puspita Dewi, S.Ds.",
      role: "Putri Kedua",
      parents: "Bpk. Ir. Arifin Hakim & Ibu Kartika Sari",
      instagram: "@nayapuspita",
      initials: "NP",
    },
    story: [
      {
        year: "2020",
        title: "Bertemu di Pameran Wastra",
        note: "Kecintaan pada tenun songket dan arsitektur Nusantara mempertemukan kami.",
      },
      {
        year: "2024",
        title: "Pulang ke Ranah Minang",
        note: "Menyatukan dua keluarga dari Padang hingga Jakarta dengan penuh kehangatan.",
      },
      {
        year: "2026",
        title: "Batuka Tando",
        note: "Prosesi adat hangat menandai ikatan janji menuju hari pernikahan.",
      },
    ],
    events: [
      {
        title: "Akad Nikah",
        date: "Sabtu, 16 Jan 2027",
        time: "09.00 – 11.00 WIB",
        venue: "Balairung Adat Ranah",
        dressCode: "Kurung Basiba / Teluk Belanga",
      },
      {
        title: "Resepsi Baralek",
        date: "Sabtu, 16 Jan 2027",
        time: "12.00 – 15.30 WIB",
        venue: "Istano Basa Hall",
        dressCode: "Songket / Terracotta Emas",
      },
    ],
    location: {
      venueName: "Balairung Adat Istano Basa",
      address: "Jl. Khatib Sulaiman No.48, Padang Utara, Kota Padang",
      coordinates: "-0.9242, 100.3627",
      mapsUrl: "https://maps.google.com/?q=Padang+Sumatera+Barat",
    },
    gallery: [
      { src: "/images/landing/scene-01-main.jpg", alt: "Pasangan muda Indonesia berbatik di beranda arkade Kota Tua", span: "wide" },
      { src: "/images/invitations-3d/romantic-gothic.jpg", alt: "Resepsi malam villa jati Joglo–Bali bercahaya lilin", span: "tall" },
      { src: "/images/invitations-3d/nusantara-heritage.jpg", alt: "Gerbang kayu songket menghadap atap gonjong Rumah Gadang", span: "tall" },
    ],
    initialWishes: [
      {
        id: "w-ns-1",
        name: "Rizki & Sarah",
        status: "hadir",
        message: "Selamat menempuh hidup baru, senang sekali melihat tema adat tampil se-mewah ini.",
        timeAgo: "3 jam lalu",
      },
      {
        id: "w-ns-2",
        name: "Kel. Dt. Malako",
        status: "berhalangan",
        message: "Doa terbaik dari rantau untuk Fajar dan Naya agar langgeng selalu.",
        timeAgo: "1 hari lalu",
      },
    ],
    closingMessage:
      "Kehadiran serta doa restu Anda merupakan kado terindah bagi awal perjalanan kami berdua.",
  },
  {
    id: "tropical-garden",
    tabLabel: "Taman Tropis",
    title: "Taman Tropis Golden Hour",
    subtitle: "Lorong Altar Bunga & Cahaya Senja",
    regionTag: "Garden & Bali",
    description:
      "Pas untuk pernikahan outdoor, garden party, atau intimate wedding di Bali dan Bandung. Jalan batu kapur diapit monstera, kamboja, dan anggrek membawa tamu langsung ke suasana sore yang hangat.",
    craftHighlights: [
      "Pintu tirai dedaunan tropis terbuka halus saat diklik",
      "Ilustrasi lorong altar 3D dengan sinar senja alami",
      "Tersedia peta Google Maps & panduan dress code tamu",
    ],
    targetSlug: "floral-garden",
    stageImage: "/images/invitations-3d/tropical-garden.jpg",
    stageAlt:
      "Jalan batu kapur taman tropis diapit monstera, kamboja, dan anggrek putih menuju altar bunga di bawah sinar golden hour",
    stageObjectPos: "object-center",
    palette: {
      canvas: "#F5F2E9",
      surface: "#FCFBF7",
      surfaceAlt: "#E1E9E2",
      primary: "#1F3E30",
      accent: "#72511B",
      accentBright: "#E3C57E",
      ink: "#1A2E25",
      muted: "#395145",
      doorBg: "#1A3528",
      doorBorder: "#D8B872",
      glow: "rgba(216,184,114,0.38)",
      particle: "#F6EBD0",
      coverTextTone: "light",
    },
    monogram: "I & A",
    kicker: "Garden Wedding",
    dateDisplay: "14 Februari 2027",
    city: "Ubud, Bali",
    countdown: { days: "47", hours: "06", mins: "18" },
    greetingHeader: "Dengan Sukacita & Cinta",
    quoteText:
      "Di antara rimbun pepohonan dan hangatnya cahaya senja, kami memilih tumbuh bersama dalam satu akar yang sama.",
    quoteSource: "Janji Kami",
    groom: {
      nick: "Ilham",
      full: "Ilham Prakoso, S.T.",
      role: "Putra Kedua",
      parents: "Bpk. Bambang Prakoso & Ibu Retno Wulan",
      instagram: "@ilhamprakoso",
      initials: "IP",
    },
    bride: {
      nick: "Aulia",
      full: "Aulia Maharani, S.Psi.",
      role: "Putri Pertama",
      parents: "Bpk. H. Agus Santoso & Ibu Dewi Anggraini",
      instagram: "@auliamaharani",
      initials: "AM",
    },
    story: [
      {
        year: "2021",
        title: "Sore di Kebun Raya",
        note: "Satu payung saat hujan turun mengubah obrolan singkat jadi tawa panjang.",
      },
      {
        year: "2024",
        title: "Jatuh Cinta pada Ubud",
        note: "Bermimpi merayakan hari spesial di taman tenang saat matahari terbenam.",
      },
      {
        year: "2026",
        title: "Janji di Atas Bukit",
        note: "Di bawah langit keemasan, lamaran sederhana dijawab dengan senyum tulus.",
      },
    ],
    events: [
      {
        title: "Akad & Pemberkatan",
        date: "Minggu, 14 Feb 2027",
        time: "15.30 – 17.00 WITA",
        venue: "Taman Sawah Lawn",
        dressCode: "Linen Ivory / Sage Green",
      },
      {
        title: "Garden Dinner",
        date: "Minggu, 14 Feb 2027",
        time: "18.00 – 21.00 WITA",
        venue: "Glasshouse Pavilion",
        dressCode: "Champagne / Earth Tone",
      },
    ],
    location: {
      venueName: "Taman Sawah Glasshouse Pavilion",
      address: "Jl. Raya Sanggingan, Kedewatan, Ubud, Gianyar, Bali",
      coordinates: "-8.4945, 115.2520",
      mapsUrl: "https://maps.google.com/?q=Ubud+Gianyar+Bali",
    },
    gallery: [
      { src: "/images/invitations-3d/lovelisse.jpg", alt: "Pelaminan modern bernuansa blush pearl dan anggrek bulan", span: "wide" },
      { src: "/images/invitations-3d/tropical-garden.jpg", alt: "Lorong taman tropis Ubud saat golden hour", span: "tall" },
      { src: "/images/landing/scene-04-main.jpg", alt: "Lorong Pendopo Joglo bercahaya lilin saat senja", span: "tall" },
    ],
    initialWishes: [
      {
        id: "w-tg-1",
        name: "Maya & Kevin",
        status: "hadir",
        message: "Suasana Ubud dan cahaya senjanya kerasa banget! Sampai ketemu Februari nanti.",
        timeAgo: "35 menit lalu",
      },
      {
        id: "w-tg-2",
        name: "Siti Rahma",
        status: "hadir",
        message: "Semoga selalu diberi kebahagiaan dan ketenangan untuk Ilham dan Aulia.",
        timeAgo: "6 jam lalu",
      },
    ],
    closingMessage:
      "Terima kasih telah menjadi bagian dari kisah kami. Kehadiran Anda melengkapi hangatnya sore di Ubud.",
  },
  {
    id: "modern-luxury",
    tabLabel: "Modern Luxury",
    title: "Modern Luxury Pendopo",
    subtitle: "Porselen Gading, Emas Champagne & Lampu Kristal",
    regionTag: "Grand Ballroom & Keraton",
    description:
      "Menyatukan kemegahan pendopo porselen putih Surakarta dengan lampu kristal dan rangkaian anggrek bulan — ideal untuk resepsi gedung besar yang mengutamakan kesan mewah namun tetap tenang dan modern.",
    craftHighlights: [
      "Pintu kawat emas porselen 3D terbuka dramatis",
      "Komposisi putih gading, emas champagne & lampu kristal",
      "Mendukung galeri foto besar & daftar rekening amplop digital",
    ],
    targetSlug: "luxurious-javanese",
    stageImage: "/images/invitations-3d/luxurious-javanese.jpg",
    stageAlt:
      "Pendopo porselen gading dan emas Surakarta bermandikan cahaya lampu kristal dan anggrek bulan putih",
    stageObjectPos: "object-center",
    palette: {
      canvas: "#F6F8F7",
      surface: "#FFFFFF",
      surfaceAlt: "#E7ECEA",
      primary: "#233036",
      accent: "#6B501D",
      accentBright: "#E3C57E",
      ink: "#1E272B",
      muted: "#4A5960",
      doorBg: "#1F292E",
      doorBorder: "#D8B974",
      glow: "rgba(227,197,126,0.34)",
      particle: "#F5E7C3",
      coverTextTone: "light",
    },
    monogram: "S & L",
    kicker: "Resepsi Grand Luxury",
    dateDisplay: "06 Februari 2027",
    city: "Surakarta",
    countdown: { days: "39", hours: "10", mins: "20" },
    greetingHeader: "Dengan Hormat & Kebahagiaan",
    quoteText:
      "Dua hati yang saling memilih dalam ketulusan akan selalu menemukan cahaya di setiap perjalanan yang dilalui bersama.",
    quoteSource: "Ungkapan Hati",
    groom: {
      nick: "Satrio",
      full: "Satrio Wibowo, M.M.",
      role: "Putra Pertama",
      parents: "Bpk. H. Gunawan Wibowo & Ibu Hj. Retno Sari",
      instagram: "@satriowibowo",
      initials: "SW",
    },
    bride: {
      nick: "Laras",
      full: "Larasati Kusuma, S.Ds.",
      role: "Putri Kedua",
      parents: "Bpk. Ir. Pramono Hadi & Ibu Indah Lestari",
      instagram: "@larasatikusuma",
      initials: "LK",
    },
    story: [
      {
        year: "2022",
        title: "Awal Kenalan di Jakarta",
        note: "Dipersatukan lewat proyek pameran desain hingga menjadi sahabat terdekat.",
      },
      {
        year: "2025",
        title: "Menentukan Langkah",
        note: "Membawa niat baik kepada kedua keluarga besar di Surakarta.",
      },
      {
        year: "2027",
        title: "Resepsi Grand Pendopo",
        note: "Merayakan ikatan suci bersama keluarga dan sahabat terkasih.",
      },
    ],
    events: [
      {
        title: "Akad Nikah",
        date: "Sabtu, 06 Feb 2027",
        time: "08.00 – 10.00 WIB",
        venue: "Pendopo Porselen Timur",
        dressCode: "Putih Gading / Champagne",
      },
      {
        title: "Grand Reception",
        date: "Sabtu, 06 Feb 2027",
        time: "18.30 – 21.30 WIB",
        venue: "Hall Utama Surakarta",
        dressCode: "Evening Gold / Charcoal",
      },
    ],
    location: {
      venueName: "Grand Pendopo Surakarta",
      address: "Jl. Slamet Riyadi No.210, Laweyan, Kota Surakarta",
      coordinates: "-7.5675, 110.8080",
      mapsUrl: "https://maps.google.com/?q=Surakarta+Jawa+Tengah",
    },
    gallery: [
      { src: "/images/invitations-3d/luxurious-javanese.jpg", alt: "Pendopo porselen emas berhias lampu kristal", span: "wide" },
      { src: "/images/invitations-3d/lovelisse.jpg", alt: "Pelaminan blush pearl dan anggrek bulan", span: "tall" },
      { src: "/images/landing/scene-03-main.jpg", alt: "Potret lamaran berkebaya gading", span: "tall" },
    ],
    initialWishes: [
      {
        id: "w-ml-1",
        name: "Bpk. Pramudya & Kel.",
        status: "hadir",
        message: "Selamat untuk Satrio dan Laras. Tampilannya berkelas dan sangat rapi.",
        timeAgo: "1 jam lalu",
      },
      {
        id: "w-ml-2",
        name: "Tania Putri",
        status: "hadir",
        message: "Suka sekali nuansa putih emasnya. InsyaAllah hadir tepat waktu!",
        timeAgo: "4 jam lalu",
      },
    ],
    closingMessage:
      "Kehadiran dan doa restu Anda adalah penghormatan terbesar bagi keluarga besar kami.",
  },
];
