// src/components/Auth.jsx
import React, { useState, useEffect, useRef, useCallback, memo } from 'react'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { 
  Shield, 
  Zap, 
  TrendingUp, 
  CheckCircle, 
  ArrowRight, 
  Lock, 
  Users, 
  PieChart, 
  AlertCircle, 
  Star,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Sparkles,
  Award,
  Target,
  BarChart,
  Smartphone,
  Globe,
  Clock,
  ShieldCheck,
  CreditCard,
  Wallet,
  Sparkle,
  BadgeCheck,
  DollarSign,
  TrendingDown,
  Smartphone as Mobile,
  Globe as Web,
  Cloud,
  BatteryCharging,
  Shield as Security
} from 'lucide-react'

// Composants mémoïsés pour meilleures performances
const FeatureCard = memo(({ feature, index, isMobile, hoveredFeature, onMouseEnter, onMouseLeave }) => (
  <div 
    className="feature-card"
    style={{
      padding: '1.5rem',
      background: isMobile ? '#0f172a' : '#ffffff',
      borderRadius: '20px',
      border: '2px solid rgba(0, 191, 255, 0.15)',
      backdropFilter: 'blur(12px)',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'pointer',
      position: 'relative',
      overflow: 'hidden',
      transform: hoveredFeature === index ? 'translateY(-8px) scale(1.02)' : 'translateY(0) scale(1)',
      boxShadow: hoveredFeature === index 
        ? '0 25px 50px rgba(0, 191, 255, 0.25)' 
        : '0 10px 30px rgba(0, 0, 0, 0.08)'
    }}
    onMouseEnter={() => onMouseEnter(index)}
    onMouseLeave={onMouseLeave}
    onClick={() => isMobile && onMouseEnter(hoveredFeature === index ? null : index)}
  >
    {/* Effet de bordure animée */}
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '3px',
      background: feature.gradient,
      transform: hoveredFeature === index ? 'scaleX(1)' : 'scaleX(0)',
      transformOrigin: 'left',
      transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
    }} />
    
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '1.2rem',
      marginBottom: '1rem'
    }}>
      <div style={{
        width: '56px',
        height: '56px',
        background: feature.gradient,
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: '24px',
        boxShadow: '0 8px 20px rgb(0, 191, 255)',
        transition: 'transform 0.3s ease',
        transform: hoveredFeature === index ? 'rotate(10deg) scale(1.1)' : 'rotate(0) scale(1)'
      }}>
        {feature.icon}
      </div>
      <div style={{ flex: 1 }}>
        <h3 style={{
          fontSize: '1.1rem',
          fontWeight: '800',
          color: isMobile ? 'white' : '#0f172a',
          marginBottom: '0.5rem',
          background: hoveredFeature === index ? feature.gradient : 'transparent',
          WebkitBackgroundClip: hoveredFeature === index ? 'text' : 'none',
          WebkitTextFillColor: hoveredFeature === index ? 'transparent' : 'initial',
          backgroundClip: hoveredFeature === index ? 'text' : 'none',
          transition: 'all 0.3s ease'
        }}>
          {feature.title}
        </h3>
        <div style={{
          fontSize: '0.8rem',
          fontWeight: '700',
          color: '#00BFFF',
          padding: '0.35rem 1rem',
          background: 'rgba(0, 191, 255, 0.1)',
          borderRadius: '20px',
          display: 'inline-block',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(0, 191, 255, 0.2)'
        }}>
          {feature.stats}
        </div>
      </div>
    </div>
    <p style={{
      fontSize: '0.9rem',
      color: isMobile ? 'rgba(255, 255, 255, 0.85)' : '#64748b',
      lineHeight: 1.6,
      margin: 0,
      opacity: hoveredFeature === index ? 1 : 0.9,
      transition: 'opacity 0.3s ease'
    }}>
      {feature.description}
    </p>
    
    {/* Effet de brillance */}
    {hoveredFeature === index && (
      <div style={{
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%)',
        animation: 'shimmer 2s infinite',
        pointerEvents: 'none'
      }} />
    )}
  </div>
))

FeatureCard.displayName = 'FeatureCard'

