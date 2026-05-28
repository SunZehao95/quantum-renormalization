import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Palette, Merge, Sparkles, ExternalLink } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Layout from '@/components/Layout'

gsap.registerPlugin(ScrollTrigger)

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const timelineEvents = [
  {
    year: '1928',
    title: '狄拉克方程',
    body: '保罗·狄拉克提出了描述电子的相对论性波动方程。这个方程自然预言了反物质的存在（正电子），为后来虚粒子对的产生奠定了理论基础。',
    accent: '#00E5FF',
  },
  {
    year: '1930',
    title: '狄拉克空穴理论',
    body: '狄拉克将负能量态解释为"充满电子的无限深海"中的空穴——这就是正电子。这个图像虽然后来被量子场论取代，但它是理解真空非平庸性的第一步。',
    accent: '#00E5FF',
  },
  {
    year: '1934',
    title: '量子场论的发散危机',
    body: '恩里科·费米、沃纳·海森堡等人在尝试计算电子自能时发现所有高阶修正都给出无穷大结果。量子场论陷入了长达近二十年的"危机期"，被许多物理学家认为是不自洽的理论。',
    accent: '#FF2D78',
    special: 'crisis' as const,
  },
  {
    year: '1947',
    title: '兰姆位移的实验发现',
    body: '威利斯·兰姆和罗伯特·雷瑟福德精确测量了氢原子2S₁/₂和2P₁/₂能级的微小差异（约1058 MHz）。这个"Lamb位移"无法用当时的理论解释，直接催生了重整化理论的诞生。',
    accent: '#FFB800',
    special: 'breakthrough' as const,
  },
  {
    year: '1947–48',
    title: '重整化理论的诞生',
    body: '朱利安·施温格、理查德·费曼和朝永振一郎独立发展了处理量子电动力学中发散的方法。他们引入了"重整化"程序，成功用有限的可观测参数替代了无穷大的裸参数，并精确预言了兰姆位移和电子反常磁矩。',
    accent: '#FFB800',
    special: 'pivotal' as const,
  },
  {
    year: '1949',
    title: '戴森的统一框架',
    body: '弗里曼·戴森证明了施温格、费曼和朝永的理论在数学上是等价的，并建立了系统的重整化理论框架。他的论文《S矩阵的辐射修正》为整个领域奠定了基础。',
    accent: '#8B5CF6',
  },
  {
    year: '1971',
    title: '非阿贝尔规范场的可重整化',
    body: '赫拉德·特·胡夫特证明了包含非阿贝尔规范对称性的理论（如弱电统一理论和量子色动力学）也是可以重整化的。这一突破使得标准模型的建立成为可能，他因此在1999年获得诺贝尔物理学奖。',
    accent: '#8B5CF6',
  },
  {
    year: '1974',
    title: 'QCD的渐进自由',
    body: '大卫·格罗斯、弗兰克·维尔切克和休·波利策发现量子色动力学具有"渐进自由"性质——夸克之间的强相互作用在高能下变弱。这与QED的跑动方向相反，是重整化群理论最美丽的预言之一。',
    accent: '#00E5FF',
  },
]

const scientists = [
  {
    name: '理查德·费曼',
    nameEn: 'Richard Feynman (1918–1988)',
    award: '1965年诺贝尔物理学奖',
    image: '/feynman-portrait.jpg',
    bio: '费曼以他直观的路径积分形式和著名的费曼图彻底改变了量子场论。他的图形化方法让复杂的粒子相互作用变得可视化，至今仍是每一位粒子物理学家的必备工具。',
    tags: ['费曼图', '路径积分', 'QED'],
    tagColor: '#00E5FF',
  },
  {
    name: '朱利安·施温格',
    nameEn: 'Julian Schwinger (1918–1994)',
    award: '1965年诺贝尔物理学奖',
    image: '/schwinger-portrait.jpg',
    bio: '施温格以他极其严谨的数学方法发展了QED的重整化方案。他的工作基于系统的微扰论展开，虽然计算上比费曼的方法复杂，但在数学上更为严格。他还预言了多个奇异量子现象。',
    tags: ['重整化', '源理论', '量子场论'],
    tagColor: '#8B5CF6',
  },
  {
    name: '赫拉德·特·胡夫特',
    nameEn: "Gerard 't Hooft (1946– )",
    award: '1999年诺贝尔物理学奖',
    image: '/t-hooft-portrait.jpg',
    bio: '特·胡夫特在年仅25岁时就证明了非阿贝尔规范理论（包括弱电统一理论和QCD）是可以重整化的。这一突破为整个标准模型的建立扫清了关键障碍，是20世纪理论物理最伟大的成就之一。',
    tags: ['规范场论', '标准模型', '全息原理'],
    tagColor: '#FFB800',
  },
  {
    name: '肯尼斯·威尔逊',
    nameEn: 'Kenneth Wilson (1936–2013)',
    award: '1982年诺贝尔物理学奖',
    image: '/wilson-portrait.jpg',
    bio: '威尔逊将重整化群的概念发展成了一个强大的理论工具，并应用于相变和临界现象的研究。他发展的格点场论方法开创了用数值计算研究量子场论的新纪元，影响深远。',
    tags: ['重整化群', '临界现象', '格点QCD'],
    tagColor: '#FF2D78',
  },
]

