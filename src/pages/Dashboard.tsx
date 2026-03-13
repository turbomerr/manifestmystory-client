import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Play, BookOpen, Loader2, LogOut, Sparkles, Zap, Repeat, Menu } from 'lucide-react'
import toast from 'react-hot-toast'
import { storyAPI, type Story } from '../lib/api'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { useProfile } from '../hooks/useProfile'
import Drawer from '../components/Drawer'

const PLAN_LABELS = {
  free: { label: 'Free', color: 'text-white/50 bg-white/5 border-white/10' },
  one_time: { label: 'Single Story', color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
  subscription: { label: 'Monthly Plan', color: 'text-violet-400 bg-violet-400/10 border-violet-400/20' },
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
}

function StoryCard({ story }: { story: Story }) {
  const preview = story.content?.slice(0, 160)
  return (
    <Link
      to={`/stories/${story.id}`}
      className="glass-hover card group hover:border-violet-500/30 transition-all duration-300 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
          <BookOpen className="w-5 h-5 text-violet-400" />
        </div>
        {story.audio_url && (
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-full px-2.5 py-1">
            <Play className="w-3 h-3" />
            Audio Ready
          </span>
        )}
      </div>
      <div className="flex-1">
        <p className="text-white/75 text-sm leading-relaxed line-clamp-4">{preview}...</p>
      </div>
      <p className="text-white/30 text-xs">{formatDate(story.created_at)}</p>
    </Link>
  )
}

export default function Dashboard() {
  const [stories, setStories] = useState<Story[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { profile, refetch: refetchProfile } = useProfile()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const paymentHandled = useRef(false)

  useEffect(() => {
    loadStories()
    if (params.get('payment') === 'success' && !paymentHandled.current) {
      paymentHandled.current = true
      setParams({}, { replace: true })
      toast.success('Payment successful! Loading your credits...', { duration: 4000 })
      let attempts = 0
      const poll = setInterval(async () => {
        attempts++
        const updated = await refetchProfile()
        if ((updated?.voice_credits ?? 0) > 0 || attempts >= 8) {
          clearInterval(poll)
          if ((updated?.voice_credits ?? 0) > 0) {
            toast.success('Credits loaded to your account!', { duration: 4000 })
          }
        }
      }, 2000)
    }
  }, [])

  const loadStories = async () => {
    try {
      const { data } = await storyAPI.list()
      setStories(data)
    } catch {
      toast.error('Failed to load stories')
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate('/')
  }

  const planInfo = profile ? PLAN_LABELS[profile.plan] : null
  const [drawerOpen, setDrawerOpen] = useState(false)
  const close = () => setDrawerOpen(false)

  return (
    <div className="min-h-screen bg-[#060412]">
      <nav className="glass border-b border-white/5 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <span className="heading-serif text-xl font-semibold gradient-text">ManifestMyStory</span>

          {/* Desktop nav */}
          <div className="hidden sm:flex items-center gap-4">
            {planInfo && (
              <span className={`text-xs border rounded-full px-2.5 py-1 ${planInfo.color}`}>
                {planInfo.label}
              </span>
            )}
            <Link to="/pricing" className="text-white/50 hover:text-white/90 text-sm transition-colors">
              Plans
            </Link>
            <span className="text-white/40 text-sm">
              {profile?.username ?? user?.email}
            </span>
            <button onClick={handleSignOut} className="btn-ghost flex items-center gap-2 text-sm">
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>

          {/* Mobile hamburger */}
          <button onClick={() => setDrawerOpen(true)} className="sm:hidden btn-ghost p-2">
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Credits banner for paid plans */}
        {profile && profile.plan !== 'free' && (
          <div className="glass rounded-2xl p-4 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {profile.plan === 'subscription'
                ? <Repeat className="w-5 h-5 text-violet-400" />
                : <Zap className="w-5 h-5 text-amber-400" />}
              <div>
                <p className="text-white text-sm font-medium">
                  {profile.voice_credits} voice {profile.voice_credits === 1 ? 'credit' : 'credits'} remaining
                </p>
                <p className="text-white/40 text-xs">
                  {profile.plan === 'subscription'
                    ? '5 credits automatically renewed each month'
                    : 'One-time purchase'}
                </p>
              </div>
            </div>
            {profile.voice_credits === 0 && (
              <Link to="/pricing" className="btn-primary text-sm py-2 px-4">
                Get Credits
              </Link>
            )}
          </div>
        )}

        {/* Free plan upgrade nudge */}
        {profile?.plan === 'free' && (
          <div className="glass rounded-2xl p-4 mb-8 flex items-center justify-between border-amber-500/15">
            <div>
              <p className="text-white text-sm font-medium">Bring your story to life with your voice</p>
              <p className="text-white/40 text-xs">Voice cloning available from $9</p>
            </div>
            <Link to="/pricing" className="btn-secondary text-sm py-2 px-4 border-amber-500/30 text-amber-400">
              View Plans
            </Link>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="heading-serif text-3xl font-semibold text-white mb-1">
              My Manifest Stories
            </h1>
            <p className="text-white/40 text-sm">
              {stories.length === 0 ? 'No stories yet' : `${stories.length} ${stories.length === 1 ? 'story' : 'stories'}`}
            </p>
          </div>
          <Link to="/onboarding" className="btn-primary flex items-center gap-2 self-start sm:self-auto">
            <Plus className="w-5 h-5" />
            New Story
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
          </div>
        ) : stories.length === 0 ? (
          <div className="text-center py-24 space-y-6">
            <div className="w-20 h-20 rounded-2xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center mx-auto">
              <Sparkles className="w-10 h-10 text-violet-500/60" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white mb-2">Create your first story</h2>
              <p className="text-white/40 text-sm max-w-md mx-auto">
                Talk with Aria, share your dreams and create the voice of your future.
              </p>
            </div>
            <Link to="/onboarding" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Get Started
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {stories.map(story => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        )}
      </main>

      <Drawer open={drawerOpen} onClose={close}>
        {planInfo && (
          <div className={`mx-3 mb-2 text-xs border rounded-full px-3 py-1.5 w-fit ${planInfo.color}`}>
            {planInfo.label}
          </div>
        )}
        <div className="px-3 py-2 text-white/40 text-sm">{profile?.username ?? user?.email}</div>
        <div className="border-t border-white/10 my-2" />
        <Link to="/pricing" onClick={close} className="flex items-center gap-3 px-3 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors">
          <Zap className="w-4 h-4 text-violet-400" />
          Plans
        </Link>
        <div className="border-t border-white/10 my-2" />
        <button onClick={() => { close(); handleSignOut() }} className="flex items-center gap-3 px-3 py-3 rounded-xl text-white/80 hover:text-white hover:bg-white/5 transition-colors w-full text-left">
          <LogOut className="w-4 h-4 text-red-400" />
          Sign Out
        </button>
      </Drawer>
    </div>
  )
}
