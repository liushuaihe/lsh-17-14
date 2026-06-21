import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/store/useStore'
import ParticleBurst from './ParticleBurst'
import { getStageName, getExpRequiredForStage, BASE_EXP, getStreakMultiplier, getTomorrowPreview } from '@/utils/cultivation'

interface CheckInButtonProps {
  onCheckIn?: () => void
}

export default function CheckInButton({ onCheckIn }: CheckInButtonProps) {
  const { cultivator, doCheckIn, getTodayRecord, config } = useStore()
  const [burstActive, setBurstActive] = useState(false)
  const [showExp, setShowExp] = useState(false)
  const [lastExp, setLastExp] = useState(0)
  const [lastMultiplier, setLastMultiplier] = useState(1)

  const todayRecord = getTodayRecord()
  const alreadyCheckedIn = !!todayRecord?.checkedIn

  const tomorrowPreview = useMemo(() => {
    return getTomorrowPreview(cultivator, config)
  }, [cultivator, config])

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T12:00:00')
    const month = d.getMonth() + 1
    const day = d.getDate()
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    const weekDay = weekDays[d.getDay()]
    return `${month}月${day}日 ${weekDay}`
  }

  const handleCheckIn = useCallback(() => {
    if (alreadyCheckedIn) return

    const result = doCheckIn()
    if (result.success) {
      const exp = BASE_EXP * getStreakMultiplier(cultivator.streakDays + 1) * (cultivator.inQiDeviation ? 0.5 : 1)
      setLastExp(Math.floor(exp))
      setLastMultiplier(getStreakMultiplier(cultivator.streakDays + 1))
      setBurstActive(true)
      setShowExp(true)
      setTimeout(() => setShowExp(false), 2000)
      onCheckIn?.()
    }
  }, [alreadyCheckedIn, doCheckIn, cultivator, onCheckIn])

  return (
    <div className="relative flex flex-col items-center justify-center py-6">
      <div className="relative">
        <ParticleBurst
          active={burstActive}
          onComplete={() => setBurstActive(false)}
        />

        <motion.button
          onClick={handleCheckIn}
          disabled={alreadyCheckedIn}
          className={`relative flex h-32 w-32 items-center justify-center rounded-full border-2 font-bold transition-all ${
            alreadyCheckedIn
              ? 'cursor-default border-zinc-600 bg-zinc-800/50 text-zinc-500'
              : 'cursor-pointer border-amber-500/60 bg-gradient-to-b from-amber-900/40 to-amber-950/60 text-amber-200 hover:border-amber-400 hover:from-amber-800/50 hover:to-amber-900/60'
          }`}
          whileHover={!alreadyCheckedIn ? { scale: 1.05 } : {}}
          whileTap={!alreadyCheckedIn ? { scale: 0.95 } : {}}
        >
          {!alreadyCheckedIn && (
            <motion.div
              className="absolute inset-0 rounded-full"
              animate={{
                boxShadow: [
                  '0 0 15px rgba(240,192,64,0.2), 0 0 30px rgba(240,192,64,0.1)',
                  '0 0 25px rgba(240,192,64,0.4), 0 0 50px rgba(240,192,64,0.2)',
                  '0 0 15px rgba(240,192,64,0.2), 0 0 30px rgba(240,192,64,0.1)',
                ],
              }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
          <div className="relative z-10 flex flex-col items-center">
            {alreadyCheckedIn ? (
              <>
                <span className="text-lg text-zinc-400">✓</span>
                <span className="text-xs">今日已修炼</span>
              </>
            ) : (
              <>
                <span className="font-display text-2xl text-amber-200">修</span>
                <span className="text-[10px] text-amber-300/70">点击修炼</span>
              </>
            )}
          </div>
        </motion.button>
      </div>

      <AnimatePresence>
        {showExp && (
          <motion.div
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: -40 }}
            exit={{ opacity: 0, y: -60 }}
            transition={{ duration: 1.5, ease: 'easeOut' }}
            className="absolute top-4 text-lg font-bold text-amber-400"
          >
            +{lastExp} 修为 ×{lastMultiplier.toFixed(1)}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 text-center">
        <p className="text-sm text-zinc-500">
          {getStageName(cultivator.stageIndex)} · 第{cultivator.stageIndex + 1}阶
        </p>
        <p className="mt-1 text-xs text-zinc-600">
          下一阶需 {getExpRequiredForStage(cultivator.stageIndex).toLocaleString()} 修为
        </p>
      </div>

      {alreadyCheckedIn && (
        <div className="mt-6 w-full rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-4">
          <h3 className="mb-3 text-center text-sm font-medium text-amber-400/80">
            明日预告
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-500">下一次可修炼</span>
              <span className="text-zinc-300">{formatDate(tomorrowPreview.nextDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">连签档位</span>
              <span className={tomorrowPreview.inQiDeviationTomorrow ? 'text-red-400' : 'text-zinc-300'}>
                {tomorrowPreview.inQiDeviationTomorrow
                  ? tomorrowPreview.qiDeviationDaysLeftAfterTomorrow > 0
                    ? `×0.5 · 走火入魔还剩${tomorrowPreview.qiDeviationDaysLeftAfterTomorrow}天`
                    : '×0.5 · 明日解除'
                  : `×${tomorrowPreview.nextMultiplier.toFixed(1)} · 第${tomorrowPreview.nextStreakDays}天`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">距更高乘数</span>
              <span className={tomorrowPreview.inQiDeviationTomorrow ? 'text-red-400/80' : 'text-zinc-300'}>
                {tomorrowPreview.daysToNextTier > 0
                  ? `${tomorrowPreview.daysToNextTier}天 → ×${tomorrowPreview.nextTierMultiplier.toFixed(1)}`
                  : '已达最高档位'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">预计基础修为</span>
              <span className={tomorrowPreview.inQiDeviationTomorrow ? 'text-red-400' : 'text-amber-400'}>
                {tomorrowPreview.expectedBaseExp}
                {tomorrowPreview.inQiDeviationTomorrow && ' (50%)'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
