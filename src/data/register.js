import { HACKATHON_DURATION_LABEL, HACKATHON_DATES, HACKATHON_FEE, HACKATHON_TEAM_MAX, HACKATHON_TEAM_MIN, PRIZE_POOL } from '../config/event'

export const registerPageCopy = {
  title: 'CHOOSE YOUR EXPERIENCE',
  subtitle: 'Pick what you want to join at TechAlfa 2.0',
  back: 'Back',
  compareTitle: 'Not sure? Compare',
  statusLink: 'Already registered? Check status',
  contactLink: 'Need help? Contact us',
  earlyBirdNote: 'Early Bird ends 31 Dec 2026',
  hackathon:{
    type:'hackathon',
    title:'TECHALFA 2.0',
    tagline: `${HACKATHON_DURATION_LABEL} Hackathon`,
    dates: HACKATHON_DATES,
    prizePool: `₹${PRIZE_POOL.toLocaleString('en-IN')}`,
    teamSize: `${HACKATHON_TEAM_MIN}–${HACKATHON_TEAM_MAX}`,
    fee: `₹${HACKATHON_FEE.toLocaleString('en-IN')} per team`,
    eligibility: 'Students only',
    action: 'REGISTER FOR HACKATHON',
  },
}

export const registerComparisons = [
  {
    title:registerPageCopy.hackathon.title,
    lines:['Students forming a team of 1–5','24 hours','Build a solution across five challenge domains'],
  },
]

export function getRegisterCards() {
  return [registerPageCopy.hackathon]
}
