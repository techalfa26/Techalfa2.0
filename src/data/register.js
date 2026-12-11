import {
  HACKATHON_DURATION_LABEL,
  HACKATHON_DATES,
  HACKATHON_FEE,
  HACKATHON_TEAM_MAX,
  HACKATHON_TEAM_MIN,
  PRIZE_POOL,
  WORKSHOP_EARLY_BIRD,
  WORKSHOP_DATES,
  WORKSHOP_TOPICS,
  getWorkshopPrice,
} from '../config/event'

export const registerPageCopy = {
  title: 'CHOOSE YOUR EXPERIENCE',
  subtitle: 'Pick what you want to join at TechAlfa 2.0',
  back: 'Back',
  compareTitle: 'Not sure? Compare',
  statusLink: 'Already registered? Check status',
  contactLink: 'Need help? Contact us',
  earlyBirdNote: 'Early Bird ends 31 Dec 2026',
  workshop:{
    type:'workshop',
    title:'WORKSHOP',
    tagline: 'Hands-on learning',
    dates: WORKSHOP_DATES,
    duration: '8 hours per day',
    topics: WORKSHOP_TOPICS.map(topic=>topic==='AI'?'Artificial Intelligence':topic),
    earlyBird: 'Early Bird',
    regular: 'Regular',
    action: 'REGISTER FOR WORKSHOP',
  },
  hackathon:{
    type:'hackathon',
    title:'ENVISION HACKATHON',
    tagline: `${HACKATHON_DURATION_LABEL} Hackathon`,
    dates: HACKATHON_DATES,
    prizePool: `₹${PRIZE_POOL.toLocaleString('en-IN')}`,
    teamSize: `${HACKATHON_TEAM_MIN}–${HACKATHON_TEAM_MAX}`,
    fee: `₹${HACKATHON_FEE.toLocaleString('en-IN')} per team`,
    advance: 'Top 40% advance to Round 2',
    eligibility: 'Students only',
    action: 'REGISTER FOR HACKATHON',
  },
}

export const registerComparisons = [
  {
    title:registerPageCopy.workshop.title,
    lines:['Students seeking hands-on learning','2 days · 8 hours per day','Practical workshop skills'],
  },
  {
    title:registerPageCopy.hackathon.title,
    lines:['Students forming a team of 1–5','24 hours · 30–31 Jan 2027','Build a solution; top 40% advance'],
  },
]

export function getRegisterCards() {
  const price=getWorkshopPrice()
  return [
    {
      ...registerPageCopy.workshop,
      fee: `₹${price.toLocaleString('en-IN')}`,
      feeType: price===WORKSHOP_EARLY_BIRD?registerPageCopy.workshop.earlyBird:registerPageCopy.workshop.regular,
      showEarlyBirdNote: price===WORKSHOP_EARLY_BIRD,
    },
    registerPageCopy.hackathon,
  ]
}
