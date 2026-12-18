// Single source of truth for the facts a human has to replace.
// Everything here is a placeholder until the client confirms it.
export const site = {
  phoneDisplay: '+20 100 000 0000',
  phoneHref: '+201000000000',
  whatsapp: '201000000000',
  email: 'hello@expresshitech.example',
  hoursAr: 'السبت – الخميس، ١٠ ص – ٩ م',
  hoursEn: 'Saturday to Thursday, 10:00 – 21:00',
  urlAr: '/',
  urlEn: '/en/',
};

export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
