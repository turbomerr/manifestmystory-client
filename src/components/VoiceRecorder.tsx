import { useRef, useState, useEffect } from 'react'
import { Mic, Square, Play, Pause, Upload, Loader2, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface VoiceRecorderProps {
  onVoiceCloned: (voiceId: string) => void
  storyId: string
  onAudioGenerated: (audioUrl: string) => void
}

type Stage = 'idle' | 'recording' | 'preview' | 'uploading'

export default function VoiceRecorder({ onVoiceCloned, storyId, onAudioGenerated }: VoiceRecorderProps) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const previewUrlRef = useRef<string | null>(null)

  const [stage, setStage] = useState<Stage>('idle')
  const [seconds, setSeconds] = useState(0)
  const [recordedSeconds, setRecordedSeconds] = useState(0)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playProgress, setPlayProgress] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      stopAudio()
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
      if (timerRef.current) clearInterval(timerRef.current)
      if (progressRef.current) clearInterval(progressRef.current)
    }
  }, [])

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    if (progressRef.current) clearInterval(progressRef.current)
    setIsPlaying(false)
    setPlayProgress(0)
  }

  const startRecording = async () => {
    stopAudio()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      chunksRef.current = []

      mr.ondataavailable = e => chunksRef.current.push(e.data)
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        setAudioBlob(blob)
        if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
        previewUrlRef.current = URL.createObjectURL(blob)
        stream.getTracks().forEach(t => t.stop())
        setRecordedSeconds(seconds)
        setStage('preview')
        setPlayProgress(0)
      }

      mr.start()
      mediaRecorderRef.current = mr
      setStage('recording')
      setSeconds(0)
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
    } catch {
      toast.error('Microphone access denied')
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    if (timerRef.current) clearInterval(timerRef.current)
  }

  const togglePlay = () => {
    if (!previewUrlRef.current) return

    if (isPlaying) {
      stopAudio()
      return
    }

    const audio = new Audio(previewUrlRef.current)
    audioRef.current = audio
    audio.play()
    setIsPlaying(true)

    progressRef.current = setInterval(() => {
      if (!audio.duration) return
      setPlayProgress((audio.currentTime / audio.duration) * 100)
    }, 100)

    audio.onended = () => {
      if (progressRef.current) clearInterval(progressRef.current)
      setIsPlaying(false)
      setPlayProgress(0)
      audioRef.current = null
    }
  }

  const handleDiscard = () => {
    stopAudio()
    setAudioBlob(null)
    setRecordedSeconds(0)
    setPlayProgress(0)
    setStage('idle')
  }

  const handleUpload = async () => {
    if (!audioBlob) return

    if (recordedSeconds < 5) {
      toast.error('Recording too short. Record at least 5 seconds.')
      return
    }

    stopAudio()
    setStage('uploading')

    try {
      const { voiceAPI } = await import('../lib/api')
      const { data: { voiceId } } = await voiceAPI.clone(audioBlob, storyId)
      onVoiceCloned(voiceId)

      const { data: { audioUrl } } = await voiceAPI.generate(storyId, voiceId)
      onAudioGenerated(audioUrl)
      toast.success('Your audio story is ready!')
    } catch (err: unknown) {
      const msg = err instanceof Error
        ? err.message
        : 'Error generating audio'
      toast.error(msg, { duration: 5000 })
      setStage('preview')
    }
  }

  const formatSec = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`

  return (
    <div className="card space-y-6">
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-white">Record Your Voice</h3>
        <p className="text-white/50 text-sm">
          Record 30–60 seconds of clear speech. The longer, the better.
        </p>
      </div>

      {stage === 'idle' && (
        <button
          onClick={startRecording}
          className="w-full btn-primary flex items-center justify-center gap-2 py-4"
        >
          <Mic className="w-5 h-5" />
          Start Recording
        </button>
      )}

      {stage === 'recording' && (
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
            <span className="text-white font-mono text-xl">{formatSec(seconds)}</span>
          </div>
          <button
            onClick={stopRecording}
            className="w-full btn-secondary flex items-center justify-center gap-2 py-4 border-red-500/40 text-red-400"
          >
            <Square className="w-5 h-5" />
            Stop Recording
          </button>
        </div>
      )}

      {stage === 'preview' && (
        <div className="space-y-4">
          <p className="text-center text-white/60 text-sm">
            Recording complete — {formatSec(recordedSeconds)}
          </p>

          {/* Audio preview player */}
          <div className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 space-y-2">
            <div className="flex items-center gap-3">
              <button
                onClick={togglePlay}
                className="w-9 h-9 rounded-full bg-violet-600/30 border border-violet-500/40 flex items-center justify-center hover:bg-violet-600/50 transition-colors flex-shrink-0"
              >
                {isPlaying
                  ? <Pause className="w-4 h-4 text-violet-300" />
                  : <Play className="w-4 h-4 text-violet-300 ml-0.5" />}
              </button>
              <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full transition-all duration-100"
                  style={{ width: `${playProgress}%` }}
                />
              </div>
              <span className="text-white/40 text-xs font-mono w-10 text-right">
                {formatSec(recordedSeconds)}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={startRecording}
              className="flex-1 btn-secondary flex items-center justify-center gap-2 text-sm"
            >
              <Mic className="w-4 h-4" />
              Record Again
            </button>
            <button
              onClick={handleDiscard}
              className="btn-ghost border border-white/10 px-4 flex items-center gap-2 text-sm text-red-400 hover:text-red-300 hover:border-red-500/30"
            >
              <Trash2 className="w-4 h-4" />
              Discard
            </button>
          </div>

          <button
            onClick={handleUpload}
            className="w-full btn-primary flex items-center justify-center gap-2 py-4"
          >
            <Upload className="w-5 h-5" />
            Generate My Story Audio
          </button>
        </div>
      )}

      {stage === 'uploading' && (
        <div className="flex flex-col items-center gap-3 py-4">
          <Loader2 className="w-8 h-8 text-violet-400 animate-spin" />
          <p className="text-white/60 text-sm">Cloning your voice and generating story audio...</p>
        </div>
      )}
    </div>
  )
}
