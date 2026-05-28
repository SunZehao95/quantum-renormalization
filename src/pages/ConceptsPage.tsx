import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { motion, useMotionValue, AnimatePresence, useInView } from 'framer-motion'
import {
  ChevronDown,
  Zap,
  Atom,
  Orbit,
  Eye,
  ArrowLeftRight,
  Target,
  Globe,
  Lightbulb,
} from 'lucide-react'
import Layout from '@/components/Layout'

/* ──────────────────────── easing / utils ──────────────────────── */
const easeSmooth = [0.4, 0, 0.2, 1] as [number, number, number, number]
const easeDramatic = [0.16, 1, 0.3, 1] as [number, number, number, number]

function useSectionReveal() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return { ref, inView }
}

/* ─═══════════════════════════════════════════════════════════════─
   Particle Background (lightweight 500 points)
   ─═══════════════════════════════════════════════════════════════─ */
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let w: number = canvas!.offsetWidth, h: number = canvas!.offsetHeight
    let animId: number
    const particles: { x: number; y: number; vx: number; vy: number; r: number }[] = []

    function resize() {
      w = canvas!.width = canvas!.offsetWidth * Math.min(window.devicePixelRatio, 2)
      h = canvas!.height = canvas!.offsetHeight * Math.min(window.devicePixelRatio, 2)
    }
    resize()
    window.addEventListener('resize', resize)

    for (let i = 0; i < 500; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        r: Math.random() * 1.2 + 0.3,
      })
    }

    function loop() {
      ctx!.clearRect(0, 0, w, h)
      ctx!.fillStyle = 'rgba(0, 229, 255, 0.35)'
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = w
        if (p.x > w) p.x = 0
        if (p.y < 0) p.y = h
        if (p.y > h) p.y = 0
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx!.fill()
      }
      animId = requestAnimationFrame(loop)
    }
    loop()

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        opacity: 0.3,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   SECTION 1 — Page Header / Hero
   ─═══════════════════════════════════════════════════════════════─ */
