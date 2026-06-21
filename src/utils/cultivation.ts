export const REALMS = ['练气', '筑基', '金丹', '元婴', '化神', '合体', '大乘', '渡劫'] as const
export const LAYERS_PER_REALM = 9
export const TOTAL_STAGES = REALMS.length * LAYERS_PER_REALM
export const REALM_MULTIPLIERS = [1, 2, 4, 8, 16, 32, 64, 128]
export const BASE_EXP = 100

export const STREAK_TIERS = [
  { min: 1, max: 1, multiplier: 1.0 },
  { min: 2, max: 3, multiplier: 1.2 },
  { min: 4, max: 6, multiplier: 1.5 },
  { min: 7, max: 13, multiplier: 2.0 },
  { min: 14, max: 29, multiplier: 3.0 },
  { min: 30, max: Infinity, multiplier: 5.0 },
]

export const QI_DEVIATION_DURATION = 3
export const QI_DEVIATION_EXTEND = 2
export const RETRO_MONTHLY_LIMIT = 2
export const RETRO_EXP_RATE = 0.7
export const RETRO_STREAK_RATE = 0.8
export const QI_DEVIATION_EXP_RATE = 0.5

export type EventType =
  | 'check_in'
  | 'streak_bonus'
  | 'breakthrough'
  | 'fall'
  | 'qi_deviation_start'
  | 'qi_deviation_end'
  | 'qi_deviation_extend'
  | 'retro_check_in'

export interface StatusEvent {
  id: string
  timestamp: string
  type: EventType
  description: string
  expDelta: number
  stageDelta: number
  stageName: string
}

export interface CheckInRecord {
  date: string
  checkedIn: boolean
  isRetro: boolean
  expGained: number
  multiplier: number
  inQiDeviation: boolean
}

export interface CultivatorState {
  stageIndex: number
  expInStage: number
  streakDays: number
  monthlyRetroUsed: number
  retroMonth: string
  inQiDeviation: boolean
  qiDeviationDaysLeft: number
  lastCheckInDate: string
}

export interface AppConfig {
  dayBoundaryHour: number
}

export function getStageName(stageIndex: number): string {
  if (stageIndex < 0) return '凡人'
  if (stageIndex >= TOTAL_STAGES) return '飞升'
  const realmIndex = Math.floor(stageIndex / LAYERS_PER_REALM)
  const layer = (stageIndex % LAYERS_PER_REALM) + 1
  return `${REALMS[realmIndex]}${numToChinese(layer)}层`
}

export function getRealmName(stageIndex: number): string {
  if (stageIndex < 0) return '凡人'
  if (stageIndex >= TOTAL_STAGES) return '飞升'
  const realmIndex = Math.floor(stageIndex / LAYERS_PER_REALM)
  return REALMS[realmIndex]
}

export function getExpRequiredForStage(stageIndex: number): number {
  if (stageIndex < 0 || stageIndex >= TOTAL_STAGES) return Infinity
  const realmIndex = Math.floor(stageIndex / LAYERS_PER_REALM)
  const layer = (stageIndex % LAYERS_PER_REALM) + 1
  return 100 * layer * REALM_MULTIPLIERS[realmIndex]
}

export function getStreakMultiplier(streakDays: number): number {
  for (const tier of STREAK_TIERS) {
    if (streakDays >= tier.min && streakDays <= tier.max) {
      return tier.multiplier
    }
  }
  return 1.0
}

export function getCurrentCultivationDate(dayBoundaryHour: number): string {
  const now = new Date()
  const hour = now.getHours()
  const d = new Date(now)
  if (hour < dayBoundaryHour) {
    d.setDate(d.getDate() - 1)
  }
  return formatDate(d)
}

export function formatDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + days)
  return formatDate(d)
}

export function daysBetween(dateStr1: string, dateStr2: string): number {
  const d1 = new Date(dateStr1 + 'T12:00:00')
  const d2 = new Date(dateStr2 + 'T12:00:00')
  const diff = d2.getTime() - d1.getTime()
  return Math.round(diff / (1000 * 60 * 60 * 24))
}

export function getCurrentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}

export function numToChinese(n: number): string {
  const chars = ['一', '二', '三', '四', '五', '六', '七', '八', '九']
  return chars[n - 1] || String(n)
}

export function calcCheckInExp(
  inQiDeviation: boolean,
  streakDays: number,
  isRetro: boolean
): { expGained: number; multiplier: number } {
  if (inQiDeviation) {
    const exp = Math.floor(BASE_EXP * QI_DEVIATION_EXP_RATE)
    return { expGained: exp, multiplier: QI_DEVIATION_EXP_RATE }
  }

  const multiplier = getStreakMultiplier(streakDays + 1)
  let exp = Math.floor(BASE_EXP * multiplier)

  if (isRetro) {
    exp = Math.floor(exp * RETRO_EXP_RATE)
  }

  return { expGained: exp, multiplier: isRetro ? multiplier * RETRO_EXP_RATE : multiplier }
}

