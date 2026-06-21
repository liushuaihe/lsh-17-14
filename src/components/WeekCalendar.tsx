import { useStore } from '@/store/useStore'
import { addDays, getCurrentCultivationDate } from '@/utils/cultivation'
import { Check, X, RotateCcw, Minus } from 'lucide-react'

export default function WeekCalendar() {
  const { config, getRecentRecords } = useStore()
  const records = getRecentRecords(7)
  const today = getCurrentCultivationDate(config.dayBoundaryHour)

  return (
    <div className="flex gap-2">
      {records.map((record) => {
        const isToday = record.date === today
        const isFuture = record.date > today

        let icon: React.ReactNode
        let bgColor: string
        let borderColor: string

        if (isFuture) {
          icon = <Minus size={14} className="text-zinc-600" />
          bgColor = 'bg-zinc-800/30'
          borderColor = 'border-zinc-700/30'
        } else if (!record.checkedIn && !isFuture) {
          if (record.isRetro) {
            icon = <RotateCcw size={14} className="text-blue-400" />
            bgColor = 'bg-blue-900/20'
            borderColor = 'border-blue-500/40'
          } else if (record.inQiDeviation) {
            icon = <X size={14} className="text-red-400" />
            bgColor = 'bg-red-900/20'
            borderColor = 'border-red-500/40'
          } else {
            icon = <X size={14} className="text-zinc-500" />
            bgColor = 'bg-zinc-800/50'
            borderColor = 'border-zinc-600/30'
          }
        } else if (record.checkedIn) {
          if (record.isRetro) {
            icon = <RotateCcw size={14} className="text-blue-400" />
            bgColor = 'bg-blue-900/20'
            borderColor = 'border-blue-500/40'
          } else {
            icon = <Check size={14} className="text-amber-400" />
            bgColor = 'bg-amber-900/20'
            borderColor = 'border-amber-500/40'
          }
        } else {
          icon = <Minus size={14} className="text-zinc-600" />
          bgColor = 'bg-zinc-800/30'
          borderColor = 'border-zinc-700/30'
        }

        const dayNum = new Date(record.date + 'T12:00:00').getDate()
        const weekday = ['日', '一', '二', '三', '四', '五', '六'][
          new Date(record.date + 'T12:00:00').getDay()
        ]

        const yesterday = addDays(today, -1)
        const isYesterday = record.date === yesterday

        return (
          <div
            key={record.date}
            className={`flex flex-1 flex-col items-center gap-1 rounded-lg border px-1 py-2 ${bgColor} ${borderColor} ${
              isToday ? 'ring-1 ring-amber-500/50' : ''
            }`}
          >
            <span className="text-[10px] text-zinc-500">周{weekday}</span>
            <span
              className={`text-xs font-medium ${
                isToday ? 'text-amber-400' : isYesterday ? 'text-zinc-300' : 'text-zinc-500'
              }`}
            >
              {dayNum}
            </span>
            <div className="flex h-5 w-5 items-center justify-center">{icon}</div>
          </div>
        )
      })}
    </div>
  )
}
