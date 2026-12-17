// AVOID UPDATING THIS FILE DIRECTLY. It is automatically generated.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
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
            foreignKeyName: "agendamentos_recorrentes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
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
            foreignKeyName: "avaliacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avaliacoes_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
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
            foreignKeyName: "colaboradores_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos_permissao"
            referencedColumns: ["id"]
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
            foreignKeyName: "criterios_avaliacao_descritivo_funcao_id_fkey"
            columns: ["descritivo_funcao_id"]
            isOneToOne: false
            referencedRelation: "descritivos_funcao"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "criterios_avaliacao_dimensao_id_fkey"
            columns: ["dimensao_id"]
            isOneToOne: false
            referencedRelation: "dimensoes_avaliacao"
            referencedColumns: ["id"]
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
            foreignKeyName: "historico_cargos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_cargos_descritivo_funcao_id_fkey"
            columns: ["descritivo_funcao_id"]
            isOneToOne: false
            referencedRelation: "descritivos_funcao"
            referencedColumns: ["id"]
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
            foreignKeyName: "historico_contratos_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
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
            foreignKeyName: "historico_setores_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_setores_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "setores"
            referencedColumns: ["id"]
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
            foreignKeyName: "notas_avaliacao_avaliacao_id_fkey"
            columns: ["avaliacao_id"]
            isOneToOne: false
            referencedRelation: "avaliacoes"
            referencedColumns: ["id"]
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
            foreignKeyName: "notificacoes_avaliacao_id_fkey"
            columns: ["avaliacao_id"]
            isOneToOne: false
            referencedRelation: "avaliacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notificacoes_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notificacoes_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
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
            foreignKeyName: "pdis_colaborador_id_fkey"
            columns: ["colaborador_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pdis_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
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
            foreignKeyName: "permissoes_grupo_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos_permissao"
            referencedColumns: ["id"]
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
            foreignKeyName: "permissoes_usuario_setor_id_fkey"
            columns: ["setor_id"]
            isOneToOne: false
            referencedRelation: "setores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "permissoes_usuario_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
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
            foreignKeyName: "respostas_avaliacao_avaliacao_id_fkey"
            columns: ["avaliacao_id"]
            isOneToOne: false
            referencedRelation: "avaliacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "respostas_avaliacao_criterio_id_fkey"
            columns: ["criterio_id"]
            isOneToOne: false
            referencedRelation: "criterios_avaliacao"
            referencedColumns: ["id"]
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
            foreignKeyName: "setores_gestor_id_fkey"
            columns: ["gestor_id"]
            isOneToOne: false
            referencedRelation: "colaboradores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "setores_setor_pai_id_fkey"
            columns: ["setor_pai_id"]
            isOneToOne: false
            referencedRelation: "setores"
            referencedColumns: ["id"]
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
            foreignKeyName: "usuarios_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "grupos_permissao"
            referencedColumns: ["id"]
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