export interface CheckInResult {
  success: boolean
  reason?: string
  expGained: number
  multiplier: number
  newStreakDays: number
  stageChanged: boolean
  newStageIndex: number
  newExpInStage: number
  qiDeviationEnded: boolean
  events: StatusEvent[]
}

export function performCheckIn(
  state: CultivatorState,
  config: AppConfig,
  isRetro: boolean,
  retroDate?: string
): CheckInResult {
  const today = getCurrentCultivationDate(config.dayBoundaryHour)
  const targetDate = isRetro ? retroDate! : today
  const events: StatusEvent[] = []

  if (!isRetro && state.lastCheckInDate === today) {
    return {
      success: false,
      reason: '今日已修炼',
      expGained: 0,
      multiplier: 0,
      newStreakDays: state.streakDays,
      stageChanged: false,
      newStageIndex: state.stageIndex,
      newExpInStage: state.expInStage,
      qiDeviationEnded: false,
      events: [],
    }
  }

  if (isRetro) {
    const yesterday = addDays(today, -1)
    if (targetDate !== yesterday) {
      return {
        success: false,
        reason: '仅可补签前一日',
        expGained: 0,
        multiplier: 0,
        newStreakDays: state.streakDays,
        stageChanged: false,
        newStageIndex: state.stageIndex,
        newExpInStage: state.expInStage,
        qiDeviationEnded: false,
        events: [],
      }
    }

    if (state.inQiDeviation) {
      return {
        success: false,
        reason: '走火入魔期间不可补签',
        expGained: 0,
        multiplier: 0,
        newStreakDays: state.streakDays,
        stageChanged: false,
        newStageIndex: state.stageIndex,
        newExpInStage: state.expInStage,
        qiDeviationEnded: false,
        events: [],
      }
    }

    const currentMonth = getCurrentMonth()
    const retroMonth = state.retroMonth === currentMonth ? state.retroMonth : currentMonth
    const retroUsed = retroMonth === currentMonth ? state.monthlyRetroUsed : 0
    if (retroUsed >= RETRO_MONTHLY_LIMIT) {
      return {
        success: false,
        reason: '本月补签次数已用完',
        expGained: 0,
        multiplier: 0,
        newStreakDays: state.streakDays,
        stageChanged: false,
        newStageIndex: state.stageIndex,
        newExpInStage: state.expInStage,
        qiDeviationEnded: false,
        events: [],
      }
    }
  }

  const { expGained, multiplier } = calcCheckInExp(
    state.inQiDeviation,
    state.streakDays,
    isRetro
  )

  let newStreakDays: number
  if (state.inQiDeviation) {
    newStreakDays = 1
  } else if (isRetro) {
    newStreakDays = Math.floor(state.streakDays * RETRO_STREAK_RATE) + 1
  } else {
    newStreakDays = state.streakDays + 1
  }

  events.push({
    id: generateId(),
    timestamp: new Date().toISOString(),
    type: isRetro ? 'retro_check_in' : 'check_in',
    description: isRetro
      ? `补签成功，获得修为 ${expGained}`
      : `修炼成功，获得修为 ${expGained}`,
    expDelta: expGained,
    stageDelta: 0,
    stageName: getStageName(state.stageIndex),
  })

  let newQiDeviationDaysLeft = state.qiDeviationDaysLeft
  let newInQiDeviation = state.inQiDeviation
  let qiDeviationEnded = false

  if (state.inQiDeviation) {
    newQiDeviationDaysLeft = state.qiDeviationDaysLeft - 1
    if (newQiDeviationDaysLeft <= 0) {
      newInQiDeviation = false
      newQiDeviationDaysLeft = 0
      qiDeviationEnded = true
      events.push({
        id: generateId(),
        timestamp: new Date().toISOString(),
        type: 'qi_deviation_end',
        description: '走火入魔已解除，修为恢复',
        expDelta: 0,
        stageDelta: 0,
        stageName: getStageName(state.stageIndex),
      })
    }
  }

  let { stageIndex, expInStage } = state
  let newExpInStage = expInStage + expGained
  let stageChanged = false
  const expRequired = getExpRequiredForStage(stageIndex)

  while (newExpInStage >= expRequired && stageIndex < TOTAL_STAGES - 1) {
    newExpInStage -= expRequired
    stageIndex += 1
    stageChanged = true
    events.push({
      id: generateId(),
      timestamp: new Date().toISOString(),
      type: 'breakthrough',
      description: `境界突破！晋升${getStageName(stageIndex)}`,
      expDelta: 0,
      stageDelta: 1,
      stageName: getStageName(stageIndex),
    })
  }

  return {
    success: true,
    expGained,
    multiplier,
    newStreakDays,
    stageChanged,
    newStageIndex: stageIndex,
    newExpInStage,
    qiDeviationEnded,
    events,
  }
}

export interface BreakPenaltyResult {
  newStageIndex: number
  newExpInStage: number
  newStreakDays: number
  newInQiDeviation: boolean
  newQiDeviationDaysLeft: number
  events: StatusEvent[]
}

