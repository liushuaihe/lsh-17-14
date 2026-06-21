import { useStore } from '@/store/useStore'
import {
  type StatusEvent,
  type CheckInRecord,
  getStageName,
  getRecentDays,
  getCurrentCultivationDate,
} from '@/utils/cultivation'
import { motion } from 'framer-motion'
import {
  Check,
  TrendingUp,
  TrendingDown,
  Skull,
  RotateCcw,
  Sparkles,
  AlertTriangle,
  Flame,
} from 'lucide-react'

function getEventIcon(type: StatusEvent['type']) {
  switch (type) {
    case 'check_in':
      return <Check size={14} className="text-emerald-400" />
    case 'streak_bonus':
      return <Flame size={14} className="text-amber-400" />
    case 'breakthrough':
      return <Sparkles size={14} className="text-amber-300" />
    case 'fall':
      return <TrendingDown size={14} className="text-red-400" />
    case 'qi_deviation_start':
      return <Skull size={14} className="text-red-400" />
    case 'qi_deviation_end':
      return <TrendingUp size={14} className="text-emerald-400" />
    case 'qi_deviation_extend':
      return <AlertTriangle size={14} className="text-red-300" />
    case 'retro_check_in':
      return <RotateCcw size={14} className="text-blue-400" />
  }
}

function getEventColor(type: StatusEvent['type']) {
  switch (type) {
    case 'check_in':
      return 'border-emerald-500/30 bg-emerald-950/20'
    case 'streak_bonus':
      return 'border-amber-500/30 bg-amber-950/20'
    case 'breakthrough':
      return 'border-amber-400/40 bg-amber-900/30'
    case 'fall':
      return 'border-red-500/30 bg-red-950/20'
    case 'qi_deviation_start':
      return 'border-red-500/40 bg-red-900/30'
    case 'qi_deviation_end':
      return 'border-emerald-500/30 bg-emerald-950/20'
    case 'qi_deviation_extend':
      return 'border-red-400/30 bg-red-950/20'
    case 'retro_check_in':
      return 'border-blue-500/30 bg-blue-950/20'
  }
}

function ExpChart({ records }: { records: CheckInRecord[] }) {
  const filtered = records.filter((r) => r.checkedIn)
  if (filtered.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center text-sm text-zinc-500">
        需要至少2天打卡记录才能展示走势
      </div>
    )
  }

  const maxExp = Math.max(...filtered.map((r) => r.expGained), 1)
  const width = 100
  const height = 120

  const points = filtered.map((r, i) => {
    const x = (i / (filtered.length - 1)) * width
    const y = height - (r.expGained / maxExp) * (height - 10) - 5
    return `${x},${y}`
  })

  const areaPoints = [
    `0,${height}`,
    ...points,
    `${width},${height}`,
  ].join(' ')

  const linePoints = points.join(' ')

  return (
    <div className="relative">
      <svg
        viewBox={`0 -5 ${width} ${height + 10}`}
        className="w-full"
        preserveAspectRatio="none"
        style={{ height: 160 }}
      >
        <defs>
          <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f0c040" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#f0c040" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={areaPoints} fill="url(#expGrad)" />
        <polyline
          points={linePoints}
          fill="none"
          stroke="#f0c040"
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {filtered.map((r, i) => {
          const x = (i / (filtered.length - 1)) * width
          const y = height - (r.expGained / maxExp) * (height - 10) - 5
          return (
            <circle
              key={r.date}
              cx={x}
              cy={y}
              r="2"
              fill={r.inQiDeviation ? '#e03030' : r.isRetro ? '#4080ff' : '#f0c040'}
              stroke={r.inQiDeviation ? '#e03030' : r.isRetro ? '#4080ff' : '#f0c040'}
              strokeWidth="1"
            />
          )
        })}
      </svg>
      <div className="mt-2 flex justify-between text-[10px] text-zinc-600">
        <span>{filtered[0]?.date.slice(5)}</span>
        <span>{filtered[filtered.length - 1]?.date.slice(5)}</span>
      </div>
    </div>
  )
}

export default function History() {
  const { events, getRecentRecords, config, checkInRecords } = useStore()

  const recentRecords = getRecentRecords(30)
  const today = getCurrentCultivationDate(config.dayBoundaryHour)
  const last30Days = getRecentDays(30, config)
  const chartRecords = last30Days.map(
    (d) => checkInRecords[d] || { date: d, checkedIn: false, isRetro: false, expGained: 0, multiplier: 0, inQiDeviation: false }
  )

  const sortedEvents = [...events].reverse().slice(0, 50)

  const totalExp = events.reduce((sum, e) => sum + e.expDelta, 0)
  const breakthroughs = events.filter((e) => e.type === 'breakthrough').length
  const falls = events.filter((e) => e.type === 'fall').length
  const qiDeviations = events.filter((e) => e.type === 'qi_deviation_start').length

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-6">
      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">修为走势</h2>
        <div className="rounded-xl border border-zinc-700/30 bg-zinc-800/30 p-4">
          <ExpChart records={chartRecords} />
          <div className="mt-2 flex justify-center gap-4 text-[10px] text-zinc-500">
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-amber-400" />
              正常
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-red-400" />
              走火入魔
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-blue-400" />
              补签
            </span>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">修炼总览</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
            <div className="text-xs text-zinc-500">累计修为</div>
            <div className="text-lg font-bold text-amber-400">{totalExp.toLocaleString()}</div>
          </div>
          <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
            <div className="text-xs text-zinc-500">当前境界</div>
            <div className="text-lg font-bold text-amber-300">{getStageName(useStore.getState().cultivator.stageIndex)}</div>
          </div>
          <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
            <div className="text-xs text-zinc-500">突破次数</div>
            <div className="text-lg font-bold text-emerald-400">{breakthroughs}</div>
          </div>
          <div className="rounded-lg border border-zinc-700/30 bg-zinc-800/30 p-3">
            <div className="text-xs text-zinc-500">走火入魔</div>
            <div className="text-lg font-bold text-red-400">{qiDeviations}次</div>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">事件记录</h2>
        <div className="space-y-2">
          {sortedEvents.length === 0 && (
            <p className="py-8 text-center text-sm text-zinc-500">尚无修炼记录</p>
          )}
          {sortedEvents.map((event, idx) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(idx * 0.03, 0.5) }}
              className={`flex items-start gap-3 rounded-lg border p-3 ${getEventColor(event.type)}`}
            >
              <div className="mt-0.5">{getEventIcon(event.type)}</div>
              <div className="flex-1">
                <p className="text-sm text-zinc-200">{event.description}</p>
                <div className="mt-1 flex items-center gap-3 text-[10px] text-zinc-500">
                  <span>{new Date(event.timestamp).toLocaleString('zh-CN')}</span>
                  {event.expDelta !== 0 && (
                    <span className={event.expDelta > 0 ? 'text-emerald-400' : 'text-red-400'}>
                      {event.expDelta > 0 ? '+' : ''}{event.expDelta} 修为
                    </span>
                  )}
                  {event.stageDelta !== 0 && (
                    <span className={event.stageDelta > 0 ? 'text-amber-400' : 'text-red-400'}>
                      {event.stageDelta > 0 ? '↑' : '↓'} {event.stageName}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
