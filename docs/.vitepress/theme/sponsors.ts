// The page where a sponsor signs up. Leave it empty until the profile is public: the page then says that it opens soon.
export const sponsorLink = ''

// The four levels of support on GitHub Sponsors, by month. Keep them equal to the ones published there.
export const levels = [
  { name: 'Friend', amount: '$5', text: 'Our thanks.' },
  { name: 'Supporter', amount: '$25', text: 'Your name on this page.' },
  { name: 'Company', amount: '$100', text: 'Your logo on this page, with a link to your site.' },
  { name: 'Partner in growth', amount: '$500', text: 'Your logo first on this page, and on the website.' },
]

// The sponsors, once they have said yes to appear here.
export const sponsors: { name: string; link?: string }[] = []
