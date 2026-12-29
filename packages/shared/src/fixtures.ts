import type { InvitationData } from "./types";

export const DUMMY_INVITATION_DATA: InvitationData = {
  groom: {
    fullName: "Raka Pratama Wijaya, S.T.",
    nickName: "Raka",
    fatherName: "Bpk. Hendra Wijaya",
    motherName: "Ibu Ratna Sari",
    instagram: "rakapratama",
  },
  bride: {
    fullName: "Nadia Kusuma Putri, S.Ars.",
    nickName: "Nadia",
    fatherName: "Bpk. Surya Kusuma",
    motherName: "Ibu Dewi Lestari",
    instagram: "nadiakusuma",
  },
  quote: {
    text: "Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya.",
    source: "QS. Ar-Rum: 21",
  },
  events: [
    {
      id: "akad-nikah",
      title: "Akad Nikah",
      date: "2027-02-20",
      startTime: "08:00 WIB",
      endTime: "10:00 WIB",
      venueName: "Masjid Al-Ikhlas Dharmawangsa",
      address: "Jl. Dharmawangsa Raya No. 18, Kebayoran Baru, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=Dharmawangsa+Jakarta+Selatan",
    },
    {
      id: "resepsi",
      title: "Resepsi Pernikahan",
      date: "2027-02-20",
      startTime: "11:30 WIB",
      endTime: "14:00 WIB",
      venueName: "Glasshouse Kemang",
      address: "Jl. Kemang Timur No. 45, Mampang Prapatan, Jakarta Selatan",
      mapsUrl: "https://maps.google.com/?q=Kemang+Timur+Jakarta+Selatan",
    },
  ],
  gallery: [
    "/images/invitations-3d/modern-minimal.jpg",
    "/images/invitations-3d/classic-paper.jpg",
    "/images/invitations-3d/javanese-royal.jpg",
    "/images/invitations-3d/tropical-garden.jpg",
  ],
  gifts: [
    {
      bankName: "Bank Central Asia (BCA)",
      accountNumber: "5420819273",
      accountHolder: "Raka Pratama Wijaya",
    },
    {
      bankName: "Bank Mandiri",
      accountNumber: "1270009481205",
      accountHolder: "Nadia Kusuma Putri",
    },
  ],
  musicUrl: "/audio/serenade-ivory.wav",
  coverImageUrl: "/images/cover-minimal.svg",
};

export const DUMMY_INVITATION_BY_SLUG: Record<string, InvitationData> = {
  "modern-minimal": DUMMY_INVITATION_DATA,
};
