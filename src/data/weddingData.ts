export interface CoupleProfile {
  role: string;
  shortName: string;
  fullName: string;
  childOrder: string;
  parentsLine: string;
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
  imgClassName?: string;
}

export interface GiftAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

const HERO_BEACH_IMAGE = '/assets/aistudio/IMG-20261227-WA0023_7f4804ff.jpg';
const COUPLE_FEATURE_IMAGE = '/assets/aistudio/IMG-20261227-WA0014_a531784e.jpg';
const HERO_VIDEO_URL = '/assets/aistudio/VID-20261227-WA0027_ecf62bdb.mp4';
const BOOTH_LIFT_IMAGE = '/assets/aistudio/IMG-20261227-WA0018_c022dc4d.jpg';
const BOOTH_HEART_IMAGE = '/assets/aistudio/IMG-20261227-WA0016_f693d46b.jpg';
const BOOTH_SMILE_IMAGE = '/assets/aistudio/IMG-20261227-WA0019_4e21c414.jpg';
const BOOTH_STAND_IMAGE = '/assets/aistudio/IMG-20261227-WA0017_09f8422f.jpg';

export const WEDDING_META = {
  coupleTitle: 'Rahman & Tiara',
  groomShort: 'Rahman',
  brideShort: 'Tiara',
  groomFull: 'Muhamad Rahman',
  brideFull: 'Tiara Srilaras Melati',
  heroImage: HERO_BEACH_IMAGE,
  heroImageAlt: 'Rahman & Tiara',
  heroVideo: HERO_VIDEO_URL,
  coupleFeatureImage: COUPLE_FEATURE_IMAGE,
  coupleFeatureImageAlt: 'Rahman & Tiara',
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
  closingNote:
    'Makasih sudah hadir dan jadi bagian dari cerita kami. Sampai ketemu di hari bahagia.',
};

export const COUPLE_PROFILES: CoupleProfile[] = [
  {
    role: 'Mempelai Pria',
    shortName: 'Rahman',
    fullName: 'Muhamad Rahman',
    childOrder: 'Putra ketiga dari',
    parentsLine: 'Bapak Salim Sulaiman & Ibu Mamah Yuningsih',
  },
  {
    role: 'Mempelai Wanita',
    shortName: 'Tiara',
    fullName: 'Tiara Srilaras Melati',
    childOrder: 'Putri pertama dari',
    parentsLine: 'Bapak Agus Gunawan Kosasih & Ibu Sumiyati',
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
    figureNumber: '01',
    title: 'Di Tepi Laut',
    caption: 'Sederhana aja, asal pegangannya sama kamu.',
    category: 'momen',
    image: HERO_BEACH_IMAGE,
    alt: 'Rahman & Tiara',
    aspectClass: 'aspect-[3/4]',
    imgClassName: 'object-[50%_38%] scale-[1.08]',
  },
  {
    id: 'fig-02',
    figureNumber: '02',
    title: 'Gas Terus',
    caption: 'Nggak perlu selalu serius, yang penting ketawa bareng.',
    category: 'momen',
    image: BOOTH_LIFT_IMAGE,
    alt: 'Rahman & Tiara',
    aspectClass: 'aspect-[3/2]',
    imgClassName: 'object-center',
  },
  {
    id: 'fig-03',
    figureNumber: '03',
    title: 'Satu Hati',
    caption: 'Dari bercanda bareng, jadi rencana selamanya.',
    category: 'potret',
    image: BOOTH_HEART_IMAGE,
    alt: 'Rahman & Tiara',
    aspectClass: 'aspect-[3/2]',
    imgClassName: 'object-center',
  },
  {
    id: 'fig-04',
    figureNumber: '04',
    title: 'Saling Tatap',
    caption: 'Satu frekuensi di tengah ributnya hari.',
    category: 'potret',
    image: COUPLE_FEATURE_IMAGE,
    alt: 'Rahman & Tiara',
    aspectClass: 'aspect-[3/4]',
    imgClassName: 'object-top',
  },
  {
    id: 'fig-05',
    figureNumber: '05',
    title: 'Rumah Paling Nyaman',
    caption: 'Tempat pulang setelah hari yang panjang.',
    category: 'potret',
    image: BOOTH_SMILE_IMAGE,
    alt: 'Rahman & Tiara',
    aspectClass: 'aspect-[3/2]',
    imgClassName: 'object-center',
  },
  {
    id: 'fig-06',
    figureNumber: '06',
    title: 'Babak Baru',
    caption: 'Siap melangkah bareng ke 2 Januari 2027.',
    category: 'momen',
    image: BOOTH_STAND_IMAGE,
    alt: 'Rahman & Tiara',
    aspectClass: 'aspect-[3/2]',
    imgClassName: 'object-center',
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
