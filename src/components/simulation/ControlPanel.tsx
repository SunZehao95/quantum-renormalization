import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Square,
  RotateCcw,
  Info,
  Gauge,
} from 'lucide-react'
import type { SimulationState } from './SimulationCanvas'
import { calculateAlphaEff, calculateEffectiveCharge } from './SimulationCanvas'

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */
interface ControlPanelProps {
  state: SimulationState
  onModeChange: (mode: number) => void
  onDistanceChange: (d: number) => void
  onTimeScaleChange: (t: number) => void
  onParticleCountChange: (c: number) => void
  onFieldLineCountChange: (c: number) => void
  onShowBareChargeChange: (v: boolean) => void
  onShowProbeRingChange: (v: boolean) => void
  onSlowMotionChange: (v: boolean) => void
  onScanToggle: () => void
  onReset: () => void
}

const MODE_LABELS = ['距离观测', '能量扫描', '自由探索']
const MODE_DESCRIPTIONS = [
  '调节观测距离，探索电荷如何随距离变化',
  '自动扫描能量范围，观察跑动电荷',
  '自由控制视角和粒子参数',
]

/* ═══════════════════════════════════════════
   Custom Slider Component
   ═══════════════════════════════════════════ */
function CustomSlider({
  value,
  min,
  max,
  step,
  onChange,
  label,
  displayValue,
  logScale,
}: {
  value: number
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  label: string
  displayValue: string
  logScale?: boolean
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)

  const getPercentage = useCallback(
    (v: number) => {
      if (logScale) {
        const logMin = Math.log10(min)
        const logMax = Math.log10(max)
        const logVal = Math.log10(Math.max(v, min))
        return ((logVal - logMin) / (logMax - logMin)) * 100
      }
      return ((v - min) / (max - min)) * 100
    },
    [min, max, logScale]
  )

  const valueFromPosition = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return value
      const rect = trackRef.current.getBoundingClientRect()
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      if (logScale) {
        const logMin = Math.log10(min)
        const logMax = Math.log10(max)
        const logVal = logMin + pct * (logMax - logMin)
        return Math.pow(10, logVal)
      }
      return min + pct * (max - min)
    },
    [min, max, logScale, value]
  )

  const handleMouseDown = (e: React.MouseEvent) => {
    isDragging.current = true
    const v = valueFromPosition(e.clientX)
    onChange(Math.round(v / step) * step)
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return
      const v = valueFromPosition(e.clientX)
      onChange(Math.round(v / step) * step)
    }
    const handleMouseUp = () => {
      isDragging.current = false
    }
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [valueFromPosition, step, onChange])

  const pct = getPercentage(value)

  return (
    <div className="mb-5">
      <div className="flex justify-between items-center mb-2">
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 500,
            letterSpacing: '0.06em',
            color: '#8A9BB3',
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontSize: '0.8125rem',
            fontWeight: 700,
            fontFamily: '"JetBrains Mono", "Courier New", monospace',
            letterSpacing: '0.02em',
            color: '#00E5FF',
          }}
        >
          {displayValue}
        </span>
      </div>
      <div
        ref={trackRef}
        className="relative cursor-pointer"
        style={{ height: '20px', display: 'flex', alignItems: 'center' }}
        onMouseDown={handleMouseDown}
      >
        {/* Track */}
        <div
          style={{
            width: '100%',
            height: '4px',
            background: 'rgba(255,255,255,0.1)',
            borderRadius: '2px',
            position: 'relative',
          }}
        >
          {/* Filled */}
          <div
            style={{
              width: `${pct}%`,
              height: '100%',
              background: '#00E5FF',
              borderRadius: '2px',
              transition: 'width 0.1s',
            }}
          />
        </div>
        {/* Thumb */}
        <div
          style={{
            position: 'absolute',
            left: `${pct}%`,
            transform: 'translateX(-50%)',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: '#080B14',
            border: '2px solid #00E5FF',
            boxShadow: '0 0 12px rgba(0,229,255,0.4)',
            transition: 'transform 0.15s, box-shadow 0.15s',
            cursor: 'grab',
          }}
          className="hover:scale-[1.2]"
        />
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   Toggle Switch
   ═══════════════════════════════════════════ */
