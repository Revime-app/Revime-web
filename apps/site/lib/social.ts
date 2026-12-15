/** REVIME's official accounts, shown in the footer and declared to Google (Organization.sameAs). */
export const SOCIAL_LINKS = [
  { name: 'Instagram', href: 'https://www.instagram.com/revime.app/' },
  { name: 'TikTok', href: 'https://www.tiktok.com/@revime' },
  { name: 'Facebook', href: 'https://www.facebook.com/people/Revime/61597359311441/' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/revime-fr/' },
] as const;

export type SocialName = (typeof SOCIAL_LINKS)[number]['name'];
