export type Criterio = {
  id: string
  titulo: string
  descricao: string
  peso: number
  nota: number
  observacao: string
}

export type Dimensao = {
  id: string
  nome: string
  descricao: string
  peso: number
  criterios: Criterio[]
}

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
    ciclo: '90 dias',
    dataLimite: '2026-06-30',
    status: 'Concluído',
    dimensoes: [
      {
        id: 'd1',
        nome: 'Comportamental',
        descricao: 'Avalia as atitudes, adequação à cultura e trabalho em equipe do colaborador.',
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
            descricao: 'Clareza na transmissão de ideias e escuta ativa no dia a dia.',
            peso: 50,
            nota: 5,
            observacao: 'Pode ser mais claro em reportes escritos formais.',
          },
        ],
      },
      {
        id: 'd2',
        nome: 'Técnica',
        descricao: 'Avalia a proficiência técnica e qualidade das entregas.',
        peso: 60,
        criterios: [
          {
            id: 'c3',
            titulo: 'Qualidade do Código',
            descricao: 'Produz código limpo, manutenível e com boas práticas de engenharia.',
            peso: 60,
            nota: 9,
            observacao: 'Excelente padrão, raramente apresenta bugs.',
          },
          {
            id: 'c4',
            titulo: 'Resolução de Problemas',
            descricao: 'Habilidade para identificar e resolver questões complexas rapidamente.',
            peso: 40,
            nota: 2,
            observacao: 'Tem demonstrado dificuldade em debugar problemas críticos em produção.',
          },
        ],
      },
    ],
  },
  {
    id: '2',
    colaborador: 'Ana Souza',
    gestor: 'Carlos Mendes',
    ciclo: '30 dias',
    dataLimite: '2026-03-31',
    status: 'Atrasado',
    dimensoes: [
      {
        id: 'd3',
        nome: 'Metas',
        descricao: 'Avaliação quantitativa de atingimento de metas e prazos operacionais.',
        peso: 100,
        criterios: [
          {
            id: 'c5',
            titulo: 'Entrega de Projetos',
            descricao: 'Entregou os projetos dentro do prazo e escopo estabelecidos.',
            peso: 50,
            nota: 0,
            observacao: '',
          },
          {
            id: 'c6',
            titulo: 'Cumprimento de Prazos',
            descricao: 'Atenção aos prazos estipulados para cada tarefa ou milestone.',
            peso: 50,
            nota: 0,
            observacao: '',
          },
        ],
      },
    ],
  },
  {
    id: '3',
    colaborador: 'Felipe Costa',
    gestor: 'Maria Oliveira',
    ciclo: '365 dias',
    dataLimite: '2026-12-15',
    status: 'Atrasado',
    dimensoes: [
      {
        id: 'd4',
        nome: 'Liderança',
        descricao: 'Avalia a capacidade de liderar, inspirar e desenvolver os membros do time.',
        peso: 100,
        criterios: [
          {
            id: 'c7',
            titulo: 'Mentoria e Desenvolvimento',
            descricao: 'Dedica tempo para desenvolver e orientar os membros mais juniores.',
            peso: 100,
            nota: 0,
            observacao: '',
          },
        ],
      },
    ],
  },
]
