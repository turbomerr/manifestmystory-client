import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Mic, Sparkles, Download, ChevronRight, Star, Check, Zap, Repeat, BookOpen, ArrowUp, Menu } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import Drawer from '../components/Drawer'

const steps = [
  {
    icon: <Sparkles className="w-6 h-6 text-violet-400" />,
    title: 'AI Interview',
    description:
      'Our AI coach Aria asks you personal questions to understand your goals and dreams.',
  },
  {
    icon: <Star className="w-6 h-6 text-amber-400" />,
    title: 'Your Story is Written',
    description:
      'GPT-4o uses every detail from your interview to create a rich, first-person story set in your future.',
  },
  {
    icon: <Mic className="w-6 h-6 text-violet-400" />,
    title: 'Brought to Life with Your Voice',
    description:
      'With ElevenLabs voice cloning, your story is narrated in your own voice. Listen daily, manifest it.',
  },
]

const features = [
  {
    title: 'Personalized AI Interview',
    description:
      "You're not just writing goals — you're talking with a coach. Every answer makes your story more real and powerful.",
  },
  {
    title: 'First-Person Manifest',
    description:
      'Your story is written in the "I" voice. As if you\'re already living it. Your subconscious can\'t tell the difference between real and imagined.',
  },
  {
    title: 'Your Voice, Your Future',
    description:
      "Not someone else's voice — yours. On your morning wake-up, during workouts, in meditation — the soundtrack of your life.",
  },
  {
    title: 'Every Day, Everywhere',
    description:
      'Download as MP3. Save to your phone. Build a daily listening ritual. Manifest again and again.',
  },
]

const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    period: '',
    icon: <BookOpen className="w-5 h-5 text-white/60" />,
    features: ['AI interview (3 languages)', 'Manifest story', 'Saved as text'],
    missing: ['Voice cloning', 'MP3 download'],
    cta: 'Get Started Free',
    ctaTo: '/auth?mode=signup',
    highlight: false,
  },
  {
    name: 'Single Story',
    price: '$9',
    period: 'one-time',
    icon: <Zap className="w-5 h-5 text-amber-400" />,
    features: ['AI interview (3 languages)', 'Manifest story', 'Voice recording & cloning', '1 MP3 file'],
    missing: [],
    cta: 'Buy Now',
    ctaTo: '/pricing',
    highlight: false,
  },
  {
    name: 'Monthly Plan',
    price: '$19',
    period: '/ mo',
    icon: <Repeat className="w-5 h-5 text-violet-400" />,
    features: ['AI interview (3 languages)', '5 stories / month', 'Voice recording & cloning', '5 MP3 / month', 'Monthly credit renewal'],
    missing: [],
    cta: 'Subscribe',
    ctaTo: '/pricing',
    highlight: true,
  },
]

