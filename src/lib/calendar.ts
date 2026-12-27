import { WEDDING_META } from '@/src/data/weddingData';

export function downloadWeddingCalendarInvite(venueAddress?: string): void {
  const location = venueAddress || `${WEDDING_META.city} (${WEDDING_META.venueMapsUrl})`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rahman dan Tiara//Undangan Pernikahan//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:rahman-tiara-wedding-2027@undangan',
    'DTSTAMP:20261226T120000Z',
    'DTSTART:20270102T010000Z',
    'DTEND:20270102T070000Z',
    'SUMMARY:Pernikahan Rahman & Tiara',
    `DESCRIPTION:Akad Nikah (08.00 - 10.00 WIB) & Resepsi (11.00 - 14.00 WIB) ${WEDDING_META.groomFull} dan ${WEDDING_META.brideFull}. Lokasi: ${WEDDING_META.venueMapsUrl}`,
    `LOCATION:${location.replace(/,/g, '\\,')}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'pernikahan-rahman-tiara.ics');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
