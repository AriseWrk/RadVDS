import { useEffect, useRef } from 'react'

export function WaterFlowBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let time = 0

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const drawWaterFlow = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Multiple water layers
      const layers = [
        { y: canvas.height * 0.3, amplitude: 30, frequency: 0.008, speed: 0.02, color: 'rgba(127, 29, 29, 0.06)' },
        { y: canvas.height * 0.5, amplitude: 25, frequency: 0.01, speed: 0.015, color: 'rgba(127, 29, 29, 0.04)' },
        { y: canvas.height * 0.7, amplitude: 35, frequency: 0.006, speed: 0.025, color: 'rgba(127, 29, 29, 0.05)' },
        { y: canvas.height * 0.85, amplitude: 20, frequency: 0.012, speed: 0.018, color: 'rgba(153, 27, 27, 0.03)' },
      ]

      layers.forEach((layer) => {
        ctx.beginPath()
        ctx.moveTo(0, canvas.height)

        for (let x = 0; x <= canvas.width; x += 5) {
          const y = layer.y + 
            Math.sin(x * layer.frequency + time * layer.speed) * layer.amplitude +
            Math.sin(x * layer.frequency * 2 + time * layer.speed * 1.5) * (layer.amplitude * 0.3)
          
          ctx.lineTo(x, y)
        }

        ctx.lineTo(canvas.width, canvas.height)
        ctx.closePath()
        ctx.fillStyle = layer.color
        ctx.fill()
      })

      // Floating particles
      for (let i = 0; i < 30; i++) {
        const x = (Math.sin(time * 0.01 + i * 0.7) * 0.5 + 0.5) * canvas.width
        const y = (Math.cos(time * 0.008 + i * 0.5) * 0.5 + 0.5) * canvas.height
        const size = Math.sin(time * 0.02 + i) * 1.5 + 2
        const opacity = Math.sin(time * 0.015 + i * 0.3) * 0.3 + 0.3

        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(153, 27, 27, ${opacity * 0.3})`
        ctx.fill()

        // Glow
        ctx.beginPath()
        ctx.arc(x, y, size * 3, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(153, 27, 27, ${opacity * 0.05})`
        ctx.fill()
      }
    }

    const animate = () => {
      time++
      drawWaterFlow()
      animationId = requestAnimationFrame(animate)
    }

    resizeCanvas()
    animate()

    window.addEventListener('resize', resizeCanvas)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 1 }}
    />
  )
}
