import { motion } from 'framer-motion'
import { getStreakMultiplier, STREAK_TIERS } from '@/utils/cultivation'
import { Flame } from 'lucide-react'

interface StreakFlameProps {
  streakDays: number
}

export default function StreakFlame({ streakDays }: StreakFlameProps) {
  const multiplier = getStreakMultiplier(streakDays)
  const tierIndex = STREAK_TIERS.findIndex(
    (t) => streakDays >= t.min && streakDays <= t.max
  )

  const flameSizes = [16, 18, 20, 24, 28, 32]
  const flameSize = flameSizes[Math.min(tierIndex, flameSizes.length - 1)]

  const glowIntensities = [0, 0.2, 0.3, 0.5, 0.7, 1.0]
  const glowIntensity = glowIntensities[Math.min(tierIndex, glowIntensities.length - 1)]

  const animSpeeds = [0, 1.5, 1.2, 1.0, 0.7, 0.4]
  const animSpeed = animSpeeds[Math.min(tierIndex, animSpeeds.length - 1)]

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <motion.div
          animate={
            animSpeed > 0
              ? {
                  scale: [1, 1.15, 1],
                  filter: [
                    `brightness(1) drop-shadow(0 0 ${4 + glowIntensity * 12}px rgba(240,144,48,${0.3 + glowIntensity * 0.5}))`,
                    `brightness(1.3) drop-shadow(0 0 ${8 + glowIntensity * 16}px rgba(240,192,64,${0.5 + glowIntensity * 0.5}))`,
                    `brightness(1) drop-shadow(0 0 ${4 + glowIntensity * 12}px rgba(240,144,48,${0.3 + glowIntensity * 0.5}))`,
                  ],
                }
              : {}
          }
          transition={
            animSpeed > 0
              ? { duration: animSpeed, repeat: Infinity, ease: 'easeInOut' }
              : {}
          }
        >
          <Flame
            size={flameSize}
            className={
              tierIndex <= 0
                ? 'text-zinc-500'
                : tierIndex <= 2
                  ? 'text-amber-500'
                  : tierIndex <= 3
                    ? 'text-orange-400'
                    : 'text-red-400'
            }
          />
        </motion.div>
        {tierIndex >= 4 && (
          <motion.div
            className="absolute inset-0 rounded-full"
            animate={{
              boxShadow: [
                '0 0 8px rgba(240,192,64,0.3)',
                '0 0 20px rgba(240,192,64,0.6)',
                '0 0 8px rgba(240,192,64,0.3)',
              ],
            }}
            transition={{ duration: 1, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-zinc-500">连签</span>
        <span className="text-lg font-bold text-amber-400">{streakDays}天</span>
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-zinc-500">乘数</span>
        <span className="text-lg font-bold text-amber-300">×{multiplier.toFixed(1)}</span>
      </div>
    </div>
  )
}
