/**
 * "Rivojlanish / Развитие" section: how to develop players by age, plus coaching principles.
 * Retold in our own words from public FIFA Training Centre and UEFA material (see DEV_SOURCES).
 * Self-contained: no imports, so it can be dropped into src/ without touching other files.
 * Text pairs are [uz, ru].
 */

export type DevText = [uz: string, ru: string]

export interface DevSource {
  id: string
  org: 'FIFA' | 'UEFA'
  title: string
  url: string
}

export const DEV_SOURCES: DevSource[] = [
  { id: 'fifaGrass', org: 'FIFA', title: 'FIFA Training Centre: Grassroots (4–8, 8–12, 12–15)', url: 'https://www.fifatrainingcentre.com/en/practice/grassroots.php' },
  { id: 'fifaPPP', org: 'FIFA', title: 'An introduction to Play-Practice-Play (4–8)', url: 'https://www.fifatrainingcentre.com/en/practice/grassroots/grassroots-and-youth-football-essentials/grassroots-coaching-essentials/an-introduction-to-play-practice-play.php' },
  { id: 'fifaWarm', org: 'FIFA', title: 'Creating fun and effective warm-ups (4–8)', url: 'https://www.fifatrainingcentre.com/en/practice/grassroots/grassroots-and-youth-football-essentials/grassroots-coaching-essentials/creating-fun-and-effective-warm-ups.php' },
  { id: 'fifaGAG', org: 'FIFA', title: 'Coaching with the Global-Analytical-Global model (8–12)', url: 'https://www.fifatrainingcentre.com/en/practice/grassroots/grassroots-and-youth-football-essentials/grassroots-coaching-essentials/coaching-with-the-global-analytical-global-model.php' },
  { id: 'fifaWeek', org: 'FIFA', title: 'Sessions for once-a-week training (8–12)', url: 'https://www.fifatrainingcentre.com/en/practice/grassroots/grassroots-and-youth-football-essentials/grassroots-coaching-essentials/sessions-for-once-a-week-training.php' },
  { id: 'fifaProg', org: 'FIFA', title: 'Introduction to the progressive methodology (12–15)', url: 'https://www.fifatrainingcentre.com/en/practice/grassroots/grassroots-and-youth-football-essentials/grassroots-coaching-essentials/introduction-to-the-progressive-methodology.php' },
  { id: 'fifaSkill', org: 'FIFA', title: 'Optimising skill development (U12–U15)', url: 'https://www.fifatrainingcentre.com/en/practice/grassroots/grassroots-and-youth-football-essentials/grassroots-coaching-essentials/optimising-skill-development-u12-u15.php' },
  { id: 'fifaGame', org: 'FIFA', title: 'Optimising game application (12–15)', url: 'https://www.fifatrainingcentre.com/en/practice/grassroots/grassroots-and-youth-football-essentials/grassroots-coaching-essentials/optimising-game-application.php' },
  { id: 'fifaSpiral', org: 'FIFA', title: 'Spiralling up: the long-term development process', url: 'https://www.fifatrainingcentre.com/en/practice/talent-coach-programme/training-framework/spiralling-up--the-long-term-development-process.php' },
  { id: 'fifaTrain', org: 'FIFA', title: 'Talent development scheme: Train the talent', url: 'https://www.fifatrainingcentre.com/en/environment/talent-development/talent-development/train-the-talent.php' },
  { id: 'fifaPlay', org: 'FIFA', title: 'Talent development scheme: Play the talent', url: 'https://www.fifatrainingcentre.com/en/environment/talent-development/talent-development/play-the-talent.php' },
  { id: 'uefaRules', org: 'UEFA', title: 'Grassroots tips for coaching kids (10 golden rules)', url: 'https://www.uefa.com/news-media/news/0252-0f8e6ccae436-cec1c47608d5-1000--grassroots-tips-for-coaching-kids/' },
  { id: 'uefaU18', org: 'UEFA', title: 'The profile of under-18s and how to communicate with them', url: 'https://de.uefa.com/news-media/news/0298-1da3861fcbd8-d3a13aa3bed3-1000--webinar-summary-the-profile-of-under-18s-and-how-to-comm' },
  { id: 'uefaHead', org: 'UEFA', title: "Mind your head: UEFA's age-by-age guide to safer heading", url: 'https://www.uefa.com/news-media/news/02a9-219e9938ce03-97a84993f054-1000--mind-your-head-uefa-s-age-by-age-guide-to-safer-heading/' },
  { id: 'uefaNews', org: 'UEFA', title: 'UEFA Grassroots Newsletter No. 3 (small-sided games)', url: 'https://www.uefa.com/newsfiles/377902.pdf' },
]

/** The four sides of development every stage card covers. */
export type DevArea = 'technical' | 'tactical' | 'physical' | 'mental'

export const DEV_AREA_LABELS: Record<DevArea, DevText> = {
  technical: ['Texnika', 'Техника'],
  tactical: ["O'yinni tushunish", 'Понимание игры'],
  physical: ['Jismoniy tayyorgarlik', 'Физподготовка'],
  mental: ['Psixologiya va jamoa', 'Психология и команда'],
}

export interface DevStage {
  id: string
  ages: string // e.g. "4–7"
  title: DevText
  /** One-line "main job" of the coach at this age. */
  goal: DevText
  /** What children of this age are like. */
  profile: DevText[]
  focus: Record<DevArea, DevText[]>
  /** Game formats and pitch. */
  formats: DevText[]
  /** How to build one session. */
  session: DevText
  /** Do / avoid for the coach. */
  coachDo: DevText[]
  coachAvoid: DevText[]
  /** Heading rule for this age (UEFA framework). */
  heading: DevText
  sources: string[]
}

export interface DevPrinciple {
  id: string
  title: DevText
  idea: DevText
  tips: DevText[]
  sources: string[]
}

/** General coaching principles for youth coaches. */

/* DEV_STAGES and DEV_PRINCIPLES come from the API (content.stages / content.principles). */
