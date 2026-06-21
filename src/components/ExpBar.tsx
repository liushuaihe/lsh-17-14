import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

interface ExpBarProps {
  current: number
  required: number
  stageName: string
}

export default function ExpBar({ current, required, stageName }: ExpBarProps) {
  const [displayWidth, setDisplayWidth] = useState(0)
  const targetWidth = Math.min((current / required) * 100, 100)

  useEffect(() => {
    const timer = setTimeout(() => setDisplayWidth(targetWidth), 100)
    return () => clearTimeout(timer)
  }, [targetWidth])

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-zinc-400">{stageName}</span>
        <span className="text-sm text-amber-400/80">
          {current.toLocaleString()} / {required.toLocaleString()}
        </span>
      </div>
      <div className="relative h-4 overflow-hidden rounded-full bg-zinc-800/80">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'repeating-linear-gradient(90deg, transparent, transparent 4px, rgba(255,255,255,0.03) 4px, rgba(255,255,255,0.03) 8px)',
          }}
        />
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${displayWidth}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{
            background:
              'linear-gradient(90deg, #b8860b, #f0c040, #ffd700, #f0c040)',
            boxShadow:
              '0 0 12px rgba(240,192,64,0.5), 0 0 24px rgba(240,192,64,0.2)',
          }}
        />
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${displayWidth}%`,
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.25) 0%, transparent 60%)',
          }}
        />
      </div>
    </div>
  )
}
