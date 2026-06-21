import { useState, useRef } from 'react'
import { useStore } from '@/store/useStore'
import { RETRO_MONTHLY_LIMIT, getCurrentMonth } from '@/utils/cultivation'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, Upload, Trash2, RotateCcw, Clock, Info } from 'lucide-react'

export default function Settings() {
  const { config, cultivator, setDayBoundaryHour, doRetroCheckIn, canRetroToday, exportData, importData, resetAll } = useStore()
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [importText, setImportText] = useState('')
  const [importResult, setImportResult] = useState<'success' | 'error' | null>(null)
  const [retroResult, setRetroResult] = useState<{ success: boolean; reason?: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const currentMonth = getCurrentMonth()
  const retroUsed = cultivator.retroMonth === currentMonth ? cultivator.monthlyRetroUsed : 0
  const { canRetro, reason: retroReason } = canRetroToday()

  const handleExport = () => {
    const data = exportData()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `xiuxian-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = () => {
    const success = importData(importText)
    setImportResult(success ? 'success' : 'error')
    setTimeout(() => setImportResult(null), 3000)
    if (success) setImportText('')
  }

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      setImportText(text)
    }
    reader.readAsText(file)
  }

  const handleRetro = () => {
    const result = doRetroCheckIn()
    setRetroResult(result)
    setTimeout(() => setRetroResult(null), 3000)
  }

  const handleReset = () => {
    resetAll()
    setShowResetConfirm(false)
  }

  return (
    <div className="mx-auto max-w-lg space-y-5 px-4 py-6">
      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">日分界时间</h2>
        <div className="rounded-xl border border-zinc-700/30 bg-zinc-800/30 p-4">
          <div className="mb-3 flex items-center gap-2">
            <Clock size={16} className="text-zinc-400" />
            <span className="text-sm text-zinc-300">
              每日起始时间：{String(config.dayBoundaryHour).padStart(2, '0')}:00
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={config.dayBoundaryHour}
            onChange={(e) => setDayBoundaryHour(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
          <div className="mt-2 flex justify-between text-[10px] text-zinc-600">
            <span>0:00</span>
            <span>1:00</span>
            <span>2:00</span>
            <span>3:00</span>
            <span>4:00</span>
            <span>5:00</span>
            <span>6:00</span>
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-md border border-blue-500/20 bg-blue-950/20 p-2">
            <Info size={14} className="mt-0.5 shrink-0 text-blue-400" />
            <p className="text-xs text-blue-300/70">
              设为2:00表示凌晨0:00-1:59仍算作前一天。变更后次日生效。
            </p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">补签</h2>
        <div className="rounded-xl border border-zinc-700/30 bg-zinc-800/30 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm text-zinc-300">本月剩余补签</span>
            <span className="text-sm text-amber-400">
              {RETRO_MONTHLY_LIMIT - retroUsed} / {RETRO_MONTHLY_LIMIT}
            </span>
          </div>

          <button
            onClick={handleRetro}
            disabled={!canRetro}
            className={`flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
              canRetro
                ? 'cursor-pointer border-blue-500/40 bg-blue-900/20 text-blue-300 hover:bg-blue-800/30'
                : 'cursor-not-allowed border-zinc-700/30 bg-zinc-800/30 text-zinc-500'
            }`}
          >
            <RotateCcw size={14} />
            补签前一日
          </button>

          {!canRetro && retroReason && (
            <p className="mt-2 text-xs text-red-400/70">{retroReason}</p>
          )}

          <AnimatePresence>
            {retroResult && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`mt-2 rounded-md p-2 text-xs ${
                  retroResult.success
                    ? 'bg-emerald-900/20 text-emerald-400'
                    : 'bg-red-900/20 text-red-400'
                }`}
              >
                {retroResult.success ? '补签成功！' : retroResult.reason}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-4 space-y-2 border-t border-zinc-700/30 pt-3">
            <h3 className="text-xs font-medium text-zinc-400">补签规则</h3>
            <ul className="space-y-1 text-[11px] text-zinc-500">
              <li>• 每月仅有 {RETRO_MONTHLY_LIMIT} 次补签机会</li>
              <li>• 仅可补签前一日</li>
              <li>• 补签恢复 80% 连签天数（向下取整）</li>
              <li>• 补签获得 70% 修为</li>
              <li>• 走火入魔期间不可补签</li>
            </ul>
          </div>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-zinc-200">数据管理</h2>
        <div className="space-y-3">
          <div className="rounded-xl border border-zinc-700/30 bg-zinc-800/30 p-4">
            <div className="flex gap-3">
              <button
                onClick={handleExport}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-amber-500/30 bg-amber-900/20 px-3 py-2 text-sm text-amber-300 transition-colors hover:bg-amber-800/30"
              >
                <Download size={14} />
                导出数据
              </button>
              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-blue-500/30 bg-blue-900/20 px-3 py-2 text-sm text-blue-300 transition-colors hover:bg-blue-800/30">
                <Upload size={14} />
                导入文件
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </label>
            </div>

            {importText && (
              <div className="mt-3 space-y-2">
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  className="w-full rounded-lg border border-zinc-600/30 bg-zinc-900/50 p-2 text-xs text-zinc-300"
                  rows={3}
                />
                <button
                  onClick={handleImport}
                  className="w-full rounded-lg bg-blue-600/80 px-3 py-2 text-sm text-white transition-colors hover:bg-blue-500/80"
                >
                  确认导入
                </button>
              </div>
            )}

            <AnimatePresence>
              {importResult && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`mt-2 rounded-md p-2 text-xs ${
                    importResult === 'success'
                      ? 'bg-emerald-900/20 text-emerald-400'
                      : 'bg-red-900/20 text-red-400'
                  }`}
                >
                  {importResult === 'success' ? '导入成功！' : '导入失败，数据格式无效'}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="rounded-xl border border-red-500/20 bg-red-950/10 p-4">
            <button
              onClick={() => setShowResetConfirm(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-900/10 px-3 py-2 text-sm text-red-400 transition-colors hover:bg-red-800/20"
            >
              <Trash2 size={14} />
              重置修炼
            </button>

            <AnimatePresence>
              {showResetConfirm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 space-y-2 overflow-hidden"
                >
                  <p className="text-xs text-red-400/80">
                    此操作将清除所有修炼数据，不可恢复！确定要重置吗？
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={handleReset}
                      className="flex-1 rounded-lg bg-red-600/80 px-3 py-1.5 text-xs text-white hover:bg-red-500/80"
                    >
                      确认重置
                    </button>
                    <button
                      onClick={() => setShowResetConfirm(false)}
                      className="flex-1 rounded-lg bg-zinc-700/50 px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-600/50"
                    >
                      取消
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
