export type Criterio = {
  id: string
  titulo: string
  descricao: string
  peso: number
  nota?: number | string
  observacao?: string
}
export type Dimensao = { id: string; nome: string; peso: number; criterios: Criterio[] }
export type Avaliacao = {
  id: string
  colaborador: string
  gestor: string
  ciclo: string
  dataLimite: string
  status: 'Concluído' | 'Atrasado'
  dimensoes: Dimensao[]
}

export const mockAvaliacoes: Avaliacao[] = [
  {
    id: '1',
    colaborador: 'João Silva',
    gestor: 'Maria Oliveira',
    ciclo: 'Avaliação de Desempenho H1 2026',
    dataLimite: '30/06/2026',
    status: 'Concluído',
    dimensoes: [
      {
        id: 'd1',
        nome: 'Comportamental',
        peso: 40,
        criterios: [
          {
            id: 'c1',
            titulo: 'Trabalho em Equipe',
            descricao: 'Capacidade de colaborar e construir bons relacionamentos no time.',
            peso: 50,
            nota: 8,
            observacao: 'Sempre disposto a ajudar e colabora ativamente.',
          },
          {
            id: 'c2',
            titulo: 'Comunicação',
            descricao: 'Clareza na transmissão de ideias e escuta ativa.',
            peso: 50,
            nota: 7,
            observacao: 'Pode ser mais claro em reportes escritos formais.',
          },
        ],
      },
      {
        id: 'd2',
        nome: 'Técnica',
        peso: 60,
        criterios: [
          {
            id: 'c3',
            titulo: 'Qualidade do Código',
            descricao: 'Produz código limpo, manutenível e com boas práticas.',
            peso: 60,
            nota: 9,
            observacao: 'Excelente padrão, raramente apresenta bugs.',
          },
          {
            id: 'c4',
            titulo: 'Resolução de Problemas',
            descricao: 'Habilidade para identificar e resolver questões complexas.',
            peso: 40,
            nota: 8,
            observacao: 'Identifica rápido a raiz do problema.',
          },
        ],
      },
    ],
  },
  {
    id: '2',
    colaborador: 'Ana Souza',
    gestor: 'Carlos Mendes',
    ciclo: 'Autoavaliação Trimestral',
    dataLimite: '31/03/2026',
    status: 'Atrasado',
    dimensoes: [
      {
        id: 'd3',
        nome: 'Metas',
        peso: 100,
        criterios: [
          {
            id: 'c5',
            titulo: 'Entrega de Projetos',
            descricao: 'Entregou os projetos dentro do prazo e escopo estabelecidos.',
            peso: 50,
            nota: '',
            observacao: '',
          },
          {
            id: 'c6',
            titulo: 'Cumprimento de Prazos',
            descricao: 'Atenção aos prazos estipulados para cada tarefa ou milestone.',
            peso: 50,
            nota: '',
            observacao: '',
          },
        ],
      },
    ],
  },
]
