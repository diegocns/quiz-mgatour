/* Tudo que é editável fica aqui: contato, integrações, perguntas e pontuação.
   Em cada opção: u = urgência, f = encaixe. */
window.MGA = {
  whatsapp: "5561981506550",
  grupos: "https://mgatour.com.br/grupos",
  privacidade: "https://mgatour.com.br/privacidade.html",
  webhook: "",   // URL que recebe o lead (n8n/Make). Vazio = o lead chega só pelo WhatsApp.
  pixelId: "",   // Meta Pixel da MGA Tour
  cortes: { qualificado: { u: 60, f: 55 }, morno: { u: 35 } },

  trilhas: {
    lazer: ["destino", "quando", "viajantes", "servico", "cabine", "investimento"],
    empresa: ["volume", "gestao", "dor", "decisor", "prazo"],
    governo: ["demanda", "volume", "decisor", "prazo"],
    grupo: ["tipogrupo", "tamanho", "destino", "quando", "decisor"]
  },

  perguntas: {
    perfil: { t: "Que tipo de viagem você quer resolver?", h: "As próximas perguntas mudam conforme a resposta.", o: [
      { v: "lazer", i: "🌴", l: "Viagem pessoal ou em família" },
      { v: "empresa", i: "💼", l: "Viagens da minha empresa" },
      { v: "governo", i: "🏛️", l: "Órgão público ou embaixada" },
      { v: "grupo", i: "⚽", l: "Evento, grupo ou equipe esportiva" } ] },

    destino: { t: "Qual é o destino?", o: [
      { v: "europa", i: "🏰", l: "Europa", c: "EUR", f: 10 },
      { v: "america", i: "🗽", l: "Estados Unidos ou Canadá", c: "NYC", f: 10 },
      { v: "caribe", i: "🏝️", l: "Caribe, resorts ou cruzeiro", c: "CUN", f: 10 },
      { v: "brasil", i: "🇧🇷", l: "Dentro do Brasil", c: "BR", f: 7 },
      { v: "outro", i: "🌏", l: "Oriente Médio, Ásia ou outro", c: "DXB", f: 10 },
      { v: "indefinido", i: "🧭", l: "Ainda estou escolhendo", c: "MGA", f: 3 } ] },

    quando: { t: "Quando é a viagem?", o: [
      { v: "lt3", i: "🔥", l: "Nos próximos 3 meses", u: 40 },
      { v: "3a6", i: "📅", l: "Daqui a 3 a 6 meses", u: 28 },
      { v: "gt6", i: "🗓️", l: "Daqui a mais de 6 meses", u: 16 },
      { v: "semdata", i: "💭", l: "Sem data, só pesquisando", u: 0 } ] },

    viajantes: { t: "Quantas pessoas vão viajar?", o: [
      { v: "1", i: "🙋", l: "Só eu", f: 6 },
      { v: "2", i: "👫", l: "Duas pessoas", f: 9 },
      { v: "3a5", i: "👨‍👩‍👧", l: "De 3 a 5", f: 10 },
      { v: "6mais", i: "👥", l: "6 ou mais", f: 10 } ] },

    servico: { t: "O que você precisa que a MGA resolva?", o: [
      { v: "sobmedida", i: "✨", l: "Roteiro completo sob medida", f: 15 },
      { v: "pacote", i: "🧳", l: "Pacote (voo e hotel)", f: 12 },
      { v: "cruzeiro", i: "🚢", l: "Resort ou cruzeiro", f: 12 },
      { v: "passagem", i: "🎫", l: "Só a passagem", f: 7 } ] },

    cabine: { t: "Como você prefere voar?", o: [
      { v: "primeira", i: "👑", l: "Primeira classe ou aviação executiva", f: 12 },
      { v: "executiva", i: "🥂", l: "Classe executiva", f: 12 },
      { v: "premium", i: "💺", l: "Econômica premium", f: 9 },
      { v: "economica", i: "✈️", l: "Econômica", f: 6 } ] },

    investimento: { t: "Quanto pretende investir por pessoa?", h: "Uma estimativa já ajuda a montar a proposta certa.", o: [
      { v: "ate5", i: "💵", l: "Até R$ 5 mil", f: 3 },
      { v: "5a15", i: "💳", l: "De R$ 5 mil a R$ 15 mil", f: 10 },
      { v: "15a40", i: "💎", l: "De R$ 15 mil a R$ 40 mil", f: 15 },
      { v: "40mais", i: "🏆", l: "Acima de R$ 40 mil", f: 15 } ] },

    volume: { t: "Quantas viagens por mês, em média?", o: [
      { v: "ate5", i: "1️⃣", l: "Até 5", f: 6 },
      { v: "6a20", i: "2️⃣", l: "De 6 a 20", f: 12 },
      { v: "21a50", i: "3️⃣", l: "De 21 a 50", f: 15 },
      { v: "50mais", i: "🚀", l: "Mais de 50", f: 15 } ] },

    gestao: { t: "Como as viagens são organizadas hoje?", o: [
      { v: "agencia", i: "🤝", l: "Já temos uma agência", f: 10 },
      { v: "interno", i: "🗂️", l: "Alguém da equipe compra direto", f: 12 },
      { v: "cada", i: "📱", l: "Cada viajante resolve a sua", f: 10 },
      { v: "comecando", i: "🌱", l: "Vamos começar a viajar agora", f: 6 } ] },

    dor: { t: "O que mais incomoda hoje?", o: [
      { v: "custo", i: "💸", l: "Custo alto das passagens", f: 10 },
      { v: "suporte", i: "🆘", l: "Falta de suporte em imprevistos", f: 12 },
      { v: "controle", i: "📊", l: "Falta de controle e faturamento", f: 12 },
      { v: "tempo", i: "⏳", l: "Tempo gasto cotando", f: 10 } ] },

    demanda: { t: "Qual é a necessidade principal?", o: [
      { v: "delegacao", i: "🌐", l: "Delegações e missões oficiais", f: 15 },
      { v: "recorrente", i: "🔁", l: "Emissões recorrentes", f: 15 },
      { v: "urgente", i: "⚡", l: "Emissões urgentes e alterações", f: 12 },
      { v: "licitacao", i: "📄", l: "Cotação para contratação ou licitação", f: 10 } ] },

    tipogrupo: { t: "Que tipo de grupo?", o: [
      { v: "esporte", i: "⚽", l: "Equipe esportiva", f: 15 },
      { v: "corp", i: "🎤", l: "Congresso, convenção ou incentivo", f: 15 },
      { v: "escolar", i: "🎓", l: "Viagem escolar", f: 12 },
      { v: "outro", i: "🎉", l: "Outro grupo", f: 8 } ] },

    tamanho: { t: "Quantas pessoas no grupo?", o: [
      { v: "ate15", i: "👥", l: "Até 15", f: 7 },
      { v: "16a40", i: "🚌", l: "De 16 a 40", f: 12 },
      { v: "41mais", i: "🏟️", l: "Mais de 40", f: 15 } ] },

    decisor: { t: "Qual é o seu papel na contratação?", o: [
      { v: "decido", i: "✅", l: "Eu decido", f: 12 },
      { v: "participo", i: "🗳️", l: "Participo da decisão", f: 9 },
      { v: "cotando", i: "🔎", l: "Só estou levantando preços", f: 3 } ] },

    prazo: { t: "Quando quer começar?", o: [
      { v: "agora", i: "🔥", l: "Já, há viagens a emitir", u: 40 },
      { v: "30d", i: "📅", l: "Nos próximos 30 dias", u: 30 },
      { v: "3m", i: "🗓️", l: "Em até 3 meses", u: 20 },
      { v: "semdata", i: "💭", l: "Sem prazo definido", u: 5 } ] }
  }
};
