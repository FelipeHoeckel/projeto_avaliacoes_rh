export type Criterio = { id: string; titulo: string; nota?: number | string }
export type Dimensao = { id: string; nome: string; peso: number; criterios: Criterio[] }
export type Avaliacao = {
  id: string
  colaborador: string
  gestor: string
  ciclo: string
  dataInicio: string
  dataFim: string
  status: 'Pendente' | 'Em Andamento' | 'Concluída' | 'Atrasada'
  dimensoes: Dimensao[]
}

export const mockAvaliacoes: Avaliacao[] = [
  {
    id: '1',
    colaborador: 'João Silva',
    gestor: 'Maria Oliveira',
    ciclo: 'Avaliação de Desempenho H1 2026',
    dataInicio: '01/01/2026',
    dataFim: '30/06/2026',
    status: 'Em Andamento',
    dimensoes: [
      {
        id: 'd1',
        nome: 'Comportamental',
        peso: 40,
        criterios: [
          { id: 'c1', titulo: 'Trabalho em Equipe', nota: 8 },
          { id: 'c2', titulo: 'Comunicação', nota: 7 },
        ],
      },
      {
        id: 'd2',
        nome: 'Técnica',
        peso: 60,
        criterios: [
          { id: 'c3', titulo: 'Qualidade do Código', nota: 9 },
          { id: 'c4', titulo: 'Resolução de Problemas', nota: 8 },
        ],
      },
    ],
  },
  {
    id: '2',
    colaborador: 'Ana Souza',
    gestor: 'Carlos Mendes',
    ciclo: 'Autoavaliação Trimestral',
    dataInicio: '01/01/2026',
    dataFim: '31/03/2026',
    status: 'Atrasada',
    dimensoes: [
      {
        id: 'd3',
        nome: 'Metas',
        peso: 100,
        criterios: [
          { id: 'c5', titulo: 'Entrega de Projetos', nota: '' },
          { id: 'c6', titulo: 'Cumprimento de Prazos', nota: '' },
        ],
      },
    ],
  },
  {
    id: '3',
    colaborador: 'Pedro Costa',
    gestor: 'Maria Oliveira',
    ciclo: 'Avaliação de Liderança 2025',
    dataInicio: '01/12/2025',
    dataFim: '31/12/2025',
    status: 'Concluída',
    dimensoes: [
      {
        id: 'd4',
        nome: 'Liderança',
        peso: 50,
        criterios: [
          { id: 'c7', titulo: 'Gestão de Conflitos', nota: 9 },
          { id: 'c8', titulo: 'Desenvolvimento da Equipe', nota: 10 },
        ],
      },
      {
        id: 'd5',
        nome: 'Estratégia',
        peso: 50,
        criterios: [
          { id: 'c9', titulo: 'Visão de Negócio', nota: 8 },
          { id: 'c10', titulo: 'Inovação', nota: 8 },
        ],
      },
    ],
  },
]