function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}) {
  return (
    <div className="flex items-center justify-between mb-3">
      <span
        style={{
          fontSize: '0.75rem',
          fontWeight: 500,
          letterSpacing: '0.06em',
          color: '#8A9BB3',
        }}
      >
        {label}
      </span>
      <button
        onClick={() => onChange(!checked)}
        style={{
          width: '40px',
          height: '22px',
          borderRadius: '11px',
          background: checked ? '#00E5FF' : 'rgba(255,255,255,0.1)',
          border: 'none',
          cursor: 'pointer',
          position: 'relative',
          transition: 'background 0.25s',
          padding: 0,
        }}
      >
        <div
          style={{
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            background: '#080B14',
            position: 'absolute',
            top: '2px',
            left: checked ? '20px' : '2px',
            transition: 'left 0.25s',
          }}
        />
      </button>
    </div>
  )
}

/* ═══════════════════════════════════════════
   Charge Meter Bar
   ═══════════════════════════════════════════ */
function ChargeMeter({ effectiveCharge }: { effectiveCharge: number }) {
  // Normalize: far distance ~30% fill, close ~100% fill
  const fillPct = Math.min(100, Math.max(10, (effectiveCharge - 0.9) / 0.5 * 70 + 20))

  return (
    <div
      className="relative"
      style={{
        width: '6px',
        height: '100%',
        minHeight: '120px',
        background: 'rgba(255,255,255,0.04)',
        borderRadius: '3px',
        overflow: 'hidden',
      }}
    >
      <motion.div
        style={{
          width: '100%',
          borderRadius: '3px',
          position: 'absolute',
          bottom: 0,
          left: 0,
          background: 'linear-gradient(to top, #00E5FF 0%, #FFB800 100%)',
        }}
        animate={{ height: `${fillPct}%` }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      />
    </div>
  )
}

/* ═══════════════════════════════════════════
   Data Readout Panel
   ═══════════════════════════════════════════ */
function DataReadout({
  label,
  value,
  color,
  description,
}: {
  label: string
  value: string
  color: string
  description?: string
}) {
  const [showTooltip, setShowTooltip] = useState(false)

  return (
    <div
      className="relative"
      style={{
        background: 'rgba(12, 20, 39, 0.7)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(0, 229, 255, 0.08)',
        borderRadius: '12px',
        padding: '12px 16px',
        marginBottom: '12px',
      }}
    >
      <div className="flex justify-between items-center mb-1">
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 500,
            letterSpacing: '0.06em',
            color: '#8A9BB3',
          }}
        >
          {label}
        </span>
        {description && (
          <button
            className="bg-transparent border-none cursor-pointer p-0"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
          >
            <Info size={12} color="#8A9BB3" />
          </button>
        )}
      </div>
      <span
        style={{
          fontSize: '0.8125rem',
          fontWeight: 700,
          fontFamily: '"JetBrains Mono", "Courier New", monospace',
          letterSpacing: '0.02em',
          color: color,
        }}
      >
        {value}
      </span>

      {showTooltip && description && (
        <div
          className="absolute z-50"
          style={{
            bottom: '100%',
            left: 0,
            right: 0,
            background: 'rgba(12, 20, 39, 0.95)',
            border: '1px solid rgba(0, 229, 255, 0.15)',
            borderRadius: '8px',
            padding: '8px 12px',
            fontSize: '0.75rem',
            color: '#8A9BB3',
            marginBottom: '4px',
          }}
        >
          {description}
        </div>
      )}
    </div>
  )
}

