import { useState, useEffect, useRef } from 'react'
import { useParams, Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Loader2, Mic, Lock, Zap, Repeat, Menu } from 'lucide-react'
import toast from 'react-hot-toast'
import { storyAPI, stripeAPI, type Story } from '../lib/api'
import { useProfile } from '../hooks/useProfile'
import AudioPlayer from '../components/AudioPlayer'
import VoiceRecorder from '../components/VoiceRecorder'
import Drawer from '../components/Drawer'

function UpgradePrompt({ onCheckout, loading }: { onCheckout: (plan: 'one_time' | 'subscription') => void; loading: string | null }) {
  return (
    <div className="card border-amber-500/20 bg-amber-950/10 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
          <Lock className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h3 className="text-white font-semibold">Add Your Voice</h3>
          <p className="text-white/45 text-sm">Voice cloning is available on paid plans.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => onCheckout('one_time')}
          disabled={loading !== null}
          className="glass-hover card flex flex-col gap-2 text-left group hover:border-amber-500/30"
        >
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="font-semibold text-white text-sm">Single Story</span>
          </div>
          <p className="text-white/50 text-xs">1 audio file</p>
          <span className="text-amber-400 font-bold text-lg">$9</span>
          {loading === 'one_time' && <Loader2 className="w-4 h-4 animate-spin text-white/50" />}
        </button>

        <button
          onClick={() => onCheckout('subscription')}
          disabled={loading !== null}
          className="glass-hover card flex flex-col gap-2 text-left group hover:border-violet-500/30 border-violet-500/20 bg-violet-950/10"
        >
          <div className="flex items-center gap-2">
            <Repeat className="w-4 h-4 text-violet-400" />
            <span className="font-semibold text-white text-sm">Monthly Plan</span>
          </div>
          <p className="text-white/50 text-xs">5 audio / month</p>
          <span className="text-violet-400 font-bold text-lg">$19<span className="text-white/40 text-xs font-normal">/mo</span></span>
          {loading === 'subscription' && <Loader2 className="w-4 h-4 animate-spin text-white/50" />}
        </button>
      </div>

      <Link to="/pricing" className="block text-center text-violet-400 hover:text-violet-300 text-sm transition-colors">
        Compare plans →
      </Link>
    </div>
  )
}

