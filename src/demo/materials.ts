export const materials={
  inicio:{title:'Abrir uma reunião',brief:'Receba a equipe visitante e apresente o objetivo da reunião.',example:'Thanks for joining us. Today we need to agree on our next steps.',task:'Abra a reunião em inglês, apresente dois colegas e convide o cliente a falar.'},
  escopo:{title:'Definir o escopo',brief:'Defina com o cliente o que faz parte do projeto e o que fica para outra fase.',example:'The pilot covers two offices. Training the other teams is outside its scope.',task:'Combine duas entregas com o cliente. Explique qual pedido ficará para a próxima fase.'},
  prioridades:{title:'Esclarecer prioridades',brief:'Descubra quais resultados são mais importantes para o cliente.',example:'If we can deliver only one feature this month, which one would you choose?',task:'Entreviste a pessoa que patrocina o projeto. Coloque três prioridades em ordem e confirme se você entendeu bem.'},
  prazo:{title:'Negociar um prazo',brief:'Peça mais tempo ao cliente e negocie uma nova data de entrega.',example:'Could we move the deadline to Friday? That gives us two days to review your feedback.',task:'O cliente quer o relatório final na quarta-feira. Proponha outra data, explique o motivo e confirme o que será entregue.'},
  proposta:{title:'Apresentar uma proposta',brief:'Apresente duas soluções e explique qual delas você recomenda.',example:'I recommend the second option because it fits our timeline.',task:'Compare um piloto de uma semana com a implantação completa. Pergunte qual risco o cliente quer discutir.'},
  objecoes:{title:'Responder a objeções',brief:'Reconheça a preocupação do cliente e negocie um ajuste viável.',example:'I see why the cost concerns you. Would a smaller pilot address that?',task:'Responda a uma objeção sobre o orçamento. Ofereça uma contrapartida e verifique se ela resolve a preocupação.'},
  riscos:{title:'Comunicar um risco',brief:'Explique um risco para a entrega e peça à equipe que tome uma decisão.',example:'If the shipment arrives late, we may miss the test window.',task:'Apresente um risco à equipe, descreva o impacto e proponha um plano alternativo.'},
  entrega:{title:'Alinhar a entrega',brief:'Encerre a conversa com um acordo sobre a entrega.',example:'Ana will send the draft on Thursday. The client will sign off on Friday.',task:'Combine a data de entrega, indique os responsáveis e confirme os critérios de aceitação.'},
  marco:{title:'Marco do projeto',brief:'Reúna as decisões da equipe em uma atualização sobre o projeto.',example:'We agreed to deliver the first version on Friday.',task:'Resuma o acordo em três frases. Indique o responsável, o prazo e a data da próxima revisão.'}
};
export const materialUrl=(id:string)=>new URL('material.html?lesson='+encodeURIComponent(id),location.href).href;

// Recognize only the original sample copy when upgrading an existing demo draft.
export const earlierBrief: Record<string,string>={
  inicio:'Welcome a visiting project team and introduce the goal of the meeting.',
  escopo:'Agree on what a project includes and where the team will draw the line.',
  prioridades:'Find out which outcomes matter most to a stakeholder.',
  prazo:'Ask a client for more time and agree on a revised deadline.',
  proposta:'Present two solutions and explain your recommendation.',
  objecoes:'Acknowledge a concern and negotiate a workable adjustment.',
  riscos:'Explain a delivery risk and ask for a decision.',
  entrega:'Close a project discussion with a clear handover.',
  marco:'Bring your decisions together in a project update.',
};