/* ═══════════════════════════════════════════
   Sparkline Chart (mini)
   ═══════════════════════════════════════════ */
function Sparkline({ data }: { data: number[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || data.length < 2) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = canvas.width
    const h = canvas.height
    ctx.clearRect(0, 0, w, h)

    const min = Math.min(...data)
    const max = Math.max(...data)
    const range = max - min || 1

    ctx.strokeStyle = '#00E5FF'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    data.forEach((v, i) => {
      const x = (i / (data.length - 1)) * w
      const y = h - ((v - min) / range) * (h - 4) - 2
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()
  }, [data])

  return (
    <canvas
      ref={canvasRef}
      width={60}
      height={24}
      style={{ display: 'block' }}
    />
  )
}

/* ═══════════════════════════════════════════
   Running Coupling Chart (Energy Scan Mode)
   ═══════════════════════════════════════════ */
function RunningCurve({ progress, distance }: { progress: number; distance: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = canvas.width
    const h = canvas.height
    ctx.clearRect(0, 0, w, h)

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.04)'
    ctx.lineWidth = 0.5
    for (let i = 1; i < 4; i++) {
      const y = (i / 4) * h
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }

    // Draw running coupling curve
    const steps = 200
    const logMin = Math.log10(1)
    const logMax = Math.log10(100)
    const logRange = logMax - logMin

    const points: { x: number; y: number }[] = []
    for (let i = 0; i <= steps; i++) {
      const logDist = logMin + (i / steps) * logRange
      const dist = Math.pow(10, logDist)
      const charge = calculateEffectiveCharge(dist)
      const x = (i / steps) * w
      const y = h - ((charge - 0.8) / 0.8) * (h - 8) - 4
      points.push({ x, y: Math.max(2, Math.min(h - 2, y)) })
    }

    // Background curve (full, dim)
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.3)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
    })
    ctx.stroke()

    // Scanned portion (bright, up to current progress)
    const scanX = progress * w
    if (progress > 0) {
      ctx.strokeStyle = '#00E5FF'
      ctx.lineWidth = 2
      ctx.beginPath()
      points.forEach((p, i) => {
        if (p.x > scanX) return
        if (i === 0 || points[i - 1].x > scanX) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      })
      ctx.stroke()
    }

    // Current position indicator
    const currentLogDist = Math.log10(Math.max(1, distance))
    const currentX = ((currentLogDist - logMin) / logRange) * w
    ctx.strokeStyle = '#FFB800'
    ctx.lineWidth = 1
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(currentX, 0)
    ctx.lineTo(currentX, h)
    ctx.stroke()
    ctx.setLineDash([])
  }, [progress, distance])

  return (
    <div className="mb-4">
      <span
        style={{
          fontSize: '0.75rem',
          fontWeight: 500,
          letterSpacing: '0.06em',
          color: '#8A9BB3',
          marginBottom: '8px',
          display: 'block',
        }}
      >
        跑动曲线
      </span>
      <canvas
        ref={canvasRef}
        width={280}
        height={100}
        style={{
          width: '100%',
          height: '100px',
          borderRadius: '8px',
          background: 'rgba(12, 20, 39, 0.5)',
        }}
      />
    </div>
  )
}

/* ═══════════════════════════════════════════
   Camera Preset Buttons
   ═══════════════════════════════════════════ */
const CAMERA_PRESETS = [
  { label: '正面', pos: [0, 0, 6] as [number, number, number] },
  { label: '侧面', pos: [6, 0, 0] as [number, number, number] },
  { label: '俯瞰', pos: [0, 6, 0.1] as [number, number, number] },
  { label: '特写', pos: [0, 0, 2] as [number, number, number] },
]

/* ═══════════════════════════════════════════
   Progress Bar
   ═══════════════════════════════════════════ */
