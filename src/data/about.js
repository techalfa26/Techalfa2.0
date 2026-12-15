import { DOMAIN_COUNT, PRIZE_POOL } from '../config/event'

export const aboutContent = {
  eyebrow: 'ABOUT TECHALFA 2.0',
  headline: 'THINK BEYOND.',
  subheadline: 'BUILD BEYOND.',
  introduction: 'TechAlfa 2.0 is the 2nd Edition of ENVISION, a 24-hour national hackathon for student innovators.',
  explore: 'EXPLORE THE HACKATHON',
  stats: [
    { value: `₹${(PRIZE_POOL / 100000).toLocaleString('en-IN')}L`, label: 'Prize Pool' },
    { value: DOMAIN_COUNT, label: 'Domains' },
  ],
  festivalLabel: 'TECHALFA 2.0',
  festivalTitle: 'A 24-Hour National Hackathon',
  festivalDescription: 'TechAlfa 2.0 brings student builders together to turn ambitious ideas into practical prototypes.',
  illustrationLabel: 'Exploration · Creation · Impact',
  legacyEyebrow: 'OUR LEGACY',
  legacyTitle: 'A LEGACY OF',
  legacyEmphasis: 'innovation.',
  legacyDescription: `The 2nd Edition brings teams together across ${DOMAIN_COUNT} domains: artificial intelligence and machine learning, web development, app development, data analytics, and open innovation.`,
  tags: ['#TechAlfa2', '#2ndEdition'],
  visionLabel: 'Vision',
  visionDescription: 'Make innovation accessible, collaborative, and impact-driven for every student participant.',
  missionLabel: 'Mission',
  missionDescription: 'Create a disciplined festival where ideas become prototypes and teams grow through real challenges.',
  finalEyebrow: 'THE FUTURE BEGINS WITH AN',
  finalTitle: 'idea.',
  register: 'REGISTER NOW',
}