function PageHeader() {
  const tocItems = useMemo(
    () => [
      { label: '重整化是什么', href: '#what-is' },
      { label: '费曼图', href: '#feynman' },
      { label: '真空极化', href: '#vacuum' },
      { label: '跑动电荷', href: '#running' },
      { label: '重整化群', href: '#rg' },
      { label: '数学概览', href: '#math' },
      { label: '常见问题', href: '#faq' },
    ],
    []
  )

  return (
    <section
      className="relative flex flex-col items-center justify-center overflow-hidden"
      style={{ minHeight: '50vh', background: '#080B14' }}
    >
      <ParticleCanvas />
      <div className="relative z-10 text-center px-5" style={{ maxWidth: 800, paddingTop: 120 }}>
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: easeSmooth }}
          className="mb-6"
        >
          <a
            href="#/"
            className="no-underline transition-colors duration-300 hover:underline"
            style={{ fontSize: '0.875rem', color: 'rgba(138,155,179,0.5)' }}
          >
            首页
          </a>
          <span style={{ fontSize: '0.875rem', color: 'rgba(138,155,179,0.5)' }}> / 概念解析</span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: easeDramatic }}
          style={{
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            color: '#E8F4FF',
            textShadow: '0 0 60px rgba(0,229,255,0.1)',
          }}
        >
          概念解析
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6, ease: easeDramatic }}
          style={{
            fontSize: 'clamp(1rem, 1.2vw, 1.125rem)',
            lineHeight: 1.7,
            color: '#8A9BB3',
            maxWidth: 600,
            margin: '16px auto 0',
          }}
        >
          从虚粒子到跑动耦合——理解电荷重整化的每一个关键概念
        </motion.p>

        {/* Reading time */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8, ease: easeSmooth }}
          style={{
            fontSize: '0.75rem',
            fontWeight: 500,
            letterSpacing: '0.06em',
            color: 'rgba(138,155,179,0.4)',
            marginTop: 24,
          }}
        >
          预计阅读时间: 12 分钟
        </motion.p>

        {/* TOC pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.0, ease: easeDramatic }}
          className="flex flex-wrap justify-center gap-2"
          style={{ marginTop: 40, marginBottom: 40 }}
        >
          {tocItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="no-underline transition-all duration-300"
              style={{
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '0.06em',
                color: '#8A9BB3',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 20,
                padding: '6px 16px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(0,229,255,0.08)'
                e.currentTarget.style.borderColor = 'rgba(0,229,255,0.2)'
                e.currentTarget.style.color = '#00E5FF'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.04)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                e.currentTarget.style.color = '#8A9BB3'
              }}
            >
              {item.label}
            </a>
          ))}
        </motion.div>
      </div>
    </section>
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   SECTION 2 — What is Renormalization (Deep Dive)
   ─═══════════════════════════════════════════════════════════════─ */
function WhatIsSection() {
  const { ref, inView } = useSectionReveal()
  const [analogyOpen, setAnalogyOpen] = useState(false)

  return (
    <section
      id="what-is"
      ref={ref}
      style={{ background: '#080B14', padding: '120px 20px' }}
    >
      <div className="mx-auto" style={{ maxWidth: 1200 }}>
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          {/* Left column — text */}
          <div className="flex-1" style={{ minWidth: 0 }}>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: easeDramatic }}
              style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#00E5FF' }}
            >
              01 · 基础概念
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.1, ease: easeDramatic }}
              style={{
                fontSize: 'clamp(2rem, 4vw, 3.5rem)',
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                color: '#E8F4FF',
                marginTop: 12,
              }}
            >
              重整化是什么？
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2, ease: easeDramatic }}
              style={{ fontSize: 'clamp(1rem, 1.2vw, 1.125rem)', lineHeight: 1.7, color: '#8A9BB3', marginTop: 24 }}
            >
              在20世纪中叶，物理学家们试图用量子场论计算电子的各种物理性质——比如它在电磁场中会受到多大的力。然而，他们遇到了一个令人困惑的问题：所有计算都给出了无穷大的结果。
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.3, ease: easeDramatic }}
              style={{ fontSize: '1rem', lineHeight: 1.7, color: 'rgba(138,155,179,0.8)', marginTop: 16 }}
            >
              问题的根源在于量子场论假设粒子是数学上的"点"——没有大小。当两个点粒子无限接近时，它们之间的相互作用能量会发散到无穷大。这就是著名的"紫外发散"问题。
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.4, ease: easeDramatic }}
              style={{ fontSize: '1rem', lineHeight: 1.7, color: 'rgba(138,155,179,0.8)', marginTop: 16 }}
            >
              重整化是一套数学技术，它允许我们从这些发散的表达式中提取出有限的、可观测的物理量。核心思想是：我们不直接计算"裸"参数（如裸电荷），而是计算裸参数与发散修正之间的"净效应"——这个净效应是有限的，并且可以被实验验证。
            </motion.p>

            {/* Expandable analogy */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.5, ease: easeSmooth }}
              style={{ marginTop: 24 }}
            >
              <button
                onClick={() => setAnalogyOpen(!analogyOpen)}
                className="w-full flex items-center justify-between cursor-pointer bg-transparent border-none"
                style={{
                  padding: '12px 0',
                  borderTop: '1px solid rgba(255,184,0,0.15)',
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: '#FFB800',
                }}
              >
                <span className="flex items-center gap-2">
                  <Lightbulb size={18} /> 一个生活中的类比
                </span>
                <motion.span
                  animate={{ rotate: analogyOpen ? 180 : 0 }}
                  transition={{ duration: 0.3, ease: easeSmooth }}
                >
                  <ChevronDown size={20} />
                </motion.span>
              </button>
              <AnimatePresence>
                {analogyOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: easeSmooth }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div
                      style={{
                        padding: '16px 0',
                        background: 'rgba(255,184,0,0.03)',
                        borderRadius: '0 0 8px 8px',
                        fontSize: '1rem',
                        lineHeight: 1.7,
                        color: 'rgba(138,155,179,0.7)',
                      }}
                    >
                      想象你站在一座山的脚下测量山顶的温度。但你并不是直接测量——你通过一个温度计来读数。这个温度计本身有一个"零点偏移"（可能因为它在阳光下晒了一会儿）。你测得的温度 = 真实温度 + 仪器偏移。你不知道真实温度，也不知道仪器偏移的具体值，但你知道它们的"组合"是你读到的数值。重整化就像这样：我们不关心"真实温度"（裸电荷）和"仪器偏移"（发散修正）各自的值，只关心它们的组合（有效电荷）——因为这个组合才是我们能测量的。
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Right column — diagram */}
          <motion.div
            className="flex-1 relative"
            initial={{ opacity: 0, x: 40 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3, ease: easeDramatic }}
            style={{ minWidth: 0 }}
          >
            <div
              style={{
                borderRadius: 16,
                overflow: 'hidden',
                boxShadow: '0 0 40px rgba(0,229,255,0.06)',
              }}
            >
              <img
                src="/virtual-particles-diagram.png"
                alt="电子周围虚粒子对示意图"
                style={{ width: '100%', height: 'auto', display: 'block' }}
              />
            </div>
            {/* Annotation overlays */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 0.6, duration: 0.5 }}
              style={{
                position: 'absolute',
                top: '45%',
                left: '35%',
                background: 'rgba(8,11,20,0.85)',
                backdropFilter: 'blur(4px)',
                borderRadius: 6,
                padding: '4px 8px',
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '0.06em',
                color: '#FFB800',
              }}
            >
              <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#FFB800', marginRight: 4 }} />
              电子核心
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 0.75, duration: 0.5 }}
              style={{
                position: 'absolute',
                top: '30%',
                left: '55%',
                background: 'rgba(8,11,20,0.85)',
                backdropFilter: 'blur(4px)',
                borderRadius: 6,
                padding: '4px 8px',
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '0.06em',
                color: '#8B5CF6',
              }}
            >
              <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#8B5CF6', marginRight: 4 }} />
              虚粒子对
            </motion.div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ delay: 0.9, duration: 0.5 }}
              style={{
                position: 'absolute',
                top: '20%',
                left: '15%',
                background: 'rgba(8,11,20,0.85)',
                backdropFilter: 'blur(4px)',
                borderRadius: 6,
                padding: '4px 8px',
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '0.06em',
                color: '#00E5FF',
              }}
            >
              <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#00E5FF', marginRight: 4 }} />
              真空涨落
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   SECTION 3 — Feynman Diagram Cards (3D tilt hover)
   ─═══════════════════════════════════════════════════════════════─ */
