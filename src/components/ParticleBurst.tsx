import { useEffect, useRef, useCallback } from 'react'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
}

interface ParticleBurstProps {
  active: boolean
  color?: string
  count?: number
  onComplete?: () => void
}

export default function ParticleBurst({
  active,
  color = '#f0c040',
  count = 30,
  onComplete,
}: ParticleBurstProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animFrameRef = useRef<number>(0)

  const spawnParticles = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const cx = canvas.width / 2
    const cy = canvas.height / 2
    const newParticles: Particle[] = []
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5
      const speed = 2 + Math.random() * 4
      newParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 60 + Math.random() * 30,
        maxLife: 60 + Math.random() * 30,
        size: 2 + Math.random() * 3,
        color:
          i % 3 === 0
            ? color
            : i % 3 === 1
              ? '#fff5cc'
              : '#f09030',
      })
    }
    particlesRef.current = newParticles
  }, [color, count])

  useEffect(() => {
    if (!active) return
    spawnParticles()

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = 300
    canvas.height = 300

    const animate = () => {
      if (!ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const particles = particlesRef.current
      let alive = false

      for (const p of particles) {
        if (p.life <= 0) continue
        alive = true
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.05
        p.vx *= 0.98
        p.vy *= 0.98
        p.life -= 1

        const alpha = p.life / p.maxLife
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2)
        ctx.fillStyle =
          p.color +
          Math.floor(alpha * 255)
            .toString(16)
            .padStart(2, '0')
        ctx.fill()
      }

      if (alive) {
        animFrameRef.current = requestAnimationFrame(animate)
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        onComplete?.()
      }
    }

    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [active, spawnParticles, onComplete])

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={300}
      className="pointer-events-none absolute inset-0 m-auto"
      style={{ width: 300, height: 300 }}
    />
  )
}
