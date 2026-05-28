import { Link } from 'react-router-dom'

const footerLinks = [
  { label: '首页', path: '/' },
  { label: '模拟实验', path: '/simulation' },
  { label: '概念解析', path: '/concepts' },
  { label: '深度探索', path: '/explore' },
]

export default function Footer() {
  return (
    <footer
      className="w-full"
      style={{
        background: '#080B14',
        borderTop: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <div className="mx-auto px-5 lg:px-10 py-16" style={{ maxWidth: '1200px' }}>
        <div className="flex flex-col md:flex-row justify-between gap-10">
          {/* Logo + Tagline */}
          <div className="flex flex-col gap-3">
            <span className="text-star-white font-black text-xl tracking-tight">
              电荷重整化
            </span>
            <p className="text-dim-white/70 text-body-small max-w-xs">
              量子场论中电荷重整化概念的三维可视化仿真，帮助普通人理解抽象的量子物理概念。
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-col gap-3">
            <span className="text-label text-dim-white/50 uppercase" style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em' }}>
              导航
            </span>
            {footerLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="text-dim-white/70 no-underline transition-colors duration-300 hover:text-star-white"
                style={{ fontSize: '0.9375rem' }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Credits */}
          <div className="flex flex-col gap-3">
            <span className="text-label text-dim-white/50 uppercase" style={{ fontSize: '0.75rem', fontWeight: 500, letterSpacing: '0.06em' }}>
              关于
            </span>
            <span className="text-dim-white/70 text-body-small">
              量子场论电荷重整化可视化项目
            </span>
            <span className="text-dim-white/50 text-body-small">
              基于 Three.js 与 React 构建
            </span>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          className="mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
        >
          <span className="text-dim-white/40" style={{ fontSize: '0.8125rem' }}>
            &copy; {new Date().getFullYear()} 电荷重整化可视化项目
          </span>
          <span className="text-dim-white/40" style={{ fontSize: '0.8125rem' }}>
            Built with Three.js & React
          </span>
        </div>
      </div>
    </footer>
  )
}