const feynmanCards = [
  {
    accent: '#00E5FF',
    image: '/feynman-self-energy.png',
    title: '电子自能',
    english: 'Electron Self-Energy',
    body: '电子在传播过程中发射并重新吸收一个虚光子。这个"自能"修正使得电子的质量和电荷在计算中表现为无穷大——这是重整化需要处理的核心发散之一。',
    tooltip: 'Σ(p) = −ie² ∫ d⁴k/(2π)⁴ γᵐᵘ...',
  },
  {
    accent: '#8B5CF6',
    image: '/vacuum-polarization-loop.png',
    title: '真空极化',
    english: 'Vacuum Polarization',
    body: '一个光子短暂地转化为一个电子-正电子对，然后重新湮灭为光子。这个"泡泡图"改变了光子传播的性质，相当于真空本身被电磁场"极化"了。这正是导致电荷随距离变化的核心机制。',
    tooltip: 'Πᵐᵛ(q) = −ie² ∫ d⁴k/(2π)⁴ Tr[γᵐᵘ...]',
  },
  {
    accent: '#FFB800',
    image: '/vertex-correction.png',
    title: '顶点修正',
    english: 'Vertex Correction',
    body: '在电子发射或吸收光子的瞬间，一个额外的虚光子可能在电子和光子之间交换。这个修正改变了电子与电磁场耦合的强度，是重整化的第三个主要来源。',
    tooltip: 'Γᵐᵘ(p,p\') = −ie² ∫ d⁴k/(2π)⁴ γᵛ...',
  },
]

