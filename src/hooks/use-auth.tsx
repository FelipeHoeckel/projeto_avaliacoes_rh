import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase/client'

export interface UserProfile {
  id: string
  nome: string
  email: string
  role: 'Admin' | 'Gestor' | 'RH' | 'Colaborador'
  status: boolean
  avatar_url?: string
}

interface AuthContextType {
  user: User | null
  session: Session | null
  profile: UserProfile | null
  permissions: Record<string, boolean>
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
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const fetchProfileAndPermissions = async (userId: string) => {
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
          .select('funcionalidade, permissao')
          .eq('usuario_id', userId)
          .is('setor_id', null)

        if (permsError) {
          console.error('Error fetching permissions:', permsError)
        }

        const perms: Record<string, boolean> = {}
        if (permsData) {
          permsData.forEach((p: any) => {
            perms[p.funcionalidade] = p.permissao
          })
        }

        if (mounted) {
          setProfile(profileData as UserProfile | null)
          setPermissions(perms)
          setLoading(false)
        }
      } catch (err) {
        console.error('Exception fetching profile:', err)
        if (mounted) {
          setProfile(null)
          setPermissions({})
          setLoading(false)
        }
      }
    }

    const refreshProfile = async () => {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser()
      if (currentUser) {
        await fetchProfileAndPermissions(currentUser.id)
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      if (session?.user) {
        setLoading(true)
        fetchProfileAndPermissions(session.user.id)
      } else {
        setProfile(null)
        setPermissions({})
        setLoading(false)
      }
    })

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setUser(session?.user ?? null)
        if (session?.user) {
          fetchProfileAndPermissions(session.user.id)
        } else {
          setLoading(false)
        }
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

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
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setLoading(false)
    }
    return { error }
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
