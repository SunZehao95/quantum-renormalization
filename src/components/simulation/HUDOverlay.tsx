import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronLeft, Info, Minimize2 } from 'lucide-react'

/* ═══════════════════════════════════════════
   Types
   ═══════════════════════════════════════════ */
interface HUDOverlayProps {
  mode: number
  distance: number
  particleCount: number
  modeLabels: string[]
}

interface TutorialProps {
  onDismiss: () => void
}

interface BottomInfoBarProps {
  distance: number
}

/* ═══════════════════════════════════════════
   Tutorial Overlay (First Visit)
   ═══════════════════════════════════════════ */
const TUTORIAL_STEPS = [
  {
    title: '欢迎来到电荷重整化模拟器',
    body: '在这个三维模拟器中，你将探索量子场论中最迷人的现象之一——电荷重整化。让我们花一分钟了解如何操作。',
  },
  {
    title: '电子与虚粒子云',
    body: '这是电子，它被一团虚粒子云包裹着。注意这些不断产生和湮灭的小粒子对——它们就是导致电荷重整化的原因。',
  },
  {
    title: '控制面板',
    body: '这里是控制面板。你可以调节观测距离、切换模式，并查看实时的物理数据。试着调整滑块来观察变化。',
  },
  {
    title: '距离滑块',
    body: '试着拖动距离滑块——你会发现，当你"靠近"电子时，测得的电荷会变大！这就是电荷重整化效应。',
  },
  {
    title: '三种模式',
    body: '三种模式满足不同需求：距离观测、能量扫描和自由探索。尽情尝试吧！',
  },
]

