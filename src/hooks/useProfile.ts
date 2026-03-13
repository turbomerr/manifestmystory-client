import { useState, useEffect, useCallback } from 'react'
import { authAPI, type Profile } from '../lib/api'

export function useProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async (): Promise<Profile | null> => {
    try {
      const { data } = await authAPI.getProfile()
      setProfile(data)
      return data
    } catch {
      setProfile(null)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetch() }, [fetch])

  return { profile, loading, refetch: fetch }
}