export default function Landing() {
  const { user } = useAuth()
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const close = () => setDrawerOpen(false)

  useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY
      const total = document.documentElement.scrollHeight - window.innerHeight
      setShowScrollTop(total > 0 && scrolled / total > 0.7)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-[#060412]">
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-serif text-xl font-semibold gradient-text">ManifestMyStory</span>

          {/* Desktop nav */}
          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <Link to="/dashboard" className="btn-primary text-sm py-2 px-4 flex items-center gap-1">
                Dashboard
                <ChevronRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <button
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                  className="btn-ghost text-sm"
                >
                  How It Works
                </button>
                <button
                  onClick={() => document.getElementById('why')?.scrollIntoView({ behavior: 'smooth' })}
                  className="btn-ghost text-sm"
                >
                  Why ManifestMyStory
                </button>
                <Link to="/auth?mode=signup" className="btn-primary text-sm py-2 px-4 flex items-center gap-1">
                  Get Started
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setDrawerOpen(true)} className="sm:hidden btn-ghost p-2">
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-violet-700/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-amber-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 text-center max-w-4xl mx-auto px-6 animate-fade-in">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm text-violet-300 mb-8">
            <Sparkles className="w-4 h-4" />
            AI-Powered Manifestation
          </div>
          <h1 className="heading-serif text-5xl md:text-7xl font-semibold mb-6 leading-tight">
            <span className="gradient-text">Create Your Future</span>
            <br />
            <span className="text-white">with Your Voice</span>
          </h1>
          <p className="text-white/55 text-xl mb-10 max-w-2xl mx-auto leading-relaxed text-balance">
            Share your dreams with our AI coach. Get a personal manifest story written. Narrated in
            your own voice. Listen every day.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/auth?mode=signup"
              className="btn-primary text-base px-8 py-4 flex items-center justify-center gap-2"
            >
              Get Started Free
              <ChevronRight className="w-5 h-5" />
            </Link>
            <button
              onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-secondary text-base px-8 py-4 text-center"
            >
              View Plans
            </button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading-serif text-4xl font-semibold gradient-text mb-4">How It Works</h2>
            <p className="text-white/50 max-w-xl mx-auto">Your personal manifest audio file ready in three steps.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <div key={i} className="card relative group hover:border-white/20 transition-all duration-300">
                <div className="absolute -top-4 -left-2 w-8 h-8 rounded-full bg-violet-900 border border-violet-600/50 flex items-center justify-center text-sm font-bold text-violet-300">
                  {i + 1}
                </div>
                <div className="mb-4">{step.icon}</div>
                <h3 className="text-white font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="why" className="py-24 px-6 bg-gradient-to-b from-transparent via-violet-950/10 to-transparent">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading-serif text-4xl font-semibold text-white mb-4">Why ManifestMyStory?</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <div key={i} className="glass-hover card">
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="heading-serif text-4xl font-semibold text-white mb-4">Pricing</h2>
            <p className="text-white/50 max-w-xl mx-auto">Choose the plan that fits your needs.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {pricingPlans.map(plan => (
              <div
                key={plan.name}
                className={`card flex flex-col gap-4 relative h-full ${plan.highlight ? 'border-violet-500/50 bg-violet-950/20' : ''}`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                    Recommended
                  </div>
                )}
                <div className="flex items-center gap-2">
                  {plan.icon}
                  <span className="font-semibold text-white">{plan.name}</span>
                </div>
                <div>
                  <span className="text-3xl font-bold text-white">{plan.price}</span>
                  {plan.period && <span className="text-white/40 text-sm ml-1">{plan.period}</span>}
                </div>
                <ul className="space-y-2 flex-1">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-white/70">
                      <Check className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />{f}
                    </li>
                  ))}
                  {plan.missing.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-white/25 line-through">
                      <Check className="w-3.5 h-3.5 text-white/20 flex-shrink-0" />{f}
                    </li>
                  ))}
                </ul>
                <Link to={plan.ctaTo} className={`text-center mt-2 ${plan.highlight ? 'btn-primary' : 'btn-secondary'}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="w-16 h-16 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center mx-auto mb-6">
            <Download className="w-8 h-8 text-violet-400" />
          </div>
          <h2 className="heading-serif text-4xl font-semibold text-white mb-4">Ready to Start?</h2>
          <p className="text-white/50 mb-8 leading-relaxed">
            Start today. Your interview takes 10 minutes. Your story is yours forever.
          </p>
          <Link to="/auth?mode=signup" className="btn-primary text-base px-8 py-4 inline-flex items-center gap-2">
            Get Started Free
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8 px-6 text-center text-white/30 text-sm">
        © 2026 ManifestMyStory. Dream it. Manifest it.
      </footer>

      {/* Mobile Drawer */}
      <Drawer open={drawerOpen} onClose={close}>
        {user ? (
          <Link to="/dashboard" onClick={close} className="flex items-center gap-3 px-3 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors">
            <ChevronRight className="w-4 h-4 text-violet-400" />
            Dashboard
          </Link>
        ) : (
          <>
            <button
              onClick={() => { document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }); close() }}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors w-full text-left"
            >
              <Sparkles className="w-4 h-4 text-violet-400" />
              How It Works
            </button>
            <button
              onClick={() => { document.getElementById('why')?.scrollIntoView({ behavior: 'smooth' }); close() }}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors w-full text-left"
            >
              <Star className="w-4 h-4 text-violet-400" />
              Why ManifestMyStory
            </button>
            <button
              onClick={() => { document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' }); close() }}
              className="flex items-center gap-3 px-3 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors w-full text-left"
            >
              <Zap className="w-4 h-4 text-violet-400" />
              Plans
            </button>
            <div className="border-t border-white/10 my-2" />
            <Link to="/auth?mode=signup" onClick={close} className="btn-primary flex items-center justify-center gap-2 mt-2">
              Get Started
              <ChevronRight className="w-4 h-4" />
            </Link>
          </>
        )}
      </Drawer>

      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Scroll to top"
        className={`fixed bottom-6 right-6 z-50 w-11 h-11 rounded-full bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center shadow-lg shadow-violet-500/30 transition-all duration-300 ${
          showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-5 h-5" />
      </button>
    </div>
  )
}
