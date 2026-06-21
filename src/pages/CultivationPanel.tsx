import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import RealmDisplay from '@/components/RealmDisplay'
import ExpBar from '@/components/ExpBar'
import StreakFlame from '@/components/StreakFlame'
import CheckInButton from '@/components/CheckInButton'
import StatusBar from '@/components/StatusBar'
import WeekCalendar from '@/components/WeekCalendar'
import { getStageName, getExpRequiredForStage } from '@/utils/cultivation'

export default function CultivationPanel() {
  const { cultivator, initCheck, initialized } = useStore()

  useEffect(() => {
    if (!initialized) {
      initCheck()
    }
  }, [initCheck, initialized])

  const stageName = getStageName(cultivator.stageIndex)
  const expRequired = getExpRequiredForStage(cultivator.stageIndex)

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-6">
      <div className="flex items-center justify-center gap-2 pb-2">
        <span className="font-display text-lg text-amber-400/80">极客修仙传</span>
      </div>
      <RealmDisplay />

      <ExpBar
        current={cultivator.expInStage}
        required={expRequired}
        stageName={stageName}
      />

      <div className="flex items-center justify-between rounded-lg border border-zinc-700/30 bg-zinc-800/30 px-4 py-3">
        <StreakFlame streakDays={cultivator.streakDays} />
      </div>

      <CheckInButton />

      <StatusBar />

      <WeekCalendar />
    </div>
  )
}
