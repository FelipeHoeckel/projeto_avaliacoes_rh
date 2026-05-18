// AVOID UPDATING THIS FILE DIRECTLY. It is automatically generated.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.4'
  }
  public: {
    Tables: {
      agendamentos_recorrentes: {
        Row: {
          ciclo_nome: string | null
          colaborador_id: string
          data_atualizacao: string
          data_criacao: string
          frequencia_dias: number
          id: string
          proxima_data_avaliacao: string
          status: string
        }
        Insert: {
          ciclo_nome?: string | null
          colaborador_id: string
          data_atualizacao?: string
          data_criacao?: string
          frequencia_dias: number
          id?: string
          proxima_data_avaliacao: string
          status?: string
        }
        Update: {
          ciclo_nome?: string | null
          colaborador_id?: string
          data_atualizacao?: string
          data_criacao?: string
          frequencia_dias?: number
          id?: string
          proxima_data_avaliacao?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'agendamentos_recorrentes_colaborador_id_fkey'
            columns: ['colaborador_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          created_at: string | null
          entity_id: string
          entity_name: string
          entity_type: string
          field_changed: string
          id: string
          new_value: string | null
          old_value: string | null
          timestamp: string | null
          user_id: string | null
        }
        Insert: {
          action: string
          created_at?: string | null
          entity_id: string
          entity_name: string
          entity_type: string
          field_changed: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          timestamp?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          entity_id?: string
          entity_name?: string
          entity_type?: string
          field_changed?: string
          id?: string
          new_value?: string | null
          old_value?: string | null
          timestamp?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      avaliacoes: {
        Row: {
          ciclo: string
          ciclo_recorrente: boolean
          colaborador_id: string
          created_at: string
          data_limite: string | null
          data_ultima_edicao: string | null
          data_vencimento: string | null
          descricao: string | null
          gestor_id: string | null
          id: string
          status: string
          tipo_ciclo: string | null
        }
        Insert: {
          ciclo: string
          ciclo_recorrente?: boolean
          colaborador_id: string
          created_at?: string
          data_limite?: string | null
          data_ultima_edicao?: string | null
          data_vencimento?: string | null
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          status?: string
          tipo_ciclo?: string | null
        }
        Update: {
          ciclo?: string
          ciclo_recorrente?: boolean
          colaborador_id?: string
          created_at?: string
          data_limite?: string | null
          data_ultima_edicao?: string | null
          data_vencimento?: string | null
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          status?: string
          tipo_ciclo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'avaliacoes_colaborador_id_fkey'
            columns: ['colaborador_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'avaliacoes_gestor_id_fkey'
            columns: ['gestor_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
        ]
      }
      ciclos_avaliacao: {
        Row: {
          ativo: boolean
          created_at: string
          data_atualizacao: string | null
          data_criacao: string | null
          descricao: string | null
          dias: number
          id: string
          nome: string
          status: string | null
          tipo: string
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          data_atualizacao?: string | null
          data_criacao?: string | null
          descricao?: string | null
          dias?: number
          id?: string
          nome: string
          status?: string | null
          tipo?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          data_atualizacao?: string | null
          data_criacao?: string | null
          descricao?: string | null
          dias?: number
          id?: string
          nome?: string
          status?: string | null
          tipo?: string
        }
        Relationships: []
      }
      colaboradores: {
        Row: {
          avatar_url: string | null
          cpf: string | null
          created_at: string
          eh_gestor: boolean
          email: string | null
          grupo_id: string | null
          id: string
          nome: string
          status: string
          telefone: string | null
        }
        Insert: {
          avatar_url?: string | null
          cpf?: string | null
          created_at?: string
          eh_gestor?: boolean
          email?: string | null
          grupo_id?: string | null
          id?: string
          nome: string
          status?: string
          telefone?: string | null
        }
        Update: {
          avatar_url?: string | null
          cpf?: string | null
          created_at?: string
          eh_gestor?: boolean
          email?: string | null
          grupo_id?: string | null
          id?: string
          nome?: string
          status?: string
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'colaboradores_grupo_id_fkey'
            columns: ['grupo_id']
            isOneToOne: false
            referencedRelation: 'grupos_permissao'
            referencedColumns: ['id']
          },
        ]
      }
      configuracoes: {
        Row: {
          chave: string
          created_at: string
          id: string
          updated_at: string
          valor: Json
        }
        Insert: {
          chave: string
          created_at?: string
          id?: string
          updated_at?: string
          valor: Json
        }
        Update: {
          chave?: string
          created_at?: string
          id?: string
          updated_at?: string
          valor?: Json
        }
        Relationships: []
      }
      criterios_avaliacao: {
        Row: {
          created_at: string
          descricao: string | null
          descritivo_funcao_id: string | null
          dimensao_id: string | null
          id: string
          titulo: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          descritivo_funcao_id?: string | null
          dimensao_id?: string | null
          id?: string
          titulo: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          descritivo_funcao_id?: string | null
          dimensao_id?: string | null
          id?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'criterios_avaliacao_descritivo_funcao_id_fkey'
            columns: ['descritivo_funcao_id']
            isOneToOne: false
            referencedRelation: 'descritivos_funcao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'criterios_avaliacao_dimensao_id_fkey'
            columns: ['dimensao_id']
            isOneToOne: false
            referencedRelation: 'dimensoes_avaliacao'
            referencedColumns: ['id']
          },
        ]
      }
      descritivos_funcao: {
        Row: {
          atividades_especificas: string | null
          atividades_gerais: string | null
          ativo: boolean
          autonomia: string | null
          cbo: string | null
          competencia_tecnica: string | null
          created_at: string
          eh_cargo_gestao: boolean
          habilidades_aptidoes: string | null
          id: string
          missao: string | null
          nome: string
          tipo: string | null
        }
        Insert: {
          atividades_especificas?: string | null
          atividades_gerais?: string | null
          ativo?: boolean
          autonomia?: string | null
          cbo?: string | null
          competencia_tecnica?: string | null
          created_at?: string
          eh_cargo_gestao?: boolean
          habilidades_aptidoes?: string | null
          id?: string
          missao?: string | null
          nome: string
          tipo?: string | null
        }
        Update: {
          atividades_especificas?: string | null
          atividades_gerais?: string | null
          ativo?: boolean
          autonomia?: string | null
          cbo?: string | null
          competencia_tecnica?: string | null
          created_at?: string
          eh_cargo_gestao?: boolean
          habilidades_aptidoes?: string | null
          id?: string
          missao?: string | null
          nome?: string
          tipo?: string | null
        }
        Relationships: []
      }
      dimensoes_avaliacao: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          nome: string
          peso: number
          tipo: string
          tipo_dimensao: string
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          peso?: number
          tipo?: string
          tipo_dimensao?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          peso?: number
          tipo?: string
          tipo_dimensao?: string
        }
        Relationships: []
      }
      grupos_permissao: {
        Row: {
          created_at: string
          descricao: string | null
          id: string
          nome: string
        }
        Insert: {
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
        }
        Update: {
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
        }
        Relationships: []
      }
      historico_cargos: {
        Row: {
          atualiza_data_ciclo_recorrente: boolean
          ciclos_experiencia_ids: Json | null
          colaborador_id: string
          created_at: string
          data_ingresso: string
          descritivo_funcao_id: string
          id: string
          necessita_experiencia: boolean
          proxima_recorrencia: string | null
          status: string
        }
        Insert: {
          atualiza_data_ciclo_recorrente?: boolean
          ciclos_experiencia_ids?: Json | null
          colaborador_id: string
          created_at?: string
          data_ingresso: string
          descritivo_funcao_id: string
          id?: string
          necessita_experiencia?: boolean
          proxima_recorrencia?: string | null
          status?: string
        }
        Update: {
          atualiza_data_ciclo_recorrente?: boolean
          ciclos_experiencia_ids?: Json | null
          colaborador_id?: string
          created_at?: string
          data_ingresso?: string
          descritivo_funcao_id?: string
          id?: string
          necessita_experiencia?: boolean
          proxima_recorrencia?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'historico_cargos_colaborador_id_fkey'
            columns: ['colaborador_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'historico_cargos_descritivo_funcao_id_fkey'
            columns: ['descritivo_funcao_id']
            isOneToOne: false
            referencedRelation: 'descritivos_funcao'
            referencedColumns: ['id']
          },
        ]
      }
      historico_contratos: {
        Row: {
          colaborador_id: string
          created_at: string
          data_contratacao: string
          data_desligamento: string | null
          id: string
          status: string
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          data_contratacao: string
          data_desligamento?: string | null
          id?: string
          status?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_contratacao?: string
          data_desligamento?: string | null
          id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'historico_contratos_colaborador_id_fkey'
            columns: ['colaborador_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
        ]
      }
      historico_setores: {
        Row: {
          atualiza_data_ciclo_recorrente: boolean
          ciclos_experiencia_ids: Json | null
          colaborador_id: string
          created_at: string
          data_ingresso: string
          id: string
          necessita_experiencia: boolean
          proxima_recorrencia: string | null
          setor_id: string
          status: string
        }
        Insert: {
          atualiza_data_ciclo_recorrente?: boolean
          ciclos_experiencia_ids?: Json | null
          colaborador_id: string
          created_at?: string
          data_ingresso: string
          id?: string
          necessita_experiencia?: boolean
          proxima_recorrencia?: string | null
          setor_id: string
          status?: string
        }
        Update: {
          atualiza_data_ciclo_recorrente?: boolean
          ciclos_experiencia_ids?: Json | null
          colaborador_id?: string
          created_at?: string
          data_ingresso?: string
          id?: string
          necessita_experiencia?: boolean
          proxima_recorrencia?: string | null
          setor_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'historico_setores_colaborador_id_fkey'
            columns: ['colaborador_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'historico_setores_setor_id_fkey'
            columns: ['setor_id']
            isOneToOne: false
            referencedRelation: 'setores'
            referencedColumns: ['id']
          },
        ]
      }
      notas_avaliacao: {
        Row: {
          avaliacao_id: string
          created_at: string
          criterio_id: string
          id: string
          nota: number | null
          observacao: string | null
        }
        Insert: {
          avaliacao_id: string
          created_at?: string
          criterio_id: string
          id?: string
          nota?: number | null
          observacao?: string | null
        }
        Update: {
          avaliacao_id?: string
          created_at?: string
          criterio_id?: string
          id?: string
          nota?: number | null
          observacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'notas_avaliacao_avaliacao_id_fkey'
            columns: ['avaliacao_id']
            isOneToOne: false
            referencedRelation: 'avaliacoes'
            referencedColumns: ['id']
          },
        ]
      }
      notificacoes: {
        Row: {
          avaliacao_id: string | null
          colaborador_id: string
          created_at: string
          data_criacao: string | null
          data_leitura: string | null
          id: string
          lida: boolean
          lido: boolean | null
          link: string | null
          mensagem: string
          tipo: string
          titulo: string
          usuario_id: string | null
        }
        Insert: {
          avaliacao_id?: string | null
          colaborador_id: string
          created_at?: string
          data_criacao?: string | null
          data_leitura?: string | null
          id?: string
          lida?: boolean
          lido?: boolean | null
          link?: string | null
          mensagem: string
          tipo?: string
          titulo: string
          usuario_id?: string | null
        }
        Update: {
          avaliacao_id?: string | null
          colaborador_id?: string
          created_at?: string
          data_criacao?: string | null
          data_leitura?: string | null
          id?: string
          lida?: boolean
          lido?: boolean | null
          link?: string | null
          mensagem?: string
          tipo?: string
          titulo?: string
          usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'notificacoes_avaliacao_id_fkey'
            columns: ['avaliacao_id']
            isOneToOne: false
            referencedRelation: 'avaliacoes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'notificacoes_colaborador_id_fkey'
            columns: ['colaborador_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'notificacoes_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
        ]
      }
      pdis: {
        Row: {
          colaborador_id: string
          created_at: string
          data_limite: string
          descricao: string | null
          gestor_id: string | null
          id: string
          objetivo: string
          progresso: number
          status: string
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          data_limite: string
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          objetivo: string
          progresso?: number
          status?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_limite?: string
          descricao?: string | null
          gestor_id?: string | null
          id?: string
          objetivo?: string
          progresso?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: 'pdis_colaborador_id_fkey'
            columns: ['colaborador_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'pdis_gestor_id_fkey'
            columns: ['gestor_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
        ]
      }
      permissoes_grupo: {
        Row: {
          created_at: string
          editar: boolean
          funcionalidade: string
          grupo_id: string
          id: string
          nivel_acesso: string | null
          permissao: boolean
          usuarios_especificos: Json | null
        }
        Insert: {
          created_at?: string
          editar?: boolean
          funcionalidade: string
          grupo_id: string
          id?: string
          nivel_acesso?: string | null
          permissao?: boolean
          usuarios_especificos?: Json | null
        }
        Update: {
          created_at?: string
          editar?: boolean
          funcionalidade?: string
          grupo_id?: string
          id?: string
          nivel_acesso?: string | null
          permissao?: boolean
          usuarios_especificos?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: 'permissoes_grupo_grupo_id_fkey'
            columns: ['grupo_id']
            isOneToOne: false
            referencedRelation: 'grupos_permissao'
            referencedColumns: ['id']
          },
        ]
      }
      permissoes_usuario: {
        Row: {
          created_at: string
          editar: boolean
          funcionalidade: string
          id: string
          nivel_acesso: string | null
          permissao: boolean
          setor_id: string | null
          usuario_id: string
          usuarios_especificos: Json | null
        }
        Insert: {
          created_at?: string
          editar?: boolean
          funcionalidade: string
          id?: string
          nivel_acesso?: string | null
          permissao?: boolean
          setor_id?: string | null
          usuario_id: string
          usuarios_especificos?: Json | null
        }
        Update: {
          created_at?: string
          editar?: boolean
          funcionalidade?: string
          id?: string
          nivel_acesso?: string | null
          permissao?: boolean
          setor_id?: string | null
          usuario_id?: string
          usuarios_especificos?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: 'permissoes_usuario_setor_id_fkey'
            columns: ['setor_id']
            isOneToOne: false
            referencedRelation: 'setores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'permissoes_usuario_usuario_id_fkey'
            columns: ['usuario_id']
            isOneToOne: false
            referencedRelation: 'usuarios'
            referencedColumns: ['id']
          },
        ]
      }
      respostas_avaliacao: {
        Row: {
          avaliacao_id: string
          criterio_id: string
          data_atualizacao: string
          data_criacao: string
          id: string
          nota: number | null
          observacao: string | null
        }
        Insert: {
          avaliacao_id: string
          criterio_id: string
          data_atualizacao?: string
          data_criacao?: string
          id?: string
          nota?: number | null
          observacao?: string | null
        }
        Update: {
          avaliacao_id?: string
          criterio_id?: string
          data_atualizacao?: string
          data_criacao?: string
          id?: string
          nota?: number | null
          observacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'respostas_avaliacao_avaliacao_id_fkey'
            columns: ['avaliacao_id']
            isOneToOne: false
            referencedRelation: 'avaliacoes'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'respostas_avaliacao_criterio_id_fkey'
            columns: ['criterio_id']
            isOneToOne: false
            referencedRelation: 'criterios_avaliacao'
            referencedColumns: ['id']
          },
        ]
      }
      setores: {
        Row: {
          ativo: boolean
          created_at: string
          gestor_id: string | null
          id: string
          nome: string
          setor_pai_id: string | null
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          gestor_id?: string | null
          id?: string
          nome: string
          setor_pai_id?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          gestor_id?: string | null
          id?: string
          nome?: string
          setor_pai_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'setores_gestor_id_fkey'
            columns: ['gestor_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'setores_setor_pai_id_fkey'
            columns: ['setor_pai_id']
            isOneToOne: false
            referencedRelation: 'setores'
            referencedColumns: ['id']
          },
        ]
      }
      usuarios: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          grupo_id: string | null
          id: string
          nome: string
          role: string
          status: boolean
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          grupo_id?: string | null
          id: string
          nome: string
          role?: string
          status?: boolean
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          grupo_id?: string | null
          id?: string
          nome?: string
          role?: string
          status?: boolean
        }
        Relationships: [
          {
            foreignKeyName: 'usuarios_grupo_id_fkey'
            columns: ['grupo_id']
            isOneToOne: false
            referencedRelation: 'grupos_permissao'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_read_colaborador_as_evaluated: {
        Args: { p_colab_id: string; p_uid: string }
        Returns: boolean
      }
      can_read_colaborador_as_evaluator: {
        Args: { p_colab_id: string; p_uid: string }
        Returns: boolean
      }
      check_and_notify_deadlines: { Args: never; Returns: undefined }
      cleanup_test_database: { Args: never; Returns: Json }
      get_combined_specific_users: {
        Args: { p_features: string[]; p_uid: string }
        Returns: Json
      }
      get_feature_access_level: {
        Args: { p_feature: string; p_uid: string }
        Returns: string
      }
      get_feature_specific_users: {
        Args: { p_feature: string; p_uid: string }
        Returns: Json
      }
      get_max_access_level: {
        Args: { p_features: string[]; p_uid: string }
        Returns: string
      }
      get_user_accessible_sectors: {
        Args: { p_uid: string }
        Returns: string[]
      }
      get_user_role: { Args: { p_uid: string }; Returns: string }
      has_feature_permission: {
        Args: { p_feature: string; p_uid: string }
        Returns: boolean
      }
      upsert_permissao: {
        Args: {
          p_funcionalidade: string
          p_permissao: boolean
          p_usuario_id: string
        }
        Returns: undefined
      }
      upsert_permissao_avancada: {
        Args: {
          p_editar?: boolean
          p_funcionalidade: string
          p_nivel_acesso?: string
          p_permissao: boolean
          p_usuario_id: string
          p_usuarios_especificos?: Json
        }
        Returns: undefined
      }
      upsert_permissao_grupo: {
        Args: {
          p_editar?: boolean
          p_funcionalidade: string
          p_grupo_id: string
          p_nivel_acesso?: string
          p_permissao: boolean
          p_usuarios_especificos?: Json
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

// ====== DATABASE EXTENDED CONTEXT (auto-generated) ======
// This section contains actual PostgreSQL column types, constraints, RLS policies,
// functions, triggers, indexes and materialized views not present in the type definitions above.
// IMPORTANT: The TypeScript types above map UUID, TEXT, VARCHAR all to "string".
// Use the COLUMN TYPES section below to know the real PostgreSQL type for each column.
// Always use the correct PostgreSQL type when writing SQL migrations.

// --- COLUMN TYPES (actual PostgreSQL types) ---
// Use this to know the real database type when writing migrations.
// "string" in TypeScript types above may be uuid, text, varchar, timestamptz, etc.
// Table: agendamentos_recorrentes
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   proxima_data_avaliacao: date (not null)
//   frequencia_dias: integer (not null)
//   status: character varying (not null, default: 'Ativo'::character varying)
//   data_criacao: timestamp with time zone (not null, default: now())
//   data_atualizacao: timestamp with time zone (not null, default: now())
//   ciclo_nome: character varying (nullable)
// Table: audit_log
//   id: uuid (not null, default: gen_random_uuid())
//   user_id: uuid (nullable)
//   timestamp: timestamp with time zone (nullable, default: now())
//   entity_type: character varying (not null)
//   entity_id: uuid (not null)
//   entity_name: character varying (not null)
//   field_changed: character varying (not null)
//   old_value: text (nullable)
//   new_value: text (nullable)
//   action: character varying (not null)
//   created_at: timestamp with time zone (nullable, default: now())
// Table: avaliacoes
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   gestor_id: uuid (nullable)
//   ciclo: character varying (not null)
//   status: character varying (not null, default: 'Pendente'::character varying)
//   created_at: timestamp with time zone (not null, default: now())
//   data_ultima_edicao: timestamp with time zone (nullable)
//   ciclo_recorrente: boolean (not null, default: false)
//   tipo_ciclo: character varying (nullable)
//   data_vencimento: date (nullable)
//   descricao: text (nullable)
//   data_limite: date (nullable)
// Table: ciclos_avaliacao
//   id: uuid (not null, default: gen_random_uuid())
//   nome: character varying (not null)
//   tipo: character varying (not null, default: 'Normal'::character varying)
//   dias: integer (not null, default: 0)
//   ativo: boolean (not null, default: true)
//   created_at: timestamp with time zone (not null, default: now())
//   status: character varying (nullable, default: 'Ativo'::character varying)
//   data_criacao: timestamp with time zone (nullable, default: now())
//   data_atualizacao: timestamp with time zone (nullable, default: now())
//   descricao: text (nullable)
// Table: colaboradores
//   id: uuid (not null, default: gen_random_uuid())
//   nome: character varying (not null)
//   cpf: character varying (nullable)
//   email: character varying (nullable)
//   telefone: character varying (nullable)
//   created_at: timestamp with time zone (not null, default: now())
//   eh_gestor: boolean (not null, default: false)
//   status: character varying (not null, default: 'Ativo'::character varying)
//   avatar_url: text (nullable)
//   grupo_id: uuid (nullable)
// Table: configuracoes
//   id: uuid (not null, default: gen_random_uuid())
//   chave: character varying (not null)
//   valor: jsonb (not null)
//   created_at: timestamp with time zone (not null, default: now())
//   updated_at: timestamp with time zone (not null, default: now())
// Table: criterios_avaliacao
//   id: uuid (not null, default: gen_random_uuid())
//   titulo: character varying (not null)
//   dimensao_id: uuid (nullable)
//   descritivo_funcao_id: uuid (nullable)
//   created_at: timestamp with time zone (not null, default: now())
//   descricao: text (nullable)
// Table: descritivos_funcao
//   id: uuid (not null, default: gen_random_uuid())
//   nome: character varying (not null)
//   cbo: character varying (nullable)
//   tipo: character varying (nullable)
//   ativo: boolean (not null, default: true)
//   eh_cargo_gestao: boolean (not null, default: false)
//   missao: text (nullable)
//   atividades_especificas: text (nullable)
//   atividades_gerais: text (nullable)
//   competencia_tecnica: text (nullable)
//   habilidades_aptidoes: text (nullable)
//   autonomia: text (nullable)
//   created_at: timestamp with time zone (not null, default: now())
// Table: dimensoes_avaliacao
//   id: uuid (not null, default: gen_random_uuid())
//   nome: character varying (not null)
//   descricao: text (nullable)
//   created_at: timestamp with time zone (not null, default: now())
//   tipo: character varying (not null, default: 'Funcionário'::character varying)
//   peso: integer (not null, default: 0)
//   ativo: boolean (not null, default: true)
//   tipo_dimensao: character varying (not null, default: 'Performance'::character varying)
// Table: grupos_permissao
//   id: uuid (not null, default: gen_random_uuid())
//   nome: character varying (not null)
//   descricao: text (nullable)
//   created_at: timestamp with time zone (not null, default: now())
// Table: historico_cargos
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   descritivo_funcao_id: uuid (not null)
//   data_ingresso: date (not null)
//   created_at: timestamp with time zone (not null, default: now())
//   status: character varying (not null, default: 'Ativo'::character varying)
//   necessita_experiencia: boolean (not null, default: false)
//   ciclos_experiencia_ids: jsonb (nullable, default: '[]'::jsonb)
//   proxima_recorrencia: date (nullable)
//   atualiza_data_ciclo_recorrente: boolean (not null, default: false)
// Table: historico_contratos
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   data_contratacao: date (not null)
//   data_desligamento: date (nullable)
//   created_at: timestamp with time zone (not null, default: now())
//   status: character varying (not null, default: 'Ativo'::character varying)
// Table: historico_setores
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   setor_id: uuid (not null)
//   data_ingresso: date (not null)
//   created_at: timestamp with time zone (not null, default: now())
//   status: character varying (not null, default: 'Ativo'::character varying)
//   necessita_experiencia: boolean (not null, default: false)
//   ciclos_experiencia_ids: jsonb (nullable, default: '[]'::jsonb)
//   proxima_recorrencia: date (nullable)
//   atualiza_data_ciclo_recorrente: boolean (not null, default: false)
// Table: notas_avaliacao
//   id: uuid (not null, default: gen_random_uuid())
//   avaliacao_id: uuid (not null)
//   criterio_id: uuid (not null)
//   nota: integer (nullable)
//   observacao: text (nullable)
//   created_at: timestamp with time zone (not null, default: now())
// Table: notificacoes
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   titulo: character varying (not null)
//   mensagem: text (not null)
//   lida: boolean (not null, default: false)
//   tipo: character varying (not null, default: 'sistema'::character varying)
//   link: character varying (nullable)
//   created_at: timestamp with time zone (not null, default: now())
//   avaliacao_id: uuid (nullable)
//   usuario_id: uuid (nullable)
//   lido: boolean (nullable, default: false)
//   data_criacao: timestamp with time zone (nullable, default: now())
//   data_leitura: timestamp with time zone (nullable)
// Table: pdis
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   gestor_id: uuid (nullable)
//   objetivo: character varying (not null)
//   descricao: text (nullable)
//   status: character varying (not null, default: 'Em andamento'::character varying)
//   progresso: integer (not null, default: 0)
//   data_limite: date (not null)
//   created_at: timestamp with time zone (not null, default: now())
// Table: permissoes_grupo
//   id: uuid (not null, default: gen_random_uuid())
//   grupo_id: uuid (not null)
//   funcionalidade: character varying (not null)
//   permissao: boolean (not null, default: false)
//   nivel_acesso: character varying (nullable)
//   usuarios_especificos: jsonb (nullable, default: '[]'::jsonb)
//   created_at: timestamp with time zone (not null, default: now())
//   editar: boolean (not null, default: false)
// Table: permissoes_usuario
//   id: uuid (not null, default: gen_random_uuid())
//   usuario_id: uuid (not null)
//   setor_id: uuid (nullable)
//   funcionalidade: character varying (not null)
//   permissao: boolean (not null, default: false)
//   created_at: timestamp with time zone (not null, default: now())
//   nivel_acesso: character varying (nullable)
//   usuarios_especificos: jsonb (nullable, default: '[]'::jsonb)
//   editar: boolean (not null, default: false)
// Table: respostas_avaliacao
//   id: uuid (not null, default: gen_random_uuid())
//   avaliacao_id: uuid (not null)
//   criterio_id: uuid (not null)
//   nota: integer (nullable)
//   observacao: text (nullable)
//   data_criacao: timestamp with time zone (not null, default: now())
//   data_atualizacao: timestamp with time zone (not null, default: now())
// Table: setores
//   id: uuid (not null, default: gen_random_uuid())
//   nome: character varying (not null)
//   setor_pai_id: uuid (nullable)
//   ativo: boolean (not null, default: true)
//   created_at: timestamp with time zone (not null, default: now())
//   gestor_id: uuid (nullable)
// Table: usuarios
//   id: uuid (not null)
//   nome: character varying (not null)
//   email: character varying (not null)
//   role: character varying (not null, default: 'Colaborador'::character varying)
//   status: boolean (not null, default: true)
//   created_at: timestamp with time zone (not null, default: now())
//   avatar_url: text (nullable)
//   grupo_id: uuid (nullable)

// --- CONSTRAINTS ---
// Table: agendamentos_recorrentes
//   FOREIGN KEY agendamentos_recorrentes_colaborador_id_fkey: FOREIGN KEY (colaborador_id) REFERENCES colaboradores(id) ON DELETE CASCADE
//   PRIMARY KEY agendamentos_recorrentes_pkey: PRIMARY KEY (id)
//   CHECK agendamentos_recorrentes_status_check: CHECK (((status)::text = ANY ((ARRAY['Ativo'::character varying, 'Pausado'::character varying, 'Finalizado'::character varying])::text[])))
// Table: audit_log
//   PRIMARY KEY audit_log_pkey: PRIMARY KEY (id)
//   FOREIGN KEY audit_log_user_id_fkey: FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL
// Table: avaliacoes
//   FOREIGN KEY avaliacoes_colaborador_id_fkey: FOREIGN KEY (colaborador_id) REFERENCES colaboradores(id) ON DELETE CASCADE
//   FOREIGN KEY avaliacoes_gestor_id_fkey: FOREIGN KEY (gestor_id) REFERENCES colaboradores(id) ON DELETE SET NULL
//   PRIMARY KEY avaliacoes_pkey: PRIMARY KEY (id)
// Table: ciclos_avaliacao
//   PRIMARY KEY ciclos_avaliacao_pkey: PRIMARY KEY (id)
//   CHECK ciclos_avaliacao_tipo_check: CHECK (((tipo)::text = ANY ((ARRAY['Início Experiência'::character varying, 'Fim de Experiência'::character varying, 'Normal'::character varying, 'Experiência'::character varying, 'Recorrente'::character varying])::text[])))
// Table: colaboradores
//   UNIQUE colaboradores_cpf_key: UNIQUE (cpf)
//   FOREIGN KEY colaboradores_grupo_id_fkey: FOREIGN KEY (grupo_id) REFERENCES grupos_permissao(id) ON DELETE SET NULL
//   PRIMARY KEY colaboradores_pkey: PRIMARY KEY (id)
// Table: configuracoes
//   UNIQUE configuracoes_chave_key: UNIQUE (chave)
//   PRIMARY KEY configuracoes_pkey: PRIMARY KEY (id)
// Table: criterios_avaliacao
//   FOREIGN KEY criterios_avaliacao_descritivo_funcao_id_fkey: FOREIGN KEY (descritivo_funcao_id) REFERENCES descritivos_funcao(id) ON DELETE CASCADE
//   FOREIGN KEY criterios_avaliacao_dimensao_id_fkey: FOREIGN KEY (dimensao_id) REFERENCES dimensoes_avaliacao(id) ON DELETE CASCADE
//   PRIMARY KEY criterios_avaliacao_pkey: PRIMARY KEY (id)
// Table: descritivos_funcao
//   PRIMARY KEY descritivos_funcao_pkey: PRIMARY KEY (id)
// Table: dimensoes_avaliacao
//   PRIMARY KEY dimensoes_avaliacao_pkey: PRIMARY KEY (id)
// Table: grupos_permissao
//   PRIMARY KEY grupos_permissao_pkey: PRIMARY KEY (id)
// Table: historico_cargos
//   FOREIGN KEY historico_cargos_colaborador_id_fkey: FOREIGN KEY (colaborador_id) REFERENCES colaboradores(id) ON DELETE CASCADE
//   FOREIGN KEY historico_cargos_descritivo_funcao_id_fkey: FOREIGN KEY (descritivo_funcao_id) REFERENCES descritivos_funcao(id) ON DELETE RESTRICT
//   PRIMARY KEY historico_cargos_pkey: PRIMARY KEY (id)
// Table: historico_contratos
//   FOREIGN KEY historico_contratos_colaborador_id_fkey: FOREIGN KEY (colaborador_id) REFERENCES colaboradores(id) ON DELETE CASCADE
//   PRIMARY KEY historico_contratos_pkey: PRIMARY KEY (id)
// Table: historico_setores
//   FOREIGN KEY historico_setores_colaborador_id_fkey: FOREIGN KEY (colaborador_id) REFERENCES colaboradores(id) ON DELETE CASCADE
//   PRIMARY KEY historico_setores_pkey: PRIMARY KEY (id)
//   FOREIGN KEY historico_setores_setor_id_fkey: FOREIGN KEY (setor_id) REFERENCES setores(id) ON DELETE RESTRICT
// Table: notas_avaliacao
//   UNIQUE notas_avaliacao_avaliacao_id_criterio_id_key: UNIQUE (avaliacao_id, criterio_id)
//   FOREIGN KEY notas_avaliacao_avaliacao_id_fkey: FOREIGN KEY (avaliacao_id) REFERENCES avaliacoes(id) ON DELETE CASCADE
//   PRIMARY KEY notas_avaliacao_pkey: PRIMARY KEY (id)
// Table: notificacoes
//   FOREIGN KEY notificacoes_avaliacao_id_fkey: FOREIGN KEY (avaliacao_id) REFERENCES avaliacoes(id) ON DELETE CASCADE
//   FOREIGN KEY notificacoes_colaborador_id_fkey: FOREIGN KEY (colaborador_id) REFERENCES colaboradores(id) ON DELETE CASCADE
//   PRIMARY KEY notificacoes_pkey: PRIMARY KEY (id)
//   FOREIGN KEY notificacoes_usuario_id_fkey: FOREIGN KEY (usuario_id) REFERENCES colaboradores(id) ON DELETE CASCADE
// Table: pdis
//   FOREIGN KEY pdis_colaborador_id_fkey: FOREIGN KEY (colaborador_id) REFERENCES colaboradores(id) ON DELETE CASCADE
//   FOREIGN KEY pdis_gestor_id_fkey: FOREIGN KEY (gestor_id) REFERENCES colaboradores(id) ON DELETE SET NULL
//   PRIMARY KEY pdis_pkey: PRIMARY KEY (id)
// Table: permissoes_grupo
//   FOREIGN KEY permissoes_grupo_grupo_id_fkey: FOREIGN KEY (grupo_id) REFERENCES grupos_permissao(id) ON DELETE CASCADE
//   UNIQUE permissoes_grupo_grupo_id_funcionalidade_key: UNIQUE (grupo_id, funcionalidade)
//   PRIMARY KEY permissoes_grupo_pkey: PRIMARY KEY (id)
// Table: permissoes_usuario
//   PRIMARY KEY permissoes_usuario_pkey: PRIMARY KEY (id)
//   FOREIGN KEY permissoes_usuario_setor_id_fkey: FOREIGN KEY (setor_id) REFERENCES setores(id) ON DELETE CASCADE
//   FOREIGN KEY permissoes_usuario_usuario_id_fkey: FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
// Table: respostas_avaliacao
//   UNIQUE respostas_avaliacao_avaliacao_id_criterio_id_key: UNIQUE (avaliacao_id, criterio_id)
//   FOREIGN KEY respostas_avaliacao_avaliacao_id_fkey: FOREIGN KEY (avaliacao_id) REFERENCES avaliacoes(id) ON DELETE CASCADE
//   FOREIGN KEY respostas_avaliacao_criterio_id_fkey: FOREIGN KEY (criterio_id) REFERENCES criterios_avaliacao(id) ON DELETE CASCADE
//   CHECK respostas_avaliacao_nota_check: CHECK (((nota >= 0) AND (nota <= 10)))
//   PRIMARY KEY respostas_avaliacao_pkey: PRIMARY KEY (id)
// Table: setores
//   FOREIGN KEY setores_gestor_id_fkey: FOREIGN KEY (gestor_id) REFERENCES colaboradores(id) ON DELETE SET NULL
//   PRIMARY KEY setores_pkey: PRIMARY KEY (id)
//   FOREIGN KEY setores_setor_pai_id_fkey: FOREIGN KEY (setor_pai_id) REFERENCES setores(id) ON DELETE SET NULL
// Table: usuarios
//   FOREIGN KEY usuarios_grupo_id_fkey: FOREIGN KEY (grupo_id) REFERENCES grupos_permissao(id) ON DELETE SET NULL
//   FOREIGN KEY usuarios_id_fkey: FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
//   PRIMARY KEY usuarios_pkey: PRIMARY KEY (id)

// --- ROW LEVEL SECURITY POLICIES ---
// Table: agendamentos_recorrentes
//   Policy "Allow authenticated users to delete agendamentos_recorrentes" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert agendamentos_recorrentes" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read agendamentos_recorrentes" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'avaliacoes'::character varying) OR (colaborador_id IN ( SELECT c.id    FROM colaboradores c   WHERE ((c.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))) OR (EXISTS ( SELECT 1    FROM historico_setores hs   WHERE ((hs.colaborador_id = agendamentos_recorrentes.colaborador_id) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors))))))
//   Policy "Allow authenticated users to update agendamentos_recorrentes" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: audit_log
//   Policy "Allow authenticated users to insert audit_log" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read audit_log" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'auditoria'::character varying))
// Table: avaliacoes
//   Policy "Allow authenticated users to delete avaliacoes" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert avaliacoes" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read avaliacoes" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR (colaborador_id IN ( SELECT c.id    FROM colaboradores c   WHERE ((c.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))) OR (gestor_id IN ( SELECT c.id    FROM colaboradores c   WHERE ((c.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))) OR ((get_max_access_level(auth.uid(), ARRAY[('avaliacoes'::text)::character varying, ('pdc'::text)::character varying]))::text = 'todos'::text) OR (((get_max_access_level(auth.uid(), ARRAY[('avaliacoes'::text)::character varying, ('pdc'::text)::character varying]))::text = 'especificos'::text) AND (colaborador_id IN ( SELECT (jsonb_array_elements_text(get_combined_specific_users(auth.uid(), ARRAY[('avaliacoes'::text)::character varying, ('pdc'::text)::character varying])))::uuid AS jsonb_array_elements_text))) OR (((get_max_access_level(auth.uid(), ARRAY[('avaliacoes'::text)::character varying, ('pdc'::text)::character varying]))::text = 'equipe'::text) AND (EXISTS ( SELECT 1    FROM historico_setores hs   WHERE ((hs.colaborador_id = avaliacoes.colaborador_id) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors)))))))
//   Policy "Allow authenticated users to update avaliacoes" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: ciclos_avaliacao
//   Policy "Allow authenticated to manage ciclos_avaliacao" (ALL, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: colaboradores
//   Policy "authenticated_delete_colaboradores" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "authenticated_insert_colaboradores" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "authenticated_select_colaboradores" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR ((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'todos'::text) OR (((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'especificos'::text) AND (id IN ( SELECT (jsonb_array_elements_text(get_combined_specific_users(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying])))::uuid AS jsonb_array_elements_text))) OR ((email)::text = (( SELECT usuarios.email    FROM usuarios   WHERE (usuarios.id = auth.uid())))::text) OR (((get_max_access_level(auth.uid(), ARRAY['colaboradores'::character varying, 'avaliacoes'::character varying, 'pdi'::character varying, 'pdc'::character varying]))::text = 'equipe'::text) AND (EXISTS ( SELECT 1    FROM historico_setores hs   WHERE ((hs.colaborador_id = colaboradores.id) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors)))))) OR can_read_colaborador_as_evaluator(id, auth.uid()) OR can_read_colaborador_as_evaluated(id, auth.uid()))
//   Policy "authenticated_update_colaboradores" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: configuracoes
//   Policy "Admins delete configuracoes" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: ((get_user_role(auth.uid()))::text = 'Admin'::text)
//   Policy "Admins insert configuracoes" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'email'::character varying))
//   Policy "Admins select configuracoes" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'email'::character varying))
//   Policy "Admins update configuracoes" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'email'::character varying))
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'email'::character varying))
// Table: criterios_avaliacao
//   Policy "rls_criterios_delete" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'criterios'::character varying))
//   Policy "rls_criterios_insert" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'criterios'::character varying))
//   Policy "rls_criterios_select" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'criterios'::character varying) OR has_feature_permission(auth.uid(), 'Configurações: Critérios'::character varying) OR has_feature_permission(auth.uid(), 'configuracoes: criterios'::character varying) OR has_feature_permission(auth.uid(), 'avaliacoes'::character varying) OR has_feature_permission(auth.uid(), 'pdi'::character varying) OR has_feature_permission(auth.uid(), 'pdc'::character varying))
//   Policy "rls_criterios_update" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'criterios'::character varying))
// Table: descritivos_funcao
//   Policy "rls_descritivos_delete" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'descritivos'::character varying))
//   Policy "rls_descritivos_insert" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'descritivos'::character varying))
//   Policy "rls_descritivos_select" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR ((get_max_access_level(auth.uid(), ARRAY['descritivos'::character varying]))::text = 'todos'::text) OR (((get_max_access_level(auth.uid(), ARRAY['descritivos'::character varying]))::text = 'equipe'::text) AND (id IN ( SELECT hc.descritivo_funcao_id    FROM (historico_cargos hc      JOIN historico_setores hs ON ((hs.colaborador_id = hc.colaborador_id)))   WHERE (((hc.status)::text = 'Ativo'::text) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors)))))) OR has_feature_permission(auth.uid(), 'colaboradores'::character varying) OR has_feature_permission(auth.uid(), 'avaliacoes'::character varying) OR has_feature_permission(auth.uid(), 'pdi'::character varying) OR has_feature_permission(auth.uid(), 'pdc'::character varying))
//   Policy "rls_descritivos_update" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'descritivos'::character varying))
// Table: dimensoes_avaliacao
//   Policy "rls_dimensoes_delete" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'dimensoes'::character varying))
//   Policy "rls_dimensoes_insert" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'dimensoes'::character varying))
//   Policy "rls_dimensoes_select" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'dimensoes'::character varying) OR has_feature_permission(auth.uid(), 'Configurações: Dimensões de avaliações'::character varying) OR has_feature_permission(auth.uid(), 'configuracoes: dimensoes de avaliacoes'::character varying) OR has_feature_permission(auth.uid(), 'criterios'::character varying) OR has_feature_permission(auth.uid(), 'Configurações: Critérios'::character varying) OR has_feature_permission(auth.uid(), 'configuracoes: criterios'::character varying) OR has_feature_permission(auth.uid(), 'avaliacoes'::character varying) OR has_feature_permission(auth.uid(), 'pdi'::character varying) OR has_feature_permission(auth.uid(), 'pdc'::character varying))
//   Policy "rls_dimensoes_update" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'dimensoes'::character varying))
// Table: grupos_permissao
//   Policy "Admins manage grupos" (ALL, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
//   Policy "Users read own group" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: ((id IN ( SELECT usuarios.grupo_id    FROM usuarios   WHERE (usuarios.id = auth.uid()))) OR ((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
// Table: historico_cargos
//   Policy "authenticated_delete_hc" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "authenticated_insert_hc" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "authenticated_select_hc" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "authenticated_update_hc" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: historico_contratos
//   Policy "authenticated_delete_hcont" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "authenticated_insert_hcont" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "authenticated_select_hcont" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "authenticated_update_hcont" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: historico_setores
//   Policy "authenticated_delete_hs" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "authenticated_insert_hs" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "authenticated_select_hs" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "authenticated_update_hs" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: notas_avaliacao
//   Policy "Allow authenticated users to delete notas_avaliacao" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert notas_avaliacao" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read notas_avaliacao" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update notas_avaliacao" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: notificacoes
//   Policy "Colaboradores atualizam suas notificacoes" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: ((usuario_id IN ( SELECT colaboradores.id    FROM colaboradores   WHERE ((colaboradores.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))) OR (colaborador_id IN ( SELECT colaboradores.id    FROM colaboradores   WHERE ((colaboradores.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))))
//     WITH CHECK: ((usuario_id IN ( SELECT colaboradores.id    FROM colaboradores   WHERE ((colaboradores.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))) OR (colaborador_id IN ( SELECT colaboradores.id    FROM colaboradores   WHERE ((colaboradores.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))))
//   Policy "Colaboradores veem suas notificacoes" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: ((usuario_id IN ( SELECT colaboradores.id    FROM colaboradores   WHERE ((colaboradores.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))) OR (colaborador_id IN ( SELECT colaboradores.id    FROM colaboradores   WHERE ((colaboradores.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))))
// Table: pdis
//   Policy "rls_pdis_delete" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "rls_pdis_insert" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "rls_pdis_select" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR ((get_feature_access_level(auth.uid(), 'pdi'::character varying))::text = 'todos'::text) OR (((get_feature_access_level(auth.uid(), 'pdi'::character varying))::text = 'especificos'::text) AND (colaborador_id IN ( SELECT (jsonb_array_elements_text(get_feature_specific_users(auth.uid(), 'pdi'::character varying)))::uuid AS jsonb_array_elements_text))) OR (colaborador_id IN ( SELECT c.id    FROM colaboradores c   WHERE ((c.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))) OR (((get_feature_access_level(auth.uid(), 'pdi'::character varying))::text = 'equipe'::text) AND ((gestor_id IN ( SELECT c.id    FROM colaboradores c   WHERE ((c.email)::text = (( SELECT usuarios.email            FROM usuarios           WHERE (usuarios.id = auth.uid())))::text))) OR (EXISTS ( SELECT 1    FROM historico_setores hs   WHERE ((hs.colaborador_id = pdis.colaborador_id) AND ((hs.status)::text = 'Ativo'::text) AND (hs.setor_id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors))))))))
//   Policy "rls_pdis_update" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: permissoes_grupo
//   Policy "Admins manage permissoes_grupo" (ALL, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
//   Policy "Users read own group perms" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: ((grupo_id IN ( SELECT usuarios.grupo_id    FROM usuarios   WHERE (usuarios.id = auth.uid()))) OR ((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
// Table: permissoes_usuario
//   Policy "Admins atualizam" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
//   Policy "Admins deletam" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
//   Policy "Admins inserem" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
//   Policy "Ver proprias permissoes ou ser admin" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: ((usuario_id = auth.uid()) OR ((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'permissoes'::character varying))
// Table: respostas_avaliacao
//   Policy "Allow authenticated users to delete respostas_avaliacao" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert respostas_avaliacao" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read respostas_avaliacao" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update respostas_avaliacao" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: setores
//   Policy "rls_setores_delete" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'setores'::character varying))
//   Policy "rls_setores_insert" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'setores'::character varying))
//   Policy "rls_setores_select" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR ((get_max_access_level(auth.uid(), ARRAY['setores'::character varying]))::text = 'todos'::text) OR (((get_max_access_level(auth.uid(), ARRAY['setores'::character varying]))::text = 'equipe'::text) AND (id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors))) OR (((get_max_access_level(auth.uid(), ARRAY['setores'::character varying]))::text = 'proprio'::text) AND (id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors))) OR has_feature_permission(auth.uid(), 'colaboradores'::character varying) OR has_feature_permission(auth.uid(), 'avaliacoes'::character varying) OR has_feature_permission(auth.uid(), 'pdi'::character varying) OR has_feature_permission(auth.uid(), 'pdc'::character varying) OR (id IN ( SELECT get_user_accessible_sectors(auth.uid()) AS get_user_accessible_sectors)))
//   Policy "rls_setores_update" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'setores'::character varying))
// Table: usuarios
//   Policy "Allow authenticated to delete usuarios" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'usuarios'::character varying))
//   Policy "Allow authenticated to insert usuarios" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated to update usuarios" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'usuarios'::character varying) OR (id = auth.uid()))
//     WITH CHECK: (((get_user_role(auth.uid()))::text = 'Admin'::text) OR has_feature_permission(auth.uid(), 'usuarios'::character varying) OR (id = auth.uid()))
//   Policy "Allow authenticated users to read usuarios" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true

// --- DATABASE FUNCTIONS ---
// FUNCTION can_read_colaborador_as_evaluated(uuid, uuid)
//   CREATE OR REPLACE FUNCTION public.can_read_colaborador_as_evaluated(p_colab_id uuid, p_uid uuid)
//    RETURNS boolean
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//     DECLARE
//       v_my_colab_id uuid;
//     BEGIN
//       SELECT c.id INTO v_my_colab_id
//       FROM public.colaboradores c
//       JOIN public.usuarios u ON u.email = c.email
//       WHERE u.id = p_uid
//       LIMIT 1;
//
//       IF v_my_colab_id IS NULL THEN
//         RETURN false;
//       END IF;
//
//       -- Avaliador direto em alguma avaliação
//       IF EXISTS (SELECT 1 FROM public.avaliacoes WHERE colaborador_id = v_my_colab_id AND gestor_id = p_colab_id) THEN
//         RETURN true;
//       END IF;
//
//       -- Avaliador direto em algum PDI
//       IF EXISTS (SELECT 1 FROM public.pdis WHERE colaborador_id = v_my_colab_id AND gestor_id = p_colab_id) THEN
//         RETURN true;
//       END IF;
//
//       -- Gestor do setor ativo do colaborador
//       IF EXISTS (
//         SELECT 1
//         FROM public.historico_setores hs
//         JOIN public.setores s ON s.id = hs.setor_id
//         WHERE hs.colaborador_id = v_my_colab_id AND hs.status = 'Ativo' AND s.gestor_id = p_colab_id
//       ) THEN
//         RETURN true;
//       END IF;
//
//       -- Gestor do setor pai do setor ativo do colaborador
//       IF EXISTS (
//         SELECT 1
//         FROM public.historico_setores hs
//         JOIN public.setores s ON s.id = hs.setor_id
//         JOIN public.setores sp ON sp.id = s.setor_pai_id
//         WHERE hs.colaborador_id = v_my_colab_id AND hs.status = 'Ativo' AND sp.gestor_id = p_colab_id
//       ) THEN
//         RETURN true;
//       END IF;
//
//       RETURN false;
//     END;
//     $function$
//
// FUNCTION can_read_colaborador_as_evaluator(uuid, uuid)
//   CREATE OR REPLACE FUNCTION public.can_read_colaborador_as_evaluator(p_colab_id uuid, p_uid uuid)
//    RETURNS boolean
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     v_gestor_id uuid;
//   BEGIN
//     -- Identifica o colaborador vinculado ao usuario logado ignorando RLS
//     SELECT c.id INTO v_gestor_id
//     FROM public.colaboradores c
//     JOIN public.usuarios u ON u.email = c.email
//     WHERE u.id = p_uid
//     LIMIT 1;
//
//     IF v_gestor_id IS NULL THEN
//       RETURN false;
//     END IF;
//
//     -- Verifica se ele e o avaliador daquele colaborador
//     IF EXISTS (SELECT 1 FROM public.avaliacoes WHERE colaborador_id = p_colab_id AND gestor_id = v_gestor_id) THEN
//       RETURN true;
//     END IF;
//
//     -- Verifica se ele e o gestor do pdi daquele colaborador
//     IF EXISTS (SELECT 1 FROM public.pdis WHERE colaborador_id = p_colab_id AND gestor_id = v_gestor_id) THEN
//       RETURN true;
//     END IF;
//
//     RETURN false;
//   END;
//   $function$
//
// FUNCTION check_and_notify_deadlines()
//   CREATE OR REPLACE FUNCTION public.check_and_notify_deadlines()
//    RETURNS void
//    LANGUAGE plpgsql
//   AS $function$
//   DECLARE
//       av RECORD;
//   BEGIN
//       FOR av IN
//           SELECT a.id, a.gestor_id, a.data_limite, c.nome as colab_nome
//           FROM public.avaliacoes a
//           JOIN public.colaboradores c ON c.id = a.colaborador_id
//           WHERE a.status = 'Pendente'
//             AND a.gestor_id IS NOT NULL
//             AND a.data_limite = CURRENT_DATE + INTERVAL '7 days'
//       LOOP
//           -- Previne notificações duplicadas checando também o usuario_id e avaliacao_id
//           IF NOT EXISTS (
//               SELECT 1 FROM public.notificacoes
//               WHERE (usuario_id = av.gestor_id OR colaborador_id = av.gestor_id)
//                 AND tipo = 'avaliacao_vencimento'
//                 AND avaliacao_id = av.id
//           ) THEN
//               INSERT INTO public.notificacoes (
//                   colaborador_id, titulo, mensagem, tipo, link,
//                   usuario_id, avaliacao_id, lido, data_criacao
//               )
//               VALUES (
//                   av.gestor_id,
//                   'Avaliação Próxima do Vencimento',
//                   'A avaliação do colaborador ' || av.colab_nome || ' vence em 7 dias (' || to_char(av.data_limite, 'DD/MM/YYYY') || ').',
//                   'avaliacao_vencimento',
//                   '/avaliacoes',
//                   av.gestor_id,
//                   av.id,
//                   false,
//                   NOW()
//               );
//           END IF;
//       END LOOP;
//   END;
//   $function$
//
// FUNCTION cleanup_test_database()
//   CREATE OR REPLACE FUNCTION public.cleanup_test_database()
//    RETURNS jsonb
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     v_avaliacoes_count INT;
//     v_historico_cargos_count INT;
//     v_historico_setores_count INT;
//     v_historico_contratos_count INT;
//     v_colaboradores_count INT;
//     v_result JSONB;
//   BEGIN
//     -- Validate if the user is an Admin
//     IF public.get_user_role(auth.uid()) != 'Admin' THEN
//       RAISE EXCEPTION 'Acesso negado. Apenas administradores podem limpar o banco de dados.';
//     END IF;
//
//     -- Delete from dependent tables first and get the counts
//     WITH deleted AS (DELETE FROM public.avaliacoes RETURNING 1) SELECT count(*) INTO v_avaliacoes_count FROM deleted;
//     WITH deleted AS (DELETE FROM public.historico_cargos RETURNING 1) SELECT count(*) INTO v_historico_cargos_count FROM deleted;
//     WITH deleted AS (DELETE FROM public.historico_setores RETURNING 1) SELECT count(*) INTO v_historico_setores_count FROM deleted;
//     WITH deleted AS (DELETE FROM public.historico_contratos RETURNING 1) SELECT count(*) INTO v_historico_contratos_count FROM deleted;
//
//     -- Finally, delete the collaborators (this will trigger ON DELETE CASCADE for remaining relations)
//     WITH deleted AS (DELETE FROM public.colaboradores RETURNING 1) SELECT count(*) INTO v_colaboradores_count FROM deleted;
//
//     v_result := jsonb_build_object(
//       'avaliacoes', v_avaliacoes_count,
//       'historico_ciclos', 0,
//       'historico_cargos', v_historico_cargos_count,
//       'historico_setores', v_historico_setores_count,
//       'historico_contratos', v_historico_contratos_count,
//       'colaboradores', v_colaboradores_count
//     );
//
//     RETURN v_result;
//   EXCEPTION WHEN OTHERS THEN
//     RAISE EXCEPTION 'Erro ao limpar tabelas: %', SQLERRM;
//   END;
//   $function$
//
// FUNCTION fn_audit_logger()
//   CREATE OR REPLACE FUNCTION public.fn_audit_logger()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     v_user_id UUID;
//     v_entity_id UUID;
//     v_entity_name VARCHAR;
//     v_old_data JSONB;
//     v_new_data JSONB;
//     v_changed_fields TEXT;
//     v_old_value TEXT;
//     v_new_value TEXT;
//   BEGIN
//     v_user_id := auth.uid();
//
//     IF TG_OP = 'DELETE' THEN
//       v_entity_id := OLD.id;
//       v_old_data := to_jsonb(OLD);
//       v_new_data := NULL;
//     ELSE
//       v_entity_id := NEW.id;
//       v_new_data := to_jsonb(NEW);
//       IF TG_OP = 'UPDATE' THEN
//         v_old_data := to_jsonb(OLD);
//       ELSE
//         v_old_data := NULL;
//       END IF;
//     END IF;
//
//     -- Attempt to extract a meaningful entity_name
//     IF v_new_data ? 'nome' THEN
//       v_entity_name := v_new_data->>'nome';
//     ELSIF v_new_data ? 'titulo' THEN
//       v_entity_name := v_new_data->>'titulo';
//     ELSIF v_old_data ? 'nome' THEN
//       v_entity_name := v_old_data->>'nome';
//     ELSIF v_old_data ? 'titulo' THEN
//       v_entity_name := v_old_data->>'titulo';
//     ELSE
//       v_entity_name := TG_TABLE_NAME || ' ' || left(v_entity_id::text, 8);
//     END IF;
//
//     -- Determine changes
//     IF TG_OP = 'UPDATE' THEN
//       SELECT string_agg(key, ', ') INTO v_changed_fields
//       FROM jsonb_each(v_new_data)
//       WHERE v_new_data->key IS DISTINCT FROM v_old_data->key
//         AND key NOT IN ('updated_at', 'created_at');
//
//       IF v_changed_fields IS NULL THEN
//         RETURN NEW; -- No meaningful changes
//       END IF;
//
//       v_old_value := v_old_data::text;
//       v_new_value := v_new_data::text;
//     ELSIF TG_OP = 'INSERT' THEN
//       v_changed_fields := 'todos';
//       v_old_value := NULL;
//       v_new_value := v_new_data::text;
//     ELSIF TG_OP = 'DELETE' THEN
//       v_changed_fields := 'todos';
//       v_old_value := v_old_data::text;
//       v_new_value := NULL;
//     END IF;
//
//     INSERT INTO public.audit_log (
//       user_id,
//       entity_type,
//       entity_id,
//       entity_name,
//       field_changed,
//       old_value,
//       new_value,
//       action
//     ) VALUES (
//       v_user_id,
//       TG_TABLE_NAME,
//       v_entity_id,
//       COALESCE(v_entity_name, 'Desconhecido'),
//       COALESCE(v_changed_fields, ''),
//       v_old_value,
//       v_new_value,
//       TG_OP
//     );
//
//     IF TG_OP = 'DELETE' THEN
//       RETURN OLD;
//     END IF;
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION get_combined_specific_users(uuid, character varying[])
//   CREATE OR REPLACE FUNCTION public.get_combined_specific_users(p_uid uuid, p_features character varying[])
//    RETURNS jsonb
//    LANGUAGE plpgsql
//    STABLE SECURITY DEFINER
//   AS $function$
//   DECLARE
//       f varchar;
//       res jsonb := '[]'::jsonb;
//       arr jsonb;
//   BEGIN
//       FOREACH f IN ARRAY p_features
//       LOOP
//           arr := public.get_feature_specific_users(p_uid, f);
//           res := res || arr;
//       END LOOP;
//       RETURN res;
//   END;
//   $function$
//
// FUNCTION get_feature_access_level(uuid, character varying)
//   CREATE OR REPLACE FUNCTION public.get_feature_access_level(p_uid uuid, p_feature character varying)
//    RETURNS character varying
//    LANGUAGE plpgsql
//    STABLE SECURITY DEFINER
//   AS $function$
//   DECLARE
//       v_user_perm record;
//       v_group_perm record;
//   BEGIN
//       SELECT permissao, nivel_acesso INTO v_user_perm FROM public.permissoes_usuario
//       WHERE usuario_id = p_uid AND funcionalidade = p_feature AND setor_id IS NULL;
//
//       IF v_user_perm IS NOT NULL THEN
//           IF v_user_perm.permissao = true THEN
//               RETURN COALESCE(v_user_perm.nivel_acesso, 'equipe');
//           ELSE
//               RETURN 'nenhum';
//           END IF;
//       END IF;
//
//       SELECT pg.permissao, pg.nivel_acesso INTO v_group_perm
//       FROM public.permissoes_grupo pg
//       JOIN public.usuarios u ON u.grupo_id = pg.grupo_id
//       WHERE u.id = p_uid AND pg.funcionalidade = p_feature;
//
//       IF v_group_perm IS NOT NULL THEN
//           IF v_group_perm.permissao = true THEN
//               RETURN COALESCE(v_group_perm.nivel_acesso, 'equipe');
//           ELSE
//               RETURN 'nenhum';
//           END IF;
//       END IF;
//
//       RETURN 'equipe';
//   END;
//   $function$
//
// FUNCTION get_feature_specific_users(uuid, character varying)
//   CREATE OR REPLACE FUNCTION public.get_feature_specific_users(p_uid uuid, p_feature character varying)
//    RETURNS jsonb
//    LANGUAGE plpgsql
//    STABLE SECURITY DEFINER
//   AS $function$
//   DECLARE
//       v_user_perm record;
//       v_group_perm record;
//   BEGIN
//       SELECT permissao, usuarios_especificos INTO v_user_perm FROM public.permissoes_usuario
//       WHERE usuario_id = p_uid AND funcionalidade = p_feature AND setor_id IS NULL;
//
//       IF v_user_perm IS NOT NULL AND v_user_perm.permissao = true THEN
//           RETURN COALESCE(v_user_perm.usuarios_especificos, '[]'::jsonb);
//       END IF;
//
//       SELECT pg.permissao, pg.usuarios_especificos INTO v_group_perm
//       FROM public.permissoes_grupo pg
//       JOIN public.usuarios u ON u.grupo_id = pg.grupo_id
//       WHERE u.id = p_uid AND pg.funcionalidade = p_feature;
//
//       IF v_group_perm IS NOT NULL AND v_group_perm.permissao = true THEN
//           RETURN COALESCE(v_group_perm.usuarios_especificos, '[]'::jsonb);
//       END IF;
//
//       RETURN '[]'::jsonb;
//   END;
//   $function$
//
// FUNCTION get_max_access_level(uuid, character varying[])
//   CREATE OR REPLACE FUNCTION public.get_max_access_level(p_uid uuid, p_features character varying[])
//    RETURNS character varying
//    LANGUAGE plpgsql
//    STABLE SECURITY DEFINER
//   AS $function$
//   DECLARE
//       f varchar;
//       lvl varchar;
//       has_todos boolean := false;
//       has_equipe boolean := false;
//       has_especificos boolean := false;
//       has_proprio boolean := false;
//   BEGIN
//       FOREACH f IN ARRAY p_features
//       LOOP
//           lvl := public.get_feature_access_level(p_uid, f);
//           IF lvl = 'todos' THEN has_todos := true; END IF;
//           IF lvl = 'equipe' THEN has_equipe := true; END IF;
//           IF lvl = 'especificos' THEN has_especificos := true; END IF;
//           IF lvl = 'proprio' THEN has_proprio := true; END IF;
//       END LOOP;
//
//       IF has_todos THEN RETURN 'todos'; END IF;
//       IF has_equipe THEN RETURN 'equipe'; END IF;
//       IF has_especificos THEN RETURN 'especificos'; END IF;
//       IF has_proprio THEN RETURN 'proprio'; END IF;
//       RETURN 'nenhum';
//   END;
//   $function$
//
// FUNCTION get_user_accessible_sectors(uuid)
//   CREATE OR REPLACE FUNCTION public.get_user_accessible_sectors(p_uid uuid)
//    RETURNS SETOF uuid
//    LANGUAGE plpgsql
//    STABLE SECURITY DEFINER
//   AS $function$
//   DECLARE
//       v_user_email VARCHAR;
//       v_colab_id UUID;
//   BEGIN
//       SELECT email INTO v_user_email FROM public.usuarios WHERE id = p_uid;
//       SELECT id INTO v_colab_id FROM public.colaboradores WHERE email = v_user_email LIMIT 1;
//
//       -- Sector the user belongs to
//       IF v_colab_id IS NOT NULL THEN
//           RETURN QUERY SELECT setor_id FROM public.historico_setores WHERE colaborador_id = v_colab_id AND status = 'Ativo';
//       END IF;
//
//       -- Sectors the user manages
//       IF v_colab_id IS NOT NULL THEN
//           RETURN QUERY SELECT id FROM public.setores WHERE gestor_id = v_colab_id;
//       END IF;
//
//       -- Sectors granted explicitly
//       RETURN QUERY SELECT setor_id FROM public.permissoes_usuario WHERE usuario_id = p_uid AND setor_id IS NOT NULL AND permissao = true;
//   END;
//   $function$
//
// FUNCTION get_user_role(uuid)
//   CREATE OR REPLACE FUNCTION public.get_user_role(p_uid uuid)
//    RETURNS character varying
//    LANGUAGE plpgsql
//    STABLE SECURITY DEFINER
//   AS $function$
//   DECLARE
//       v_role VARCHAR;
//   BEGIN
//       SELECT role INTO v_role FROM public.usuarios WHERE id = p_uid;
//       RETURN v_role;
//   END;
//   $function$
//
// FUNCTION has_feature_permission(uuid, character varying)
//   CREATE OR REPLACE FUNCTION public.has_feature_permission(p_uid uuid, p_feature character varying)
//    RETURNS boolean
//    LANGUAGE plpgsql
//    STABLE SECURITY DEFINER
//   AS $function$
//   DECLARE
//       v_user_perm boolean;
//   BEGIN
//       SELECT permissao INTO v_user_perm FROM public.permissoes_usuario
//       WHERE usuario_id = p_uid AND funcionalidade = p_feature AND setor_id IS NULL;
//
//       IF v_user_perm IS NOT NULL THEN
//           RETURN v_user_perm;
//       END IF;
//
//       RETURN EXISTS (
//           SELECT 1 FROM public.permissoes_grupo pg
//           JOIN public.usuarios u ON u.grupo_id = pg.grupo_id
//           WHERE u.id = p_uid
//             AND pg.funcionalidade = p_feature
//             AND pg.permissao = true
//       );
//   END;
//   $function$
//
// FUNCTION inativar_ciclo_anterior_setor()
//   CREATE OR REPLACE FUNCTION public.inativar_ciclo_anterior_setor()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   BEGIN
//       -- Marca os registros anteriores do mesmo colaborador como 'Inativo'
//       UPDATE public.historico_setores
//       SET status = 'Inativo'
//       WHERE colaborador_id = NEW.colaborador_id
//         AND id != NEW.id
//         AND status = 'Ativo';
//
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION native_assign_gestor_to_setor()
//   CREATE OR REPLACE FUNCTION public.native_assign_gestor_to_setor()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//       v_eh_gestor boolean;
//       v_status_colab character varying;
//       v_old_eh_gestor boolean;
//       v_old_status_colab character varying;
//   BEGIN
//       -- Check if it's an active sector record
//       IF NEW.status = 'Ativo' THEN
//           -- Get the collaborator's role
//           SELECT eh_gestor, status INTO v_eh_gestor, v_status_colab
//           FROM public.colaboradores
//           WHERE id = NEW.colaborador_id;
//
//           IF v_eh_gestor = true AND v_status_colab = 'Ativo' THEN
//               -- Set the gestor_id for the sector
//               UPDATE public.setores SET gestor_id = NEW.colaborador_id WHERE id = NEW.setor_id;
//           END IF;
//       END IF;
//
//       -- If UPDATE and the collaborator changed (very rare but possible)
//       IF TG_OP = 'UPDATE' AND OLD.colaborador_id IS DISTINCT FROM NEW.colaborador_id THEN
//           SELECT eh_gestor, status INTO v_old_eh_gestor, v_old_status_colab
//           FROM public.colaboradores
//           WHERE id = OLD.colaborador_id;
//
//           IF v_old_eh_gestor = true AND v_old_status_colab = 'Ativo' THEN
//               -- Remove if they were the gestor
//               UPDATE public.setores SET gestor_id = NULL
//               WHERE id = OLD.setor_id AND gestor_id = OLD.colaborador_id;
//           END IF;
//       END IF;
//
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION native_update_gestor_id_setor()
//   CREATE OR REPLACE FUNCTION public.native_update_gestor_id_setor()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//       v_setor_id uuid;
//   BEGIN
//       -- If they lost the gestor role, remove them from sectors
//       IF TG_OP = 'UPDATE' AND OLD.eh_gestor = true AND NEW.eh_gestor = false THEN
//           UPDATE public.setores SET gestor_id = NULL WHERE gestor_id = NEW.id;
//       END IF;
//
//       -- If they gained the gestor role (or were just inserted as a gestor)
//       IF NEW.eh_gestor = true AND NEW.status = 'Ativo' THEN
//           -- Find their active sector
//           SELECT setor_id INTO v_setor_id
//           FROM public.historico_setores
//           WHERE colaborador_id = NEW.id AND status = 'Ativo'
//           ORDER BY created_at DESC LIMIT 1;
//
//           IF v_setor_id IS NOT NULL THEN
//               UPDATE public.setores SET gestor_id = NEW.id WHERE id = v_setor_id;
//           END IF;
//       END IF;
//
//       -- If they were deactivated
//       IF TG_OP = 'UPDATE' AND OLD.status = 'Ativo' AND NEW.status != 'Ativo' THEN
//           UPDATE public.setores SET gestor_id = NULL WHERE gestor_id = NEW.id;
//       END IF;
//
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION sync_avatar_to_colaboradores()
//   CREATE OR REPLACE FUNCTION public.sync_avatar_to_colaboradores()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   BEGIN
//     IF NEW.email IS NULL THEN
//       RETURN NEW;
//     END IF;
//
//     IF TG_OP = 'INSERT' THEN
//       IF NEW.avatar_url IS NOT NULL THEN
//         UPDATE public.colaboradores
//         SET avatar_url = NEW.avatar_url
//         WHERE email = NEW.email;
//       END IF;
//     ELSIF TG_OP = 'UPDATE' THEN
//       IF NEW.avatar_url IS DISTINCT FROM OLD.avatar_url THEN
//         UPDATE public.colaboradores
//         SET avatar_url = NEW.avatar_url
//         WHERE email = NEW.email;
//       END IF;
//     END IF;
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION sync_avatar_to_usuarios()
//   CREATE OR REPLACE FUNCTION public.sync_avatar_to_usuarios()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   BEGIN
//     IF NEW.email IS NULL THEN
//       RETURN NEW;
//     END IF;
//
//     IF TG_OP = 'INSERT' THEN
//       IF NEW.avatar_url IS NOT NULL THEN
//         UPDATE public.usuarios
//         SET avatar_url = NEW.avatar_url
//         WHERE email = NEW.email;
//       END IF;
//     ELSIF TG_OP = 'UPDATE' THEN
//       IF NEW.avatar_url IS DISTINCT FROM OLD.avatar_url THEN
//         UPDATE public.usuarios
//         SET avatar_url = NEW.avatar_url
//         WHERE email = NEW.email;
//       END IF;
//     END IF;
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION sync_grupo_id_to_colaboradores()
//   CREATE OR REPLACE FUNCTION public.sync_grupo_id_to_colaboradores()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   BEGIN
//     IF TG_OP = 'INSERT' THEN
//       IF NEW.grupo_id IS NOT NULL AND NEW.email IS NOT NULL THEN
//         UPDATE public.colaboradores SET grupo_id = NEW.grupo_id WHERE email = NEW.email;
//       END IF;
//     ELSIF TG_OP = 'UPDATE' THEN
//       IF (NEW.grupo_id IS DISTINCT FROM OLD.grupo_id OR NEW.email IS DISTINCT FROM OLD.email) AND NEW.email IS NOT NULL THEN
//         UPDATE public.colaboradores SET grupo_id = NEW.grupo_id WHERE email = NEW.email;
//       END IF;
//     END IF;
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION sync_grupo_id_to_usuarios()
//   CREATE OR REPLACE FUNCTION public.sync_grupo_id_to_usuarios()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   BEGIN
//     IF TG_OP = 'INSERT' THEN
//       IF NEW.grupo_id IS NOT NULL AND NEW.email IS NOT NULL THEN
//         UPDATE public.usuarios SET grupo_id = NEW.grupo_id WHERE email = NEW.email;
//       END IF;
//     ELSIF TG_OP = 'UPDATE' THEN
//       IF (NEW.grupo_id IS DISTINCT FROM OLD.grupo_id OR NEW.email IS DISTINCT FROM OLD.email) AND NEW.email IS NOT NULL THEN
//         UPDATE public.usuarios SET grupo_id = NEW.grupo_id WHERE email = NEW.email;
//       END IF;
//     END IF;
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION trigger_assign_gestor_to_setor_webhook()
//   CREATE OR REPLACE FUNCTION public.trigger_assign_gestor_to_setor_webhook()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     webhook_url text;
//     body_json jsonb;
//     headers_json jsonb;
//     request_id bigint;
//   BEGIN
//     IF NEW.status = 'Ativo' THEN
//       webhook_url := coalesce(
//         current_setting('supabase.url', true),
//         current_setting('app.settings.supabase_url', true),
//         'http://localhost:54321'
//       ) || '/functions/v1/assign-gestor-to-setor';
//
//       headers_json := jsonb_build_object(
//         'Content-Type', 'application/json',
//         'Authorization', 'Bearer ' || coalesce(
//           current_setting('supabase.service_role_key', true),
//           current_setting('app.settings.service_role_key', true),
//           'anon'
//         )
//       );
//
//       body_json := jsonb_build_object(
//         'type', TG_OP,
//         'table', TG_TABLE_NAME,
//         'record', row_to_json(NEW),
//         'old_record', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE null END
//       );
//
//       BEGIN
//         SELECT net.http_post(url := webhook_url, body := body_json, headers := headers_json) INTO request_id;
//       EXCEPTION WHEN OTHERS THEN
//         RAISE NOTICE 'Falha ao chamar o webhook assign-gestor-to-setor: %', SQLERRM;
//       END;
//     END IF;
//
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION trigger_calculate_next_evaluation_webhook()
//   CREATE OR REPLACE FUNCTION public.trigger_calculate_next_evaluation_webhook()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     webhook_url text;
//     body_json jsonb;
//     headers_json jsonb;
//     request_id bigint;
//   BEGIN
//     webhook_url := coalesce(
//       current_setting('supabase.url', true),
//       current_setting('app.settings.supabase_url', true),
//       'http://localhost:54321'
//     ) || '/functions/v1/calculate-next-evaluation';
//
//     headers_json := jsonb_build_object(
//       'Content-Type', 'application/json',
//       'Authorization', 'Bearer ' || coalesce(
//         current_setting('supabase.service_role_key', true),
//         current_setting('app.settings.service_role_key', true),
//         'anon'
//       )
//     );
//
//     body_json := jsonb_build_object(
//       'type', TG_OP,
//       'table', TG_TABLE_NAME,
//       'record', row_to_json(NEW),
//       'old_record', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE null END
//     );
//
//     BEGIN
//       SELECT net.http_post(url := webhook_url, body := body_json, headers := headers_json) INTO request_id;
//     EXCEPTION WHEN OTHERS THEN
//       RAISE NOTICE 'Failed to call webhook: %', SQLERRM;
//     END;
//
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION trigger_create_recurrent_evaluations_webhook()
//   CREATE OR REPLACE FUNCTION public.trigger_create_recurrent_evaluations_webhook()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     webhook_url text;
//     body_json jsonb;
//     headers_json jsonb;
//     request_id bigint;
//   BEGIN
//     -- Dispara apenas quando o status for 'Ativo' e se for uma inserção ou se dados relevantes (status, data_ingresso) sofrerem alteração.
//     -- Isso evita loops infinitos quando a própria Edge Function atualiza a coluna 'proxima_recorrencia'.
//     IF NEW.status = 'Ativo' THEN
//       IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND (OLD.status <> 'Ativo' OR OLD.data_ingresso IS DISTINCT FROM NEW.data_ingresso)) THEN
//
//         webhook_url := coalesce(
//           current_setting('supabase.url', true),
//           current_setting('app.settings.supabase_url', true),
//           'http://localhost:54321'
//         ) || '/functions/v1/create-recurrent-evaluations';
//
//         headers_json := jsonb_build_object(
//           'Content-Type', 'application/json',
//           'Authorization', 'Bearer ' || coalesce(
//             current_setting('supabase.service_role_key', true),
//             current_setting('app.settings.service_role_key', true),
//             'anon'
//           )
//         );
//
//         body_json := jsonb_build_object(
//           'type', TG_OP,
//           'table', TG_TABLE_NAME,
//           'record', row_to_json(NEW),
//           'old_record', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE null END
//         );
//
//         BEGIN
//           SELECT net.http_post(url := webhook_url, body := body_json, headers := headers_json) INTO request_id;
//         EXCEPTION WHEN OTHERS THEN
//           RAISE NOTICE 'Falha ao chamar o webhook create-recurrent-evaluations: %', SQLERRM;
//         END;
//
//       END IF;
//     END IF;
//
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION trigger_recalculate_recurrent_evaluations_webhook()
//   CREATE OR REPLACE FUNCTION public.trigger_recalculate_recurrent_evaluations_webhook()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     webhook_url text;
//     body_json jsonb;
//     headers_json jsonb;
//     request_id bigint;
//   BEGIN
//     IF NEW.tipo = 'Recorrente' AND NEW.dias IS DISTINCT FROM OLD.dias THEN
//       webhook_url := coalesce(
//         current_setting('supabase.url', true),
//         current_setting('app.settings.supabase_url', true),
//         'http://localhost:54321'
//       ) || '/functions/v1/recalculate-recurrent-evaluations';
//
//       headers_json := jsonb_build_object(
//         'Content-Type', 'application/json',
//         'Authorization', 'Bearer ' || coalesce(
//           current_setting('supabase.service_role_key', true),
//           current_setting('app.settings.service_role_key', true),
//           'anon'
//         )
//       );
//
//       body_json := jsonb_build_object(
//         'type', TG_OP,
//         'table', TG_TABLE_NAME,
//         'record', row_to_json(NEW),
//         'old_record', row_to_json(OLD)
//       );
//
//       BEGIN
//         SELECT net.http_post(url := webhook_url, body := body_json, headers := headers_json) INTO request_id;
//       EXCEPTION WHEN OTHERS THEN
//         RAISE NOTICE 'Falha ao chamar o webhook recalculate-recurrent-evaluations: %', SQLERRM;
//       END;
//     END IF;
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION trigger_update_gestor_id_setor()
//   CREATE OR REPLACE FUNCTION public.trigger_update_gestor_id_setor()
//    RETURNS trigger
//    LANGUAGE plpgsql
//    SECURITY DEFINER
//   AS $function$
//   DECLARE
//     webhook_url text;
//     body_json jsonb;
//     headers_json jsonb;
//     request_id bigint;
//   BEGIN
//     IF NEW.status = 'Ativo' THEN
//       webhook_url := coalesce(
//         current_setting('supabase.url', true),
//         current_setting('app.settings.supabase_url', true),
//         'http://localhost:54321'
//       ) || '/functions/v1/update-gestor-id-setor';
//
//       headers_json := jsonb_build_object(
//         'Content-Type', 'application/json',
//         'Authorization', 'Bearer ' || coalesce(
//           current_setting('supabase.service_role_key', true),
//           current_setting('app.settings.service_role_key', true),
//           'anon'
//         )
//       );
//
//       body_json := jsonb_build_object(
//         'type', TG_OP,
//         'table', TG_TABLE_NAME,
//         'record', row_to_json(NEW),
//         'old_record', CASE WHEN TG_OP = 'UPDATE' THEN row_to_json(OLD) ELSE null END
//       );
//
//       BEGIN
//         SELECT net.http_post(url := webhook_url, body := body_json, headers := headers_json) INTO request_id;
//       EXCEPTION WHEN OTHERS THEN
//         RAISE NOTICE 'Falha ao chamar o webhook update-gestor-id-setor: %', SQLERRM;
//       END;
//     END IF;
//
//     RETURN NEW;
//   END;
//   $function$
//
// FUNCTION update_agendamentos_recorrentes_atualizacao()
//   CREATE OR REPLACE FUNCTION public.update_agendamentos_recorrentes_atualizacao()
//    RETURNS trigger
//    LANGUAGE plpgsql
//   AS $function$
//   BEGIN
//       NEW.data_atualizacao = NOW();
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION update_avaliacoes_data_ultima_edicao()
//   CREATE OR REPLACE FUNCTION public.update_avaliacoes_data_ultima_edicao()
//    RETURNS trigger
//    LANGUAGE plpgsql
//   AS $function$
//   BEGIN
//       NEW.data_ultima_edicao = NOW();
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION update_ciclos_avaliacao_data_atualizacao()
//   CREATE OR REPLACE FUNCTION public.update_ciclos_avaliacao_data_atualizacao()
//    RETURNS trigger
//    LANGUAGE plpgsql
//   AS $function$
//   BEGIN
//       NEW.data_atualizacao = NOW();
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION update_ciclos_avaliacao_updated_at()
//   CREATE OR REPLACE FUNCTION public.update_ciclos_avaliacao_updated_at()
//    RETURNS trigger
//    LANGUAGE plpgsql
//   AS $function$
//   BEGIN
//      NEW.data_atualizacao = NOW();
//      RETURN NEW;
//   END;
//   $function$
//
// FUNCTION update_rastreamento_avaliacoes_atualizacao()
//   CREATE OR REPLACE FUNCTION public.update_rastreamento_avaliacoes_atualizacao()
//    RETURNS trigger
//    LANGUAGE plpgsql
//   AS $function$
//   BEGIN
//       NEW.data_atualizacao = NOW();
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION update_regras_ciclos_data_atualizacao()
//   CREATE OR REPLACE FUNCTION public.update_regras_ciclos_data_atualizacao()
//    RETURNS trigger
//    LANGUAGE plpgsql
//   AS $function$
//   BEGIN
//      NEW.data_atualizacao = NOW();
//      RETURN NEW;
//   END;
//   $function$
//
// FUNCTION update_regras_ciclos_updated_at()
//   CREATE OR REPLACE FUNCTION public.update_regras_ciclos_updated_at()
//    RETURNS trigger
//    LANGUAGE plpgsql
//   AS $function$
//   BEGIN
//      NEW.updated_at = NOW();
//      RETURN NEW;
//   END;
//   $function$
//
// FUNCTION update_respostas_avaliacao_atualizacao()
//   CREATE OR REPLACE FUNCTION public.update_respostas_avaliacao_atualizacao()
//    RETURNS trigger
//    LANGUAGE plpgsql
//   AS $function$
//   BEGIN
//       NEW.data_atualizacao = NOW();
//       RETURN NEW;
//   END;
//   $function$
//
// FUNCTION upsert_permissao(uuid, character varying, boolean)
//   CREATE OR REPLACE FUNCTION public.upsert_permissao(p_usuario_id uuid, p_funcionalidade character varying, p_permissao boolean)
//    RETURNS void
//    LANGUAGE plpgsql
//   AS $function$
//   DECLARE
//       v_id UUID;
//   BEGIN
//       SELECT id INTO v_id FROM public.permissoes_usuario
//       WHERE usuario_id = p_usuario_id AND funcionalidade = p_funcionalidade AND setor_id IS NULL;
//
//       IF v_id IS NOT NULL THEN
//           UPDATE public.permissoes_usuario
//           SET permissao = p_permissao
//           WHERE id = v_id;
//       ELSE
//           INSERT INTO public.permissoes_usuario (usuario_id, funcionalidade, permissao)
//           VALUES (p_usuario_id, p_funcionalidade, p_permissao);
//       END IF;
//   END;
//   $function$
//
// FUNCTION upsert_permissao_avancada(uuid, character varying, boolean, character varying, jsonb, boolean)
//   CREATE OR REPLACE FUNCTION public.upsert_permissao_avancada(p_usuario_id uuid, p_funcionalidade character varying, p_permissao boolean, p_nivel_acesso character varying DEFAULT NULL::character varying, p_usuarios_especificos jsonb DEFAULT '[]'::jsonb, p_editar boolean DEFAULT false)
//    RETURNS void
//    LANGUAGE plpgsql
//   AS $function$
//   DECLARE
//       v_id UUID;
//   BEGIN
//       SELECT id INTO v_id FROM public.permissoes_usuario
//       WHERE usuario_id = p_usuario_id AND funcionalidade = p_funcionalidade AND setor_id IS NULL;
//
//       IF v_id IS NOT NULL THEN
//           UPDATE public.permissoes_usuario
//           SET permissao = p_permissao,
//               nivel_acesso = p_nivel_acesso,
//               usuarios_especificos = p_usuarios_especificos,
//               editar = p_editar
//           WHERE id = v_id;
//       ELSE
//           INSERT INTO public.permissoes_usuario (usuario_id, funcionalidade, permissao, nivel_acesso, usuarios_especificos, editar)
//           VALUES (p_usuario_id, p_funcionalidade, p_permissao, p_nivel_acesso, p_usuarios_especificos, p_editar);
//       END IF;
//   END;
//   $function$
//
// FUNCTION upsert_permissao_grupo(uuid, character varying, boolean, character varying, jsonb, boolean)
//   CREATE OR REPLACE FUNCTION public.upsert_permissao_grupo(p_grupo_id uuid, p_funcionalidade character varying, p_permissao boolean, p_nivel_acesso character varying DEFAULT NULL::character varying, p_usuarios_especificos jsonb DEFAULT '[]'::jsonb, p_editar boolean DEFAULT false)
//    RETURNS void
//    LANGUAGE plpgsql
//   AS $function$
//   DECLARE
//       v_id UUID;
//   BEGIN
//       SELECT id INTO v_id FROM public.permissoes_grupo
//       WHERE grupo_id = p_grupo_id AND funcionalidade = p_funcionalidade;
//
//       IF v_id IS NOT NULL THEN
//           UPDATE public.permissoes_grupo
//           SET permissao = p_permissao,
//               nivel_acesso = p_nivel_acesso,
//               usuarios_especificos = p_usuarios_especificos,
//               editar = p_editar
//           WHERE id = v_id;
//       ELSE
//           INSERT INTO public.permissoes_grupo (grupo_id, funcionalidade, permissao, nivel_acesso, usuarios_especificos, editar)
//           VALUES (p_grupo_id, p_funcionalidade, p_permissao, p_nivel_acesso, p_usuarios_especificos, p_editar);
//       END IF;
//   END;
//   $function$
//

// --- TRIGGERS ---
// Table: agendamentos_recorrentes
//   trg_agendamentos_recorrentes_atualizacao: CREATE TRIGGER trg_agendamentos_recorrentes_atualizacao BEFORE UPDATE ON public.agendamentos_recorrentes FOR EACH ROW EXECUTE FUNCTION update_agendamentos_recorrentes_atualizacao()
// Table: avaliacoes
//   trg_avaliacoes_ultima_edicao: CREATE TRIGGER trg_avaliacoes_ultima_edicao BEFORE UPDATE ON public.avaliacoes FOR EACH ROW EXECUTE FUNCTION update_avaliacoes_data_ultima_edicao()
// Table: ciclos_avaliacao
//   trg_recalculate_recurrent_evals: CREATE TRIGGER trg_recalculate_recurrent_evals AFTER UPDATE ON public.ciclos_avaliacao FOR EACH ROW EXECUTE FUNCTION trigger_recalculate_recurrent_evaluations_webhook()
// Table: colaboradores
//   trg_audit_colaboradores: CREATE TRIGGER trg_audit_colaboradores AFTER INSERT OR DELETE OR UPDATE ON public.colaboradores FOR EACH ROW EXECUTE FUNCTION fn_audit_logger()
//   trg_native_update_gestor_id_setor: CREATE TRIGGER trg_native_update_gestor_id_setor AFTER INSERT OR UPDATE ON public.colaboradores FOR EACH ROW EXECUTE FUNCTION native_update_gestor_id_setor()
//   trg_sync_avatar_to_usuarios: CREATE TRIGGER trg_sync_avatar_to_usuarios AFTER INSERT OR UPDATE ON public.colaboradores FOR EACH ROW EXECUTE FUNCTION sync_avatar_to_usuarios()
//   trg_sync_grupo_id_to_usuarios: CREATE TRIGGER trg_sync_grupo_id_to_usuarios AFTER INSERT OR UPDATE OF grupo_id, email ON public.colaboradores FOR EACH ROW EXECUTE FUNCTION sync_grupo_id_to_usuarios()
// Table: descritivos_funcao
//   trg_audit_descritivos_funcao: CREATE TRIGGER trg_audit_descritivos_funcao AFTER INSERT OR DELETE OR UPDATE ON public.descritivos_funcao FOR EACH ROW EXECUTE FUNCTION fn_audit_logger()
// Table: dimensoes_avaliacao
//   trg_audit_dimensoes_avaliacao: CREATE TRIGGER trg_audit_dimensoes_avaliacao AFTER INSERT OR DELETE OR UPDATE ON public.dimensoes_avaliacao FOR EACH ROW EXECUTE FUNCTION fn_audit_logger()
// Table: historico_cargos
//   trg_audit_historico_cargos: CREATE TRIGGER trg_audit_historico_cargos AFTER INSERT OR DELETE OR UPDATE ON public.historico_cargos FOR EACH ROW EXECUTE FUNCTION fn_audit_logger()
//   trg_create_recurrent_evals_cargos: CREATE TRIGGER trg_create_recurrent_evals_cargos AFTER INSERT OR UPDATE ON public.historico_cargos FOR EACH ROW EXECUTE FUNCTION trigger_create_recurrent_evaluations_webhook()
// Table: historico_contratos
//   trg_audit_historico_contratos: CREATE TRIGGER trg_audit_historico_contratos AFTER INSERT OR DELETE OR UPDATE ON public.historico_contratos FOR EACH ROW EXECUTE FUNCTION fn_audit_logger()
// Table: historico_setores
//   trg_audit_historico_setores: CREATE TRIGGER trg_audit_historico_setores AFTER INSERT OR DELETE OR UPDATE ON public.historico_setores FOR EACH ROW EXECUTE FUNCTION fn_audit_logger()
//   trg_create_recurrent_evals_setores: CREATE TRIGGER trg_create_recurrent_evals_setores AFTER INSERT OR UPDATE ON public.historico_setores FOR EACH ROW EXECUTE FUNCTION trigger_create_recurrent_evaluations_webhook()
//   trg_inativar_ciclo_anterior_setor: CREATE TRIGGER trg_inativar_ciclo_anterior_setor AFTER INSERT ON public.historico_setores FOR EACH ROW EXECUTE FUNCTION inativar_ciclo_anterior_setor()
//   trg_native_assign_gestor_to_setor: CREATE TRIGGER trg_native_assign_gestor_to_setor AFTER INSERT OR UPDATE ON public.historico_setores FOR EACH ROW EXECUTE FUNCTION native_assign_gestor_to_setor()
// Table: permissoes_usuario
//   trg_audit_permissoes_usuario: CREATE TRIGGER trg_audit_permissoes_usuario AFTER INSERT OR DELETE OR UPDATE ON public.permissoes_usuario FOR EACH ROW EXECUTE FUNCTION fn_audit_logger()
// Table: respostas_avaliacao
//   trg_respostas_avaliacao_atualizacao: CREATE TRIGGER trg_respostas_avaliacao_atualizacao BEFORE UPDATE ON public.respostas_avaliacao FOR EACH ROW EXECUTE FUNCTION update_respostas_avaliacao_atualizacao()
// Table: setores
//   trg_audit_setores: CREATE TRIGGER trg_audit_setores AFTER INSERT OR DELETE OR UPDATE ON public.setores FOR EACH ROW EXECUTE FUNCTION fn_audit_logger()
// Table: usuarios
//   trg_sync_avatar_to_colaboradores: CREATE TRIGGER trg_sync_avatar_to_colaboradores AFTER INSERT OR UPDATE ON public.usuarios FOR EACH ROW EXECUTE FUNCTION sync_avatar_to_colaboradores()
//   trg_sync_grupo_id_to_colaboradores: CREATE TRIGGER trg_sync_grupo_id_to_colaboradores AFTER INSERT OR UPDATE OF grupo_id, email ON public.usuarios FOR EACH ROW EXECUTE FUNCTION sync_grupo_id_to_colaboradores()

// --- INDEXES ---
// Table: agendamentos_recorrentes
//   CREATE INDEX idx_agendamentos_recorrentes_colaborador ON public.agendamentos_recorrentes USING btree (colaborador_id)
//   CREATE INDEX idx_agendamentos_recorrentes_proxima_data ON public.agendamentos_recorrentes USING btree (proxima_data_avaliacao)
//   CREATE INDEX idx_agendamentos_recorrentes_status ON public.agendamentos_recorrentes USING btree (status)
// Table: audit_log
//   CREATE INDEX idx_audit_log_entity_id ON public.audit_log USING btree (entity_id)
//   CREATE INDEX idx_audit_log_entity_type ON public.audit_log USING btree (entity_type)
//   CREATE INDEX idx_audit_log_timestamp ON public.audit_log USING btree ("timestamp")
//   CREATE INDEX idx_audit_log_user_id ON public.audit_log USING btree (user_id)
// Table: avaliacoes
//   CREATE INDEX idx_avaliacoes_colaborador ON public.avaliacoes USING btree (colaborador_id)
//   CREATE INDEX idx_avaliacoes_gestor ON public.avaliacoes USING btree (gestor_id)
//   CREATE INDEX idx_avaliacoes_status ON public.avaliacoes USING btree (status)
// Table: colaboradores
//   CREATE UNIQUE INDEX colaboradores_cpf_key ON public.colaboradores USING btree (cpf)
// Table: configuracoes
//   CREATE UNIQUE INDEX configuracoes_chave_key ON public.configuracoes USING btree (chave)
// Table: criterios_avaliacao
//   CREATE INDEX idx_criterios_avaliacao_descritivo ON public.criterios_avaliacao USING btree (descritivo_funcao_id)
// Table: descritivos_funcao
//   CREATE INDEX idx_descritivos_funcao_ativo ON public.descritivos_funcao USING btree (ativo)
//   CREATE INDEX idx_descritivos_funcao_nome ON public.descritivos_funcao USING btree (nome)
// Table: dimensoes_avaliacao
//   CREATE INDEX idx_dimensoes_avaliacao_nome ON public.dimensoes_avaliacao USING btree (nome)
// Table: historico_cargos
//   CREATE INDEX idx_historico_cargos_atualiza_data_ciclo_recorrente ON public.historico_cargos USING btree (atualiza_data_ciclo_recorrente)
//   CREATE INDEX idx_historico_cargos_colaborador ON public.historico_cargos USING btree (colaborador_id)
//   CREATE INDEX idx_historico_cargos_necessita_experiencia ON public.historico_cargos USING btree (necessita_experiencia)
//   CREATE INDEX idx_historico_cargos_proxima_recorrencia ON public.historico_cargos USING btree (proxima_recorrencia)
// Table: historico_contratos
//   CREATE INDEX idx_historico_contratos_colaborador ON public.historico_contratos USING btree (colaborador_id)
// Table: historico_setores
//   CREATE INDEX idx_historico_setores_atualiza_data_ciclo_recorrente ON public.historico_setores USING btree (atualiza_data_ciclo_recorrente)
//   CREATE INDEX idx_historico_setores_colaborador ON public.historico_setores USING btree (colaborador_id)
//   CREATE INDEX idx_historico_setores_necessita_experiencia ON public.historico_setores USING btree (necessita_experiencia)
//   CREATE INDEX idx_historico_setores_proxima_recorrencia ON public.historico_setores USING btree (proxima_recorrencia)
// Table: notas_avaliacao
//   CREATE INDEX idx_notas_avaliacao_avaliacao ON public.notas_avaliacao USING btree (avaliacao_id)
//   CREATE UNIQUE INDEX notas_avaliacao_avaliacao_id_criterio_id_key ON public.notas_avaliacao USING btree (avaliacao_id, criterio_id)
// Table: notificacoes
//   CREATE INDEX idx_notificacoes_colaborador ON public.notificacoes USING btree (colaborador_id)
//   CREATE INDEX idx_notificacoes_lida ON public.notificacoes USING btree (lida)
//   CREATE INDEX idx_notificacoes_usuario_id_lido ON public.notificacoes USING btree (usuario_id, lido)
// Table: permissoes_grupo
//   CREATE UNIQUE INDEX permissoes_grupo_grupo_id_funcionalidade_key ON public.permissoes_grupo USING btree (grupo_id, funcionalidade)
// Table: permissoes_usuario
//   CREATE UNIQUE INDEX idx_permissoes_usuario_global ON public.permissoes_usuario USING btree (usuario_id, funcionalidade) WHERE (setor_id IS NULL)
// Table: respostas_avaliacao
//   CREATE INDEX idx_respostas_avaliacao_avaliacao ON public.respostas_avaliacao USING btree (avaliacao_id)
//   CREATE INDEX idx_respostas_avaliacao_criterio ON public.respostas_avaliacao USING btree (criterio_id)
//   CREATE UNIQUE INDEX respostas_avaliacao_avaliacao_id_criterio_id_key ON public.respostas_avaliacao USING btree (avaliacao_id, criterio_id)
// Table: setores
//   CREATE INDEX idx_setores_ativo ON public.setores USING btree (ativo)
//   CREATE INDEX idx_setores_nome ON public.setores USING btree (nome)