function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div
      style={{
        width: '100%',
        height: '4px',
        background: 'rgba(255,255,255,0.06)',
        borderRadius: '2px',
        marginTop: '4px',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          background: color,
          borderRadius: '2px',
          transition: 'width 0.3s',
        }}
      />
    </div>
  )
}

/* ═══════════════════════════════════════════
   Main Control Panel
   ═══════════════════════════════════════════ */
export default function ControlPanel({
  state,
  onModeChange,
  onDistanceChange,
  onTimeScaleChange,
  onParticleCountChange,
  onFieldLineCountChange,
  onShowBareChargeChange,
  onShowProbeRingChange,
  onSlowMotionChange,
  onScanToggle,
  onReset,
}: ControlPanelProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [chargeHistory, setChargeHistory] = useState<number[]>([1.0, 1.0, 1.0, 1.0, 1.0])

  // Update charge history
  useEffect(() => {
    setChargeHistory((prev) => {
      const next = [...prev, state.effectiveCharge]
      if (next.length > 40) next.shift()
      return next
    })
  }, [state.effectiveCharge])

  // Density based on distance
  const particleDensity = Math.max(0, Math.min(100, (1 - Math.log10(state.distance) / 2.5) * 100))

  // Screening factor
  const screeningFactor = 1 + (1 / 137.036) * Math.log(state.distance)

  // Energy in eV
  const energyEV = state.distance > 0 ? 1.973e-7 / (state.distance * 2.818e-15) : 0
  const alphaEff = calculateAlphaEff(state.distance)

  return (
    <div
      className="fixed z-10 hidden md:flex"
      style={{
        top: '80px',
        right: '24px',
        height: 'calc(100vh - 100px)',
      }}
    >
      {/* Charge meter bar */}
      {!collapsed && (
        <div className="mr-2 flex flex-col justify-center" style={{ height: '100%' }}>
          <ChargeMeter effectiveCharge={state.effectiveCharge} />
        </div>
      )}

      {/* Panel */}
      <motion.div
        animate={{ width: collapsed ? 48 : 340 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
        style={{
          background: 'rgba(12, 20, 39, 0.85)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(0, 229, 255, 0.1)',
          borderRadius: '16px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '100%',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}
      >
        {/* Collapse toggle */}
        <div
          className="flex items-center justify-end p-3"
          style={{ borderBottom: collapsed ? 'none' : '1px solid rgba(255,255,255,0.06)' }}
        >
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="bg-transparent border-none cursor-pointer p-1"
            aria-label={collapsed ? '展开' : '收起'}
          >
            {collapsed ? (
              <ChevronLeft size={18} color="#8A9BB3" />
            ) : (
              <ChevronRight size={18} color="#8A9BB3" />
            )}
          </button>
        </div>

        {/* Content */}
        {!collapsed && (
          <div
            className="flex-1 overflow-y-auto"
            style={{ padding: '0 20px 20px', scrollbarWidth: 'none' }}
          >
            {/* Mode Tabs */}
            <div
              className="flex mb-5"
              style={{
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '10px',
                padding: '4px',
                gap: '4px',
              }}
            >
              {MODE_LABELS.map((label, i) => (
                <button
                  key={i}
                  onClick={() => onModeChange(i)}
                  className="flex-1 bg-transparent border-none cursor-pointer transition-all duration-250"
                  style={{
                    padding: '8px 8px',
                    borderRadius: '8px',
                    fontSize: '0.75rem',
                    fontWeight: state.mode === i ? 700 : 500,
                    letterSpacing: '0.06em',
                    color: state.mode === i ? '#00E5FF' : '#8A9BB3',
                    background: state.mode === i ? 'rgba(0, 229, 255, 0.12)' : 'transparent',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Mode description */}
            <p
              className="mb-5"
              style={{
                fontSize: '0.75rem',
                color: 'rgba(138,155,179,0.6)',
                lineHeight: '1.5',
              }}
            >
              {MODE_DESCRIPTIONS[state.mode]}
            </p>

            {/* Mode-specific controls */}
            <AnimatePresence mode="wait">
              {state.mode === 0 && (
                <motion.div
                  key="distance"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Distance slider */}
                  <CustomSlider
                    value={state.distance}
                    min={1}
                    max={100}
                    step={0.1}
                    onChange={onDistanceChange}
                    label="观测距离"
                    displayValue={`${state.distance.toFixed(1)} rₑ`}
                    logScale
                  />

                  {/* Time scale slider */}
                  <CustomSlider
                    value={state.timeScale}
                    min={0.1}
                    max={3.0}
                    step={0.1}
                    onChange={onTimeScaleChange}
                    label="时间流速"
                    displayValue={`${state.timeScale.toFixed(1)}×`}
                  />

                  {/* Data Readouts */}
                  <DataReadout
                    label="有效电荷 e(r)"
                    value={state.effectiveCharge.toFixed(4)}
                    color={state.effectiveCharge > 1.05 ? '#FFB800' : '#00E5FF'}
                  />
                  <div className="mb-3" style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Sparkline data={chargeHistory} />
                  </div>

                  <DataReadout
                    label="虚粒子密度"
                    value={`${particleDensity.toFixed(0)}%`}
                    color="#8B5CF6"
                  />
                  <ProgressBar value={particleDensity} max={100} color="#8B5CF6" />

                  <div className="mt-4">
                    <DataReadout
                      label="屏蔽因子"
                      value={`≈ ${screeningFactor.toFixed(3)}`}
                      color="#8A9BB3"
                      description="屏蔽因子描述了虚粒子云对裸电荷的削弱程度"
                    />
                  </div>
                </motion.div>
              )}

              {state.mode === 1 && (
                <motion.div
                  key="energy"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Start/Stop scan button */}
                  <button
                    onClick={onScanToggle}
                    className="w-full mb-4 flex items-center justify-center gap-2"
                    style={{
                      padding: '12px 28px',
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '0.875rem',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      background: state.isScanning
                        ? 'rgba(255, 45, 120, 0.2)'
                        : '#00E5FF',
                      color: state.isScanning ? '#FF2D78' : '#080B14',
                      boxShadow: state.isScanning
                        ? '0 0 16px rgba(255, 45, 120, 0.3)'
                        : 'none',
                    }}
                  >
                    {state.isScanning ? (
                      <>
                        <Square size={16} /> 停止扫描
                      </>
                    ) : state.scanProgress >= 1 ? (
                      <>
                        <RotateCcw size={16} /> 重新扫描
                      </>
                    ) : (
                      <>
                        <Play size={16} /> 开始扫描
                      </>
                    )}
                  </button>

                  {/* Scan speed */}
                  <CustomSlider
                    value={state.timeScale}
                    min={0.5}
                    max={5.0}
                    step={0.1}
                    onChange={onTimeScaleChange}
                    label="扫描速度"
                    displayValue={`${state.timeScale.toFixed(1)}×`}
                  />

                  {/* Running curve chart */}
                  <RunningCurve progress={state.scanProgress} distance={state.distance} />

                  {/* Data Readouts */}
                  <DataReadout
                    label="当前能量"
                    value={
                      energyEV > 1000
                        ? `${(energyEV / 1000).toFixed(2)} × 10³ eV`
                        : `${energyEV.toFixed(2)} eV`
                    }
                    color="#00E5FF"
                  />

                  <DataReadout
                    label="精细结构常数 α"
                    value={`1/${(1 / alphaEff).toFixed(1)}`}
                    color="#FFB800"
                  />
                  <p
                    style={{
                      fontSize: '0.6875rem',
                      color: 'rgba(138,155,179,0.5)',
                      marginTop: '-8px',
                      marginBottom: '12px',
                    }}
                  >
                    低能极限: 1/137.036
                  </p>
                </motion.div>
              )}

              {state.mode === 2 && (
                <motion.div
                  key="free"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Instructions */}
                  <p
                    className="mb-4"
                    style={{
                      fontSize: '0.875rem',
                      color: 'rgba(138,155,179,0.5)',
                      lineHeight: '1.6',
                    }}
                  >
                    拖拽旋转视角 · 滚轮缩放 · 右键平移
                  </p>

                  {/* Particle count */}
                  <CustomSlider
                    value={state.particleCount}
                    min={0}
                    max={200}
                    step={1}
                    onChange={onParticleCountChange}
                    label="粒子数量"
                    displayValue={`${state.particleCount}`}
                  />

                  {/* Field line density */}
                  <CustomSlider
                    value={state.fieldLineCount}
                    min={8}
                    max={64}
                    step={1}
                    onChange={onFieldLineCountChange}
                    label="场线密度"
                    displayValue={`${state.fieldLineCount}`}
                  />

                  {/* Toggles */}
                  <ToggleSwitch
                    checked={state.showBareCharge}
                    onChange={onShowBareChargeChange}
                    label="显示裸电荷"
                  />
                  <ToggleSwitch
                    checked={state.showProbeRing}
                    onChange={onShowProbeRingChange}
                    label="显示探测环"
                  />
                  <ToggleSwitch
                    checked={state.slowMotion}
                    onChange={onSlowMotionChange}
                    label="慢动作"
                  />

                  {/* Camera presets */}
                  <div className="mt-4 mb-4">
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        letterSpacing: '0.06em',
                        color: '#8A9BB3',
                        marginBottom: '8px',
                        display: 'block',
                      }}
                    >
                      视角预设
                    </span>
                    <div className="flex gap-2">
                      {CAMERA_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          className="flex-1 bg-transparent border cursor-pointer"
                          style={{
                            padding: '6px 4px',
                            borderRadius: '8px',
                            fontSize: '0.75rem',
                            fontWeight: 500,
                            letterSpacing: '0.06em',
                            color: '#8A9BB3',
                            borderColor: 'rgba(255,255,255,0.12)',
                            transition: 'all 0.25s',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = '#00E5FF'
                            e.currentTarget.style.color = '#00E5FF'
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                            e.currentTarget.style.color = '#8A9BB3'
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Data */}
                  <DataReadout
                    label="有效电荷"
                    value={state.effectiveCharge.toFixed(4)}
                    color={state.effectiveCharge > 1.05 ? '#FFB800' : '#00E5FF'}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reset button */}
            <button
              onClick={onReset}
              className="w-full mt-4 flex items-center justify-center gap-2 bg-transparent border cursor-pointer"
              style={{
                padding: '10px',
                borderRadius: '10px',
                fontSize: '0.75rem',
                fontWeight: 500,
                color: '#8A9BB3',
                borderColor: 'rgba(255,255,255,0.12)',
                transition: 'all 0.25s',
                letterSpacing: '0.06em',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#00E5FF'
                e.currentTarget.style.color = '#00E5FF'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                e.currentTarget.style.color = '#8A9BB3'
              }}
            >
              <RotateCcw size={14} /> 重置参数
            </button>
          </div>
        )}

        {/* Collapsed state: show mode icons */}
        {collapsed && (
          <div className="flex flex-col items-center gap-3 p-2 pt-0">
            {[Gauge, Play, RotateCcw].map((Icon, i) => (
              <button
                key={i}
                onClick={() => onModeChange(i)}
                className="bg-transparent border-none cursor-pointer p-2"
                style={{
                  borderRadius: '8px',
                  background: state.mode === i ? 'rgba(0, 229, 255, 0.12)' : 'transparent',
                  transition: 'background 0.25s',
                }}
                title={MODE_LABELS[i]}
              >
                <Icon
                  size={18}
                  color={state.mode === i ? '#00E5FF' : '#8A9BB3'}
                />
              </button>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