export default function Player() {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const [story, setStory] = useState<Story | null>(null)
  const [loading, setLoading] = useState(true)
  const [checkoutLoading, setCheckoutLoading] = useState<'one_time' | 'subscription' | null>(null)
  const [paymentPending, setPaymentPending] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { profile, refetch: refetchProfile } = useProfile()
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const paymentHandled = useRef(false)
  const close = () => setDrawerOpen(false)

  useEffect(() => {
    if (id) loadStory(id)
  }, [id])

  useEffect(() => {
    if (searchParams.get('payment') === 'success' && !paymentHandled.current) {
      paymentHandled.current = true
      setPaymentPending(true)
      setSearchParams({}, { replace: true })
      toast.success('Payment successful! Loading your credits...', { duration: 4000 })
      let attempts = 0
      pollRef.current = setInterval(async () => {
        attempts++
        const updated = await refetchProfile()
        if ((updated?.voice_credits ?? 0) > 0 || attempts >= 8) {
          clearInterval(pollRef.current!)
          setPaymentPending(false)
          if ((updated?.voice_credits ?? 0) > 0) {
            toast.success('Credits loaded! You can now record your voice.', { duration: 4000 })
          }
        }
      }, 2000)
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [])

  const loadStory = async (storyId: string) => {
    try {
      const { data } = await storyAPI.get(storyId)
      setStory(data)
    } catch {
      toast.error('Failed to load story')
    } finally {
      setLoading(false)
    }
  }

  const handleVoiceCloned = (voiceId: string) => {
    setStory(prev => prev ? { ...prev, voice_id: voiceId } : prev)
  }

  const handleAudioGenerated = (audioUrl: string) => {
    setStory(prev => prev ? { ...prev, audio_url: audioUrl } : prev)
    refetchProfile()
  }

  const handleCheckout = async (planType: 'one_time' | 'subscription') => {
    setCheckoutLoading(planType)
    try {
      const { data } = await stripeAPI.checkout(planType, story?.id)
      if (data.url) window.location.href = data.url
    } catch {
      toast.error('Could not open payment page')
    } finally {
      setCheckoutLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060412] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
      </div>
    )
  }

  if (!story) {
    return (
      <div className="min-h-screen bg-[#060412] flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-white/50">Story not found.</p>
          <Link to="/dashboard" className="btn-secondary inline-block">Back to Dashboard</Link>
        </div>
      </div>
    )
  }

  const hasCredits = (profile?.voice_credits ?? 0) > 0
  const creditsLeft = profile?.voice_credits ?? 0

  return (
    <div className="min-h-screen bg-[#060412]">
      <nav className="glass border-b border-white/5 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/dashboard" className="btn-ghost flex items-center gap-2 text-sm -ml-2">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <span className="heading-serif text-lg font-semibold gradient-text">
            My Manifest Story
          </span>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-3">
              <Link to="/pricing" className="text-white/50 hover:text-white/90 text-sm transition-colors">
                Plans
              </Link>
              {profile?.username && (
                <Link to="/dashboard" className="text-white/40 hover:text-white/80 text-sm transition-colors">
                  {profile.username}
                </Link>
              )}
              {creditsLeft > 0 && (
                <span className="text-xs text-violet-300 bg-violet-600/20 border border-violet-500/30 rounded-full px-2.5 py-1">
                  {creditsLeft} {creditsLeft === 1 ? 'credit' : 'credits'}
                </span>
              )}
            </div>
            <button onClick={() => setDrawerOpen(true)} className="sm:hidden btn-ghost p-2">
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        {story.audio_url && (
          <div className="space-y-3">
            <h2 className="text-white/60 text-sm font-medium uppercase tracking-wider">Your Audio Story</h2>
            <AudioPlayer audioUrl={story.audio_url} />
          </div>
        )}

        {!story.audio_url && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Mic className="w-5 h-5 text-violet-400" />
              <h2 className="text-white font-semibold">Add Your Voice</h2>
            </div>

            {paymentPending && !hasCredits ? (
              <div className="card border-violet-500/20 bg-violet-950/10 flex items-center gap-4 py-6">
                <Loader2 className="w-6 h-6 text-violet-400 animate-spin flex-shrink-0" />
                <div>
                  <p className="text-white font-medium text-sm">Verifying payment...</p>
                  <p className="text-white/40 text-xs mt-0.5">Your credit will be loaded in a few seconds.</p>
                </div>
              </div>
            ) : hasCredits ? (
              <VoiceRecorder
                storyId={story.id}
                onVoiceCloned={handleVoiceCloned}
                onAudioGenerated={handleAudioGenerated}
              />
            ) : (
              <UpgradePrompt onCheckout={handleCheckout} loading={checkoutLoading} />
            )}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-white/60 text-sm font-medium uppercase tracking-wider">Your Story</h2>
          <div className="card">
            <div className="prose prose-invert max-w-none">
              {story.content?.split('\n\n').map((para, i) => (
                <p
                  key={i}
                  className="text-white/80 leading-loose text-base mb-4 last:mb-0"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  {para}
                </p>
              ))}
            </div>
          </div>
        </div>

        <p className="text-white/25 text-xs text-center">
          {new Date(story.created_at).toLocaleDateString('en-US', {
            day: 'numeric', month: 'long', year: 'numeric',
          })}
        </p>
      </main>

      <Drawer open={drawerOpen} onClose={close}>
        {profile?.username && (
          <div className="px-3 py-2 text-white/40 text-sm">{profile.username}</div>
        )}
        {creditsLeft > 0 && (
          <div className="mx-3 mb-2 text-xs text-violet-300 bg-violet-600/20 border border-violet-500/30 rounded-full px-3 py-1.5 w-fit">
            {creditsLeft} {creditsLeft === 1 ? 'credit' : 'credits'}
          </div>
        )}
        <div className="border-t border-white/10 my-2" />
        <Link to="/pricing" onClick={close} className="flex items-center gap-3 px-3 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors">
          <Zap className="w-4 h-4 text-violet-400" />
          Plans
        </Link>
        <Link to="/dashboard" onClick={close} className="flex items-center gap-3 px-3 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors">
          <ArrowLeft className="w-4 h-4 text-violet-400" />
          Dashboard
        </Link>
      </Drawer>
    </div>
  )
}
