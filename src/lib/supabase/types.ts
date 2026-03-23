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
      colaboradores: {
        Row: {
          cargo_id: string | null
          cpf: string | null
          created_at: string
          email: string | null
          id: string
          nome: string
          setor_id: string | null
          telefone: string | null
        }
        Insert: {
          cargo_id?: string | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome: string
          setor_id?: string | null
          telefone?: string | null
        }
        Update: {
          cargo_id?: string | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome?: string
          setor_id?: string | null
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
          descritivo_funcao_id: string | null
          dimensao_id: string | null
          id: string
          titulo: string
        }
        Insert: {
          created_at?: string
          descritivo_funcao_id?: string | null
          dimensao_id?: string | null
          id?: string
          titulo: string
        }
        Update: {
          created_at?: string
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
      setores: {
        Row: {
          ativo: boolean
          created_at: string
          id: string
          nome: string
          setor_pai_id: string | null
        }
        Insert: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome: string
          setor_pai_id?: string | null
        }
        Update: {
          ativo?: boolean
          created_at?: string
          id?: string
          nome?: string
          setor_pai_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'setores_setor_pai_id_fkey'
            columns: ['setor_pai_id']
            isOneToOne: false
            referencedRelation: 'setores'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
// Table: colaboradores
//   id: uuid (not null, default: gen_random_uuid())
//   nome: character varying (not null)
//   cpf: character varying (nullable)
//   email: character varying (nullable)
//   telefone: character varying (nullable)
//   created_at: timestamp with time zone (not null, default: now())
//   cargo_id: uuid (nullable)
//   setor_id: uuid (nullable)
// Table: criterios_avaliacao
//   id: uuid (not null, default: gen_random_uuid())
//   titulo: character varying (not null)
//   dimensao_id: uuid (nullable)
//   descritivo_funcao_id: uuid (nullable)
//   created_at: timestamp with time zone (not null, default: now())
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
// Table: historico_cargos
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   descritivo_funcao_id: uuid (not null)
//   data_ingresso: date (not null)
//   created_at: timestamp with time zone (not null, default: now())
// Table: historico_contratos
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   data_contratacao: date (not null)
//   data_desligamento: date (nullable)
//   created_at: timestamp with time zone (not null, default: now())
// Table: historico_setores
//   id: uuid (not null, default: gen_random_uuid())
//   colaborador_id: uuid (not null)
//   setor_id: uuid (not null)
//   data_ingresso: date (not null)
//   created_at: timestamp with time zone (not null, default: now())
// Table: setores
//   id: uuid (not null, default: gen_random_uuid())
//   nome: character varying (not null)
//   setor_pai_id: uuid (nullable)
//   ativo: boolean (not null, default: true)
//   created_at: timestamp with time zone (not null, default: now())

// --- CONSTRAINTS ---
// Table: audit_log
//   PRIMARY KEY audit_log_pkey: PRIMARY KEY (id)
//   FOREIGN KEY audit_log_user_id_fkey: FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL
// Table: colaboradores
//   FOREIGN KEY colaboradores_cargo_id_fkey: FOREIGN KEY (cargo_id) REFERENCES descritivos_funcao(id) ON DELETE SET NULL
//   UNIQUE colaboradores_cpf_key: UNIQUE (cpf)
//   PRIMARY KEY colaboradores_pkey: PRIMARY KEY (id)
//   FOREIGN KEY colaboradores_setor_id_fkey: FOREIGN KEY (setor_id) REFERENCES setores(id) ON DELETE SET NULL
// Table: criterios_avaliacao
//   FOREIGN KEY criterios_avaliacao_descritivo_funcao_id_fkey: FOREIGN KEY (descritivo_funcao_id) REFERENCES descritivos_funcao(id) ON DELETE CASCADE
//   FOREIGN KEY criterios_avaliacao_dimensao_id_fkey: FOREIGN KEY (dimensao_id) REFERENCES dimensoes_avaliacao(id) ON DELETE CASCADE
//   PRIMARY KEY criterios_avaliacao_pkey: PRIMARY KEY (id)
// Table: descritivos_funcao
//   PRIMARY KEY descritivos_funcao_pkey: PRIMARY KEY (id)
// Table: dimensoes_avaliacao
//   PRIMARY KEY dimensoes_avaliacao_pkey: PRIMARY KEY (id)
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
// Table: setores
//   PRIMARY KEY setores_pkey: PRIMARY KEY (id)
//   FOREIGN KEY setores_setor_pai_id_fkey: FOREIGN KEY (setor_pai_id) REFERENCES setores(id) ON DELETE SET NULL

// --- ROW LEVEL SECURITY POLICIES ---
// Table: audit_log
//   Policy "Allow authenticated users to insert audit_log" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read audit_log" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
// Table: colaboradores
//   Policy "Allow authenticated users to delete colaboradores" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert colaboradores" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read colaboradores" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update colaboradores" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: criterios_avaliacao
//   Policy "Allow authenticated users to delete criterios_avaliacao" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert criterios_avaliacao" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read criterios_avaliacao" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update criterios_avaliacao" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: descritivos_funcao
//   Policy "Allow authenticated users to delete descritivos_funcao" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert descritivos_funcao" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read descritivos_funcao" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update descritivos_funcao" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: dimensoes_avaliacao
//   Policy "Allow authenticated users to delete dimensoes_avaliacao" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert dimensoes_avaliacao" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read dimensoes_avaliacao" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update dimensoes_avaliacao" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: historico_cargos
//   Policy "Allow authenticated users to delete historico_cargos" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert historico_cargos" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read historico_cargos" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update historico_cargos" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: historico_contratos
//   Policy "Allow authenticated users to delete historico_contratos" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert historico_contratos" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read historico_contratos" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update historico_contratos" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: historico_setores
//   Policy "Allow authenticated users to delete historico_setores" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert historico_setores" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read historico_setores" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update historico_setores" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true
// Table: setores
//   Policy "Allow authenticated users to delete setores" (DELETE, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to insert setores" (INSERT, PERMISSIVE) roles={authenticated}
//     WITH CHECK: true
//   Policy "Allow authenticated users to read setores" (SELECT, PERMISSIVE) roles={authenticated}
//     USING: true
//   Policy "Allow authenticated users to update setores" (UPDATE, PERMISSIVE) roles={authenticated}
//     USING: true
//     WITH CHECK: true

// --- INDEXES ---
// Table: audit_log
//   CREATE INDEX idx_audit_log_entity_id ON public.audit_log USING btree (entity_id)
//   CREATE INDEX idx_audit_log_entity_type ON public.audit_log USING btree (entity_type)
//   CREATE INDEX idx_audit_log_timestamp ON public.audit_log USING btree ("timestamp")
//   CREATE INDEX idx_audit_log_user_id ON public.audit_log USING btree (user_id)
// Table: colaboradores
//   CREATE UNIQUE INDEX colaboradores_cpf_key ON public.colaboradores USING btree (cpf)
// Table: criterios_avaliacao
//   CREATE INDEX idx_criterios_avaliacao_descritivo ON public.criterios_avaliacao USING btree (descritivo_funcao_id)
// Table: descritivos_funcao
//   CREATE INDEX idx_descritivos_funcao_ativo ON public.descritivos_funcao USING btree (ativo)
//   CREATE INDEX idx_descritivos_funcao_nome ON public.descritivos_funcao USING btree (nome)
// Table: dimensoes_avaliacao
//   CREATE INDEX idx_dimensoes_avaliacao_nome ON public.dimensoes_avaliacao USING btree (nome)
// Table: historico_cargos
//   CREATE INDEX idx_historico_cargos_colaborador ON public.historico_cargos USING btree (colaborador_id)
// Table: historico_contratos
//   CREATE INDEX idx_historico_contratos_colaborador ON public.historico_contratos USING btree (colaborador_id)
// Table: historico_setores
//   CREATE INDEX idx_historico_setores_colaborador ON public.historico_setores USING btree (colaborador_id)
// Table: setores
//   CREATE INDEX idx_setores_ativo ON public.setores USING btree (ativo)
//   CREATE INDEX idx_setores_nome ON public.setores USING btree (nome)
