import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { login, logout as revokeSession } from '../api'
import { useAuthStore } from '../store/auth-store'

/** Where to go after sign-in: the page that asked for it, or the students page. */
const safeNext = (next: string | null) => (next && next.startsWith('/') && !next.startsWith('//') ? next : '/students')

export const useLoginMutation = (options?: { onError?: (e: Error) => void }) => {
  const setSession = useAuthStore((s) => s.setSession)
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  return useMutation({
    mutationFn: login,
    onSuccess: (session, values) => {
      setSession(session, values.remember)
      qc.clear()
      navigate(safeNext(params.get('next')), { replace: true })
    },
    onError: (e) => options?.onError?.(e),
  })
}

export const useLogout = () => {
  const qc = useQueryClient()
  const navigate = useNavigate()
  return () => {
    const { refreshToken, accessToken, logout } = useAuthStore.getState()
    void revokeSession(refreshToken, accessToken)
    logout()
    qc.clear()
    navigate('/auth/login', { replace: true })
  }
}
