import heroCoupleCover from '@/src/assets/images/hero_couple_cover_1798334862786.jpg';
import groomPortrait from '@/src/assets/images/groom_portrait_1798334865404.jpg';
import bridePortrait from '@/src/assets/images/bride_portrait_1798334864584.jpg';
import galleryCeremony from '@/src/assets/images/gallery_ceremony_1798334866391.jpg';
import galleryRings from '@/src/assets/images/gallery_rings_1798334866222.jpg';
import galleryDinner from '@/src/assets/images/gallery_dinner_1798334867020.jpg';

export interface CoupleProfile {
  role: string;
  shortName: string;
  fullName: string;
  childOrder: string;
  parentsLine: string;
  image: string;
  imageAlt: string;
}

export interface EventScheduleItem {
  id: string;
  index: string;
  title: string;
  dayDate: string;
  timeRange: string;
  venueName: string;
  address: string;
}

export interface GalleryItem {
  id: string;
  figureNumber: string;
  title: string;
  caption: string;
  category: 'potret' | 'momen';
  image: string;
  alt: string;
  aspectClass: string;
}

export interface GiftAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export const WEDDING_META = {
  coupleTitle: 'Rahman & Tiara',
  groomShort: 'Rahman',
  brideShort: 'Tiara',
  groomFull: 'Muhamad Rahman',
  brideFull: 'Tiara Srilaras Melati',
  heroImage: heroCoupleCover,
  heroImageAlt: 'Rahman & Tiara',
  dateDisplay: 'Sabtu, 2 Januari 2027',
  dateShort: '02.01.27',
  isoStartDate: '2027-01-02T08:00:00+07:00',
  isoEndDate: '2027-01-02T14:00:00+07:00',
  city: 'Bogor, Jawa Barat',
  venueName: 'Lokasi Acara',
  venueFallbackAddress: 'Bogor, Jawa Barat (-6.539375, 106.807771)',
  venueCoordinates: {
    lat: -6.539375,
    lng: 106.807771,
  },
  venueMapsUrl: 'https://maps.app.goo.gl/2R73ftC6VYvkncLF7',
  quoteText:
    '“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup agar kamu merasa tenteram bersamanya.”',
  quoteSource: 'QS. Ar-Rum : 21',
};

export const COUPLE_PROFILES: CoupleProfile[] = [
  {
    role: 'Mempelai Pria',
    shortName: 'Rahman',
    fullName: 'Muhamad Rahman',
    childOrder: 'Putra ketiga dari',
    parentsLine: 'Bapak Salim Sulaiman & Ibu Mamah Yuningsih',
    image: groomPortrait,
    imageAlt: 'Muhamad Rahman',
  },
  {
    role: 'Mempelai Wanita',
    shortName: 'Tiara',
    fullName: 'Tiara Srilaras Melati',
    childOrder: 'Putri pertama dari',
    parentsLine: 'Bapak Agus Gunawan Kosasih & Ibu Sumiyati',
    image: bridePortrait,
    imageAlt: 'Tiara Srilaras Melati',
  },
];

export const EVENT_SCHEDULE: EventScheduleItem[] = [
  {
    id: 'akad',
    index: '01',
    title: 'Akad Nikah',
    dayDate: 'Sabtu, 2 Januari 2027',
    timeRange: '08.00 – 10.00 WIB',
    venueName: 'Lokasi Acara',
    address: 'Bogor, Jawa Barat',
  },
  {
    id: 'resepsi',
    index: '02',
    title: 'Resepsi',
    dayDate: 'Sabtu, 2 Januari 2027',
    timeRange: '11.00 – 14.00 WIB',
    venueName: 'Lokasi Acara',
    address: 'Bogor, Jawa Barat',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'fig-01',
    figureNumber: 'FRAME 01',
    title: 'Golden Hour di Taman',
    caption: 'Sore yang tenang di bawah lengkungan batu dan anggrek putih.',
    category: 'momen',
    image: heroCoupleCover,
    alt: 'Rahman & Tiara',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: 'fig-02',
    figureNumber: 'FRAME 02',
    title: 'Beskap & Cahaya Sore',
    caption: 'Rahman di sudut halaman.',
    category: 'potret',
    image: groomPortrait,
    alt: 'Muhamad Rahman',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'fig-03',
    figureNumber: 'FRAME 03',
    title: 'Pagi & Melati',
    caption: 'Tiara dalam balutan kebaya gading.',
    category: 'potret',
    image: bridePortrait,
    alt: 'Tiara Srilaras Melati',
    aspectClass: 'aspect-[3/4]',
  },
  {
    id: 'fig-04',
    figureNumber: 'FRAME 04',
    title: 'Jalan Bareng Terus',
    caption: 'Langkah pertama menyusuri lorong bunga.',
    category: 'momen',
    image: galleryCeremony,
    alt: 'Rahman & Tiara',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'fig-05',
    figureNumber: 'FRAME 05',
    title: 'Dua Cincin',
    caption: 'Simbol kecil untuk janji panjang.',
    category: 'momen',
    image: galleryRings,
    alt: 'Cincin Pernikahan',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'fig-06',
    figureNumber: 'FRAME 06',
    title: 'Meja Makan Malam',
    caption: 'Lilin hangat dan cerita sampai malam.',
    category: 'momen',
    image: galleryDinner,
    alt: 'Jamuan Malam',
    aspectClass: 'aspect-[4/3]',
  },
];

export const GIFT_ACCOUNTS: GiftAccount[] = [
  {
    id: 'mandiri',
    bankName: 'Mandiri',
    accountNumber: '1240 0098 4127 5',
    accountHolder: 'Muhamad Rahman',
  },
  {
    id: 'bca',
    bankName: 'BCA',
    accountNumber: '5270 8491 2034',
    accountHolder: 'Tiara Srilaras Melati',
  },
];
