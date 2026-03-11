import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import logoImage from '../../assets/branding/logo.png'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'py-3 bg-[#080808]/90 backdrop-blur-xl border-b border-[rgba(201,168,76,0.15)]'
          : 'py-6 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <div className="flex items-center justify-center w-[72px] h-[72px] overflow-visible">
            <img src={logoImage} alt="EliteClub" className="w-[180px] h-[180px] object-contain absolute animate-pulse" style={{ animationDuration: '3s' }} />
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {['Philosophy', 'Benefits', 'How it Works'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-sm text-white/50 hover:text-[#C9A84C] transition-colors tracking-wider uppercase font-medium"
            >
              {item}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          {location.pathname === '/dashboard' ? (
            <span className="text-xs text-[#C9A84C] border border-[rgba(201,168,76,0.3)] rounded-full px-4 py-1.5 tracking-wider">
              ◆ Member
            </span>
          ) : (
            <Link to="/connect" className="btn-gold text-sm py-2 px-6">
              Join the Club
            </Link>
          )}
        </div>

        <button
          className="md:hidden text-white/60 hover:text-[#C9A84C] transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden mt-2 mx-4 rounded-2xl elite-card py-4">
          <div className="flex flex-col gap-4 px-4">
            {['Philosophy', 'Benefits', 'How it Works'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase().replace(/\s+/g, '-')}`}
                className="text-sm text-white/50 hover:text-[#C9A84C] transition-colors tracking-wider uppercase"
                onClick={() => setMobileOpen(false)}
              >
                {item}
              </a>
            ))}
            <Link
              to="/connect"
              className="btn-gold text-sm py-2 text-center mt-2"
              onClick={() => setMobileOpen(false)}
            >
              Join the Club
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
