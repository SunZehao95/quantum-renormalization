import { useState, useCallback, useEffect } from 'react'
import SimulationCanvas, { calculateEffectiveCharge } from '@/components/simulation/SimulationCanvas'
import ControlPanel from '@/components/simulation/ControlPanel'
import HUDOverlay from '@/components/simulation/HUDOverlay'

/* ═══════════════════════════════════════════
   Default State
   ═══════════════════════════════════════════ */
const DEFAULT_DISTANCE = 50.0
const DEFAULT_TIME_SCALE = 1.0
const DEFAULT_PARTICLE_COUNT = 150
const DEFAULT_FIELD_LINE_COUNT = 32

const defaultState = {
  mode: 0,
  distance: DEFAULT_DISTANCE,
  timeScale: DEFAULT_TIME_SCALE,
  particleCount: DEFAULT_PARTICLE_COUNT,
  fieldLineCount: DEFAULT_FIELD_LINE_COUNT,
  showBareCharge: true,
  showProbeRing: true,
  isScanning: false,
  scanProgress: 0,
  effectiveCharge: calculateEffectiveCharge(DEFAULT_DISTANCE),
  slowMotion: false,
}

const MODE_LABELS = ['距离观测', '能量扫描', '自由探索']

/* ═══════════════════════════════════════════
   Main Simulation Page
   ═══════════════════════════════════════════ */
export default function SimulationPage() {
  const [state, setState] = useState(defaultState)

  // Update effective charge when distance changes
  useEffect(() => {
    setState((prev) => ({
      ...prev,
      effectiveCharge: calculateEffectiveCharge(prev.distance),
    }))
  }, [state.distance])

  const handleModeChange = useCallback((mode: number) => {
    setState((prev) => ({
      ...prev,
      mode,
      showProbeRing: mode !== 2 ? true : prev.showProbeRing,
    }))
  }, [])

  const handleDistanceChange = useCallback((distance: number) => {
    setState((prev) => ({
      ...prev,
      distance: Math.max(1, Math.min(100, distance)),
    }))
  }, [])

  const handleTimeScaleChange = useCallback((timeScale: number) => {
    setState((prev) => ({ ...prev, timeScale }))
  }, [])

  const handleParticleCountChange = useCallback((particleCount: number) => {
    setState((prev) => ({ ...prev, particleCount }))
  }, [])

  const handleFieldLineCountChange = useCallback((fieldLineCount: number) => {
    setState((prev) => ({ ...prev, fieldLineCount }))
  }, [])

  const handleShowBareChargeChange = useCallback((showBareCharge: boolean) => {
    setState((prev) => ({ ...prev, showBareCharge }))
  }, [])

  const handleShowProbeRingChange = useCallback((showProbeRing: boolean) => {
    setState((prev) => ({ ...prev, showProbeRing }))
  }, [])

  const handleSlowMotionChange = useCallback((slowMotion: boolean) => {
    setState((prev) => ({ ...prev, slowMotion }))
  }, [])

  const handleScanToggle = useCallback(() => {
    setState((prev) => ({
      ...prev,
      isScanning: !prev.isScanning,
      scanProgress: prev.isScanning ? prev.scanProgress : 0,
    }))
  }, [])

  const handleScanProgress = useCallback((progress: number) => {
    setState((prev) => ({
      ...prev,
      scanProgress: progress,
      isScanning: progress < 1 ? prev.isScanning : false,
    }))
  }, [])

  const handleReset = useCallback(() => {
    setState(defaultState)
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
        background: '#080B14',
      }}
    >
      {/* Full-viewport 3D Canvas */}
      <SimulationCanvas
        state={state}
        onDistanceChange={handleDistanceChange}
        onScanProgress={handleScanProgress}
      />

      {/* HUD Overlay (mode indicator, FPS, info bar, tutorial) */}
      <HUDOverlay
        mode={state.mode}
        distance={state.distance}
        particleCount={state.particleCount}
        modeLabels={MODE_LABELS}
      />

      {/* Control Panel (right side) */}
      <ControlPanel
        state={state}
        onModeChange={handleModeChange}
        onDistanceChange={handleDistanceChange}
        onTimeScaleChange={handleTimeScaleChange}
        onParticleCountChange={handleParticleCountChange}
        onFieldLineCountChange={handleFieldLineCountChange}
        onShowBareChargeChange={handleShowBareChargeChange}
        onShowProbeRingChange={handleShowProbeRingChange}
        onSlowMotionChange={handleSlowMotionChange}
        onScanToggle={handleScanToggle}
        onReset={handleReset}
      />
    </div>
  )
}
