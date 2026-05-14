import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'

const Index = () => {
  const navigate = useNavigate()
  const { profile, permissions, loading } = useAuth()

  useEffect(() => {
    if (loading) return

    const isAdmin = profile?.role === 'Admin'

    if (isAdmin) {
      navigate('/cadastros', { replace: true })
    } else {
      if (permissions['avaliacoes']) {
        navigate('/avaliacoes', { replace: true })
      } else if (
        permissions['colaboradores'] ||
        permissions['setores'] ||
        permissions['descritivos']
      ) {
        navigate('/cadastros', { replace: true })
      } else if (permissions['pdi']) {
        navigate('/pdi', { replace: true })
      } else if (permissions['pdc']) {
        navigate('/pdc', { replace: true })
      } else if (permissions['relatorios']) {
        navigate('/relatorios', { replace: true })
      } else {
        navigate('/configuracoes', { replace: true })
      }
    }
  }, [profile, permissions, loading, navigate])

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#ea5543] border-t-transparent" />
    </div>
  )
}

export default Index
