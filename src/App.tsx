import { useEffect, useRef, type CSSProperties } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import ConnectWallet from './pages/ConnectWallet'
import LockBTC from './pages/LockBTC'
import Dashboard from './pages/Dashboard'
import backgroundImage from './assets/branding/background.png'

function AppShell() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const location = useLocation()

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    // Reset audio to beginning when component mounts
    audio.currentTime = 0

    const tryPlay = () => {
      audio.play().catch(() => {})
    }

    tryPlay()
    window.addEventListener('pointerdown', tryPlay, { once: true })

    return () => {
      window.removeEventListener('pointerdown', tryPlay)
    }
  }, [])

  const isLandingPage = location.pathname === '/'

  const backgroundStyle: CSSProperties = isLandingPage
    ? {
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
        backgroundRepeat: 'no-repeat',
      }
    : {
        backgroundImage: `linear-gradient(135deg, rgba(8,8,8,0.92), rgba(5,5,5,0.96)), radial-gradient(circle at 20% 30%, rgba(201,168,76,0.12), transparent 55%), radial-gradient(circle at 80% 70%, rgba(185,134,11,0.08), transparent 45%), url(${backgroundImage})`,
        backgroundSize: 'cover, 80% 80%, 70% 70%, cover',
        backgroundPosition: 'center, 20% 30%, 80% 70%, center',
        backgroundAttachment: 'fixed, fixed, fixed, fixed',
        backgroundRepeat: 'no-repeat',
      }

  return (
    <div className="app-background-wrapper" style={backgroundStyle}>
      <div className="noise-overlay" />
      <audio ref={audioRef} src="/media/background.mp3" autoPlay loop playsInline preload="auto" />
      <div className="app-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/connect" element={<ConnectWallet />} />
          <Route path="/lock" element={<LockBTC />} />
          <Route path="/dashboard/*" element={<Dashboard />} />
        </Routes>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}