const TestimonialCard = memo(({ testimonial, active, index, onClick }) => (
  <button
    onClick={() => onClick(index)}
    style={{
      padding: '1.5rem',
      background: active ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.7)',
      backdropFilter: 'blur(10px)',
      borderRadius: '16px',
      border: active ? '2px solid #00BFFF' : '1px solid rgba(0, 191, 255, 0.1)',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      textAlign: 'left',
      width: '100%',
      opacity: active ? 1 : 0.6,
      transform: active ? 'scale(1.05)' : 'scale(1)',
      boxShadow: active ? '0 15px 40px rgba(0, 191, 255, 0.2)' : '0 5px 15px rgba(0, 0, 0, 0.05)'
    }}
    aria-label={`Témoignage de ${testimonial.author}`}
  >
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      marginBottom: '1rem'
    }}>
      <div style={{
        width: '48px',
        height: '48px',
        background: 'linear-gradient(135deg, #00BFFF 0%, #20B2AA 100%)',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: '1.2rem',
        fontWeight: '700'
      }}>
        {testimonial.author.charAt(0)}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{
          fontWeight: '700',
          color: '#0f172a',
          marginBottom: '0.25rem'
        }}>
          {testimonial.author}
        </div>
        <div style={{
          fontSize: '0.875rem',
          color: '#64748b'
        }}>
          {testimonial.role}
        </div>
      </div>
      <div style={{
        display: 'flex',
        gap: '0.25rem'
      }}>
        {[...Array(testimonial.rating)].map((_, i) => (
          <Star key={i} size={16} fill="#FFD700" color="#FFD700" />
        ))}
      </div>
    </div>
    <p style={{
      fontSize: '0.95rem',
      color: '#475569',
      fontStyle: 'italic',
      lineHeight: 1.6,
      margin: 0
    }}>
      "{testimonial.text}"
    </p>
  </button>
))

TestimonialCard.displayName = 'TestimonialCard'