const beyondQED = [
  {
    title: '量子色动力学 QCD',
    tagline: '强相互作用的理论',
    body: '描述夸克和胶子之间强相互作用的理论。QCD具有一个惊人的性质——渐进自由：耦合常数在高能下变弱。这意味着夸克在极短距离上几乎是自由粒子，但在长距离上被"禁闭"在强子内部。',
    fact: '跑动方向: αₛ 随能量 ↘',
    accent: '#FF2D78',
    icon: Palette,
  },
  {
    title: '弱电统一理论 Electroweak',
    tagline: '电磁力与弱力的统一',
    body: '谢尔登·格拉肖、阿卜杜斯·萨拉姆和史蒂文·温伯格将电磁相互作用和弱相互作用统一为单一的"弱电"理论。这个理论预言了W和Z玻色子的存在，它们的质量正是通过希格斯机制（另一种形式的"真空极化"）产生的。',
    fact: '对称性自发破缺 → W/Z 质量',
    accent: '#8B5CF6',
    icon: Merge,
  },
  {
    title: '量子引力 Quantum Gravity',
    tagline: '仍未解决的终极问题',
    body: '将引力纳入量子场论的框架是人类物理学最大的未解难题。广义相对论中的引力耦合常数（牛顿常数G）具有负质量量纲，导致理论在紫外区不可重整化。弦理论和圈量子引力是当前最有希望的候选方案。',
    fact: '引力: 不可重整化（目前）',
    accent: '#00E5FF',
    icon: Sparkles,
  },
]

const evidence = [
  {
    title: '电子反常磁矩 (g-2)',
    body: '电子的自旋磁矩与经典值之间存在微小偏差（"反常"），这个偏差完全由虚粒子的量子修正贡献。QED理论通过五圈费曼图的计算，给出了与实验吻合到12位有效数字的结果——这是人类历史上最精确的理论预言。',
    highlight: '误差仅约 4×10⁻¹³',
    highlightColor: '#FFB800',
    data: [
      { value: '0.00115965218059', label: '电子 g-2 因子（实验值）', color: '#00E5FF' },
      { value: '0.00115965218078', label: '理论预测值（QED 5圈）', color: '#FFB800' },
    ],
    match: '吻合度: 12位有效数字',
    matchColor: '#00E5FF',
  },
  {
    title: '兰姆位移',
    body: '根据狄拉克方程，氢原子的2S₁/₂和2P₁/₂能级应该是简并的。但兰姆的实验发现它们之间存在微小差异——这个差异完全由虚光子的辐射修正造成，是重整化理论的第一个实验验证。',
    highlight: '1947年发现，直接催生了重整化理论',
    highlightColor: '#8B5CF6',
    data: [
      { value: '1057.833 MHz', label: '2S₁/₂ − 2P₁/₂ 能级差（实验）', color: '#00E5FF' },
      { value: '1057.818 MHz', label: 'QED理论预测', color: '#FFB800' },
    ],
    match: '误差: 0.015 MHz (0.001%)',
    matchColor: '#FF2D78',
  },
  {
    title: '加速器中的跑动耦合',
    body: '在CERN的大型电子-正电子对撞机（LEP）上，物理学家在91 GeV的能量（Z玻色子质量附近）精确测量了有效耦合常数。测得的 α⁻¹ ≈ 128 明显小于低能值 137，完美验证了跑动耦合的预言。',
    highlight: '跨越12个数量级的能量，QED始终成立',
    highlightColor: '#00E5FF',
    dataText: [
      { text: 'LEP (CERN): E = 91 GeV', color: '#00E5FF' },
      { text: 'α⁻¹ = 128.0 ± 0.5', color: '#00E5FF' },
      { text: '低能极限: E → 0', color: '#FFB800' },
      { text: 'α⁻¹ = 137.036', color: '#FFB800' },
    ],
  },
]

