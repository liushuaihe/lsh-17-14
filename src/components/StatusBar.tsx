import { motion, AnimatePresence } from 'framer-motion'
import { Flame, Skull } from 'lucide-react'
import { useStore } from '@/store/useStore'
import { RETRO_MONTHLY_LIMIT, getCurrentMonth } from '@/utils/cultivation'

export default function StatusBar() {
  const { cultivator, canRetroToday } = useStore()
  const { inQiDeviation, qiDeviationDaysLeft, monthlyRetroUsed, retroMonth } = cultivator

  const currentMonth = getCurrentMonth()
  const displayRetroUsed = retroMonth === currentMonth ? monthlyRetroUsed : 0
  const { canRetro, reason: retroReason } = canRetroToday()

  return (
    <div className="space-y-2">
      <AnimatePresence mode="wait">
        {inQiDeviation && (
          <motion.div
            key="qi-deviation"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-2"
          >
            <motion.div
              animate={{
                x: [0, -2, 2, -1, 1, 0],
              }}
              transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
            >
              <Skull size={18} className="text-red-400" />
            </motion.div>
            <div className="flex-1">
              <span className="text-sm font-medium text-red-400">走火入魔</span>
              <span className="ml-2 text-xs text-red-400/70">
                剩余 {qiDeviationDaysLeft} 天
              </span>
            </div>
            <div className="flex gap-0.5">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className={`h-2 w-4 rounded-sm ${
                    i < qiDeviationDaysLeft
                      ? 'bg-red-500'
                      : 'bg-zinc-700'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}

        {!inQiDeviation && (
          <motion.div
            key="normal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-950/20 px-3 py-2"
          >
            <Flame size={16} className="text-emerald-400" />
            <span className="text-sm text-emerald-400">修为圆满</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between rounded-lg border border-zinc-700/30 bg-zinc-800/30 px-3 py-2">
        <span className="text-xs text-zinc-400">本月补签</span>
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-300">
            {displayRetroUsed}/{RETRO_MONTHLY_LIMIT}
          </span>
          {canRetro && (
            <span className="text-xs text-blue-400">可补签</span>
          )}
          {!canRetro && retroReason && (
            <span className="text-xs text-zinc-500">{retroReason}</span>
          )}
        </div>
      </div>
    </div>
  )
}