const Auth = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isMobile, setIsMobile] = useState(false)
  const [isTablet, setIsTablet] = useState(false)
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [hoveredFeature, setHoveredFeature] = useState(null)
  const [particleCount, setParticleCount] = useState(20)
  const [isVisible, setIsVisible] = useState(false)
  const containerRef = useRef(null)
  const particlesRef = useRef([])
  const animationFrameRef = useRef(null)

  // Détection de la taille d'écran avec debounce
  useEffect(() => {
    let timeoutId
    const checkScreenSize = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => {
        const width = window.innerWidth
        setIsMobile(width < 768)
        setIsTablet(width >= 768 && width < 1024)
        setParticleCount(width < 768 ? 15 : width < 1024 ? 30 : 50)
      }, 100)
    }

    checkScreenSize()
    window.addEventListener('resize', checkScreenSize)
    return () => {
      window.removeEventListener('resize', checkScreenSize)
      clearTimeout(timeoutId)
    }
  }, [])

  // Animation d'entrée
  useEffect(() => {
    setIsVisible(true)
    return () => setIsVisible(false)
  }, [])

  // Carrousel automatique pour les témoignages avec pause au hover
  useEffect(() => {
    if (isMobile) return
    
    const interval = setInterval(() => {
      setCurrentTestimonial(prev => (prev + 1) % testimonials.length)
    }, 5000)
    
    return () => clearInterval(interval)
  }, [isMobile])

  // Animation des particules avec requestAnimationFrame
  useEffect(() => {
    if (isMobile || !containerRef.current) return
    
    const updateParticles = () => {
      particlesRef.current = particlesRef.current.map(particle => ({
        ...particle,
        x: (particle.x + particle.speed) % 100,
        y: (particle.y + Math.sin(Date.now() * 0.001 + particle.id) * 0.05) % 100
      }))
      animationFrameRef.current = requestAnimationFrame(updateParticles)
    }
    
    updateParticles()
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [isMobile])

  // Gestionnaire de connexion optimisé
  const handleGoogleLogin = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      setSuccess('')
      
      const provider = new GoogleAuthProvider()
      provider.setCustomParameters({
        prompt: 'select_account'
      })
      
      provider.addScope('email')
      provider.addScope('profile')
      
      const result = await signInWithPopup(auth, provider)
      const user = result.user
      
      // Animation de succès
      setSuccess(`Bienvenue ${user.displayName || ''}! Redirection...`)
      
      // Effet de confettis
      createConfetti()
      
    } catch (error) {
      console.error('Error logging in:', error)
      
      const errorMessages = {
        'auth/popup-closed-by-user': 'Vous avez fermé la fenêtre de connexion.',
        'auth/popup-blocked': 'Veuillez autoriser les popups pour ce site.',
        'auth/network-request-failed': 'Erreur de connexion. Vérifiez votre internet.',
        'auth/internal-error': 'Erreur serveur. Réessayez dans quelques instants.',
        'auth/cancelled-popup-request': 'Connexion annulée.',
        'auth/account-exists-with-different-credential': 'Cet email est déjà utilisé.',
        'auth/operation-not-allowed': 'Méthode de connexion non disponible.',
        'auth/user-disabled': 'Ce compte a été désactivé.',
        'auth/user-not-found': 'Compte non trouvé.',
        'auth/wrong-password': 'Mot de passe incorrect.',
        'auth/email-already-in-use': 'Email déjà utilisé.',
        'auth/weak-password': 'Mot de passe trop faible.',
        'auth/requires-recent-login': 'Veuillez vous reconnecter.',
        'auth/too-many-requests': 'Trop de tentatives. Réessayez plus tard.',
      }
      
      setError(errorMessages[error.code] || 'Une erreur est survenue. Veuillez réessayer.')
      
    } finally {
      setLoading(false)
    }
  }, [])

  // Effet confettis
  const createConfetti = () => {
    if (isMobile) return
    
    const colors = ['#00BFFF', '#00BFFF', '#00BFFF', '#00BFFF', '#00BFFF']
    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement('div')
      confetti.style.cssText = `
        position: fixed;
        width: 10px;
        height: 10px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        border-radius: 50%;
        top: 50%;
        left: 50%;
        pointer-events: none;
        z-index: 10000;
        transform: translate(-50%, -50%);
        animation: confetti 1s ease-out forwards;
      `
      document.body.appendChild(confetti)
      setTimeout(() => confetti.remove(), 1000)
    }
  }

  // Fonction pour générer un gradient aléatoire
  const getRandomGradient = useCallback(() => {
    const gradients = [
      'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
      'linear-gradient(135deg, #0AADED 0%, #00BFFF 100%)',
      'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
      'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
      'linear-gradient(135deg, #00BFFF 0%, #00D4FF 100%)',
      'linear-gradient(135deg, #00BFFF 0%, #00CCFF 100%)'
    ]
    return gradients[Math.floor(Math.random() * gradients.length)]
  }, [])

  // Témoignages
  const testimonials = [
    { 
      text: "J'ai économisé 30% de mes revenus grâce à Budgar ! La meilleure app de gestion de budget.", 
      author: "Marie L.",
      role: "Chef de projet",
      rating: 5
    },
    { 
      text: "Interface intuitive, je la recommande à tous. Budgétisation simple et sans stress.", 
      author: "Thomas R.",
      role: "Freelance",
      rating: 5
    },
    { 
      text: "Enfin une app qui simplifie vraiment la gestion de budget. Parfait pour mes besoins.", 
      author: "Sophie M.",
      role: "Étudiante",
      rating: 4
    },
    { 
      text: "Le suivi automatique des dépenses m'a fait prendre conscience de mes habitudes. Incroyable !", 
      author: "David P.",
      role: "Entrepreneur",
      rating: 5
    },
    { 
      text: "La fonction d'analyse prédictive est révolutionnaire. Elle m'aide à anticiper mes finances.", 
      author: "Alexandre B.",
      role: "Analyste financier",
      rating: 5
    }
  ]

  // Fonctionnalités principales
  const features = [
    { 
      icon: <PieChart size={24} />, 
      title: 'Analyses avancées', 
      description: 'Graphiques interactifs et statistiques en temps réel',
      gradient: getRandomGradient(),
      stats: '+95% de clarté'
    },
    { 
      icon: <ShieldCheck size={24} />, 
      title: 'Sécurité maximale', 
      description: 'Cryptage bancaire AES-256 et 2FA',
      gradient: getRandomGradient(),
      stats: '100% sécurisé'
    },
    { 
      icon: <Users size={24} />, 
      title: 'Famille & amis', 
      description: 'Gestion collaborative des budgets',
      gradient: getRandomGradient(),
      stats: 'Jusqu\'à 5 comptes'
    },
    { 
      icon: <TrendingUp size={24} />, 
      title: 'Suivi temps réel', 
      description: 'Notifications instantanées et synchronisation',
      gradient: getRandomGradient(),
      stats: '24/7 synchronisé'
    },
    { 
      icon: <Target size={24} />, 
      title: 'Objectifs IA', 
      description: 'Planification intelligente basée sur vos habitudes',
      gradient: getRandomGradient(),
      stats: '87% de réussite'
    },
    { 
      icon: <BarChart size={24} />, 
      title: 'Rapports détaillés', 
      description: 'Export PDF, Excel et analyses personnalisées',
      gradient: getRandomGradient(),
      stats: '12 rapports types'
    }
  ]

  // Statistiques
  const stats = [
    { value: '10K+', label: 'Utilisateurs actifs', icon: <Users size={16} />, color: '#00BFFF' },
    { value: '99.8%', label: 'Satisfaction', icon: <Award size={16} />, color: '#00BFFF' },
    { value: '24/7', label: 'Support', icon: <Clock size={16} />, color: '#00BFFF' },
    { value: '95%', label: 'Économies', icon: <Wallet size={16} />, color: '#00BFFF' }
  ]

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const MobileHeader = memo(() => (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '1rem',
      background: 'rgba(15, 23, 42, 0.95)',
      backdropFilter: 'blur(20px)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.3)',
      borderBottom: '1px solid rgba(0, 191, 255, 0.2)',
      animation: 'slideDown 0.4s ease'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem'
      }}>
        <div style={{
          width: '44px',
          height: '44px',
          background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '20px',
          fontWeight: '800',
          boxShadow: '0 4px 20px rgba(0, 191, 255, 0.4)'
        }}>
          <Zap size={20} />
        </div>
        <div style={{
          fontSize: '1.5rem',
          fontWeight: '800',
          background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          Budgar
        </div>
      </div>
      <button 
        style={{
          background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
          border: 'none',
          borderRadius: '10px',
          width: '44px',
          height: '44px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          cursor: 'pointer',
          transition: 'all 0.3s ease',
          boxShadow: '0 4px 15px rgba(0, 191, 255, 0.4)'
        }}
        onClick={() => setShowMobileMenu(!showMobileMenu)}
        aria-label="Menu"
      >
        {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
      </button>
    </div>
  ))

  MobileHeader.displayName = 'MobileHeader'

  return (
    <>
      <style>
        {`
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
          }
          
          @keyframes sparkle {
            0%, 100% { opacity: 0.3; transform: scale(1); }
            50% { opacity: 1; transform: scale(1.2); }
          }
          
          @keyframes slideDown {
            from { opacity: 0; transform: translateY(-30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes slideInRight {
            from { opacity: 0; transform: translateX(40px); }
            to { opacity: 1; transform: translateX(0); }
          }
          
          @keyframes slideInLeft {
            from { opacity: 0; transform: translateX(-40px); }
            to { opacity: 1; transform: translateX(0); }
          }
          
          @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.05); opacity: 0.8; }
          }
          
          @keyframes shimmer {
            0% { transform: translateX(-100%) rotate(45deg); }
            100% { transform: translateX(100%) rotate(45deg); }
          }
          
          @keyframes gradientShift {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          
          @keyframes confetti {
            0% { transform: translate(-50%, -50%) rotate(0deg); opacity: 1; }
            100% { transform: translate(var(--tx, 100px), var(--ty, 500px)) rotate(var(--r, 360deg)); opacity: 0; }
          }
          
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          .feature-card {
            will-change: transform, box-shadow;
          }
          
          .login-button {
            will-change: transform, box-shadow;
            -webkit-tap-highlight-color: transparent;
          }
          
          .particle {
            will-change: transform;
          }
          
          @media (max-width: 768px) {
            .touch-friendly {
              min-height: 56px;
              min-width: 44px;
            }
            
            .mobile-optimized {
              -webkit-overflow-scrolling: touch;
            }
          }
          
          /* Scrollbar personnalisée */
          ::-webkit-scrollbar {
            width: 8px;
          }
          
          ::-webkit-scrollbar-track {
            background: rgba(0, 191, 255, 0.1);
            border-radius: 10px;
          }
          
          ::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%);
            border-radius: 10px;
          }
          
          ::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%);
          }
        `}
      </style>

      {/* Background Particles */}
      {!isMobile && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
          overflow: 'hidden',
          background: 'radial-gradient(circle at 20% 50%, rgba(0, 191, 255, 0.1) 0%, transparent 50%)'
        }}>
          {Array.from({ length: particleCount }).map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                position: 'absolute',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: `${Math.random() * 4 + 1}px`,
                height: `${Math.random() * 4 + 1}px`,
                background: `hsl(${200 + Math.random() * 40}, 100%, 70%)`,
                borderRadius: '50%',
                opacity: Math.random() * 0.4 + 0.1,
                animation: `float ${15 + Math.random() * 10}s infinite ease-in-out`,
                animationDelay: `${Math.random() * 5}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Header Mobile */}
      {isMobile && <MobileHeader />}

      <div 
        ref={containerRef}
        style={{
          minHeight: '100vh',
          display: 'flex',
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          position: 'relative',
          overflow: 'hidden',
          flexDirection: isMobile ? 'column' : 'row',
          background: isMobile 
            ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'
            : 'linear-gradient(135deg, #00BFFF 70%, #00BFFF 100%)',
          backgroundSize: isMobile ? 'cover' : '400% 400%',
          animation: isMobile ? 'none' : 'gradientShift 15s ease infinite',
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 0.6s ease'
        }}
        className="mobile-optimized"
      >
        {/* Left Panel - Brand & Features */}
        <div style={{
          flex: isMobile ? '0 1 auto' : 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: isMobile ? '2rem 1.5rem' : isTablet ? '4rem 2rem' : '5rem 3rem',
          background: isMobile ? 'transparent' : 'rgba(255, 255, 255, 0.97)',
          backdropFilter: isMobile ? 'none' : 'blur(30px)',
          position: 'relative',
          overflow: 'auto',
          boxShadow: isMobile ? 'none' : '4px 0 40px rgba(0, 0, 0, 0.1)',
          width: isMobile ? '100%' : 'auto',
          zIndex: 1,
          animation: isMobile ? 'slideInLeft 0.6s ease' : 'none'
        }}>
          
          <div style={{
            maxWidth: isMobile ? '100%' : '600px',
            width: '100%',
            zIndex: 2
          }}>
            {/* Logo */}
            {!isMobile && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '3rem',
                animation: 'fadeInUp 0.8s ease'
              }}>
                <div style={{
                  width: '64px',
                  height: '64px',
                  background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
                  borderRadius: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '32px',
                  fontWeight: '800',
                  boxShadow: '0 12px 32px rgba(0, 191, 255, 0.4)',
                  animation: 'pulse 3s infinite ease-in-out'
                }}>
                  <Zap size={36} />
                </div>
                <div>
                  <div style={{
                    fontSize: '2.75rem',
                    fontWeight: '900',
                    background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    lineHeight: 1.1
                  }}>
                    Budgar
                  </div>
                  <div style={{
                    fontSize: '0.9rem',
                    color: '#64748b',
                    fontWeight: '600',
                    letterSpacing: '0.05em'
                  }}>
                    FINANCES INTELLIGENTES
                  </div>
                </div>
              </div>
            )}

            <h1 style={{
              fontSize: isMobile ? '2.25rem' : '3.75rem',
              fontWeight: '900',
              color: isMobile ? 'white' : '#0f172a',
              marginBottom: '1.5rem',
              lineHeight: 1.1,
              textAlign: isMobile ? 'center' : 'left',
              animation: 'fadeInUp 0.8s ease 0.2s both'
            }}>
              Prenez le contrôle de vos{' '}
              <span style={{
                background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                display: 'inline-block'
              }}>
                finances
              </span>
            </h1>

            <p style={{
              fontSize: isMobile ? '1.1rem' : '1.35rem',
              color: isMobile ? 'rgba(255, 255, 255, 0.9)' : '#475569',
              marginBottom: '3rem',
              lineHeight: 1.6,
              textAlign: isMobile ? 'center' : 'left',
              animation: 'fadeInUp 0.8s ease 0.4s both'
            }}>
              L'application de gestion budgétaire la plus intuitive du marché. 
              Suivez, analysez et optimisez vos dépenses avec des outils IA avancés.
            </p>

            {/* Stats Bar */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
              gap: '1rem',
              marginBottom: '3rem',
              animation: 'fadeInUp 0.8s ease 0.6s both'
            }}>
              {stats.map((stat, index) => (
                <div key={index} style={{
                  textAlign: 'center',
                  padding: '1.5rem 1rem',
                  background: 'rgba(0, 191, 255, 0.08)',
                  borderRadius: '16px',
                  border: '1px solid rgba(0, 191, 255, 0.15)',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.3s ease'
                }}>
                  <div style={{
                    fontSize: '1.5rem',
                    fontWeight: '800',
                    color: stat.color,
                    marginBottom: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}>
                    {stat.icon}
                    {stat.value}
                  </div>
                  <div style={{
                    fontSize: '0.85rem',
                    color: isMobile ? 'rgba(255, 255, 255, 0.8)' : '#64748b',
                    fontWeight: '600'
                  }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Features Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
              gap: '1.5rem',
              marginBottom: '3rem'
            }}>
              {features.slice(0, 4).map((feature, index) => (
                <FeatureCard
                  key={index}
                  feature={feature}
                  index={index}
                  isMobile={isMobile}
                  hoveredFeature={hoveredFeature}
                  onMouseEnter={setHoveredFeature}
                  onMouseLeave={() => setHoveredFeature(null)}
                />
              ))}
            </div>

            {/* Testimonial Slider pour desktop/tablette */}
            {!isMobile && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(15px)',
                borderRadius: '24px',
                padding: '2.5rem',
                border: '2px solid rgba(0, 191, 255, 0.2)',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                position: 'relative',
                overflow: 'hidden',
                animation: 'fadeInUp 0.8s ease 0.8s both'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '-16px',
                  left: '2.5rem',
                  background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
                  color: 'white',
                  padding: '0.75rem 2rem',
                  borderRadius: '20px',
                  fontSize: '0.9rem',
                  fontWeight: '800',
                  letterSpacing: '0.05em',
                  boxShadow: '0 8px 20px rgba(0, 191, 255, 0.4)'
                }}>
                  AVIS CLIENT
                </div>
                
                <div style={{ marginTop: '1rem' }}>
                  <TestimonialCard
                    testimonial={testimonials[currentTestimonial]}
                    active={true}
                    index={currentTestimonial}
                    onClick={setCurrentTestimonial}
                  />
                </div>
                
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginTop: '1.5rem',
                  gap: '1rem'
                }}>
                  <button
                    onClick={prevTestimonial}
                    style={{
                      background: 'rgba(0, 191, 255, 0.1)',
                      border: '1px solid rgba(0, 191, 255, 0.2)',
                      borderRadius: '50%',
                      width: '44px',
                      height: '44px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#00BFFF',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    aria-label="Témoignage précédent"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  
                  <div style={{
                    display: 'flex',
                    gap: '0.5rem'
                  }}>
                    {testimonials.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentTestimonial(index)}
                        style={{
                          width: '10px',
                          height: '10px',
                          borderRadius: '50%',
                          background: index === currentTestimonial ? '#00BFFF' : 'rgba(0, 191, 255, 0.2)',
                          border: 'none',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          transform: index === currentTestimonial ? 'scale(1.2)' : 'scale(1)'
                        }}
                        aria-label={`Témoignage ${index + 1}`}
                      />
                    ))}
                  </div>
                  
                  <button
                    onClick={nextTestimonial}
                    style={{
                      background: 'rgba(0, 191, 255, 0.1)',
                      border: '1px solid rgba(0, 191, 255, 0.2)',
                      borderRadius: '50%',
                      width: '44px',
                      height: '44px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#00BFFF',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                    aria-label="Témoignage suivant"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel - Login */}
        <div style={{
          flex: isMobile ? '0 1 auto' : 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: isMobile ? '2rem 1.5rem' : isTablet ? '4rem 2rem' : '5rem 3rem',
          position: 'relative',
          width: isMobile ? '100%' : 'auto',
          zIndex: 1,
          animation: isMobile ? 'slideInRight 0.6s ease' : 'none'
        }}>
          
          <div style={{
            maxWidth: isMobile ? '100%' : '500px',
            width: '100%',
            zIndex: 2
          }}>
            {/* Logo Mobile */}
            {isMobile && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
                marginBottom: '2.5rem',
                animation: 'fadeInUp 0.8s ease'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '28px',
                  fontWeight: '800',
                  boxShadow: '0 8px 30px rgba(0, 191, 255, 0.5)',
                  animation: 'pulse 3s infinite'
                }}>
                  <Zap size={32} />
                </div>
                <div style={{
                  fontSize: '2.5rem',
                  fontWeight: '900',
                  color: 'white',
                  textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
                }}>
                  Budgar
                </div>
              </div>
            )}

            <div style={{
              background: 'rgba(255, 255, 255, 0.98)',
              backdropFilter: 'blur(30px)',
              borderRadius: '28px',
              padding: '3.5rem',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 30px 80px rgba(0, 0, 0, 0.2)',
              animation: 'fadeInUp 0.8s ease 0.2s both',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Effet de brillance */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '4px',
                background: 'linear-gradient(90deg, #00BFFF, #00BFFF, #00BFFF)',
                backgroundSize: '200% 100%',
                animation: 'gradientShift 3s ease infinite'
              }} />
              
              <h2 style={{
                fontSize: '2.25rem',
                fontWeight: '800',
                color: '#0f172a',
                marginBottom: '1rem',
                textAlign: 'center',
                background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                Commencez gratuitement
              </h2>
              
              <p style={{
                fontSize: '1.1rem',
                color: '#64748b',
                marginBottom: '2.5rem',
                textAlign: 'center',
                lineHeight: 1.6
              }}>
                Rejoignez des utilisateurs qui optimisent déjà leurs finances
              </p>

              {/* Messages d'état */}
              {error && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1.25rem',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '2px solid rgba(239, 68, 68, 0.2)',
                  borderRadius: '16px',
                  marginBottom: '1.5rem',
                  animation: 'slideDown 0.4s ease'
                }}>
                  <AlertCircle size={24} color="#ef4444" />
                  <div>
                    <div style={{ color: '#ef4444', fontWeight: '700', marginBottom: '0.25rem' }}>
                      Erreur de connexion
                    </div>
                    <div style={{ color: '#ef4444', fontSize: '0.9rem' }}>
                      {error}
                    </div>
                  </div>
                </div>
              )}

              {success && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1.25rem',
                  background: 'rgba(34, 197, 94, 0.1)',
                  border: '2px solid rgba(34, 197, 94, 0.2)',
                  borderRadius: '16px',
                  marginBottom: '1.5rem',
                  animation: 'slideDown 0.4s ease'
                }}>
                  <CheckCircle size={24} color="#22c55e" />
                  <div>
                    <div style={{ color: '#22c55e', fontWeight: '700', marginBottom: '0.25rem' }}>
                      Connexion réussie !
                    </div>
                    <div style={{ color: '#22c55e', fontSize: '0.9rem' }}>
                      {success}
                    </div>
                  </div>
                </div>
              )}

              {/* Bouton de connexion */}
              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="login-button touch-friendly"
                style={{
                  width: '100%',
                  padding: '1.5rem',
                  fontSize: '1.2rem',
                  fontWeight: '800',
                  background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '1.5rem',
                  transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                  position: 'relative',
                  overflow: 'hidden',
                  marginBottom: '2rem',
                  letterSpacing: '0.02em',
                  boxShadow: '0 15px 40px rgba(0, 191, 255, 0.4)'
                }}
                aria-label="Se connecter avec Google"
              >
                {loading ? (
                  <>
                    <div style={{
                      width: '24px',
                      height: '24px',
                      border: '3px solid rgba(255, 255, 255, 0.3)',
                      borderTopColor: 'white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }} />
                    <span>Connexion en cours...</span>
                  </>
                ) : (
                  <>
                    <div style={{
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <svg width="28" height="28" viewBox="0 0 533 544">
                        <path fill="#4285F4" d="M533.5 278.473c0-27.173-2.6-53.689-7.726-79.014H269.458v96.938h149.333c-6.425 35.319-27.567 65.592-56.128 85.143l135.632 105.031c82.028-75.148 131.751-186.273 131.751-310.1c0-14.735-1.233-29.215-3.662-43.279z"/>
                        <path fill="#34A853" d="M269.458 544c68.083 0 131.872-22.316 175.822-60.778l-135.632-105.031c-32.062 21.365-71.18 34.026-114.19 34.026c-87.756 0-162.296-59.723-188.752-140.247H0v107.962C57.575 491.1 157.07 544 269.458 544z"/>
                        <path fill="#FBBC05" d="M80.706 328.691c-5.112-15.867-8.084-32.613-8.084-49.882c0-17.269 2.972-34.015 8.084-49.882V120.965H0v115.744c15.25 37.89 39.468 70.835 69.833 97.476L80.706 328.691z"/>
                        <path fill="#EA4335" d="M269.458 108.973c47.986 0 91.082 17.065 124.965 48.777l93.125-93.125C401.599 35.334 339.471 0 269.458 0C157.07 0 57.575 52.9 0 168.087l80.706 115.744C107.162 168.696 181.702 108.973 269.458 108.973z"/>
                      </svg>
                    </div>
                    <span>Continuer avec Google</span>
                    <ArrowRight size={24} style={{ marginLeft: 'auto' }} />
                  </>
                )}
                
                {/* Effet de brillance au hover */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: '-100%',
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
                  transition: 'left 0.7s ease'
                }} />
              </button>

              {/* Sécurité */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '1rem',
                color: '#64748b',
                fontSize: '0.95rem',
                marginBottom: '2.5rem',
                padding: '1rem',
                background: 'rgba(0, 191, 255, 0.05)',
                borderRadius: '16px',
                border: '1px solid rgba(0, 191, 255, 0.1)'
              }}>
                <Shield size={20} color="#00BFFF" />
                <span style={{ fontWeight: '600' }}>Connexion 100% sécurisée</span>
                <BadgeCheck size={20} color="#00BFFF" />
              </div>

              {/* Avantages */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '1.5rem',
                marginTop: '2.5rem',
                justifyContent: 'center', 
                    alignItems: 'center',
                marginBottom: '2rem'
              }}>
                <div style={{
                  textAlign: 'center',
                  padding: '1.5rem',
                  background: 'linear-gradient(135deg, rgba(0, 191, 255, 0.1) 0%, rgba(32, 178, 170, 0.1) 100%)',
                  borderRadius: '16px',
                  justifyContent: 'center', 
                    alignItems: 'center',
                  border: '1px solid rgba(0, 191, 255, 0.2)',
                  backdropFilter: 'blur(10px)'
                }}>
                  <div style={{
                    fontSize: '2rem',
                    fontWeight: '900',
                    background: 'linear-gradient(135deg, #00BFFF 0%, #00BFFF 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    justifyContent: 'center', 
                    alignItems: 'center',
                    marginBottom: '0.5rem'
                  }}>
                    Gratuit
                  </div>
                  <div style={{
                    fontSize: '0.85rem',
                    justifyContent: 'center', 
                    alignItems: 'center',
                    color: '#475569',
                    fontWeight: '600'
                  }}>
                    Aucun frais caché
                  </div>
                </div>
              
              </div>

              {/* Footer */}
              <div style={{
                marginTop: '2.5rem',
                paddingTop: '2rem',
                borderTop: '2px solid rgba(0, 0, 0, 0.08)',
                textAlign: 'center'
              }}>
                
                <p style={{
                  fontSize: '0.8rem',
                  color: '#94a3b8',
                  fontWeight: '600'
                }}>
                  © 2025 Budgar. Tous droits réservés.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default memo(Auth)