export function applyBreakPenalty(state: CultivatorState): BreakPenaltyResult {
  const events: StatusEvent[] = []

  let newStageIndex = Math.max(0, state.stageIndex - 1)
  const newExpInStage = 0

  events.push({
    id: generateId(),
    timestamp: new Date().toISOString(),
    type: 'fall',
    description: `断签！境界跌落至${getStageName(newStageIndex)}`,
    expDelta: -state.expInStage,
    stageDelta: -1,
    stageName: getStageName(newStageIndex),
  })

  let newInQiDeviation = true
  let newQiDeviationDaysLeft: number

  if (state.inQiDeviation) {
    newQiDeviationDaysLeft = state.qiDeviationDaysLeft + QI_DEVIATION_EXTEND
    newStageIndex = Math.max(0, newStageIndex - 1)
    events.push({
      id: generateId(),
      timestamp: new Date().toISOString(),
      type: 'qi_deviation_extend',
      description: `走火入魔加深！延续${QI_DEVIATION_EXTEND}天，境界再跌至${getStageName(newStageIndex)}`,
      expDelta: 0,
      stageDelta: -1,
      stageName: getStageName(newStageIndex),
    })
  } else {
    newQiDeviationDaysLeft = QI_DEVIATION_DURATION
    events.push({
      id: generateId(),
      timestamp: new Date().toISOString(),
      type: 'qi_deviation_start',
      description: `走火入魔！持续${QI_DEVIATION_DURATION}天，修为减半`,
      expDelta: 0,
      stageDelta: 0,
      stageName: getStageName(newStageIndex),
    })
  }

  return {
    newStageIndex,
    newExpInStage,
    newStreakDays: 0,
    newInQiDeviation,
    newQiDeviationDaysLeft,
    events,
  }
}

export function checkForMissedDays(
  state: CultivatorState,
  config: AppConfig
): BreakPenaltyResult | null {
  const today = getCurrentCultivationDate(config.dayBoundaryHour)
  const yesterday = addDays(today, -1)

  if (!state.lastCheckInDate) {
    return null
  }

  if (state.lastCheckInDate >= today) {
    return null
  }

  if (state.lastCheckInDate === yesterday) {
    return null
  }

  return applyBreakPenalty(state)
}

export function getRecentDays(count: number, config: AppConfig): string[] {
  const today = getCurrentCultivationDate(config.dayBoundaryHour)
  const days: string[] = []
  for (let i = count - 1; i >= 0; i--) {
    days.push(addDays(today, -i))
  }
  return days
}

export interface TomorrowPreview {
  nextDate: string
  nextStreakDays: number
  nextMultiplier: number
  expectedBaseExp: number
  nextTierMultiplier: number
  daysToNextTier: number
  inQiDeviationTomorrow: boolean
  qiDeviationDaysLeftAfterTomorrow: number
}

export function getTomorrowPreview(
  state: CultivatorState,
  config: AppConfig
): TomorrowPreview {
  const today = getCurrentCultivationDate(config.dayBoundaryHour)
  const nextDate = addDays(today, 1)

  if (state.inQiDeviation) {
    const expectedExp = Math.floor(BASE_EXP * QI_DEVIATION_EXP_RATE)
    const daysLeftAfterTomorrow = Math.max(0, state.qiDeviationDaysLeft - 1)

    let nextTierMultiplier = QI_DEVIATION_EXP_RATE
    let daysToNextTier = 0

    for (const tier of STREAK_TIERS) {
      if (tier.multiplier > QI_DEVIATION_EXP_RATE && tier.min >= 2) {
        nextTierMultiplier = tier.multiplier
        daysToNextTier = state.qiDeviationDaysLeft + tier.min - 2
        break
      }
    }

    return {
      nextDate,
      nextStreakDays: 1,
      nextMultiplier: QI_DEVIATION_EXP_RATE,
      expectedBaseExp: expectedExp,
      nextTierMultiplier,
      daysToNextTier,
      inQiDeviationTomorrow: true,
      qiDeviationDaysLeftAfterTomorrow: daysLeftAfterTomorrow,
    }
  }

  const tomorrowStreakDays = state.streakDays + 1
  const tomorrowMultiplier = getStreakMultiplier(tomorrowStreakDays)
  const expectedExp = Math.floor(BASE_EXP * tomorrowMultiplier)

  let nextTierMultiplier = tomorrowMultiplier
  let daysToNextTier = 0

  for (const tier of STREAK_TIERS) {
    if (tier.multiplier > tomorrowMultiplier) {
      nextTierMultiplier = tier.multiplier
      daysToNextTier = tier.min - tomorrowStreakDays
      break
    }
  }

  return {
    nextDate,
    nextStreakDays: tomorrowStreakDays,
    nextMultiplier: tomorrowMultiplier,
    expectedBaseExp: expectedExp,
    nextTierMultiplier,
    daysToNextTier,
    inQiDeviationTomorrow: false,
    qiDeviationDaysLeftAfterTomorrow: 0,
  }
}
