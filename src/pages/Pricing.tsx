import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Check, Loader2, Zap, Repeat, BookOpen } from 'lucide-react'
import toast from 'react-hot-toast'
import { stripeAPI } from '../lib/api'
import { useAuth } from '../hooks/useAuth'
import { useProfile } from '../hooks/useProfile'

const plans = [
  {
    id: 'free' as const,
    name: 'Free',
    price: '$0',
    period: '',
    icon: <BookOpen className="w-6 h-6 text-white/60" />,
    description: 'Get started with manifestation',
    features: [
      'AI interview (Turkish, English, German)',
      'Personal manifest story',
      'Story saved as text',
    ],
    missing: ['Voice recording & cloning', 'MP3 download'],
    cta: 'Get Started Free',
    ctaLink: '/auth?mode=signup',
    highlight: false,
  },
  {
    id: 'one_time' as const,
    name: 'Single Story',
    price: '$9',
    period: 'one-time',
    icon: <Zap className="w-6 h-6 text-amber-400" />,
    description: '1 manifest with your own voice',
    features: [
      'AI interview (3 languages)',
      'Personal manifest story',
      'Record and clone your voice',
      '1 MP3 audio file',
      'Unlimited listening & download',
    ],
    missing: [],
    cta: 'Buy Now',
    ctaLink: null,
    highlight: false,
  },
  {
    id: 'subscription' as const,
    name: 'Monthly Plan',
    price: '$19',
    period: '/ mo',
    icon: <Repeat className="w-6 h-6 text-violet-400" />,
    description: 'New manifests every month',
    features: [
      'AI interview (3 languages)',
      '5 manifest stories per month',
      'Record and clone your voice',
      '5 MP3 audio files / month',
      '5 credits auto-renewed each month',
    ],
    missing: [],
    cta: 'Subscribe',
    ctaLink: null,
    highlight: true,
  },
]

export default function Pricing() {
  const [loading, setLoading] = useState<'one_time' | 'subscription' | null>(null)
  const { user } = useAuth()
  const { profile } = useProfile()
  const navigate = useNavigate()

  const oneTimeDisabled = (profile?.voice_credits ?? 0) > 0
  const currentPlan = profile?.plan ?? null

  const handleCheckout = async (planType: 'one_time' | 'subscription') => {
    if (!user) {
      navigate('/auth?mode=signup')
      return
    }

    setLoading(planType)
    try {
      const { data } = await stripeAPI.checkout(planType)
      if (data.url) window.location.href = data.url
    } catch {
      toast.error('Could not open payment page')
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#060412]">
      <nav className="glass border-b border-white/5 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link to="/" className="heading-serif text-xl font-semibold gradient-text">
            ManifestMyStory
          </Link>
          {user ? (
            <Link to="/dashboard" className="btn-ghost text-sm">Dashboard</Link>
          ) : (
            <Link to="/auth" className="btn-ghost text-sm">Sign In</Link>
          )}
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="heading-serif text-5xl font-semibold gradient-text mb-4">
            Pricing
          </h1>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            Let your future speak in your own voice. Choose the plan that fits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map(plan => {
            const isCurrent = plan.id === currentPlan
            return (
            <div
              key={plan.id}
              className={`card flex flex-col gap-5 relative h-full ${
                isCurrent
                  ? 'border-emerald-500/50 bg-emerald-950/15'
                  : plan.highlight
                  ? 'border-violet-500/50 bg-violet-950/20'
                  : ''
              }`}
            >
              {isCurrent ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
                  Current Plan
                </div>
              ) : plan.highlight ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-violet-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                  Recommended
                </div>
              ) : null}

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                  {plan.icon}
                </div>
                <div>
                  <p className="font-semibold text-white">{plan.name}</p>
                  <p className="text-white/40 text-xs">{plan.description}</p>
                </div>
              </div>

              <div>
                <span className="text-4xl font-bold text-white">{plan.price}</span>
                {plan.period && (
                  <span className="text-white/40 text-sm ml-1">{plan.period}</span>
                )}
              </div>

              <ul className="space-y-2.5 flex-1">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-white/75">
                    <Check className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
                {plan.missing.map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-white/25 line-through">
                    <Check className="w-4 h-4 text-white/20 flex-shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <div className="w-full text-center py-2.5 rounded-xl text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 text-sm select-none mt-2">
                  Current Plan
                </div>
              ) : plan.ctaLink ? (
                <Link to={plan.ctaLink} className="btn-secondary text-center">
                  {plan.cta}
                </Link>
              ) : plan.id === 'one_time' && oneTimeDisabled ? (
                <div className="flex flex-col items-center gap-1.5 mt-2">
                  <span className="w-full text-center py-2 rounded-xl text-white/30 bg-white/5 border border-white/10 text-sm cursor-not-allowed select-none">
                    Credit Available
                  </span>
                  <p className="text-white/25 text-xs">Becomes active again after using your credit</p>
                </div>
              ) : (
                <button
                  onClick={() => handleCheckout(plan.id as 'one_time' | 'subscription')}
                  disabled={loading !== null}
                  className={`flex items-center justify-center gap-2 ${
                    plan.highlight ? 'btn-primary' : 'btn-secondary'
                  }`}
                >
                  {loading === plan.id && <Loader2 className="w-4 h-4 animate-spin" />}
                  {plan.cta}
                </button>
              )}
            </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}
