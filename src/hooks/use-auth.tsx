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

      groupPermsData.forEach((p) => {
        const key = p.funcionalidade?.trim() || ''
        if (!key) return
        const nKey = normalizeKey(key)
        perms[key] = p.permissao || p.editar
        perms[nKey] = p.permissao || p.editar
        permsDet[key] = {
          permissao: p.permissao,
          nivel_acesso: p.nivel_acesso,
          usuarios_especificos: p.usuarios_especificos,
          editar: p.editar,
        }
        permsDet[nKey] = permsDet[key]
      })

      if (permsData) {
        permsData.forEach((p: any) => {
          const key = p.funcionalidade?.trim() || ''
          if (!key) return
          const nKey = normalizeKey(key)
          const existingDet = permsDet[key] || permsDet[nKey] || {}

          const mergedPermissao = p.permissao === true || existingDet.permissao === true
          const mergedEditar = p.editar === true || existingDet.editar === true

          perms[key] = mergedPermissao || mergedEditar
          perms[nKey] = mergedPermissao || mergedEditar

          permsDet[key] = {
            permissao: mergedPermissao,
            nivel_acesso: p.nivel_acesso || existingDet.nivel_acesso,
            usuarios_especificos: p.usuarios_especificos || existingDet.usuarios_especificos,
            editar: mergedEditar,
          }
          permsDet[nKey] = permsDet[key]
        })
      }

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

    const loadSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (mounted) {
        setSession(session)
        setUser(session?.user ?? null)
        if (session?.user) {
          fetchProfileAndPermissions(session.user.id)
        } else {
          setLoading(false)
        }
      }
    }

    loadSession()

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

    return () => {
      mounted = false
      subscription.unsubscribe()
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
