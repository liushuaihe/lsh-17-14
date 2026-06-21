import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  type CultivatorState,
  type AppConfig,
  type CheckInRecord,
  type StatusEvent,
  getCurrentCultivationDate,
  getCurrentMonth,
  addDays,
  performCheckIn,
  checkForMissedDays,
  getRecentDays,
  RETRO_MONTHLY_LIMIT,
} from '@/utils/cultivation'

interface AppState {
  cultivator: CultivatorState
  config: AppConfig
  checkInRecords: Record<string, CheckInRecord>
  events: StatusEvent[]
  initialized: boolean
}

interface AppActions {
  initCheck: () => void
  doCheckIn: () => { success: boolean; reason?: string }
  doRetroCheckIn: () => { success: boolean; reason?: string }
  setDayBoundaryHour: (hour: number) => void
  exportData: () => string
  importData: (json: string) => boolean
  resetAll: () => void
  getTodayRecord: () => CheckInRecord | undefined
  getRecentRecords: (count: number) => CheckInRecord[]
  canRetroToday: () => { canRetro: boolean; reason?: string }
}

const defaultCultivator: CultivatorState = {
  stageIndex: 0,
  expInStage: 0,
  streakDays: 0,
  monthlyRetroUsed: 0,
  retroMonth: '',
  inQiDeviation: false,
  qiDeviationDaysLeft: 0,
  lastCheckInDate: '',
}

const defaultConfig: AppConfig = {
  dayBoundaryHour: 0,
}