function FeynmanCard({ card, index }: { card: typeof feynmanCards[0]; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [hovered, setHovered] = useState(false)
  const { ref, inView } = useSectionReveal()

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const el = cardRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width - 0.5
      const y = (e.clientY - rect.top) / rect.height - 0.5
      setTilt({ rx: -y * 10, ry: x * 10 })
    },
    []
  )

  const handleMouseLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 })
    setHovered(false)
  }, [])

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: 0.12 * index, ease: easeDramatic }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          background: 'linear-gradient(145deg, rgba(12,20,39,0.9) 0%, rgba(8,11,20,0.95) 100%)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 16,
          padding: 24,
          transform: `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 0.15s ease-out, border-color 0.4s cubic-bezier(0.4,0,0.2,1), box-shadow 0.4s cubic-bezier(0.4,0,0.2,1)',
          boxShadow: hovered ? `0 0 30px ${card.accent}10` : 'none',
          borderColor: hovered ? `${card.accent}26` : 'rgba(255,255,255,0.06)',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Top accent bar */}
        <div style={{ height: 3, background: card.accent, borderRadius: 2, margin: '-24px -24px 20px' }} />

        {/* Image */}
        <div
          style={{
            height: 200,
            background: 'rgba(255,255,255,0.02)',
            borderRadius: 12,
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <img
            src={card.image}
            alt={card.title}
            style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
          />
          {/* Hover glow overlay */}
          <AnimatePresence>
            {hovered && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 12,
                  boxShadow: `inset 0 0 40px ${card.accent}15`,
                  pointerEvents: 'none',
                }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Title */}
        <h3
          style={{
            fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: '-0.01em',
            color: '#E8F4FF',
            marginTop: 20,
          }}
        >
          {card.title}
        </h3>

        <p style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: 'rgba(138,155,179,0.4)', marginTop: 4 }}>
          {card.english}
        </p>

        <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: '#8A9BB3', marginTop: 12 }}>
          {card.body}
        </p>

        {/* Tooltip on hover */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute',
                bottom: 16,
                left: 16,
                right: 16,
                background: 'rgba(8,11,20,0.95)',
                border: `1px solid ${card.accent}30`,
                borderRadius: 8,
                padding: '10px 14px',
                fontFamily: '"JetBrains Mono", "Courier New", monospace',
                fontSize: '0.8125rem',
                fontWeight: 700,
                lineHeight: 1.3,
                letterSpacing: '0.02em',
                color: card.accent,
                zIndex: 10,
              }}
            >
              {card.tooltip}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

function FeynmanSection() {
  const { ref, inView } = useSectionReveal()

  return (
    <section
      id="feynman"
      ref={ref}
      style={{ background: '#0C1427', padding: '120px 20px' }}
    >
      <div className="mx-auto" style={{ maxWidth: 1200 }}>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: easeDramatic }}
          style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#8B5CF6' }}
        >
          02 · 费曼图
        </motion.p>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.1, ease: easeDramatic }}
          style={{
            fontSize: 'clamp(2rem, 4vw, 3.5rem)',
            fontWeight: 900,
            lineHeight: 1.1,
            letterSpacing: '-0.02em',
            color: '#E8F4FF',
            marginTop: 12,
          }}
        >
          用费曼图理解相互作用
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2, ease: easeDramatic }}
          style={{ fontSize: 'clamp(1rem, 1.2vw, 1.125rem)', lineHeight: 1.7, color: '#8A9BB3', maxWidth: 700, marginTop: 16 }}
        >
          费曼图是量子场论中描述粒子相互作用的视觉语言。每一条线、每一个顶点都对应着精确的数学表达式。以下是电荷重整化中三个最重要的费曼图。
        </motion.p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ marginTop: 56 }}>
          {feynmanCards.map((card, i) => (
            <FeynmanCard key={card.title} card={card} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   SECTION 4 — Vacuum Polarization Explained (4 steps)
   ─═══════════════════════════════════════════════════════════════─ */
const steps = [
  {
    icon: Zap,
    color: '#FFB800',
    title: '裸电子',
    body: "理论上的「纯」电子，没有任何虚粒子环绕。携带「裸电荷」 e₀。",
  },
  {
    icon: Atom,
    color: '#00E5FF',
    title: '虚粒子对的产生',
    body: '真空中借取能量，产生电子-正电子对。正电子被吸引到裸电子附近，电子被排斥到远处。',
  },
  {
    icon: Orbit,
    color: '#8B5CF6',
    title: '极化云形成',
    body: '无数虚粒子对排列成"屏蔽云"，外层以正电荷为主，形成一个削弱电场的效果。',
  },
  {
    icon: Eye,
    color: '#FF2D78',
    title: '有效电荷测量',
    body: '远处的观测者只能看到被屏蔽后的电荷 e(r) < e₀。越靠近，屏蔽越少，电荷越大。',
  },
]

function VacuumPolarizationSection() {
  const { ref, inView } = useSectionReveal()
  const [lineDrawn, setLineDrawn] = useState(false)

  useEffect(() => {
    if (inView) {
      const timer = setTimeout(() => setLineDrawn(true), 1200)
      return () => clearTimeout(timer)
    }
  }, [inView])

  return (
    <section
      id="vacuum"
      ref={ref}
      style={{
        background: '#080B14',
        padding: '120px 20px',
        position: 'relative',
      }}
    >
      {/* Radial glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 50%, rgba(139,92,246,0.04) 0%, transparent 60%)',
          pointerEvents: 'none',
        }}
      />

      <div className="relative z-10 mx-auto" style={{ maxWidth: 1200 }}>
        {/* Section header */}
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: easeDramatic }}
            style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#8B5CF6' }}
          >
            03 · 核心机制
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: easeDramatic }}
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.5rem)',
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: '#E8F4FF',
              marginTop: 12,
            }}
          >
            真空极化：电荷屏蔽的真相
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2, ease: easeDramatic }}
            style={{ fontSize: 'clamp(1rem, 1.2vw, 1.125rem)', lineHeight: 1.7, color: '#8A9BB3', marginTop: 12 }}
          >
            为什么电子的电荷会随距离改变？
          </motion.p>
        </div>

        {/* Steps */}
        <div className="relative mt-16">
          {/* Connecting SVG line (desktop) */}
          <svg
            className="hidden lg:block absolute top-[32px] left-0 w-full"
            style={{ height: 4, zIndex: 0 }}
            viewBox="0 0 1000 4"
            preserveAspectRatio="none"
          >
            <path
              d="M 0 2 Q 167 2 333 2 Q 500 2 667 2 Q 833 2 1000 2"
              fill="none"
              stroke="rgba(139,92,246,0.2)"
              strokeWidth={2}
              strokeDasharray={1000}
              strokeDashoffset={lineDrawn ? 0 : 1000}
              style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)' }}
            />
            {lineDrawn && (
              <circle r={4} fill="#8B5CF6">
                <animateMotion dur="3s" repeatCount="indefinite" path="M 0 2 Q 167 2 333 2 Q 500 2 667 2 Q 833 2 1000 2" />
              </circle>
            )}
          </svg>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
            {steps.map((step, i) => {
              const Icon = step.icon
              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 30 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.7, delay: 0.2 * i, ease: easeDramatic }}
                  className="flex flex-col items-center text-center"
                >
                  <div
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: '50%',
                      background: `${step.color}1A`,
                      border: `2px solid ${step.color}4D`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={28} color={step.color} />
                  </div>
                  <h4
                    style={{
                      fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                      fontWeight: 700,
                      lineHeight: 1.3,
                      letterSpacing: '-0.01em',
                      color: '#E8F4FF',
                      marginTop: 16,
                    }}
                  >
                    {step.title}
                  </h4>
                  <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: '#8A9BB3', marginTop: 12 }}>
                    {step.body}
                  </p>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Key Insight Box */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.8, ease: easeDramatic }}
          style={{
            background: 'rgba(139,92,246,0.05)',
            border: '1px solid rgba(139,92,246,0.15)',
            borderRadius: 16,
            padding: 32,
            marginTop: 64,
          }}
        >
          <h4
            style={{
              fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
              fontWeight: 700,
              lineHeight: 1.3,
              letterSpacing: '-0.01em',
              color: '#8B5CF6',
            }}
          >
            关键洞察
          </h4>
          <p style={{ fontSize: 'clamp(1rem, 1.2vw, 1.125rem)', lineHeight: 1.7, color: '#E8F4FF', marginTop: 12 }}>
            真空极化本质上是一个反馈循环：电子产生电磁场 → 电磁场激发虚粒子对 → 虚粒子对重新排列并产生新的电磁场 → 新电磁场反过来影响电子。重整化就是这个反馈循环的数学解。
          </p>
          <div className="text-center mt-5">
            <code
              style={{
                display: 'inline-block',
                fontFamily: '"JetBrains Mono", "Courier New", monospace',
                fontSize: '1.25rem',
                fontWeight: 700,
                lineHeight: 1.3,
                letterSpacing: '0.02em',
                color: '#00E5FF',
                background: 'rgba(0,0,0,0.3)',
                borderRadius: 8,
                padding: '12px 24px',
              }}
            >
              e²(μ) = e₀² / [1 − e₀²·Π(μ²)]
            </code>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   SECTION 5 — The Running Charge (Interactive Graph)
   ─═══════════════════════════════════════════════════════════════─ */
function RunningChargeSection() {
  const { ref, inView } = useSectionReveal()
  const containerRef = useRef<HTMLDivElement>(null)
  const [dragX, setDragX] = useState(0.3) // normalized 0-1
  const [isDragging, setIsDragging] = useState(false)

  // Use motion values for smooth performance
  const motionX = useMotionValue(0.3)

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    setIsDragging(true)
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    updateDragPosition(e.clientX)
  }, [])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return
    updateDragPosition(e.clientX)
  }, [isDragging])

  const handlePointerUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  const updateDragPosition = useCallback((clientX: number) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
    setDragX(x)
    motionX.set(x)
  }, [motionX])

  // Compute effective charge from position (log scale distance)
  const distance = Math.exp(Math.log(0.01) + (1 - dragX) * (Math.log(100) - Math.log(0.01)))
  const alphaEff = 1 / 137.036 * (1 + 0.02 * Math.log(100 / distance))
  const alphaDisplay = Math.min(alphaEff * 137.036, 2.0)

  return (
    <section
      id="running"
      ref={ref}
      style={{ background: '#0C1427', padding: '120px 20px' }}
    >
      <div className="mx-auto" style={{ maxWidth: 1200 }}>
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          {/* Left — Interactive Graph */}
          <motion.div
            className="flex-[3]"
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, ease: easeDramatic }}
          >
            <div
              ref={containerRef}
              style={{
                position: 'relative',
                borderRadius: 16,
                overflow: 'hidden',
                cursor: isDragging ? 'grabbing' : 'crosshair',
                userSelect: 'none',
              }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <img
                src="/charge-vs-distance-graph.png"
                alt="有效电荷随距离变化曲线"
                style={{ width: '100%', height: 'auto', display: 'block', pointerEvents: 'none' }}
              />

              {/* Draggable indicator line */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${dragX * 100}%`,
                  width: 2,
                  background: '#00E5FF',
                  transform: 'translateX(-50%)',
                  pointerEvents: 'none',
                  boxShadow: '0 0 12px rgba(0,229,255,0.5)',
                }}
              />

              {/* Handle at top */}
              <div
                style={{
                  position: 'absolute',
                  top: 8,
                  left: `${dragX * 100}%`,
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: '#00E5FF',
                  transform: 'translateX(-50%)',
                  boxShadow: '0 0 12px rgba(0,229,255,0.5)',
                  pointerEvents: 'none',
                }}
              />

              {/* Region annotations */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 40,
                  left: '8%',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  letterSpacing: '0.06em',
                  color: 'rgba(138,155,179,0.6)',
                  pointerEvents: 'none',
                }}
              >
                经典区域
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 40,
                  left: '42%',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  letterSpacing: '0.06em',
                  color: '#8B5CF6',
                  pointerEvents: 'none',
                }}
              >
                量子区域
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 40,
                  right: '8%',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  letterSpacing: '0.06em',
                  color: '#FF2D78',
                  pointerEvents: 'none',
                }}
              >
                渐近自由
              </div>
            </div>

            {/* Data readout */}
            <div
              className="data-panel mt-4 flex items-center justify-center gap-4"
              style={{ padding: '12px 16px' }}
            >
              <span style={{ fontFamily: '"JetBrains Mono", "Courier New", monospace', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.02em', color: '#00E5FF' }}>
                距离: {distance.toExponential(1)} rₑ
              </span>
              <span style={{ color: 'rgba(138,155,179,0.3)' }}>→</span>
              <span style={{ fontFamily: '"JetBrains Mono", "Courier New", monospace', fontSize: '0.8125rem', fontWeight: 700, letterSpacing: '0.02em', color: '#FFB800' }}>
                有效α: {alphaDisplay.toFixed(3)} / 137
              </span>
            </div>
          </motion.div>

          {/* Right — Text */}
          <div className="flex-1 flex flex-col justify-center">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, ease: easeDramatic }}
              style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#FFB800' }}
            >
              04 · 跑动耦合
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.1, ease: easeDramatic }}
              style={{
                fontSize: 'clamp(2rem, 4vw, 3.5rem)',
                fontWeight: 900,
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                color: '#E8F4FF',
                marginTop: 12,
              }}
            >
              电荷在"跑动"
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2, ease: easeDramatic }}
              style={{ fontSize: 'clamp(1rem, 1.2vw, 1.125rem)', lineHeight: 1.7, color: '#8A9BB3', marginTop: 20 }}
            >
              在量子场论中，耦合常数（比如电磁相互作用的精细结构常数 α）不是一个固定的数字——它随能量尺度"跑动"。在低能下（日常尺度），α ≈ 1/137.036。但当你使用更高能量的粒子加速器去探测电子时，你会发现 α 变大了。
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.3, ease: easeDramatic }}
              style={{ fontSize: '1rem', lineHeight: 1.7, color: 'rgba(138,155,179,0.8)', marginTop: 16 }}
            >
              这种"跑动"不是某种神秘的物理过程，而是我们测量方式的数学反映。当你用更高能量的探针去"看"电子时，你本质上是在更短的距离尺度上观测——这个更短的距离让你穿透了更多的虚粒子屏蔽，从而看到了更接近裸电荷的值。
            </motion.p>

            {/* Key numbers */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.4, ease: easeDramatic }}
              className="flex flex-col gap-3"
              style={{ marginTop: 32 }}
            >
              {[
                { text: '日常尺度: α ≈ 1/137.036', color: '#00E5FF' },
                { text: 'Z玻色子尺度: α ≈ 1/128', color: '#8B5CF6' },
                { text: '理论极限 (E→∞): α → ?', color: '#FFB800' },
              ].map((item) => (
                <div
                  key={item.text}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: 8,
                    padding: '10px 16px',
                    fontFamily: '"JetBrains Mono", "Courier New", monospace',
                    fontSize: '0.8125rem',
                    fontWeight: 700,
                    letterSpacing: '0.02em',
                    color: item.color,
                  }}
                >
                  {item.text}
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   SECTION 6 — Renormalization Group
   ─═══════════════════════════════════════════════════════════════─ */
const rgCards = [
  {
    icon: ArrowLeftRight,
    color: '#00E5FF',
    title: '尺度变换',
    body: '想象你有一张照片。你可以放大看细节，也可以缩小看整体。重整化群做的就是这种"缩放"操作——但针对的是物理理论中的相互作用强度。',
  },
  {
    icon: Target,
    color: '#8B5CF6',
    title: '不动点',
    body: '在重整化群的流动中，存在一些特殊的"不动点"——在这些点上，理论的参数不随尺度变化。这些不动点对应着普适的物理规律，如自由理论和临界现象。',
  },
  {
    icon: Globe,
    color: '#FFB800',
    title: '普适性',
    body: '重整化群最惊人的预言是"普适性"：许多完全不同的物理系统，在临界点附近会表现出完全相同的定量行为。这就是为什么磁铁相变和液体汽化可以用同一套数学描述。',
  },
]

function RenormalizationGroupSection() {
  const { ref, inView } = useSectionReveal()

  return (
    <section
      id="rg"
      ref={ref}
      style={{ background: '#080B14', padding: '120px 20px' }}
    >
      <div className="mx-auto" style={{ maxWidth: 1000 }}>
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: easeDramatic }}
            style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#FF2D78' }}
          >
            05 · 理论框架
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: easeDramatic }}
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.5rem)',
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: '#E8F4FF',
              marginTop: 12,
            }}
          >
            重整化群：理论的统一视角
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2, ease: easeDramatic }}
            style={{ fontSize: 'clamp(1rem, 1.2vw, 1.125rem)', lineHeight: 1.7, color: '#8A9BB3', maxWidth: 700, margin: '16px auto 0' }}
          >
            重整化群（Renormalization Group, RG）是一套强大的数学工具，它告诉我们物理规律如何随尺度变化。虽然它的数学很复杂，但核心思想却很直观。
          </motion.p>
        </div>

        {/* RG Flow Image */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.3, ease: easeDramatic }}
          style={{ marginTop: 48, borderRadius: 16, overflow: 'hidden' }}
        >
          <img
            src="/renormalization-group-flow.png"
            alt="重整化群流示意图"
            style={{ width: '100%', maxWidth: 800, margin: '0 auto', display: 'block' }}
          />
        </motion.div>

        {/* Explanation cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ marginTop: 48 }}>
          {rgCards.map((card, i) => {
            const Icon = card.icon
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.4 + 0.15 * i, ease: easeDramatic }}
                className="holo-card"
              >
                <Icon size={28} color={card.color} />
                <h4
                  style={{
                    fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                    fontWeight: 700,
                    lineHeight: 1.3,
                    letterSpacing: '-0.01em',
                    color: '#E8F4FF',
                    marginTop: 12,
                  }}
                >
                  {card.title}
                </h4>
                <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: '#8A9BB3', marginTop: 12 }}>
                  {card.body}
                </p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   SECTION 7 — Mathematical Sketch (5 equation cards)
   ─═══════════════════════════════════════════════════════════════─ */
const equations = [
  {
    eq: 'V(r) = −α(r) / r = −α₀ / [r · (1 + α₀·Π(r))]',
    explanation:
      '修正后的库仑势包含了一个与距离相关的耦合常数 α(r)。分母中的 (1 + α₀·Π(r)) 项就是真空极化的贡献——它使得势能比纯库仑势更"弱"（更负的程度减小）。',
  },
  {
    eq: 'dα/dlnμ = β(α) = (2α²/3π) + O(α³)',
    explanation:
      '这个简洁的方程描述了耦合常数如何随能量尺度 μ 变化。右边的 β 函数（贝塔函数）是理论的核心特征。对于QED，β(α) > 0，意味着耦合常数随能量增加而增大。',
  },
  {
    eq: 'α(μ) ≈ α(μ₀) / [1 − (2α(μ₀)/3π)·ln(μ/μ₀)]',
    explanation:
      '这是跑动耦合方程的一阶近似解。它清楚地显示了 α 的对数发散行为：当能量 μ 足够大时，分母趋于零，α 发散。这暗示了QED在高能下可能不再是完整的理论。',
  },
  {
    eq: 'e(μ) = Z₁⁻¹ · Z₂ · Z₃^(1/2) · e₀',
    explanation:
      '有效电荷 e(μ) 与裸电荷 e₀ 通过三个重整化常数 Z₁（顶点）、Z₂（电子波函数）、Z₃（光子波函数）联系起来。重整化的核心任务就是计算这些 Z 因子。',
  },
  {
    eq: 'Z₁ = Z₂',
    explanation:
      '这个看似简单的等式是电磁规范对称性的深刻结果。它保证了电荷重整化的自洽性——也意味着在QED中，电荷的跑动只取决于真空极化（Z₃），而不受顶点修正和波函数修正的额外影响。',
  },
]

function MathSection() {
  const { ref, inView } = useSectionReveal()

  return (
    <section
      id="math"
      ref={ref}
      style={{ background: '#0C1427', padding: '120px 20px' }}
    >
      <div className="mx-auto" style={{ maxWidth: 900 }}>
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: easeDramatic }}
            style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#00E5FF' }}
          >
            06 · 数学概览
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: easeDramatic }}
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.5rem)',
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: '#E8F4FF',
              marginTop: 12,
            }}
          >
            一窥数学结构
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2, ease: easeDramatic }}
            style={{ fontSize: '1rem', lineHeight: 1.7, color: 'rgba(138,155,179,0.5)', maxWidth: 600, margin: '12px auto 0' }}
          >
            以下内容包含数学公式，但我们为每一步都提供了直观的文字解释。不要被符号吓到——它们只是想法的缩写。
          </motion.p>
        </div>

        <div className="flex flex-col gap-6" style={{ marginTop: 56 }}>
          {equations.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.15 * i, ease: easeDramatic }}
              style={{
                background: 'rgba(8,11,20,0.5)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 12,
                padding: 24,
                transition: 'border-color 0.4s cubic-bezier(0.4,0,0.2,1), box-shadow 0.4s cubic-bezier(0.4,0,0.2,1)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(0,229,255,0.12)'
                e.currentTarget.style.boxShadow = '0 0 20px rgba(0,229,255,0.05)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <code
                style={{
                  display: 'block',
                  fontFamily: '"JetBrains Mono", "Courier New", monospace',
                  fontSize: '1.125rem',
                  fontWeight: 700,
                  lineHeight: 1.3,
                  letterSpacing: '0.02em',
                  color: '#00E5FF',
                  background: 'rgba(0,0,0,0.3)',
                  borderRadius: 8,
                  padding: '12px 16px',
                  overflowX: 'auto',
                }}
              >
                {item.eq}
              </code>
              <p style={{ fontSize: '1rem', lineHeight: 1.7, color: '#8A9BB3', marginTop: 12 }}>
                {item.explanation}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   SECTION 8 — FAQ Accordion (6 items)
   ─═══════════════════════════════════════════════════════════════─ */
const faqItems = [
  {
    q: '电荷重整化意味着电荷不是守恒的吗？',
    a: '不，电荷守恒定律仍然严格成立。重整化改变的是我们"测量"到的有效电荷值，而不是电荷本身的守恒。你可以把它想象成透过不同厚度的滤镜看同一个物体——物体本身没变，但你看到的亮度变了。',
  },
  {
    q: '裸电荷是真实存在的吗？',
    a: '裸电荷是一个理论概念，无法被直接测量。由于量子涨落无处不在，我们总是观测到被虚粒子云部分屏蔽的有效电荷。裸电荷就像"绝对零摩擦表面"——一个有用的理论极限，但现实中不存在。',
  },
  {
    q: '重整化只是数学技巧，还是有物理意义？',
    a: '重整化既有深刻的物理意义，也是必要的数学工具。物理上，它反映了自然界在不同尺度上呈现不同行为的事实。数学上，它提供了一套自洽的方法来处理量子场论中的发散。20世纪70年代，重整化群理论还催生了关于相变和临界现象的普适性理论，这完全超出了其原始的应用范围。',
  },
  {
    q: '所有物理理论都需要重整化吗？',
    a: '不是所有理论都有发散问题。如果一种理论的计算在所有能量尺度上都给出有限的结果，它就是"有限"理论，不需要重整化。一些超对称理论和弦理论被猜测可能属于这一类。但所有成功描述粒子物理实验的标准模型相互作用都需要重整化。',
  },
  {
    q: '重整化和重正化有什么区别？',
    a: '这两个词在中文里经常被混用，但指的是同一个概念：Renormalization。"重整化"是目前更通行的译法。它强调的是对理论中参数的"重新整理"和"归一化"，而不是"修正"或"规范化"。',
  },
  {
    q: '我能在这个网站上真正"学到"量子场论吗？',
    a: '这个网站的目标是让你建立对电荷重整化的直观理解——知道它是什么、为什么发生、如何在物理图像中想象它。但要真正"学会"量子场论，你需要系统地学习量子力学、狭义相对论、经典场论，然后才能攻读QFT教材。这个网站可以作为你学习旅程中的"第一站"或"路标"。',
  },
]

function FAQSection() {
  const { ref, inView } = useSectionReveal()
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section
      id="faq"
      ref={ref}
      style={{ background: '#080B14', padding: '120px 20px' }}
    >
      <div className="mx-auto" style={{ maxWidth: 800 }}>
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, ease: easeDramatic }}
            style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: 'rgba(138,155,179,0.5)' }}
          >
            07 · 常见问题
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1, ease: easeDramatic }}
            style={{
              fontSize: 'clamp(2rem, 4vw, 3.5rem)',
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              color: '#E8F4FF',
              marginTop: 12,
            }}
          >
            还有疑问？
          </motion.h2>
        </div>

        <div className="flex flex-col gap-2" style={{ marginTop: 48 }}>
          {faqItems.map((item, i) => {
            const isOpen = openIndex === i
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.1 * i, ease: easeDramatic }}
                style={{
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.04)',
                  borderRadius: 12,
                  overflow: 'hidden',
                }}
              >
                <button
                  className="w-full flex items-center justify-between gap-4 cursor-pointer bg-transparent border-none"
                  style={{ padding: '20px 24px' }}
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                >
                  <span style={{ fontSize: '1rem', fontWeight: 600, color: '#E8F4FF', textAlign: 'left' }}>
                    {item.q}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3, ease: easeSmooth }}
                    style={{ flexShrink: 0, color: '#8A9BB3' }}
                  >
                    <ChevronDown size={20} />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: easeSmooth }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div
                        style={{
                          padding: '0 24px 20px',
                          fontSize: '1rem',
                          lineHeight: 1.7,
                          color: 'rgba(138,155,179,0.75)',
                        }}
                      >
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ─═══════════════════════════════════════════════════════════════─
   MAIN PAGE COMPONENT
   ─═══════════════════════════════════════════════════════════════─ */
export default function ConceptsPage() {
  return (
    <Layout>
      <div style={{ opacity: 1, animation: 'fadeIn 0.6s ease' }}>
        <PageHeader />
        <WhatIsSection />
        <FeynmanSection />
        <VacuumPolarizationSection />
        <RunningChargeSection />
        <RenormalizationGroupSection />
        <MathSection />
        <FAQSection />
      </div>
    </Layout>
  )
}
