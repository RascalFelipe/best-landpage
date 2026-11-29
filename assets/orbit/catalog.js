export const catalog = {
  "b": {
    "name": "Business",
    "title": "Gestão de aulas e equipe",
    "summary": "Organize aulas, reposições e pagamentos. Distribua turmas e personalize o portal da escola.",
    "color": "#ffbd59",
    "features": [
      {
        "key": "agenda",
        "name": "Agenda e reposições",
        "icon": "calendar",
        "heading": "Uma agenda que conta o que aconteceu.",
        "description": "Veja aulas e disponibilidade no calendário do professor. Registre presenças, remarcações e cancelamentos no mesmo lugar.",
        "result": "Horário e presença ficam no mesmo registro.",
        "screens": [
          {
            "file": "agenda-professor-atual",
            "label": "Agenda do professor",
            "alt": "Calendário atual do professor no BEST, com aulas por status, disponibilidade e visão semanal"
          },
          {
            "file": "registro-aula",
            "label": "Registro",
            "alt": "Próxima aula de uma aluna com controles para dar, remarcar ou cancelar a aula"
          },
          {
            "file": "remarcacao-aluno-atual",
            "label": "Remarcação pelo aluno",
            "alt": "Aluno escolhe dia, período e horário disponível e revisa a solicitação de remarcação no próprio portal",
            "heading": "Seu aluno solicita a remarcação pelo portal.",
            "description": "O aluno informa o motivo, consulta os horários disponíveis e envia a solicitação. Professor ou escola aprova ou recusa, conforme as regras definidas.",
            "result": "A aula original permanece marcada até a aprovação da remarcação."
          }
        ]
      },
      {
        "key": "pagamentos",
        "name": "Pagamentos",
        "icon": "wallet",
        "heading": "Vencimentos e lembretes à vista.",
        "description": "Acompanhe mensalidades, próximas datas e valores em atraso. Defina vencimentos e registre os pagamentos recebidos conforme as permissões da escola.",
        "result": "Mais clareza para quem organiza os pagamentos e para quem precisa pagar.",
        "screens": [
          {
            "file": "pagamentos-gestao-atual",
            "label": "Gestão de pagamentos",
            "alt": "Área de pagamentos do BEST com mensalidades, vencimentos, pendências e histórico"
          },
          {
            "file": "pagamentos-aluno-atual",
            "label": "Portal do aluno",
            "alt": "Detalhe da mensalidade no portal do aluno com vencimento, chave Pix e acesso ao histórico",
            "heading": "O aluno sabe quando e como pagar.",
            "description": "No próprio portal, o aluno vê o vencimento, os lembretes, as instruções da escola e o histórico de pagamentos registrados.",
            "result": "Vencimento, orientações da escola e histórico acessíveis no próprio portal."
          }
        ]
      },
      {
        "key": "equipe",
        "name": "Professores e turmas",
        "icon": "team",
        "heading": "Encontre quem pode assumir a turma.",
        "description": "Consulte a disponibilidade da equipe, convide novos professores para a escola e crie turmas. Você pode sugerir turmas fixas ou aulas extras para alunos com perfis parecidos.",
        "result": "A escola encontra quem pode assumir a turma.",
        "screens": [
          {
            "file": "equipe-agenda",
            "label": "Disponibilidade",
            "alt": "Disponibilidade da equipe para o mesmo horário, com uma opção semanal e outra só para a data"
          },
          {
            "file": "recomendacoes-de-turmas",
            "label": "Recomendações",
            "alt": "Sugestões de pares, trios e grupos de quatro com perfis compatíveis no painel da escola"
          }
        ]
      },
      {
        "key": "branding",
        "name": "Identidade da escola",
        "icon": "palette",
        "heading": "Seu sistema com a identidade da sua escola.",
        "description": "No cadastro da escola, adicione seu próprio logotipo e personalize as cores do sistema.",
        "result": "Os portais ganham as cores e a marca da escola.",
        "screens": [
          {
            "file": "identidade-da-escola",
            "label": "Cores",
            "alt": "Cartão de personalização do cadastro da escola com seleção de cores e prévia do portal"
          }
        ]
      }
    ]
  },
  "e": {
    "name": "Education",
    "title": "Trilhas de aprendizagem",
    "summary": "Conecte as aulas no Track Forge e dê ao aluno um caminho para praticar.",
    "color": "#ffe8a3",
    "features": [
      {
        "key": "trilhas",
        "name": "Track Forge",
        "icon": "route",
        "heading": "Organize aulas em trilhas.",
        "description": "Adicione suas próprias aulas e dê a possibilidade para seus alunos explorarem suas trilhas e até sugerirem o tema da próxima.",
        "result": "O aluno vê a próxima etapa e os caminhos disponíveis.",
        "screens": [
          {
            "file": "track-forge-canvas",
            "label": "Mapa livre",
            "alt": "Prévia do Track Forge em mapa livre, com caminhos que se ramificam"
          },
          {
            "file": "track-forge-track",
            "label": "Abas",
            "alt": "Prévia do Track Forge com tópicos em abas e etapas em uma trilha horizontal"
          },
          {
            "file": "track-forge-list",
            "label": "Pastas",
            "alt": "Prévia do Track Forge com pastas de tópicos, busca e aulas em lista"
          }
        ]
      },
      {
        "key": "pratica",
        "name": "Prática e conquistas",
        "icon": "award",
        "heading": "Dê ao aluno um próximo desafio.",
        "description": "Crie atividades extras, lições de casa com prazo e outros desafios. Alunos podem conseguir conquistas criadas pelo professor.",
        "result": "O aluno acompanha a própria evolução e celebra as conquistas.",
        "screens": [
          {
            "file": "conquista",
            "label": "Conquista",
            "alt": "Reconhecimento de uma conquista no portal do aluno"
          },
          {
            "file": "track-forge-editor",
            "label": "Trilha",
            "alt": "Editor do Track Forge com aulas conectadas por caminhos alternativos e agrupadas em regiões"
          },
          {
            "file": "tarefas",
            "label": "Tarefas",
            "alt": "Entregas de um exercício com prazo e situação de revisão"
          }
        ]
      }
    ]
  },
  "s": {
    "name": "Solutions",
    "title": "Acompanhamento do aluno",
    "summary": "Transforme objetivos, correções e sinais de dificuldade em próximos passos.",
    "color": "#ff9d58",
    "features": [
      {
        "key": "plano",
        "name": "Plano de ação",
        "icon": "target",
        "heading": "Um objetivo com próximos passos.",
        "description": "O questionário reúne objetivos, contexto e dificuldades. A escola revisa o plano antes de publicá-lo. O professor recebe orientações para a aula, e o aluno consulta o plano aprovado no portal.",
        "result": "Professor e aluno consultam o mesmo plano aprovado.",
        "screens": [
          {
            "file": "plano-aluno",
            "label": "Plano do aluno",
            "alt": "Plano de aprendizagem aprovado no portal do aluno"
          },
          {
            "file": "plano-professor",
            "label": "Para o professor",
            "alt": "Orientações do plano de ação para a primeira aula e a observação do aluno"
          }
        ]
      },
      {
        "key": "flashcards",
        "name": "Revisão com flashcards",
        "icon": "cards",
        "heading": "Da correção ao flashcard.",
        "description": "Registre a expressão uma vez. Revise o baralho antes de publicar. Cada aluno pode praticar no próprio portal com o vocabulário que surgiu em aula.",
        "result": "O vocabulário da aula vira prática para o aluno.",
        "screens": [
          {
            "file": "revisao-do-baralho",
            "label": "Revisão",
            "alt": "Professor revisando os três flashcards da aula sobre negociação de prazos"
          },
          {
            "file": "cartoes",
            "label": "Flashcards",
            "alt": "Cartão de revisão no portal do aluno"
          },
          {
            "file": "feedback",
            "label": "Anotações",
            "alt": "Notas compartilhadas de uma aula em grupo e respostas dos alunos"
          }
        ]
      },
      {
        "key": "alertas",
        "name": "Alertas de acompanhamento",
        "icon": "pulse",
        "heading": "Perceba cedo quem precisa de apoio.",
        "description": "Em Student support, os Health alerts sugerem como agir. Várias tentativas com dificuldade podem indicar que vale oferecer prática guiada. Registre o contato e acompanhe a resposta do aluno.",
        "result": "O professor identifica quem precisa de apoio e registra o contato.",
        "screens": [
          {
            "file": "alerta-saude",
            "label": "Alerta",
            "alt": "Alerta de acompanhamento com recomendação de prática guiada em Student support"
          },
          {
            "file": "suporte",
            "label": "Ação registrada",
            "alt": "Ação de acompanhamento com responsável, data de revisão e resposta pendente"
          }
        ]
      }
    ]
  },
  "t": {
    "name": "Training",
    "title": "Formação e treinamentos",
    "summary": "Organize a formação de professores e o treinamento de equipes em trilhas.",
    "color": "#f0d4a9",
    "features": [
      {
        "key": "formacao",
        "name": "Formação de professores",
        "icon": "book",
        "heading": "Ajudamos a formar novos professores.",
        "description": "Oferecemos formação para novos professores de idiomas. Ensinamos práticas e metodologias atuais, controle de sala, e muito mais.",
        "result": "Cada professor pratica o método que vai usar em aula.",
        "screens": [
          {
            "file": "formacao-metodologias-editor",
            "label": "Editor",
            "alt": "Editor de uma atividade sobre como usar uma lacuna de informação no ensino de idiomas"
          },
          {
            "file": "formacao-metodologias-previa",
            "label": "Visão do aluno",
            "alt": "Exercício de formação em que o professor escolhe como os alunos podem negociar um horário em duplas"
          }
        ]
      },
      {
        "key": "orientacao",
        "name": "Treinamento de equipes",
        "icon": "team",
        "heading": "O sistema não é só para professores.",
        "description": "Empresas podem contratar o sistema BEST para criar trilhas de onboarding e treinamentos corporativos, específicos para seu caso.",
        "result": "A equipe acompanha as etapas da integração em um só lugar.",
        "screens": [
          {
            "file": "trilha-rh-onboarding",
            "label": "Trilha de RH",
            "alt": "Trilha de RH com módulos de integração, entrevistas e feedback e a etapa Conduzir o acolhimento selecionada"
          }
        ]
      }
    ]
  }
};
export const letters = Object.keys(catalog);
