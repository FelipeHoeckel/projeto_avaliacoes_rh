import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase/client'

export interface PermissaoDetalhe {
  permissao: boolean
  nivel_acesso?: string
  usuarios_especificos?: string[]
  editar?: boolean
}

export interface UserProfile {
  id: string
  nome: string
  email: string
  role: 'Admin' | 'Gestor' | 'RH' | 'Colaborador'
  status: boolean
  avatar_url?: string
  grupo_id?: string
}

interface AuthContextType {
  user: User | null
  session: Session | null
  profile: UserProfile | null
  permissions: Record<string, boolean>
  permissionDetails: Record<string, PermissaoDetalhe>
  signUp: (email: string, password: string) => Promise<{ error: any }>
  signIn: (email: string, password: string) => Promise<{ error: any }>
  signOut: () => Promise<{ error: any }>
  loading: boolean
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [permissions, setPermissions] = useState<Record<string, boolean>>({})
  const [permissionDetails, setPermissionDetails] = useState<Record<string, PermissaoDetalhe>>({})
  const [loading, setLoading] = useState(true)

  const fetchProfileAndPermissions = useCallback(async (userId: string) => {
    try {
      const { data: profileData, error: profileError } = await supabase
        .from('usuarios' as any)
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (profileError) {
        console.error('Error fetching profile:', profileError)
      }

      const { data: permsData, error: permsError } = await supabase
        .from('permissoes_usuario' as any)
        .select('*')
        .eq('usuario_id', userId)
        .is('setor_id', null)

      if (permsError) {
        console.error('Error fetching permissions:', permsError)
      }

      let groupPermsData: any[] = []
      if (profileData?.grupo_id) {
        const { data } = await supabase
          .from('permissoes_grupo')
          .select('*')
          .eq('grupo_id', profileData.grupo_id)
        if (data) groupPermsData = data
      }

      const perms: Record<string, boolean> = {}
      const permsDet: Record<string, PermissaoDetalhe> = {}

      const normalizeKey = (k: string) => {
        if (!k) return ''
        return k
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
      }

      const consolidatedMap: Record<string, any> = {}

      groupPermsData.forEach((p) => {
        const key = p.funcionalidade?.trim() || ''
        if (!key) return
        const nKey = normalizeKey(key)
        consolidatedMap[nKey] = p
        consolidatedMap[key] = p
      })

      if (permsData) {
        permsData.forEach((p: any) => {
          const key = p.funcionalidade?.trim() || ''
          if (!key) return
          const nKey = normalizeKey(key)

          // Permissões diretas do usuário sobrepõem as permissões do grupo
          consolidatedMap[nKey] = p
          consolidatedMap[key] = p
        })
      }

      Object.keys(consolidatedMap).forEach((key) => {
        const p = consolidatedMap[key]
        const hasAccess = p.permissao === true || p.editar === true
        perms[key] = hasAccess
        permsDet[key] = {
          permissao: p.permissao === true,
          nivel_acesso: p.nivel_acesso,
          usuarios_especificos: p.usuarios_especificos,
          editar: p.editar === true,
        }
      })

      setProfile(profileData as UserProfile | null)
      setPermissions(perms)
      setPermissionDetails(permsDet)
      setLoading(false)
    } catch (err) {
      console.error('Exception fetching profile:', err)
      setProfile(null)
      setPermissions({})
      setPermissionDetails({})
      setLoading(false)
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser()
    if (currentUser) {
      await fetchProfileAndPermissions(currentUser.id)
    }
  }, [fetchProfileAndPermissions])

  useEffect(() => {
    let mounted = true
    let realtimeSubscription: any = null

    const setupRealtime = (userId: string) => {
      if (realtimeSubscription) {
        supabase.removeChannel(realtimeSubscription)
      }
      realtimeSubscription = supabase
        .channel('auth-permissions')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'permissoes_usuario',
            filter: `usuario_id=eq.${userId}`,
          },
          () => {
            fetchProfileAndPermissions(userId)
          },
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'permissoes_grupo',
          },
          () => {
            fetchProfileAndPermissions(userId)
          },
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'usuarios',
            filter: `id=eq.${userId}`,
          },
          () => {
            fetchProfileAndPermissions(userId)
          },
        )
        .subscribe()
    }

    const loadSession = async () => {
      let current: Session | null = null
      try {
        const {
          data: { session: s },
        } = await supabase.auth.getSession()
        current = s
      } catch (err) {
        // Contenção de lock: espera e tenta de novo. Nunca limpa a sessão por causa de erro de lock;
        // se a segunda tentativa falhar, o onAuthStateChange (INITIAL_SESSION) entrega a sessão.
        console.warn('getSession lock contention, retrying:', err)
        await new Promise((resolve) => setTimeout(resolve, 500))
        if (!mounted) return
        try {
          const {
            data: { session: s2 },
          } = await supabase.auth.getSession()
          current = s2
        } catch (err2) {
          console.error('Retry do getSession falhou:', err2)
          return
        }
      }

      if (!mounted) return
      applySession(current)
    }

    // Aplica a sessão ao estado. Chamadas ao Supabase ficam fora do callback de auth.
    const applySession = (current: Session | null) => {
      setSession(current)
      setUser(current?.user ?? null)
      if (current?.user) {
        setupRealtime(current.user.id)
        fetchProfileAndPermissions(current.user.id)
      } else {
        if (realtimeSubscription) {
          supabase.removeChannel(realtimeSubscription)
          realtimeSubscription = null
        }
        setProfile(null)
        setPermissions({})
        setPermissionDetails({})
        setLoading(false)
      }
    }

    loadSession()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, current) => {
      // Estado síncrono apenas; o trabalho com o Supabase (queries/realtime) é adiado
      // para fora do ciclo de lock do auth, evitando "lock stolen" e travamentos no login.
      setSession(current)
      setUser(current?.user ?? null)
      if (current?.user) {
        setLoading(true)
        setTimeout(() => {
          if (mounted) applySession(current)
        }, 0)
      } else {
        setTimeout(() => {
          if (mounted) applySession(null)
        }, 0)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
      if (realtimeSubscription) {
        supabase.removeChannel(realtimeSubscription)
      }
    }
  }, [fetchProfileAndPermissions])

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/` },
    })
    return { error }
  }

  const signIn = async (email: string, password: string) => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setLoading(false)
      }
      return { error }
    } catch (err) {
      // Falha inesperada (ex.: rede): nunca propaga exceção para a tela de login.
      setLoading(false)
      return { error: err }
    }
  }

  const signOut = async () => {
    setLoading(true)
    const { error } = await supabase.auth.signOut()
    setLoading(false)
    return { error }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        permissions,
        permissionDetails,
        signUp,
        signIn,
        signOut,
        loading,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
