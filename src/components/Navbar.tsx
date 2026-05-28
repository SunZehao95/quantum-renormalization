import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

const navLinks = [
  { label: '首页', path: '/' },
  { label: '模拟实验', path: '/simulation' },
  { label: '概念解析', path: '/concepts' },
  { label: '深度探索', path: '/explore' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-smooth"
        style={{
          height: '72px',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
          background: scrolled ? 'rgba(8, 11, 20, 0.85)' : 'transparent',
        }}
      >
        <div className="mx-auto flex items-center justify-between h-full px-5 lg:px-10" style={{ maxWidth: '1200px' }}>
          {/* Logo */}
          <Link to="/" className="text-star-white font-black text-xl tracking-tight no-underline">
            电荷重整化
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="relative text-nav-item transition-colors duration-300 no-underline group"
                style={{
                  color: location.pathname === link.path ? '#E8F4FF' : '#8A9BB3',
                }}
              >
                {link.label}
                <span
                  className="absolute bottom-[-4px] left-0 h-[2px] bg-electric-cyan transition-all duration-300 ease-smooth"
                  style={{
                    width: location.pathname === link.path ? '100%' : '0%',
                  }}
                />
                <span className="absolute bottom-[-4px] left-0 h-[2px] bg-electric-cyan w-0 group-hover:w-full transition-all duration-300 ease-smooth" />
              </Link>
            ))}
          </div>

          {/* CTA Button */}
          <Link
            to="/simulation"
            className="hidden md:inline-flex btn-primary text-label"
            style={{ padding: '10px 24px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700 }}
          >
            开始探索
          </Link>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden text-star-white bg-transparent border-none cursor-pointer p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-8 md:hidden"
          style={{ background: 'rgba(8, 11, 20, 0.97)', backdropFilter: 'blur(20px)' }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="text-star-white no-underline transition-colors duration-300"
              style={{
                fontSize: '1.5rem',
                fontWeight: 700,
                color: location.pathname === link.path ? '#00E5FF' : '#E8F4FF',
              }}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/simulation"
            className="btn-primary mt-4"
            style={{ padding: '12px 32px', fontSize: '1rem' }}
          >
            开始探索
          </Link>
        </div>
      )}
    </>
  )
}
