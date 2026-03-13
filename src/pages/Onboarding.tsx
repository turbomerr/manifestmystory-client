import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, Loader2, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { interviewAPI, storyAPI, type Language } from '../lib/api'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

type Stage = 'language' | 'starting' | 'chatting' | 'completing' | 'generating'

const LANGUAGES: { code: Language; flag: string; label: string; sub: string }[] = [
  { code: 'tr', flag: '🇹🇷', label: 'Türkçe', sub: 'Görüşme ve hikaye Türkçe' },
  { code: 'en', flag: '🇬🇧', label: 'English', sub: 'Interview & story in English' },
  { code: 'de', flag: '🇩🇪', label: 'Deutsch', sub: 'Interview & Geschichte auf Deutsch' },
]

const UI = {
  tr: {
    selectTitle: 'Dil Seçin',
    selectSub: 'Görüşmeniz ve hikayeniz seçtiğiniz dilde oluşturulacak.',
    selectBtn: 'Devam Et',
    preparing: 'Aria hazırlanıyor...',
    generatingTitle: 'Hikayeniz Yazılıyor',
    generatingSub: 'GPT-4o paylaştığınız her detayı örüyor...',
    interviewTitle: 'Manifest Görüşmesi',
    completing: 'Hikayeniz birkaç saniye içinde oluşturuluyor...',
    placeholder: 'Düşüncelerinizi paylaşın...',
    hint: 'Enter ile gönder · Shift+Enter yeni satır',
    errStart: 'Görüşme başlatılamadı',
    errMsg: 'Mesaj gönderilemedi',
    errStory: 'Hikaye oluşturulamadı',
  },
  en: {
    selectTitle: 'Choose Language',
    selectSub: 'Your interview and story will be created in the selected language.',
    selectBtn: 'Continue',
    preparing: 'Aria is getting ready...',
    generatingTitle: 'Writing Your Story',
    generatingSub: 'GPT-4o is weaving every detail you shared...',
    interviewTitle: 'Manifestation Interview',
    completing: 'Your story will be created in a few seconds...',
    placeholder: 'Share your thoughts...',
    hint: 'Press Enter to send · Shift+Enter for new line',
    errStart: 'Could not start interview',
    errMsg: 'Could not send message',
    errStory: 'Could not generate story',
  },
  de: {
    selectTitle: 'Sprache wählen',
    selectSub: 'Dein Interview und deine Geschichte werden in der gewählten Sprache erstellt.',
    selectBtn: 'Weiter',
    preparing: 'Aria wird vorbereitet...',
    generatingTitle: 'Deine Geschichte wird geschrieben',
    generatingSub: 'GPT-4o verwebt jedes Detail, das du geteilt hast...',
    interviewTitle: 'Manifestations-Interview',
    completing: 'Deine Geschichte wird in wenigen Sekunden erstellt...',
    placeholder: 'Teile deine Gedanken...',
    hint: 'Enter zum Senden · Shift+Enter für neue Zeile',
    errStart: 'Interview konnte nicht gestartet werden',
    errMsg: 'Nachricht konnte nicht gesendet werden',
    errStory: 'Geschichte konnte nicht erstellt werden',
  },
}

const COUNTDOWN_MS = 5000