const books = [
  {
    index: '01',
    indexColor: '#00E5FF',
    title: 'QED: 光与物质的奇妙理论',
    original: 'QED: The Strange Theory of Light and Matter',
    author: '理查德·费曼 著',
    note: '★ 最适合普通人的QED入门书，几乎不用数学',
    link: 'https://book.douban.com/subject/1487153/',
  },
  {
    index: '02',
    indexColor: '#8B5CF6',
    title: '量子场论导论',
    original: 'An Introduction to Quantum Field Theory',
    author: 'Michael Peskin & Daniel Schroeder 著',
    note: '研究生标准教材，内容全面',
    link: 'https://book.douban.com/subject/1486061/',
  },
  {
    index: '03',
    indexColor: '#FFB800',
    title: '量子场论简明版',
    original: 'Quantum Field Theory in a Nutshell',
    author: 'A. Zee 著',
    note: '以直觉和物理图像为导向的优秀教材',
    link: 'https://book.douban.com/subject/1768460/',
  },
  {
    index: '04',
    indexColor: '#FF2D78',
    title: '场的量子理论',
    original: 'The Quantum Theory of Fields (Vol. 1-3)',
    author: 'Steven Weinberg 著',
    note: '三卷本巨著，从第一性原理出发',
    link: 'https://book.douban.com/subject/1486817/',
  },
]

const onlineResources = [
  {
    title: 'arXiv 预印本服务器',
    desc: "免费阅读最前沿的物理学论文。搜索关键词: 'renormalization', 'QED', 'running coupling'",
    link: 'https://arxiv.org',
  },
  {
    title: 'MIT 电磁学公开课',
    desc: '经典的电磁学课程，为理解QED打下坚实基础。Lewin教授是传奇的物理教育者。',
    link: 'https://ocw.mit.edu/courses/physics/',
  },
  {
    title: '3Blue1Brown 数学动画',
    desc: '虽然不是专门的物理频道，但其关于微分方程和线性代数的可视化是理解场论数学的绝佳铺垫。',
    link: 'https://www.youtube.com/@3blue1brown',
  },
]

const conceptTags = [
  { label: '虚粒子 (Virtual Particles)', href: '/concepts#vacuum' },
  { label: '精细结构常数 (Fine-Structure Constant)', href: '/concepts#running' },
  { label: '费曼图 (Feynman Diagrams)', href: '/concepts#feynman' },
  { label: '重整化群 (Renormalization Group)', href: '/concepts#rg' },
  { label: '量子电动力学 (QED)', href: 'https://zh.wikipedia.org/wiki/量子电动力学' },
  { label: '渐进自由 (Asymptotic Freedom)', href: 'https://zh.wikipedia.org/wiki/渐近自由' },
  { label: '希格斯机制 (Higgs Mechanism)', href: 'https://zh.wikipedia.org/wiki/希格斯机制' },
  { label: '弦理论 (String Theory)', href: 'https://zh.wikipedia.org/wiki/弦理論' },
]

const navTabs = [
  { label: '历史时间线', href: '#timeline' },
  { label: '关键科学家', href: '#scientists' },
  { label: '超越QED', href: '#beyond' },
  { label: '实验证据', href: '#experiments' },
  { label: '延伸阅读', href: '#resources' },
]

/* ------------------------------------------------------------------ */
/*  Animation variants                                                 */
/* ------------------------------------------------------------------ */

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  }),
}

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
}

const staggerItem = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
}

/* ------------------------------------------------------------------ */
/*  Section wrapper (Framer Motion reveal)                             */
/* ------------------------------------------------------------------ */

function SectionReveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={fadeUp}
      custom={delay}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/*  Timeline Section — GSAP horizontal scroll (isolated)               */
/* ------------------------------------------------------------------ */

function TimelineSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const yearLabelRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useGSAP(() => {
    if (isMobile || !sectionRef.current || !trackRef.current) return

    const track = trackRef.current
    const totalWidth = track.scrollWidth
    const viewportWidth = window.innerWidth
    const distance = totalWidth - viewportWidth

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sectionRef.current,
        start: 'top top',
        end: `+=${distance * 1.5}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        onUpdate: (self) => {
          if (progressRef.current) {
            progressRef.current.style.width = `${self.progress * 100}%`
          }
          const idx = Math.min(
            Math.floor(self.progress * timelineEvents.length),
            timelineEvents.length - 1
          )
          if (yearLabelRef.current) {
            yearLabelRef.current.textContent = timelineEvents[idx].year
          }
        },
      },
    })

    tl.to(track, {
      x: -distance,
      ease: 'none',
    })

    return () => {
      tl.kill()
    }
  }, { scope: sectionRef, dependencies: [isMobile] })

  /* Mobile vertical timeline */
  if (isMobile) {
    return (
      <section
        id="timeline"
        className="relative"
        style={{
          background: '#080B14',
          padding: '80px 0',
        }}
      >
        {/* Background image */}
        <div
          className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage: 'url(/qft-timeline-bg.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative mx-auto px-5" style={{ maxWidth: '1200px' }}>
          <SectionReveal>
            <p className="text-label mb-3" style={{ color: '#FFB800', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em' }}>
              里程碑
            </p>
            <h2
              className="text-section-title text-star-white"
              style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em' }}
            >
              量子场论的历史
            </h2>
          </SectionReveal>

          <div className="relative mt-12 pl-6">
            {/* Vertical line */}
            <div
              className="absolute left-0 top-0 bottom-0 w-[2px]"
              style={{
                background: 'linear-gradient(180deg, #00E5FF, #8B5CF6, #FFB800)',
              }}
            />
            {timelineEvents.map((ev, i) => (
              <motion.div
                key={ev.year}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                className="relative mb-8"
              >
                {/* Year dot */}
                <div
                  className="absolute left-[-29px] top-2 w-3 h-3 rounded-full"
                  style={{ background: ev.accent, boxShadow: `0 0 8px ${ev.accent}66` }}
                />
                <div
                  className="rounded-2xl p-5"
                  style={{
                    background: 'linear-gradient(145deg, rgba(12,20,39,0.9) 0%, rgba(8,11,20,0.95) 100%)',
                    border: `1px solid ${ev.special === 'crisis' ? 'rgba(255,45,120,0.2)' : ev.special === 'breakthrough' ? 'rgba(255,184,0,0.2)' : 'rgba(255,255,255,0.06)'}`,
                    borderLeft: `4px solid ${ev.accent}`,
                    transform: ev.special === 'pivotal' ? 'scale(1.02)' : undefined,
                  }}
                >
                  <span style={{ fontFamily: '"JetBrains Mono", "Courier New", monospace', fontSize: '1.75rem', fontWeight: 700, color: ev.accent }}>
                    {ev.year}
                  </span>
                  <h3 className="mt-2" style={{ fontSize: 'clamp(1.25rem, 2vw, 1.75rem)', fontWeight: 700, color: '#E8F4FF', lineHeight: 1.3, letterSpacing: '-0.01em' }}>
                    {ev.title}
                  </h3>
                  <p className="mt-2" style={{ fontSize: '0.875rem', color: '#8A9BB3', lineHeight: 1.6 }}>
                    {ev.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  /* Desktop horizontal timeline */
  return (
    <section
      id="timeline"
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{
        background: '#080B14',
        height: '100vh',
      }}
    >
      {/* Background image */}
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage: 'url(/qft-timeline-bg.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Large year watermark */}
      <div
        ref={yearLabelRef}
        className="absolute top-8 left-8 pointer-events-none select-none"
        style={{
          fontFamily: '"JetBrains Mono", "Courier New", monospace',
          fontSize: 'clamp(4rem, 10vw, 8rem)',
          fontWeight: 700,
          color: 'rgba(232,244,255,0.05)',
          lineHeight: 1,
        }}
      >
        1928
      </div>

      {/* Section header */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 text-center z-10">
        <p className="text-label mb-2" style={{ color: '#FFB800', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em' }}>
          里程碑
        </p>
        <h2
          className="text-star-white"
          style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em' }}
        >
          量子场论的历史
        </h2>
      </div>

      {/* Horizontal scroll track */}
      <div
        ref={trackRef}
        className="flex items-center gap-8 absolute top-1/2 -translate-y-1/2 left-0 px-[20vw]"
        style={{ willChange: 'transform' }}
      >
        {timelineEvents.map((ev) => (
          <div
            key={ev.year}
            className="shrink-0"
            style={{
              width: '440px',
              background: 'linear-gradient(145deg, rgba(12,20,39,0.9) 0%, rgba(8,11,20,0.95) 100%)',
              border: `1px solid ${ev.special === 'crisis' ? 'rgba(255,45,120,0.2)' : ev.special === 'breakthrough' ? 'rgba(255,184,0,0.2)' : 'rgba(255,255,255,0.06)'}`,
              borderRadius: '16px',
              padding: '28px',
              borderLeft: `4px solid ${ev.accent}`,
              transform: ev.special === 'pivotal' ? 'scale(1.02)' : undefined,
              boxShadow: ev.special === 'breakthrough'
                ? '0 0 20px rgba(255,184,0,0.08)'
                : ev.special === 'pivotal'
                  ? '0 0 30px rgba(255,184,0,0.12)'
                  : 'none',
            }}
          >
            <span
              style={{
                fontFamily: '"JetBrains Mono", "Courier New", monospace',
                fontSize: '2.5rem',
                fontWeight: 700,
                color: ev.accent,
                display: 'block',
              }}
            >
              {ev.year}
            </span>
            <h3
              style={{
                fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                fontWeight: 700,
                color: '#E8F4FF',
                lineHeight: 1.3,
                letterSpacing: '-0.01em',
                marginTop: '8px',
              }}
            >
              {ev.title}
            </h3>
            <p
              style={{
                fontSize: '0.875rem',
                color: '#8A9BB3',
                lineHeight: 1.6,
                marginTop: '12px',
              }}
            >
              {ev.body}
            </p>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div
        className="absolute left-0 right-0"
        style={{ bottom: '40px', height: '2px', background: 'rgba(255,255,255,0.06)' }}
      >
        <div
          ref={progressRef}
          className="h-full energy-gradient-bg"
          style={{ width: '0%' }}
        />
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  Main Explore Page                                                  */
/* ------------------------------------------------------------------ */

export default function ExplorePage() {
  const [activeTab, setActiveTab] = useState(0)
  const [tabsSticky, setTabsSticky] = useState(false)
  const tabsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      if (tabsRef.current) {
        const rect = tabsRef.current.getBoundingClientRect()
        setTabsSticky(rect.top <= 72)
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <Layout>
      {/* ============================================================ */}
      {/* PAGE HEADER                                                  */}
      {/* ============================================================ */}
      <section
        className="relative flex flex-col items-center justify-center text-center overflow-hidden"
        style={{
          minHeight: '45vh',
          paddingTop: '72px',
          background: 'linear-gradient(180deg, #080B14 0%, #0C1427 50%, #080B14 100%)',
          backgroundSize: '200% 200%',
        }}
      >
        <div className="mx-auto px-5" style={{ maxWidth: '800px' }}>
          {/* Breadcrumb */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            style={{ fontSize: '0.875rem', color: 'rgba(138,155,179,0.5)' }}
          >
            <Link to="/" className="no-underline transition-colors duration-300 hover:text-star-white" style={{ color: 'rgba(138,155,179,0.5)' }}>
              首页
            </Link>
            {' / '}
            <span>深度探索</span>
          </motion.p>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
            className="text-star-white"
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              marginTop: '16px',
            }}
          >
            深度探索
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
            style={{
              fontSize: 'clamp(1rem, 1.2vw, 1.125rem)',
              color: '#8A9BB3',
              lineHeight: 1.7,
              maxWidth: '600px',
              margin: '16px auto 0',
            }}
          >
            量子场论的历史、先驱者与前沿——电荷重整化只是冰山一角
          </motion.p>
        </div>

        {/* Sticky Nav Tabs */}
        <div
          ref={tabsRef}
          className="w-full mt-12"
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div
            className="mx-auto px-5 flex gap-2 overflow-x-auto justify-center"
            style={{
              maxWidth: '1200px',
              padding: '12px 0',
              backdropFilter: tabsSticky ? 'blur(16px)' : 'none',
              WebkitBackdropFilter: tabsSticky ? 'blur(16px)' : 'none',
              background: tabsSticky ? 'rgba(8,11,20,0.8)' : 'transparent',
            }}
          >
            {navTabs.map((tab, i) => (
              <a
                key={tab.href}
                href={tab.href}
                onClick={() => setActiveTab(i)}
                className="shrink-0 transition-all duration-300"
                style={{
                  padding: '8px 16px',
                  borderRadius: '20px',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  letterSpacing: '0.02em',
                  color: activeTab === i ? '#080B14' : '#8A9BB3',
                  background: activeTab === i ? '#FFB800' : 'rgba(255,255,255,0.04)',
                  border: activeTab === i ? 'none' : '1px solid rgba(255,255,255,0.08)',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* TIMELINE SECTION                                             */}
      {/* ============================================================ */}
      <TimelineSection />

      {/* ============================================================ */}
      {/* KEY SCIENTISTS                                               */}
      {/* ============================================================ */}
      <section
        id="scientists"
        style={{
          background: '#0C1427',
          padding: '120px 0',
        }}
      >
        <div className="mx-auto px-5" style={{ maxWidth: '1200px' }}>
          {/* Section header */}
          <div className="text-center">
            <SectionReveal>
              <p className="text-label mb-3" style={{ color: '#FFB800', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em' }}>
                先驱者们
              </p>
            </SectionReveal>
            <SectionReveal delay={0.05}>
              <h2
                className="text-star-white"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em' }}
              >
                改变我们对自然理解的人
              </h2>
            </SectionReveal>
            <SectionReveal delay={0.1}>
              <p
                style={{
                  fontSize: 'clamp(1rem, 1.2vw, 1.125rem)',
                  color: '#8A9BB3',
                  lineHeight: 1.7,
                  maxWidth: '700px',
                  margin: '12px auto 0',
                }}
              >
                这些物理学家以他们的智慧和坚持，将量子场论从"发散的噩梦"变成了人类历史上最成功的科学理论
              </p>
            </SectionReveal>
          </div>

          {/* Scientist cards grid */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-14"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            {scientists.map((s) => (
              <motion.div
                key={s.name}
                variants={staggerItem}
                className="group overflow-hidden"
                style={{
                  background: 'linear-gradient(145deg, rgba(12,20,39,0.9) 0%, rgba(8,11,20,0.95) 100%)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '16px',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
                whileHover={{ y: -4, borderColor: 'rgba(0,229,255,0.15)', boxShadow: '0 0 30px rgba(0,229,255,0.05)' }}
              >
                {/* Portrait */}
                <div className="overflow-hidden" style={{ height: '280px', borderRadius: '16px 16px 0 0' }}>
                  <img
                    src={s.image}
                    alt={s.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    style={{
                      filter: s.name.includes('费曼')
                        ? 'sepia(0.2) saturate(1.2) hue-rotate(170deg) brightness(0.85)'
                        : s.name.includes('施温格')
                          ? 'sepia(0.3) saturate(1.1) hue-rotate(240deg) brightness(0.85)'
                          : s.name.includes('胡夫特')
                            ? 'sepia(0.4) saturate(1.2) hue-rotate(10deg) brightness(0.85)'
                            : 'sepia(0.2) saturate(1.3) hue-rotate(300deg) brightness(0.85)',
                    }}
                    loading="lazy"
                  />
                </div>

                {/* Content */}
                <div style={{ padding: '24px' }}>
                  <h3 style={{ fontSize: 'clamp(1.25rem, 2vw, 1.75rem)', fontWeight: 700, color: '#E8F4FF', lineHeight: 1.3, letterSpacing: '-0.01em' }}>
                    {s.name}
                  </h3>
                  <p style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: 'rgba(138,155,179,0.4)', marginTop: '4px' }}>
                    {s.nameEn}
                  </p>
                  <p style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#FFB800', marginTop: '4px' }}>
                    {s.award}
                  </p>
                  <p style={{ fontSize: '0.875rem', color: '#8A9BB3', lineHeight: 1.7, marginTop: '12px' }}>
                    {s.bio}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {s.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          background: `${s.tagColor}14`,
                          color: s.tagColor,
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          padding: '4px 10px',
                          borderRadius: '12px',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* BEYOND QED                                                   */}
      {/* ============================================================ */}
      <section
        id="beyond"
        style={{
          background: '#080B14',
          padding: '120px 0',
        }}
      >
        <div className="mx-auto px-5" style={{ maxWidth: '1200px' }}>
          <div className="text-center">
            <SectionReveal>
              <p className="text-label mb-3" style={{ color: '#8B5CF6', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em' }}>
                理论前沿
              </p>
            </SectionReveal>
            <SectionReveal delay={0.05}>
              <h2
                className="text-star-white"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em' }}
              >
                超越量子电动力学
              </h2>
            </SectionReveal>
            <SectionReveal delay={0.1}>
              <p
                style={{
                  fontSize: 'clamp(1rem, 1.2vw, 1.125rem)',
                  color: '#8A9BB3',
                  lineHeight: 1.7,
                  maxWidth: '700px',
                  margin: '16px auto 0',
                }}
              >
                电荷重整化是QED的核心特征，但类似的"跑动"现象出现在所有量子场论中。每一种相互作用都有其独特的跑动行为。
              </p>
            </SectionReveal>
          </div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-14"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            {beyondQED.map((item) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.title}
                  variants={staggerItem}
                  className="transition-all duration-400"
                  style={{
                    background: 'linear-gradient(145deg, rgba(12,20,39,0.9) 0%, rgba(8,11,20,0.95) 100%)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    borderTop: `3px solid ${item.accent}`,
                    borderRadius: '16px',
                    padding: '24px',
                    transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                  whileHover={{ y: -4, borderColor: `${item.accent}26`, boxShadow: `0 0 30px ${item.accent}0D` }}
                >
                  <Icon size={32} style={{ color: item.accent }} />
                  <h3 style={{ fontSize: 'clamp(1.25rem, 2vw, 1.75rem)', fontWeight: 700, color: '#E8F4FF', lineHeight: 1.3, letterSpacing: '-0.01em', marginTop: '12px' }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: 'rgba(138,155,179,0.4)', marginTop: '4px' }}>
                    {item.tagline}
                  </p>
                  <p style={{ fontSize: '0.875rem', color: '#8A9BB3', lineHeight: 1.6, marginTop: '12px' }}>
                    {item.body}
                  </p>
                  <p
                    style={{
                      fontFamily: '"JetBrains Mono", "Courier New", monospace',
                      fontSize: '0.8125rem',
                      fontWeight: 700,
                      color: item.accent,
                      marginTop: '16px',
                    }}
                  >
                    {item.fact}
                  </p>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* EXPERIMENTAL EVIDENCE                                        */}
      {/* ============================================================ */}
      <section
        id="experiments"
        style={{
          background: '#0C1427',
          padding: '120px 0',
        }}
      >
        <div className="mx-auto px-5" style={{ maxWidth: '1200px' }}>
          <div className="text-center">
            <SectionReveal>
              <p className="text-label mb-3" style={{ color: '#00E5FF', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em' }}>
                实验验证
              </p>
            </SectionReveal>
            <SectionReveal delay={0.05}>
              <h2
                className="text-star-white"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em' }}
              >
                从理论到实验室
              </h2>
            </SectionReveal>
            <SectionReveal delay={0.1}>
              <p
                style={{
                  fontSize: 'clamp(1rem, 1.2vw, 1.125rem)',
                  color: '#8A9BB3',
                  lineHeight: 1.7,
                  maxWidth: '600px',
                  margin: '12px auto 0',
                }}
              >
                重整化不仅是数学技巧，它的预言已经在无数实验中被验证到惊人的精度。
              </p>
            </SectionReveal>
          </div>

          <div className="flex flex-col gap-6 mt-14">
            {evidence.map((card, idx) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: idx * 0.12, duration: 0.8, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                className="flex flex-col md:flex-row"
                style={{
                  background: 'linear-gradient(145deg, rgba(12,20,39,0.9) 0%, rgba(8,11,20,0.95) 100%)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                }}
              >
                {/* Data panel */}
                <div
                  className="md:w-2/5 p-6"
                  style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}
                >
                  {'data' in card && card.data ? (
                    <>
                      {card.data.map((d, i) => (
                        <div key={i}>
                          <p
                            style={{
                              fontFamily: '"JetBrains Mono", "Courier New", monospace',
                              fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                              fontWeight: 700,
                              color: d.color,
                            }}
                          >
                            {d.value}
                          </p>
                          <p style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#8A9BB3', marginTop: '4px' }}>
                            {d.label}
                          </p>
                          {i < card.data!.length - 1 && (
                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '16px 0' }} />
                          )}
                        </div>
                      ))}
                      <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '16px 0' }} />
                      <p style={{ fontFamily: '"JetBrains Mono", "Courier New", monospace', fontSize: '0.8125rem', fontWeight: 700, color: card.matchColor }}>
                        {card.match}
                      </p>
                    </>
                  ) : 'dataText' in card && card.dataText ? (
                    <>
                      {card.dataText.map((d, i) => (
                        <div key={i}>
                          <p
                            style={{
                              fontFamily: '"JetBrains Mono", "Courier New", monospace',
                              fontSize: '0.8125rem',
                              fontWeight: 700,
                              color: d.color,
                              marginTop: i > 0 ? '8px' : 0,
                            }}
                          >
                            {d.text}
                          </p>
                          {i === 1 && (
                            <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '16px 0' }} />
                          )}
                        </div>
                      ))}
                    </>
                  ) : null}
                </div>

                {/* Text panel */}
                <div className="md:w-3/5 p-6">
                  <h3 style={{ fontSize: 'clamp(1.25rem, 2vw, 1.75rem)', fontWeight: 700, color: '#E8F4FF', lineHeight: 1.3, letterSpacing: '-0.01em' }}>
                    {card.title}
                  </h3>
                  <p style={{ fontSize: '1rem', color: '#8A9BB3', lineHeight: 1.7, marginTop: '12px' }}>
                    {card.body}
                  </p>
                  <span
                    className="inline-block mt-4"
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      letterSpacing: '0.06em',
                      color: card.highlightColor,
                      background: `${card.highlightColor}0F`,
                      borderRadius: '6px',
                      padding: '6px 12px',
                    }}
                  >
                    {card.highlight}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* FURTHER READING                                              */}
      {/* ============================================================ */}
      <section
        id="resources"
        style={{
          background: '#080B14',
          padding: '120px 0',
        }}
      >
        <div className="mx-auto px-5" style={{ maxWidth: '1000px' }}>
          <div className="text-center">
            <SectionReveal>
              <p className="text-label mb-3" style={{ color: 'rgba(138,155,179,0.5)', fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em' }}>
                继续学习
              </p>
            </SectionReveal>
            <SectionReveal delay={0.05}>
              <h2
                className="text-star-white"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.02em' }}
              >
                推荐的阅读与资源
              </h2>
            </SectionReveal>
          </div>

          <div className="mt-14 flex flex-col gap-16">
            {/* Books */}
            <div>
              <h3
                style={{
                  fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                  fontWeight: 700,
                  color: '#E8F4FF',
                  lineHeight: 1.3,
                  letterSpacing: '-0.01em',
                  marginBottom: '24px',
                }}
              >
                书籍
              </h3>
              <motion.div
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-60px' }}
              >
                {books.map((book) => (
                  <motion.a
                    key={book.index}
                    variants={staggerItem}
                    href={book.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-4 transition-all duration-300"
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.04)',
                      borderRadius: '12px',
                      padding: '20px',
                      textDecoration: 'none',
                    }}
                    whileHover={{ borderColor: 'rgba(0,229,255,0.15)', boxShadow: '0 0 20px rgba(0,229,255,0.05)' }}
                  >
                    <span
                      style={{
                        fontFamily: '"JetBrains Mono", "Courier New", monospace',
                        fontSize: '1.25rem',
                        fontWeight: 700,
                        color: book.indexColor,
                        opacity: 0.5,
                        marginRight: '16px',
                        lineHeight: 1,
                        minWidth: '36px',
                      }}
                    >
                      {book.index}
                    </span>
                    <div>
                      <p style={{ fontSize: '1rem', fontWeight: 600, color: '#E8F4FF' }}>{book.title}</p>
                      <p style={{ fontSize: '0.8125rem', color: 'rgba(138,155,179,0.6)', marginTop: '2px' }}>{book.original}</p>
                      <p style={{ fontSize: '0.875rem', color: '#8A9BB3', marginTop: '4px' }}>{book.author}</p>
                      <p style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em', color: '#FFB800', marginTop: '8px' }}>
                        {book.note}
                      </p>
                    </div>
                  </motion.a>
                ))}
              </motion.div>
            </div>

            {/* Online Resources */}
            <div>
              <h3
                style={{
                  fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                  fontWeight: 700,
                  color: '#E8F4FF',
                  lineHeight: 1.3,
                  letterSpacing: '-0.01em',
                  marginBottom: '24px',
                }}
              >
                在线资源
              </h3>
              <div className="flex flex-col gap-3">
                {onlineResources.map((res) => (
                  <motion.a
                    key={res.title}
                    href={res.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                    className="flex items-start gap-3 transition-all duration-300"
                    style={{
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid rgba(255,255,255,0.04)',
                      borderRadius: '12px',
                      padding: '20px',
                      textDecoration: 'none',
                    }}
                    whileHover={{ borderColor: 'rgba(0,229,255,0.15)', boxShadow: '0 0 20px rgba(0,229,255,0.05)' }}
                  >
                    <ExternalLink size={20} style={{ color: '#00E5FF', marginTop: '2px', flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: '1rem', fontWeight: 600, color: '#E8F4FF' }}>{res.title}</p>
                      <p style={{ fontSize: '0.875rem', color: '#8A9BB3', lineHeight: 1.6, marginTop: '4px' }}>{res.desc}</p>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>

            {/* Concept Tags */}
            <div>
              <h3
                style={{
                  fontSize: 'clamp(1.25rem, 2vw, 1.75rem)',
                  fontWeight: 700,
                  color: '#E8F4FF',
                  lineHeight: 1.3,
                  letterSpacing: '-0.01em',
                  marginBottom: '24px',
                }}
              >
                深入探索这些概念
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {conceptTags.map((tag) => {
                  const isExternal = tag.href.startsWith('http')
                  return isExternal ? (
                    <a
                      key={tag.label}
                      href={tag.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-all duration-300"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '20px',
                        padding: '8px 16px',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        letterSpacing: '0.06em',
                        color: '#8A9BB3',
                        textDecoration: 'none',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0,229,255,0.06)'
                        e.currentTarget.style.borderColor = 'rgba(0,229,255,0.15)'
                        e.currentTarget.style.color = '#00E5FF'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                        e.currentTarget.style.color = '#8A9BB3'
                      }}
                    >
                      {tag.label}
                    </a>
                  ) : (
                    <Link
                      key={tag.label}
                      to={tag.href}
                      className="transition-all duration-300"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '20px',
                        padding: '8px 16px',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        letterSpacing: '0.06em',
                        color: '#8A9BB3',
                        textDecoration: 'none',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0,229,255,0.06)'
                        e.currentTarget.style.borderColor = 'rgba(0,229,255,0.15)'
                        e.currentTarget.style.color = '#00E5FF'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                        e.currentTarget.style.color = '#8A9BB3'
                      }}
                    >
                      {tag.label}
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