function Tutorial({ onDismiss }: TutorialProps) {
  const [step, setStep] = useState(0)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ background: 'rgba(8, 11, 20, 0.7)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss()
      }}
    >
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        style={{
          background: 'linear-gradient(145deg, rgba(12,20,39,0.95) 0%, rgba(8,11,20,0.98) 100%)',
          border: '1px solid rgba(0, 229, 255, 0.1)',
          borderRadius: '16px',
          padding: '32px',
          maxWidth: '420px',
          width: '90%',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        }}
      >
        {/* Dismiss */}
        <div className="flex justify-end mb-2">
          <button
            onClick={onDismiss}
            className="bg-transparent border-none cursor-pointer p-0 flex items-center gap-1"
            style={{ fontSize: '0.75rem', color: '#8A9BB3' }}
          >
            跳过教程 <X size={14} />
          </button>
        </div>

        {/* Step indicator */}
        <div className="flex gap-1 mb-4">
          {TUTORIAL_STEPS.map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: '3px',
                borderRadius: '2px',
                background: i <= step ? '#00E5FF' : 'rgba(255,255,255,0.1)',
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>

        {/* Content */}
        <h3
          style={{
            fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
            fontWeight: 700,
            lineHeight: '1.3',
            letterSpacing: '-0.01em',
            color: '#E8F4FF',
            marginBottom: '12px',
          }}
        >
          {TUTORIAL_STEPS[step].title}
        </h3>
        <p
          style={{
            fontSize: '0.9375rem',
            lineHeight: '1.7',
            color: '#8A9BB3',
            marginBottom: '24px',
          }}
        >
          {TUTORIAL_STEPS[step].body}
        </p>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            className="bg-transparent border-none cursor-pointer flex items-center gap-1"
            style={{
              fontSize: '0.875rem',
              fontWeight: 500,
              color: step > 0 ? '#8A9BB3' : 'transparent',
              visibility: step > 0 ? 'visible' : 'hidden',
            }}
          >
            <ChevronLeft size={16} /> 上一步
          </button>

          {step < TUTORIAL_STEPS.length - 1 ? (
            <button
              onClick={() => setStep(step + 1)}
              style={{
                padding: '10px 24px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.875rem',
                border: 'none',
                cursor: 'pointer',
                background: '#FFB800',
                color: '#080B14',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              下一步
            </button>
          ) : (
            <button
              onClick={onDismiss}
              style={{
                padding: '10px 24px',
                borderRadius: '10px',
                fontWeight: 700,
                fontSize: '0.875rem',
                border: 'none',
                cursor: 'pointer',
                background: '#FFB800',
                color: '#080B14',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              开始探索
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════
   Bottom Info Bar
   ═══════════════════════════════════════════ */
function BottomInfoBar({ distance }: BottomInfoBarProps) {
  const [collapsed, setCollapsed] = useState(false)

  const getInfoText = () => {
    if (distance > 30) {
      return '在这个距离上，虚粒子云几乎完全屏蔽了电子的裸电荷。你测得的是日常尺度下的"经典"电荷值。'
    } else if (distance > 5) {
      return '随着你逐渐靠近，开始穿透虚粒子云的外层。屏蔽效应减弱，有效电荷开始增大。'
    } else if (distance > 1) {
      return '你已经深入虚粒子云内部！大部分屏蔽层被抛在身后，越来越接近电子的真实裸电荷。'
    }
    return '在这个极近距离上，虚粒子云的屏蔽效应几乎消失。你正接近电子的裸电荷——理论上的极限值。'
  }

  return (
    <motion.div
      className="fixed z-10"
      style={{
        bottom: '24px',
        left: '24px',
        maxWidth: collapsed ? 48 : 500,
      }}
      animate={{ maxWidth: collapsed ? 48 : 500 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] }}
    >
      <div
        style={{
          background: 'rgba(12, 20, 39, 0.8)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(0, 229, 255, 0.08)',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        {/* Toggle */}
        <div className="flex justify-end p-2">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="bg-transparent border-none cursor-pointer p-1"
            aria-label={collapsed ? '展开' : '收起'}
          >
            {collapsed ? (
              <Info size={16} color="#8A9BB3" />
            ) : (
              <Minimize2 size={14} color="#8A9BB3" />
            )}
          </button>
        </div>

        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ padding: '0 16px 16px' }}
          >
            <p
              style={{
                fontSize: '0.875rem',
                lineHeight: '1.6',
                color: 'rgba(138, 155, 179, 0.7)',
              }}
            >
              {getInfoText()}
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

/* ═══════════════════════════════════════════
   FPS Counter
   ═══════════════════════════════════════════ */
function FPSCounter({ particleCount }: { particleCount: number }) {
  const [fps, setFps] = useState(60)
  const frameCount = useRef(0)
  const lastTime = useRef(performance.now())

  useEffect(() => {
    let rafId: number
    const update = () => {
      frameCount.current++
      const now = performance.now()
      if (now - lastTime.current >= 1000) {
        setFps(frameCount.current)
        frameCount.current = 0
        lastTime.current = now
      }
      rafId = requestAnimationFrame(update)
    }
    rafId = requestAnimationFrame(update)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div
      className="fixed z-10"
      style={{
        top: '80px',
        right: '380px',
        textAlign: 'right',
      }}
    >
      <div
        style={{
          fontSize: '0.8125rem',
          fontWeight: 700,
          fontFamily: '"JetBrains Mono", "Courier New", monospace',
          letterSpacing: '0.02em',
          color: 'rgba(138, 155, 179, 0.4)',
          lineHeight: '1.5',
        }}
      >
        <div>FPS: {fps}</div>
        <div>粒子: {particleCount}</div>
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   Measurement Pulse (center of screen)
   ═══════════════════════════════════════════ */
function MeasurementPulse({ distance }: { distance: number }) {
  const [pulses, setPulses] = useState<{ id: number; timestamp: number }[]>([])
  const lastDistance = useRef(distance)
  const pulseId = useRef(0)

  useEffect(() => {
    const diff = Math.abs(distance - lastDistance.current)
    if (diff > 5) {
      pulseId.current++
      setPulses((prev) => [...prev.slice(-2), { id: pulseId.current, timestamp: Date.now() }])
    }
    lastDistance.current = distance
  }, [distance])

  return (
    <div className="fixed inset-0 z-5 pointer-events-none flex items-center justify-center">
      <AnimatePresence>
        {pulses.map((pulse) => (
          <motion.div
            key={pulse.id}
            initial={{ width: 100, height: 100, opacity: 0.3 }}
            animate={{ width: 400, height: 400, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              borderRadius: '50%',
              border: '1px solid rgba(0, 229, 255, 0.2)',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

/* ═══════════════════════════════════════════
   Main HUD Overlay Export
   ═══════════════════════════════════════════ */
export default function HUDOverlay({
  mode,
  distance,
  particleCount,
  modeLabels,
}: HUDOverlayProps) {
  const [showTutorial, setShowTutorial] = useState(() => {
    return localStorage.getItem('simulation-tutorial-seen') !== 'true'
  })

  const handleDismissTutorial = useCallback(() => {
    setShowTutorial(false)
    localStorage.setItem('simulation-tutorial-seen', 'true')
  }, [])

  return (
    <>
      {/* Mode indicator — top left */}
      <div
        className="fixed z-10"
        style={{
          top: '80px',
          left: '24px',
          background: 'rgba(8, 11, 20, 0.6)',
          backdropFilter: 'blur(4px)',
          borderRadius: '8px',
          padding: '6px 12px',
        }}
      >
        <span
          style={{
            fontSize: '0.75rem',
            fontWeight: 500,
            letterSpacing: '0.06em',
            color: 'rgba(138, 155, 179, 0.6)',
          }}
        >
          模式: {modeLabels[mode]}
        </span>
      </div>

      {/* FPS / Stats — top right (desktop only) */}
      <div className="hidden md:block">
        <FPSCounter particleCount={particleCount} />
      </div>

      {/* Measurement pulse animation */}
      <MeasurementPulse distance={distance} />

      {/* Bottom info bar */}
      <BottomInfoBar distance={distance} />

      {/* Tutorial overlay */}
      <AnimatePresence>
        {showTutorial && <Tutorial onDismiss={handleDismissTutorial} />}
      </AnimatePresence>
    </>
  )
}