export const useStore = create<AppState & AppActions>()(
  persist(
    (set, get) => ({
      cultivator: { ...defaultCultivator },
      config: { ...defaultConfig },
      checkInRecords: {},
      events: [],
      initialized: false,

      initCheck: () => {
        const { cultivator, config, initialized } = get()
        if (initialized) return

        const currentMonth = getCurrentMonth()
        let monthlyRetroUsed = cultivator.monthlyRetroUsed
        let retroMonth = cultivator.retroMonth
        if (retroMonth !== currentMonth) {
          monthlyRetroUsed = 0
          retroMonth = currentMonth
        }

        const penalty = checkForMissedDays({ ...cultivator, monthlyRetroUsed, retroMonth }, config)
        if (penalty) {
          const today = getCurrentCultivationDate(config.dayBoundaryHour)
          set({
            cultivator: {
              ...cultivator,
              stageIndex: penalty.newStageIndex,
              expInStage: penalty.newExpInStage,
              streakDays: penalty.newStreakDays,
              inQiDeviation: penalty.newInQiDeviation,
              qiDeviationDaysLeft: penalty.newQiDeviationDaysLeft,
              monthlyRetroUsed,
              retroMonth,
              lastCheckInDate: addDays(today, -1),
            },
            events: [...get().events, ...penalty.events],
            initialized: true,
          })
        } else {
          set({
            cultivator: { ...cultivator, monthlyRetroUsed, retroMonth },
            initialized: true,
          })
        }
      },

      doCheckIn: () => {
        const { cultivator, config } = get()
        const result = performCheckIn(cultivator, config, false)

        if (!result.success) {
          return { success: false, reason: result.reason }
        }

        const today = getCurrentCultivationDate(config.dayBoundaryHour)
        const record: CheckInRecord = {
          date: today,
          checkedIn: true,
          isRetro: false,
          expGained: result.expGained,
          multiplier: result.multiplier,
          inQiDeviation: cultivator.inQiDeviation,
        }

        set((state) => ({
          cultivator: {
            ...state.cultivator,
            stageIndex: result.newStageIndex,
            expInStage: result.newExpInStage,
            streakDays: result.newStreakDays,
            inQiDeviation: result.qiDeviationEnded ? false : state.cultivator.inQiDeviation,
            qiDeviationDaysLeft: result.qiDeviationEnded
              ? 0
              : state.cultivator.inQiDeviation
                ? state.cultivator.qiDeviationDaysLeft - 1
                : state.cultivator.qiDeviationDaysLeft,
            lastCheckInDate: today,
          },
          checkInRecords: {
            ...state.checkInRecords,
            [today]: record,
          },
          events: [...state.events, ...result.events],
        }))

        return { success: true }
      },

      doRetroCheckIn: () => {
        const { cultivator, config } = get()
        const today = getCurrentCultivationDate(config.dayBoundaryHour)
        const yesterday = addDays(today, -1)

        const canRetro = get().canRetroToday()
        if (!canRetro.canRetro) {
          return { success: false, reason: canRetro.reason }
        }

        const result = performCheckIn(cultivator, config, true, yesterday)
        if (!result.success) {
          return { success: false, reason: result.reason }
        }

        const record: CheckInRecord = {
          date: yesterday,
          checkedIn: true,
          isRetro: true,
          expGained: result.expGained,
          multiplier: result.multiplier,
          inQiDeviation: false,
        }

        const currentMonth = getCurrentMonth()
        const newRetroMonth = cultivator.retroMonth === currentMonth ? cultivator.retroMonth : currentMonth
        const newRetroUsed = newRetroMonth === currentMonth ? cultivator.monthlyRetroUsed + 1 : 1

        set((state) => ({
          cultivator: {
            ...state.cultivator,
            stageIndex: result.newStageIndex,
            expInStage: result.newExpInStage,
            streakDays: result.newStreakDays,
            monthlyRetroUsed: newRetroUsed,
            retroMonth: newRetroMonth,
            lastCheckInDate: yesterday,
          },
          checkInRecords: {
            ...state.checkInRecords,
            [yesterday]: record,
          },
          events: [...state.events, ...result.events],
        }))

        return { success: true }
      },

      setDayBoundaryHour: (hour: number) => {
        set((state) => ({
          config: { ...state.config, dayBoundaryHour: hour },
        }))
      },

      exportData: () => {
        const { cultivator, config, checkInRecords, events } = get()
        return JSON.stringify({ cultivator, config, checkInRecords, events }, null, 2)
      },

      importData: (json: string) => {
        try {
          const data = JSON.parse(json)
          if (data.cultivator && data.config) {
            set({
              cultivator: data.cultivator,
              config: data.config,
              checkInRecords: data.checkInRecords || {},
              events: data.events || [],
            })
            return true
          }
          return false
        } catch {
          return false
        }
      },

      resetAll: () => {
        set({
          cultivator: { ...defaultCultivator },
          config: { ...defaultConfig },
          checkInRecords: {},
          events: [],
          initialized: false,
        })
      },

      getTodayRecord: () => {
        const { checkInRecords, config } = get()
        const today = getCurrentCultivationDate(config.dayBoundaryHour)
        return checkInRecords[today]
      },

      getRecentRecords: (count: number) => {
        const { checkInRecords, config } = get()
        const days = getRecentDays(count, config)
        return days.map((d) => checkInRecords[d] || { date: d, checkedIn: false, isRetro: false, expGained: 0, multiplier: 0, inQiDeviation: false })
      },

      canRetroToday: () => {
        const { cultivator, config, checkInRecords } = get()
        const today = getCurrentCultivationDate(config.dayBoundaryHour)
        const yesterday = addDays(today, -1)

        if (cultivator.inQiDeviation) {
          return { canRetro: false, reason: '走火入魔期间不可补签' }
        }

        const yesterdayRecord = checkInRecords[yesterday]
        if (yesterdayRecord && yesterdayRecord.checkedIn) {
          return { canRetro: false, reason: '前一日已有打卡记录' }
        }

        const currentMonth = getCurrentMonth()
        const retroUsed =
          cultivator.retroMonth === currentMonth ? cultivator.monthlyRetroUsed : 0
        if (retroUsed >= RETRO_MONTHLY_LIMIT) {
          return { canRetro: false, reason: '本月补签次数已用完' }
        }

        return { canRetro: true }
      },
    }),
    {
      name: 'xiuxian-checkin-storage',
    }
  )
)
