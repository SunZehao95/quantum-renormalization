import { useRef, useEffect, useState, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ChevronDown, Atom, Shield, Telescope, Zap, Eye, Orbit, TrendingUp } from 'lucide-react'
import Layout from '@/components/Layout'
import SimulationPreview from '@/components/SimulationPreview'

gsap.registerPlugin(ScrollTrigger)

/* Lazy load heavy 3D hero */
const HeroScene = lazy(() => import('@/components/HeroScene'))

/* ─────────── Loading Screen ─────────── */
function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0)
  const screenRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer)
          setTimeout(() => {
            if (screenRef.current) {
              gsap.to(screenRef.current, {
                opacity: 0,
                duration: 0.5,
                ease: 'power2.out',
                onComplete,
              })
            }
          }, 300)
          return 100
        }
        return prev + Math.random() * 15 + 5
      })
    }, 150)
    return () => clearInterval(timer)
  }, [onComplete])

  return (
    <div
      ref={screenRef}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ background: '#080B14' }}
    >
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 rounded-full border-2 border-electric-cyan/20" />
        <div
          className="absolute inset-0 rounded-full border-2 border-t-electric-cyan border-r-transparent border-b-transparent border-l-transparent"
          style={{ animation: 'spin 1.2s linear infinite' }}
        />
        <div className="absolute inset-2 rounded-full bg-core-gold/80" style={{ boxShadow: '0 0 20px rgba(255,184,0,0.5)' }} />
      </div>
      <p className="text-dim-white text-body-small mb-4">正在加载量子场...</p>
      <div className="w-48 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
        <div
          className="h-full rounded-full transition-all duration-150 ease-linear"
          style={{
            width: `${Math.min(progress, 100)}%`,
            background: 'linear-gradient(90deg, #00E5FF, #8B5CF6)',
          }}
        />
      </div>
    </div>
  )
}

/* ─────────── Scroll Indicator ─────────── */
function ScrollIndicator({ visible }: { visible: boolean }) {
  return (
    <div
      className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 transition-opacity duration-300"
      style={{ opacity: visible ? 1 : 0, zIndex: 2 }}
    >
      <span className="text-label" style={{ color: 'rgba(138, 155, 179, 0.5)' }}>
        向下滚动探索
      </span>
      <ChevronDown size={24} style={{ color: 'rgba(138, 155, 179, 0.4)' }} className="animate-chevron-bounce" />
    </div>
  )
}