export default function Onboarding() {
  const [stage, setStage] = useState<Stage>('language')
  const [language, setLanguage] = useState<Language>('tr')
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [interviewId, setInterviewId] = useState('')
  const [questionNumber, setQuestionNumber] = useState(0)
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const bottomRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  const t = UI.en

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const startInterview = async (lang: Language) => {
    setLanguage(lang)
    setStage('starting')
    try {
      const { data } = await interviewAPI.start(lang)
      setInterviewId(data.interviewId)
      setMessages([{ role: 'assistant', content: data.message }])
      setQuestionNumber(data.questionNumber)
      setStage('chatting')
    } catch {
      toast.error(UI[lang].errStart)
      setStage('language')
    }
  }

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return

    setInput('')
    setLoading(true)
    const newMessages: Message[] = [...messages, { role: 'user', content: text }]
    setMessages(newMessages)

    try {
      const { data } = await interviewAPI.sendMessage(interviewId, text)
      setMessages([...newMessages, { role: 'assistant', content: data.message }])
      setQuestionNumber(data.questionNumber)

      if (data.completed) {
        setStage('completing')
        setCountdown(COUNTDOWN_MS)

        const interval = setInterval(() => {
          setCountdown(prev => {
            if (prev <= 100) {
              clearInterval(interval)
              return 0
            }
            return prev - 100
          })
        }, 100)

        setTimeout(() => {
          clearInterval(interval)
          generateStory()
        }, COUNTDOWN_MS)
      }
    } catch {
      toast.error(t.errMsg)
      setMessages(newMessages.slice(0, -1))
    } finally {
      setLoading(false)
    }
  }

  const generateStory = async () => {
    setStage('generating')
    try {
      const { data: story } = await storyAPI.generate(interviewId)
      navigate(`/stories/${story.id}`)
    } catch {
      toast.error(t.errStory)
      setStage('chatting')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const progressPct = Math.min((questionNumber / 8) * 100, 100)
  const countdownPct = (countdown / COUNTDOWN_MS) * 100

  // Language selection screen
  if (stage === 'language') {
    return (
      <div className="min-h-screen bg-[#060412] flex items-center justify-center px-6">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-violet-700/10 rounded-full blur-3xl pointer-events-none" />
        <div className="w-full max-w-md relative z-10 space-y-8 animate-fade-in">
          <div className="text-center space-y-2">
            <span className="heading-serif text-2xl font-semibold gradient-text block mb-1">
              ManifestMyStory
            </span>
            <h1 className="text-2xl font-semibold text-white">{UI.tr.selectTitle}</h1>
            <p className="text-white/45 text-sm">{UI.tr.selectSub}</p>
          </div>

          <div className="space-y-3">
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => startInterview(lang.code)}
                className="w-full glass-hover card flex items-center gap-4 text-left group hover:border-violet-500/40 transition-all duration-200"
              >
                <span className="text-3xl">{lang.flag}</span>
                <div className="flex-1">
                  <p className="text-white font-semibold">{lang.label}</p>
                  <p className="text-white/40 text-sm">{lang.sub}</p>
                </div>
                <span className="text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity text-sm">
                  →
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (stage === 'starting') {
    return (
      <div className="min-h-screen bg-[#060412] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-8 h-8 text-violet-400 animate-spin mx-auto" />
          <p className="text-white/50">{t.preparing}</p>
        </div>
      </div>
    )
  }

  if (stage === 'generating') {
    return (
      <div className="min-h-screen bg-[#060412] flex items-center justify-center">
        <div className="text-center space-y-6 max-w-md px-6">
          <div className="w-16 h-16 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8 text-violet-400 animate-pulse-slow" />
          </div>
          <div>
            <h2 className="heading-serif text-2xl font-semibold text-white mb-3">
              {t.generatingTitle}
            </h2>
            <p className="text-white/50 text-sm leading-relaxed">{t.generatingSub}</p>
          </div>
          <div className="h-1 bg-white/10 rounded-full overflow-hidden w-48 mx-auto">
            <div className="h-full bg-gradient-to-r from-violet-500 to-amber-400 rounded-full animate-pulse w-3/4" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#060412] flex flex-col">
      {/* Header */}
      <div className="glass border-b border-white/5 px-6 py-4">
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="heading-serif text-lg font-semibold gradient-text">
                {t.interviewTitle}
              </span>
              <span className="text-lg">{LANGUAGES.find(l => l.code === language)?.flag}</span>
            </div>
            <span className="text-white/40 text-sm">
              {Math.min(questionNumber, 8)} / 8
            </span>
          </div>
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-amber-400 rounded-full transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-slide-up`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-violet-600/30 border border-violet-500/40 flex items-center justify-center flex-shrink-0 mr-3 mt-1">
                  <Sparkles className="w-4 h-4 text-violet-400" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-violet-600 text-white rounded-tr-sm'
                    : 'glass text-white/85 rounded-tl-sm'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start animate-fade-in">
              <div className="w-8 h-8 rounded-full bg-violet-600/30 border border-violet-500/40 flex items-center justify-center flex-shrink-0 mr-3 mt-1">
                <Sparkles className="w-4 h-4 text-violet-400" />
              </div>
              <div className="glass rounded-2xl rounded-tl-sm px-5 py-4">
                <div className="flex gap-1.5">
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      className="w-2 h-2 bg-white/40 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {stage === 'completing' && (
            <div className="flex flex-col items-center gap-3 py-6 animate-fade-in">
              <p className="text-white/50 text-sm">{t.completing}</p>
              <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-amber-400 rounded-full transition-all duration-100"
                  style={{ width: `${countdownPct}%` }}
                />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      {stage === 'chatting' && (
        <div className="glass border-t border-white/5 px-6 py-4">
          <div className="max-w-2xl mx-auto flex gap-3">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.placeholder}
              rows={2}
              disabled={loading}
              className="input-field resize-none flex-1 text-sm"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="btn-primary px-4 self-end flex items-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="text-white/25 text-xs text-center mt-2">{t.hint}</p>
        </div>
      )}
    </div>
  )
}
