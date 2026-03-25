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
          colaborador_id: string
          created_at: string
          data_limite: string
          gestor_id: string | null
          id: string
          status: string
        }
        Insert: {
          ciclo: string
          colaborador_id: string
          created_at?: string
          data_limite: string
          gestor_id?: string | null
          id?: string
          status?: string
        }
        Update: {
          ciclo?: string
          colaborador_id?: string
          created_at?: string
          data_limite?: string
          gestor_id?: string | null
          id?: string
          status?: string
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
      colaboradores: {
        Row: {
          cargo_id: string | null
          cpf: string | null
          created_at: string
          eh_gestor: boolean
          email: string | null
          gestor_id: string | null
          id: string
          last_evaluation_date: string | null
          nome: string
          setor_id: string | null
          status: string
          telefone: string | null
        }
        Insert: {
          cargo_id?: string | null
          cpf?: string | null
          created_at?: string
          eh_gestor?: boolean
          email?: string | null
          gestor_id?: string | null
          id?: string
          last_evaluation_date?: string | null
          nome: string
          setor_id?: string | null
          status?: string
          telefone?: string | null
        }
        Update: {
          cargo_id?: string | null
          cpf?: string | null
          created_at?: string
          eh_gestor?: boolean
          email?: string | null
          gestor_id?: string | null
          id?: string
          last_evaluation_date?: string | null
          nome?: string
          setor_id?: string | null
          status?: string
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'colaboradores_cargo_id_fkey'
            columns: ['cargo_id']
            isOneToOne: false
            referencedRelation: 'descritivos_funcao'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'colaboradores_gestor_id_fkey'
            columns: ['gestor_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'colaboradores_setor_id_fkey'
            columns: ['setor_id']
            isOneToOne: false
            referencedRelation: 'setores'
            referencedColumns: ['id']
          },
        ]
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
      criterios_avaliacao_colaborador: {
        Row: {
          colaborador_id: string
          created_at: string
          dimensao_id: string
          id: string
          titulo: string
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          dimensao_id: string
          id?: string
          titulo: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          dimensao_id?: string
          id?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: 'criterios_avaliacao_colaborador_colaborador_id_fkey'
            columns: ['colaborador_id']
            isOneToOne: false
            referencedRelation: 'colaboradores'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'criterios_avaliacao_colaborador_dimensao_id_fkey'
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
      historico_cargos: {
        Row: {
          colaborador_id: string
          created_at: string
          data_ingresso: string
          descritivo_funcao_id: string
          id: string
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          data_ingresso: string
          descritivo_funcao_id: string
          id?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_ingresso?: string
          descritivo_funcao_id?: string
          id?: string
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
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          data_contratacao: string
          data_desligamento?: string | null
          id?: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_contratacao?: string
          data_desligamento?: string | null
          id?: string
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
          colaborador_id: string
          created_at: string
          data_ingresso: string
          id: string
          setor_id: string
        }
        Insert: {
          colaborador_id: string
          created_at?: string
          data_ingresso: string
          id?: string
          setor_id: string
        }
        Update: {
          colaborador_id?: string
          created_at?: string
          data_ingresso?: string
          id?: string
          setor_id?: string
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
      permissoes_usuario: {
        Row: {
          created_at: string
          funcionalidade: string
          id: string
          permissao: boolean
          setor_id: string | null
          usuario_id: string
        }
        Insert: {
          created_at?: string
          funcionalidade: string
          id?: string
          permissao?: boolean
          setor_id?: string | null
          usuario_id: string
        }
        Update: {
          created_at?: string
          funcionalidade?: string
          id?: string
          permissao?: boolean
          setor_id?: string | null
          usuario_id?: string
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
          created_at: string
          email: string
          id: string
          nome: string
          role: string
          status: boolean
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          nome: string
          role?: string
          status?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          nome?: string
          role?: string
          status?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      check_and_notify_deadlines: { Args: never; Returns: undefined }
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