/* ─────────── Rotating Particles Ring (CSS only) ─────────── */
const RotatingParticleRing = () => {
  const dots = Array.from({ length: 20 }, (_, i) => i)
  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ zIndex: 0 }}>
      <div className="relative animate-spin-slow" style={{ width: '300px', height: '300px' }}>
        {dots.map((i) => {
          const angle = (i / 20) * 360
          return (
            <div
              key={i}
              className="absolute rounded-full"
              style={{
                width: '4px',
                height: '4px',
                background: 'rgba(0, 229, 255, 0.2)',
                top: '50%',
                left: '50%',
                transform: `rotate(${angle}deg) translateY(-150px) translate(-50%, -50%)`,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}

/* ─────────── Home Page ─────────── */
export default function Home() {
  const [loaded, setLoaded] = useState(false)
  const scrollProgressRef = useRef(0)
  const heroRef = useRef<HTMLDivElement>(null)
  const heroContentRef = useRef<HTMLDivElement>(null)
  const [showScrollIndicator, setShowScrollIndicator] = useState(true)

  /* GSAP context */
  useGSAP(() => {
    if (!loaded) return

    /* ── Hero pin with scroll-driven animations ── */
    const heroTl = gsap.timeline({
      scrollTrigger: {
        trigger: heroRef.current,
        start: 'top top',
        end: '+=200%',
        pin: true,
        scrub: 1,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress
          setShowScrollIndicator(self.scroll() < 50)
        },
      },
    })

    /* Content fade out 0% → 30% */
    heroTl.fromTo(
      heroContentRef.current?.querySelectorAll('.hero-title') || [],
      { opacity: 1, y: 0 },
      { opacity: 0, y: -40, ease: 'power2.in' },
      0
    )
    heroTl.fromTo(
      heroContentRef.current?.querySelectorAll('.hero-sub') || [],
      { opacity: 1, y: 0 },
      { opacity: 0, y: -20, ease: 'power2.in' },
      0.05
    )

    /* ── Section Reveal Animations ── */
    const revealSections = gsap.utils.toArray<HTMLElement>('.reveal-section')
    revealSections.forEach((section) => {
      const els = section.querySelectorAll('.reveal-item')
      gsap.fromTo(
        els,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      )
    })

    /* ── Connecting Line Animation ── */
    const connectingLine = document.querySelector('.connecting-line')
    if (connectingLine) {
      gsap.fromTo(
        connectingLine,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1.5,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: connectingLine,
            start: 'top 80%',
          },
        }
      )
    }

    /* ── Hero entrance sequence ── */
    const entranceTl = gsap.timeline({ delay: 0.3 })
    entranceTl
      .fromTo('.hero-label', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' })
      .fromTo('.hero-title', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out' }, '-=0.3')
      .fromTo('.hero-subtitle', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.5')
      .fromTo('.hero-desc', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
      .fromTo('.hero-cta', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
      .fromTo('.hero-scroll', { opacity: 0 }, { opacity: 1, duration: 0.5 }, '-=0.2')

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill())
    }
  }, [loaded])

  return (
    <Layout>
      {/* Loading Screen */}
      {!loaded && <LoadingScreen onComplete={() => setLoaded(true)} />}

      {/* ═══════ Hero Section ═══════ */}
      <section
        ref={heroRef}
        className="relative w-full overflow-hidden"
        style={{ height: '100dvh', background: '#080B14' }}
      >
        {/* 3D Canvas */}
        {loaded && (
          <Suspense fallback={null}>
            <HeroScene scrollProgress={scrollProgressRef} />
          </Suspense>
        )}

        {/* Fallback bg image */}
        {!loaded && (
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: 'url(/hero-particle-field.jpg)', zIndex: 0 }}
          />
        )}

        {/* Content Overlay */}
        <div
          ref={heroContentRef}
          className="absolute inset-0 flex flex-col items-center justify-center text-center px-5"
          style={{ zIndex: 1 }}
        >
          <div style={{ maxWidth: '800px' }}>
            {/* Label */}
            <div
              className="hero-label inline-block hero-item"
              style={{
                padding: '6px 16px',
                borderRadius: '20px',
                background: 'rgba(0, 229, 255, 0.08)',
                border: '1px solid rgba(0, 229, 255, 0.15)',
                marginBottom: '24px',
                opacity: 0,
              }}
            >
              <span className="text-label text-electric-cyan">量子场论 · 三维可视化仿真</span>
            </div>

            {/* Title */}
            <h1
              className="hero-title text-hero-title text-star-white hero-item"
              style={{
                textShadow: '0 0 80px rgba(0, 229, 255, 0.15)',
                opacity: 0,
              }}
            >
              电荷重整化
            </h1>

            {/* Subtitle */}
            <p
              className="hero-subtitle text-subsection-title text-dim-white mt-4 hero-item"
              style={{ opacity: 0 }}
            >
              当观测的精度改变，电子的电荷也随之改变
            </p>

            {/* Description */}
            <p
              className="hero-desc text-body-large mx-auto mt-5 hero-item"
              style={{
                color: 'rgba(138, 155, 179, 0.8)',
                maxWidth: '560px',
                lineHeight: 1.8,
                opacity: 0,
              }}
            >
              在量子场论中，一个电子永远不是"裸"的——它被一层不断产生和湮灭的虚粒子云所包裹。这团云屏蔽了电子的真实电荷，使得我们在不同距离上测量到的电荷值各不相同。
            </p>

            {/* CTA Buttons */}
            <div
              className="hero-cta flex flex-col sm:flex-row items-center justify-center gap-4 mt-10 hero-item"
              style={{ opacity: 0 }}
            >
              <Link to="/simulation" className="btn-primary text-label" style={{ fontWeight: 700 }}>
                开始探索
              </Link>
              <button
                className="btn-secondary text-label"
                style={{ fontWeight: 700 }}
                onClick={() => {
                  const el = document.getElementById('what-is')
                  if (el) el.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                了解原理
              </button>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="hero-scroll" style={{ opacity: 0 }}>
          <ScrollIndicator visible={showScrollIndicator} />
        </div>
      </section>

      {/* ═══════ What is Renormalization ═══════ */}
      <section
        id="what-is"
        className="reveal-section relative w-full"
        style={{
          background: '#080B14',
          padding: '140px 0',
        }}
      >
        <div className="field-gradient-bg absolute inset-0 pointer-events-none opacity-50" />
        <div className="relative mx-auto px-5 lg:px-10" style={{ maxWidth: '1200px' }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            {/* Left - Image */}
            <div className="reveal-item relative">
              <img
                src="/virtual-particles-diagram.png"
                alt="虚粒子云示意图"
                className="w-full rounded-[20px]"
                style={{ boxShadow: '0 0 60px rgba(0, 229, 255, 0.08)' }}
              />
              <div
                className="absolute bottom-4 left-4 text-label text-electric-cyan"
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  background: 'rgba(8, 11, 20, 0.8)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(0, 229, 255, 0.15)',
                }}
              >
                虚粒子云示意图
              </div>
            </div>

            {/* Right - Text */}
            <div>
              <span className="reveal-item block text-label uppercase text-electric-cyan mb-4">
                概念引入
              </span>
              <h2 className="reveal-item text-section-title text-star-white mb-6">
                什么是电荷重整化？
              </h2>
              <p className="reveal-item text-body-large text-dim-white mt-6" style={{ lineHeight: 1.8 }}>
                在经典物理中，电子的电荷是一个固定的常数。但在量子场论中，电子周围的空间并非真空——而是充满了不断产生和湮灭的虚粒子对。这些虚粒子形成了一层"屏蔽云"，使得我们测量到的电荷（有效电荷）与电子的真实电荷（裸电荷）并不相同。
              </p>
              <p className="reveal-item text-body text-dim-white/70 mt-4" style={{ lineHeight: 1.7 }}>
                这就像透过一层毛玻璃观察一个光源——玻璃越厚，光源看起来越暗。在量子世界中，"观测距离"就相当于这层玻璃的厚度：距离越远，虚粒子云的屏蔽越强，测得的电荷越小；距离越近，越能穿透云层，测得的电荷越大。
              </p>
              <div
                className="reveal-item mt-6 text-body-large font-bold text-core-gold"
                style={{
                  padding: '16px 20px',
                  background: 'rgba(255, 184, 0, 0.06)',
                  borderLeft: '3px solid #FFB800',
                  borderRadius: '0 8px 8px 0',
                }}
              >
                电荷重整化，本质上就是量子世界中"测量行为影响测量结果"的数学描述。
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ How It Works ═══════ */}
      <section
        className="reveal-section relative w-full"
        style={{ background: '#0C1427', padding: '140px 0' }}
      >
        <div className="relative mx-auto px-5 lg:px-10" style={{ maxWidth: '1200px' }}>
          {/* Header */}
          <div className="text-center mb-16">
            <h2 className="reveal-item text-section-title text-star-white">
              它是如何运作的
            </h2>
            <p className="reveal-item text-body-large text-dim-white mt-3">
              三步理解电荷重整化的核心机制
            </p>
          </div>

          {/* Connecting Line (desktop) */}
          <div
            className="connecting-line hidden lg:block absolute left-0 right-0 h-[1px] origin-left"
            style={{
              top: 'calc(50% + 60px)',
              background: 'linear-gradient(90deg, transparent, #00E5FF, #8B5CF6, #FFB800, transparent)',
              opacity: 0.3,
            }}
          />

          {/* Three Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div
              className="reveal-item holo-card group cursor-default"
              style={{ transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }}
            >
              <span className="font-mono text-[48px] font-bold" style={{ color: '#00E5FF', opacity: 0.5 }}>
                01
              </span>
              <div className="mt-4 transition-all duration-400 group-hover:drop-shadow-[0_0_12px_rgba(0,229,255,0.5)]">
                <Atom size={48} color="#00E5FF" />
              </div>
              <h3 className="text-subsection-title text-star-white mt-5">虚粒子对的产生</h3>
              <p className="text-body-small text-dim-white mt-3" style={{ lineHeight: 1.7 }}>
                根据海森堡不确定性原理，真空中会短暂地借取能量，产生电子-正电子对。这些粒子对存在极短的时间（约10⁻²¹秒）后便湮灭，将能量归还给真空。
              </p>
              <span className="inline-block font-mono text-data-mono text-electric-cyan mt-4">
                存在时间 ~10⁻²¹s
              </span>
            </div>

            {/* Card 2 */}
            <div
              className="reveal-item holo-card group cursor-default"
              style={{ transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }}
            >
              <span className="font-mono text-[48px] font-bold" style={{ color: '#8B5CF6', opacity: 0.5 }}>
                02
              </span>
              <div className="mt-4 transition-all duration-400 group-hover:drop-shadow-[0_0_12px_rgba(139,92,246,0.5)]">
                <Shield size={48} color="#8B5CF6" />
              </div>
              <h3 className="text-subsection-title text-star-white mt-5">真空极化屏蔽</h3>
              <p className="text-body-small text-dim-white mt-3" style={{ lineHeight: 1.7 }}>
                虚粒子对中的正电子被吸引到电子的负电荷附近，而电子则被排斥到远处。这种分离产生了与原始电荷相反的极化效应，形成了一个"屏蔽层"，使得远处的观测者看到的是一个被削弱了的有效电荷。
              </p>
              <span className="inline-block font-mono text-data-mono mt-4" style={{ color: '#8B5CF6' }}>
                屏蔽因子 α ≈ 1/137
              </span>
            </div>

            {/* Card 3 */}
            <div
              className="reveal-item holo-card group cursor-default"
              style={{ transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }}
            >
              <span className="font-mono text-[48px] font-bold" style={{ color: '#FFB800', opacity: 0.5 }}>
                03
              </span>
              <div className="mt-4 transition-all duration-400 group-hover:drop-shadow-[0_0_12px_rgba(255,184,0,0.5)]">
                <Telescope size={48} color="#FFB800" />
              </div>
              <h3 className="text-subsection-title text-star-white mt-5">距离依赖的电荷</h3>
              <p className="text-body-small text-dim-white mt-3" style={{ lineHeight: 1.7 }}>
                当你使用更高能量的探针（相当于更短的距离尺度）来观测电子时，你能穿透更深的虚粒子云层，更接近电子的裸电荷。因此，在高能实验中测得的电子电荷比低能测量中的更大。
              </p>
              <span className="inline-block font-mono text-data-mono text-core-gold mt-4">
                电荷随能量"跑动"
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ Live Simulation Preview ═══════ */}
      <section
        className="reveal-section relative w-full"
        style={{ background: '#080B14', minHeight: '100dvh' }}
      >
        <div className="relative mx-auto grid grid-cols-1 lg:grid-cols-2" style={{ maxWidth: '1400px' }}>
          {/* Left - Text */}
          <div className="flex flex-col justify-center px-5 lg:px-12 py-20 lg:py-0">
            <span className="reveal-item text-label text-electric-cyan">交互式三维模拟</span>
            <h2 className="reveal-item text-section-title text-star-white mt-4">
              亲手探索电荷的奥秘
            </h2>
            <p className="reveal-item text-body-large text-dim-white mt-5" style={{ maxWidth: '480px', lineHeight: 1.8 }}>
              在我们的三维模拟器中，你可以调节观测距离和能量尺度，实时看到虚粒子云如何围绕电子形成，以及有效电荷如何随着你的"探针深度"而变化。亲眼见证重整化的过程。
            </p>

            {/* Feature List */}
            <div className="mt-8 flex flex-col gap-3">
              {[
                { color: '#00E5FF', text: '实时调节观测距离与能量' },
                { color: '#8B5CF6', text: '观察虚粒子对的产生与湮灭' },
                { color: '#FFB800', text: '测量不同尺度下的有效电荷' },
              ].map((item, i) => (
                <div key={i} className="reveal-item flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: item.color }} />
                  <span className="text-body text-star-white">{item.text}</span>
                </div>
              ))}
            </div>

            <div className="reveal-item mt-10">
              <Link
                to="/simulation"
                className="btn-primary inline-block"
                style={{ padding: '16px 36px', fontSize: '1.125rem' }}
              >
                进入模拟实验
              </Link>
            </div>
          </div>

          {/* Right - 3D Preview */}
          <div className="reveal-item relative h-[50vh] lg:h-[100dvh]">
            <div className="absolute inset-0 lg:p-8">
              <SimulationPreview />
            </div>
            {/* Overlay Badge */}
            <div
              className="absolute top-4 right-4 lg:top-12 lg:right-12 flex items-center gap-2"
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                background: 'rgba(8, 11, 20, 0.8)',
                backdropFilter: 'blur(8px)',
                zIndex: 2,
              }}
            >
              <div
                className="w-2 h-2 rounded-full animate-pulse-dot"
                style={{ background: '#00E5FF' }}
              />
              <span className="text-label text-dim-white">实时渲染</span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ Key Concepts Grid ═══════ */}
      <section
        className="reveal-section relative w-full"
        style={{ background: '#080B14', padding: '140px 0' }}
      >
        <div className="relative mx-auto px-5 lg:px-10" style={{ maxWidth: '1200px' }}>
          {/* Header */}
          <div className="text-center mb-14">
            <h2 className="reveal-item text-section-title text-star-white">
              核心概念一览
            </h2>
            <p className="reveal-item text-body-large text-dim-white mt-3">
              电荷重整化涉及的四个关键物理概念
            </p>
          </div>

          {/* 2x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginTop: '56px' }}>
            {/* Card 1: Bare Charge */}
            <div
              className="reveal-item holo-card group"
              style={{ borderTop: '3px solid #FFB800', minHeight: '280px' }}
            >
              <Zap size={32} color="#FFB800" className="mb-4 transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(255,184,0,0.5)]" />
              <h3 className="text-subsection-title text-star-white">裸电荷 Bare Charge</h3>
              <p className="text-body-small text-dim-white mt-3" style={{ lineHeight: 1.7 }}>
                电子在没有任何虚粒子屏蔽时的"真实"电荷值。这是一个理论概念——在现实中，由于量子涨落永远存在，裸电荷无法被直接测量。
              </p>
              <span className="inline-block font-mono text-data-mono text-core-gold mt-4">
                e₀ → 理论值
              </span>
            </div>

            {/* Card 2: Effective Charge */}
            <div
              className="reveal-item holo-card group"
              style={{ borderTop: '3px solid #00E5FF', minHeight: '280px' }}
            >
              <Eye size={32} color="#00E5FF" className="mb-4 transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(0,229,255,0.5)]" />
              <h3 className="text-subsection-title text-star-white">有效电荷 Effective Charge</h3>
              <p className="text-body-small text-dim-white mt-3" style={{ lineHeight: 1.7 }}>
                我们在实验中实际测量到的电荷值。它取决于观测的能量尺度（或等效地，距离尺度）。在低能下接近 α ≈ 1/137，在高能下会增大。
              </p>
              <span className="inline-block font-mono text-data-mono text-electric-cyan mt-4">
                e(r) → 随距离变化
              </span>
            </div>

            {/* Card 3: Vacuum Polarization */}
            <div
              className="reveal-item holo-card group"
              style={{ borderTop: '3px solid #8B5CF6', minHeight: '280px' }}
            >
              <Orbit size={32} color="#8B5CF6" className="mb-4 transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(139,92,246,0.5)]" />
              <h3 className="text-subsection-title text-star-white">真空极化 Vacuum Polarization</h3>
              <p className="text-body-small text-dim-white mt-3" style={{ lineHeight: 1.7 }}>
                虚粒子对在电磁场中分离并形成偶极排列的现象。这是导致电荷屏蔽的核心机制，也是费曼图中著名的"泡泡图"的来源。
              </p>
              <span className="inline-block font-mono text-data-mono mt-4" style={{ color: '#8B5CF6' }}>
                Π(q²) → 极化张量
              </span>
            </div>

            {/* Card 4: Running Coupling */}
            <div
              className="reveal-item holo-card group"
              style={{ borderTop: '3px solid #FF2D78', minHeight: '280px' }}
            >
              <TrendingUp size={32} color="#FF2D78" className="mb-4 transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(255,45,120,0.5)]" />
              <h3 className="text-subsection-title text-star-white">跑动耦合常数 Running Coupling</h3>
              <p className="text-body-small text-dim-white mt-3" style={{ lineHeight: 1.7 }}>
                耦合常数（如精细结构常数 α）随能量尺度变化的现象。在量子电动力学中，α 随能量增加而缓慢增大——电荷在高能下"跑动"得更快。
              </p>
              <span className="inline-block font-mono text-data-mono text-nebula-pink mt-4">
                α(E) → 跑动函数
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════ Call to Action ═══════ */}
      <section
        className="reveal-section relative w-full flex flex-col items-center justify-center text-center"
        style={{
          minHeight: '80vh',
          background: 'radial-gradient(ellipse at center, rgba(0,229,255,0.06) 0%, transparent 60%), #080B14',
        }}
      >
        {/* Rotating particle ring */}
        <RotatingParticleRing />

        <div className="relative px-5" style={{ zIndex: 1 }}>
          <h2
            className="reveal-item text-star-white"
            style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1 }}
          >
            准备好深入量子世界了吗？
          </h2>
          <p className="reveal-item text-body-large text-dim-white mt-4 mx-auto" style={{ maxWidth: '520px' }}>
            进入三维模拟器，亲手调节参数，观察电荷重整化的实时过程
          </p>
          <div className="reveal-item flex flex-col sm:flex-row items-center justify-center gap-4 mt-10">
            <Link
              to="/simulation"
              className="btn-energy"
              style={{ padding: '16px 36px', fontSize: '1.125rem' }}
            >
              启动三维模拟
            </Link>
            <Link
              to="/concepts"
              className="btn-secondary"
              style={{ padding: '16px 36px', fontSize: '1.125rem' }}
            >
              学习更多理论
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  )
}
