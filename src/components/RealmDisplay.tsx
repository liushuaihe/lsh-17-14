import { getStageName, getRealmName, REALMS, LAYERS_PER_REALM } from '@/utils/cultivation'
import { useStore } from '@/store/useStore'
import { motion } from 'framer-motion'

const REALM_COLORS: Record<string, { text: string; glow: string; bg: string }> = {
  '练气': { text: 'text-zinc-300', glow: 'rgba(180,180,200,0.3)', bg: 'from-zinc-800/20 to-zinc-900/20' },
  '筑基': { text: 'text-cyan-300', glow: 'rgba(100,200,255,0.3)', bg: 'from-cyan-900/20 to-cyan-950/20' },
  '金丹': { text: 'text-amber-300', glow: 'rgba(240,192,64,0.4)', bg: 'from-amber-900/20 to-amber-950/20' },
  '元婴': { text: 'text-purple-300', glow: 'rgba(180,120,255,0.3)', bg: 'from-purple-900/20 to-purple-950/20' },
  '化神': { text: 'text-rose-300', glow: 'rgba(255,100,120,0.3)', bg: 'from-rose-900/20 to-rose-950/20' },
  '合体': { text: 'text-emerald-300', glow: 'rgba(80,220,140,0.3)', bg: 'from-emerald-900/20 to-emerald-950/20' },
  '大乘': { text: 'text-yellow-200', glow: 'rgba(255,240,120,0.4)', bg: 'from-yellow-900/20 to-yellow-950/20' },
  '渡劫': { text: 'text-red-300', glow: 'rgba(255,80,60,0.5)', bg: 'from-red-900/20 to-red-950/20' },
}

export default function RealmDisplay() {
  const { cultivator } = useStore()
  const { stageIndex } = cultivator
  const stageName = getStageName(stageIndex)
  const realmName = getRealmName(stageIndex)
  const colors = REALM_COLORS[realmName] || REALM_COLORS['练气']

  const realmIndex = Math.floor(stageIndex / LAYERS_PER_REALM)
  const layer = (stageIndex % LAYERS_PER_REALM) + 1
  const progress = (layer / LAYERS_PER_REALM) * 100

  return (
    <div className={`relative overflow-hidden rounded-xl border border-zinc-700/30 bg-gradient-to-b ${colors.bg} p-6`}>
      <motion.div
        className="absolute inset-0 opacity-30"
        animate={{
          background: [
            `radial-gradient(circle at 30% 40%, ${colors.glow}, transparent 60%)`,
            `radial-gradient(circle at 70% 60%, ${colors.glow}, transparent 60%)`,
            `radial-gradient(circle at 30% 40%, ${colors.glow}, transparent 60%)`,
          ],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10">
        <div className="mb-1 text-center text-xs tracking-widest text-zinc-500">
          {realmName}境
        </div>
        <motion.h1
          key={stageIndex}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`mb-2 text-center font-display text-4xl ${colors.text}`}
          style={{
            textShadow: `0 0 20px ${colors.glow}`,
          }}
        >
          {stageName}
        </motion.h1>

        <div className="mt-4 flex items-center justify-center gap-1">
          {REALMS.map((realm, i) => (
            <div
              key={realm}
              className={`h-1.5 flex-1 max-w-[40px] rounded-full transition-all duration-500 ${
                i < realmIndex
                  ? 'bg-amber-500/60'
                  : i === realmIndex
                    ? 'bg-amber-400'
                    : 'bg-zinc-700/50'
              }`}
            />
          ))}
        </div>

        <div className="mt-2 flex items-center justify-center gap-1">
          {[...Array(LAYERS_PER_REALM)].map((_, i) => (
            <div
              key={i}
              className={`h-1 w-1 rounded-full transition-all ${
                i < layer ? 'bg-amber-400/80' : 'bg-zinc-700/50'
              }`}
            />
          ))}
        </div>

        <div className="mt-3 text-center text-xs text-zinc-500">
          境界进度 {Math.floor(progress)}%
        </div>
      </div>
    </div>
  )
}
