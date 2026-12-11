(function () {
  "use strict";

  var D = window.NINA_DATA;
  var $ = function (id) { return document.getElementById(id); };
  var viewport = $("viewport"), world = $("world"), panel = $("panel"), crumb = $("crumb");

  /* ---------- I18N DICTIONARIES ---------- */
  var lang = localStorage.getItem("nina_lang") || (navigator.language && navigator.language.startsWith("pt") ? "pt" : (navigator.language && navigator.language.startsWith("it") ? "it" : "en"));

  var I18N = {
    en: {
      badgeCaseStudy: "Case Study",
      tabOverview: "Overview & Impact",
      tabMap: "Architecture Map",
      tabSimulator: "Simulator",
      tabCanvas: "Full n8n Canvas",
      tourBtn: "Guided Tour",
      heroBadge: "Autonomous E-Commerce Sales Agent",
      heroTitle: "Nina: Multi-Agent Sales & Support Architecture",
      heroSubtitle: "A multi-agent AI sales assistant that ran in production on WhatsApp for a furniture e-commerce store from July to October 2026, until the company changed its CRM setup. It has 10 specialized agents and 18 tool sub-workflows, and integrates WhatsApp, GoHighLevel CRM and Shopify.",
      metricSales: "Sales Uplift (reported)",
      metricSalesSub: "reported by the author, not independently audited",
      metricResponse: "Response Time",
      metricResponseSub: "reported by the author, not independently audited",
      metricAgents: "AI Agents",
      metricAgentsSub: "L0 Router, SDR, 5 Specialists, Upsell, Checkout, Support",
      metricTools: "Integrated Tools",
      metricToolsSub: "Shopify GraphQL, MCP, Drive CDN, Postcodes, Tracking",
      btnExploreMap: "🗺️ Explore Architecture Map (42 Steps)",
      btnTrySimulator: "💬 Try Customer Simulator",
      btnStartTour: "🚀 Start Guided Tour (2 min)",
      highlightsTitle: "Engineering Highlights & Architectural Decisions",
      hl1Title: "CRM as Single Source of Truth",
      hl1Desc: "GoHighLevel had no custom AI runtime. The conversation state is serialized as a JSON object inside CRM custom fields, read and updated every turn. n8n remains entirely stateless and easily restartable.",
      hl2Title: "Deterministic Rules First, LLMs Second",
      hl2Desc: "A 12-second debounce collects bursts of user messages. The silent L0 router (gpt-5-nano) runs strict classification rules before routing, and redirect loops are hard-capped to 3 per message.",
      hl3Title: "Prices and Stock Come From Systems, Not the Model",
      hl3Desc: "Pricing, stock, freight and draft orders are fetched by tools from Shopify GraphQL, the store MCP endpoint and carrier APIs, and the prompts tell the agents to use them instead of guessing. This lowers the risk of wrong prices; it does not remove it.",
      hl4Title: "Smooth Human Inactivity Handoff",
      hl4Desc: "If a customer goes quiet for 15 minutes during business hours (or 60 min at night), Nina automatically flags the contact and transfers the lead to human sales reps.",
      stackTitle: "Technology Stack & Integrations",
      simScenariosTitle: "Select Customer Journey Scenario",
      simScenariosDesc: "Click an illustrative scenario to see how the agents, state machine and tools handle it. The conversations are scripted examples, not real customer data.",
      simHowTitle: "💡 How this works",
      simHowDesc: "The conversations were written for this demo to mirror the real flow. Node activations and state changes follow the workflow design. They are not captured from production logs, and the prices shown are made up.",
      btnSimToMap: "🗺️ View Selected Route in Architecture Map",
      traceTitle: "⚙️ Real-time Execution Trace",
      traceActiveAgentLabel: "Active AI Agent & Model",
      traceToolsLabel: "Tools & Sub-workflows Called",
      traceStateLabel: "CRM State Machine (estado_ia JSON)",
      traceNotesLabel: "Why it worked this way (Engineering Notes)",
      fit: "Fit",
      zoomIn: "+",
      zoomOut: "−",
      nodeSingular: " node",
      nodePlural: " nodes",
      howToRead: "How to read this",
      inNumbers: "In numbers",
      anonymizedNote: "Anonymized: company name, product names in links, credentials, IDs, phone numbers and e-mails were replaced. Prompts are in Portuguese because the customers are Brazilian.",
      stages: [
        "1 · Inbound", "2 · State & Guards", "3 · Routing", "4 · AI Agents", "5 · Tools (Sub-workflows)", "5 · Tools (Sub-workflows)", "6 · Output & Loop"
      ],
      tourSteps: [
        {
          target: "webhook",
          title: "1. Inbound Webhook + 12s Debounce",
          desc: "GoHighLevel fires a webhook for every customer message. A 12-second wait aggregates bursts of short WhatsApp messages into a single prompt, preventing duplicate or conflicting replies."
        },
        {
          target: "state",
          title: "2. State Machine in CRM Custom Fields",
          desc: "GoHighLevel is the single source of truth. Nina rebuilds state from a JSON field, filters marketing broadcasts, checks deduplication guards, and verifies human agent override flags."
        },
        {
          target: "router",
          title: "3. L0 Router (Silent Classifier)",
          desc: "Uses gpt-5-nano, the cheapest model in the system. Never speaks to the customer directly. Evaluates deterministic priority rules first to select the specialized agent and classify intent."
        },
        {
          target: "l21",
          title: "4. Specialized Product Agents (L1 - L4)",
          desc: "Each product family has its own isolated prompt and constraints. For example, L2.1 guides recliner configurations, quotes real prices, and calls the photo tool before moving to upsell."
        },
        {
          target: "tool:l3_checkout_assistido",
          title: "5. Deterministic Tool Sub-workflows (18 Total)",
          desc: "Tools connect directly to Shopify GraphQL, Google Drive and the file CDN, BrasilAPI, and carrier tracking. Pricing, inventory and draft orders come from the tools, not from the model's memory."
        },
        {
          target: "process",
          title: "6. Sanitized Output, Bubbles & Redirect Loop",
          desc: "Resilient JSON parser strips markdown fences. Redirects between agents are capped at 3 per turn. Messages are split into natural bubbles and sent via the WhatsApp Meta API."
        }
      ]
    },
    pt: {
      badgeCaseStudy: "Estudo de Caso",
      tabOverview: "Visão Geral & Impacto",
      tabMap: "Mapa de Arquitetura",
      tabSimulator: "Simulador",
      tabCanvas: "Canvas n8n Completo",
      tourBtn: "Tour Guiado",
      heroBadge: "Agente Autônomo de Vendas para E-Commerce",
      heroTitle: "Nina: Arquitetura Multi-Agente de Vendas e Suporte",
      heroSubtitle: "Assistente de vendas com IA multi-agente que operou em produção no WhatsApp de um e-commerce de móveis de julho a outubro de 2026, até a empresa mudar a configuração de CRM. Tem 10 agentes especialistas e 18 sub-workflows de ferramentas, e integra WhatsApp, GoHighLevel CRM e Shopify.",
      metricSales: "Aumento em Vendas (relatado)",
      metricSalesSub: "relatado pelo autor, sem auditoria independente",
      metricResponse: "Tempo de Resposta",
      metricResponseSub: "relatado pelo autor, sem auditoria independente",
      metricAgents: "Agentes Especialistas",
      metricAgentsSub: "Roteador L0, SDR, 5 Especialistas, Upsell, Checkout, Suporte",
      metricTools: "Ferramentas / APIs",
      metricToolsSub: "Shopify GraphQL, MCP, Drive CDN, CEPs, Rastreio",
      btnExploreMap: "🗺️ Explorar Mapa de Arquitetura (42 Etapas)",
      btnTrySimulator: "💬 Testar Simulador de Conversa",
      btnStartTour: "🚀 Fazer Tour Guiado (2 min)",
      highlightsTitle: "Destaques de Engenharia & Decisões de Arquitetura",
      hl1Title: "CRM como Única Fonte da Verdade",
      hl1Desc: "O GoHighLevel não possui runtime de IA customizado. O estado da conversa é serializado como JSON em campos personalizados do CRM, lido e atualizado a cada turno. O n8n permanece stateless.",
      hl2Title: "Regras Determinísticas Primeiro, LLMs Depois",
      hl2Desc: "Debounce de 12s agrupa mensagens em rajada do WhatsApp. O roteador silencioso L0 (gpt-5-nano) roda regras estritas antes de classificar, e o loop de redirecionamento tem trava de no máx. 3 vezes.",
      hl3Title: "Preço e Estoque Vêm dos Sistemas, Não do Modelo",
      hl3Desc: "Preços, estoque em tempo real, cálculo de frete e pedidos em rascunho nunca dependem da criatividade do modelo. São consultados em tempo real na Shopify GraphQL, MCP da loja e transportadoras.",
      hl4Title: "Transbordo Humano por Inatividade",
      hl4Desc: "Se o cliente fica sem responder por 15 min em horário comercial (ou 60 min à noite), a Nina agenda a verificação, atualiza o status para humano e transfere o lead para os vendedores no CRM.",
      stackTitle: "Stack Tecnológico & Integrações",
      simScenariosTitle: "Selecione uma Jornada de Cliente",
      simScenariosDesc: "Clique em um cenário ilustrativo para ver como os agentes, a máquina de estados e as ferramentas lidam com ele. As conversas são exemplos roteirizados, não dados reais de clientes.",
      simHowTitle: "💡 Como funciona",
      simHowDesc: "As conversas foram escritas para esta demo, espelhando o fluxo real. As ativações de nós e mudanças de estado seguem o desenho do workflow. Não foram capturadas de logs de produção, e os preços exibidos são inventados.",
      btnSimToMap: "🗺️ Ver Rota Selecionada no Mapa de Arquitetura",
      traceTitle: "⚙️ Rastreamento de Execução em Tempo Real",
      traceActiveAgentLabel: "Agente de IA Ativo & Modelo",
      traceToolsLabel: "Ferramentas & Sub-workflows Chamados",
      traceStateLabel: "Máquina de Estados do CRM (estado_ia JSON)",
      traceNotesLabel: "Por que funcionou assim (Notas de Engenharia)",
      fit: "Ajustar",
      zoomIn: "+",
      zoomOut: "−",
      nodeSingular: " nó",
      nodePlural: " nós",
      howToRead: "Como ler este mapa",
      inNumbers: "Em números",
      anonymizedNote: "Anonimizado: marca, nomes de produtos em links, credenciais, IDs, telefones e e-mails foram substituídos. Prompts estão em português pois os clientes são brasileiros.",
      stages: [
        "1 · Entrada", "2 · Estado & Proteções", "3 · Roteamento", "4 · Agentes de IA", "5 · Ferramentas (Sub-workflows)", "5 · Ferramentas (Sub-workflows)", "6 · Saída & Loop"
      ],
      tourSteps: [
        {
          target: "webhook",
          title: "1. Webhook de Entrada + Debounce (12s)",
          desc: "O GoHighLevel dispara um webhook a cada mensagem recebida. Uma espera de 12 segundos agrupa mensagens enviadas em rajada no WhatsApp em uma única resposta, evitando duplicações."
        },
        {
          target: "state",
          title: "2. Máquina de Estados no CRM",
          desc: "O CRM é a única fonte da verdade. O n8n reconstrói o estado a partir de um campo JSON, filtra mensagens de campanhas de marketing e valida se um atendente humano assumiu o chat."
        },
        {
          target: "router",
          title: "3. Roteador L0 Silencioso (gpt-5-nano)",
          desc: "Utiliza gpt-5-nano, o modelo mais barato do sistema. Nunca fala diretamente com o cliente. Aplica regras determinísticas ordenadas para selecionar o agente especialista com menor custo."
        },
        {
          target: "l21",
          title: "4. Agentes Especialistas (L1 - L4)",
          desc: "Cada família de produtos possui prompt próprio e isolado. Por exemplo, o L2.1 guia a configuração de poltronas, busca preços reais e fotos reais no Drive antes do upsell."
        },
        {
          target: "tool:l3_checkout_assistido",
          title: "5. Ferramentas Determinísticas (18 Sub-workflows)",
          desc: "As tools conectam diretamente à Shopify GraphQL, Google Drive e CDN de arquivos, BrasilAPI e rastreio de cargas. Preço, estoque e links de pagamento vêm das tools, não da memória do modelo."
        },
        {
          target: "process",
          title: "6. Saída Sanitizada, Bolhas & Trava Anti-Loop",
          desc: "Parser resiliente extrai JSON mesmo com markdown. Redirecionamentos entre agentes são travados em até 3 por turno. A resposta é fatiada em bolhas naturais para o WhatsApp."
        }
      ]
    },
    it: {
      badgeCaseStudy: "Studio di Caso",
      tabOverview: "Panoramica & Impatto",
      tabMap: "Mappa di Architettura",
      tabSimulator: "Simulatore",
      tabCanvas: "Canvas n8n Completo",
      tourBtn: "Tour Guidato",
      heroBadge: "Agente Autonomo di Vendita per E-Commerce",
      heroTitle: "Nina: Architettura Multi-Agente di Vendita e Supporto",
      heroSubtitle: "Assistente di vendita con IA multi-agente operativo in produzione su WhatsApp per un e-commerce di arredamento da luglio a ottobre 2026, fino al cambio di infrastruttura CRM dell'azienda. Dispone di 10 agenti specializzati e 18 sub-workflow di tool, integrando WhatsApp, GoHighLevel CRM e Shopify.",
      metricSales: "Aumento Vendite (riportato)",
      metricSalesSub: "riportato dall'autore, non sottoposto ad audit indipendente",
      metricResponse: "Tempo di Risposta",
      metricResponseSub: "riportato dall'autore, non sottoposto ad audit indipendente",
      metricAgents: "Agenti Specializzati",
      metricAgentsSub: "L0 Router, SDR, 5 Specialisti, Upsell, Checkout, Assistenza",
      metricTools: "Strumenti Integrati",
      metricToolsSub: "Shopify GraphQL, MCP, Drive CDN, CAP, Tracciamento",
      btnExploreMap: "🗺️ Esplora la Mappa dell'Architettura (42 Passaggi)",
      btnTrySimulator: "💬 Prova il Simulatore di Conversazione",
      btnStartTour: "🚀 Avvia Tour Guidato (2 min)",
      highlightsTitle: "Punti Chiave di Ingegneria & Decisioni di Architettura",
      hl1Title: "CRM come Unica Fonte di Verità",
      hl1Desc: "GoHighLevel non dispone di un runtime AI personalizzato. Lo stato della conversazione viene serializzato come oggetto JSON nei campi personalizzati del CRM, letto e aggiornato a ogni turno. n8n rimane completamente stateless.",
      hl2Title: "Regole Strutturate Prima, LLM Dopo",
      hl2Desc: "Un debounce di 12 secondi raggruppa le raffiche di messaggi dell'utente. Il router silenzioso L0 (gpt-5-nano) esegue regole di classificazione prima del routing, e i loop di reindirizzamento sono limitati a un massimo di 3 per messaggio.",
      hl3Title: "Prezzi e Giacenze dai Sistemi, Non dal Modello",
      hl3Desc: "Prezzi, disponibilità, spedizioni e ordini bozza sono recuperati dai tool tramite Shopify GraphQL, endpoint MCP e API dei corrieri. I prompt istruiscono gli agenti a usarli invece di tirare a indovinare, riducendo drasticamente il rischio di errori.",
      hl4Title: "Human Handoff Fluido per Inattività",
      hl4Desc: "Se un cliente non risponde per 15 minuti durante l'orario lavorativo (o 60 min di notte), Nina contrassegna automaticamente il contatto e trasferisce la lead al team di vendita umano.",
      stackTitle: "Stack Tecnologico & Integrazioni",
      simScenariosTitle: "Seleziona uno Scenario di Conversazione",
      simScenariosDesc: "Fai clic su uno scenario dimostrativo per vedere come gli agenti, la macchina a stati e i tool gestiscono il flusso. Le conversazioni sono esempi simulati, non dati reali dei clienti.",
      simHowTitle: "💡 Come funziona",
      simHowDesc: "Le conversazioni sono state preparate per questa demo per riflettere il flusso reale. L'attivazione dei nodi e i cambi di stato seguono l'architettura del workflow.",
      btnSimToMap: "🗺️ Visualizza Percorso nella Mappa",
      traceTitle: "⚙️ Traccia di Esecuzione in Tempo Reale",
      traceActiveAgentLabel: "Agente IA Attivo & Modello",
      traceToolsLabel: "Tool & Sub-workflow Chiamati",
      traceStateLabel: "Macchina a Stati CRM (JSON estado_ia)",
      traceNotesLabel: "Note di Ingegneria",
      fit: "Adatta",
      zoomIn: "+",
      zoomOut: "−",
      nodeSingular: " nodo",
      nodePlural: " nodi",
      howToRead: "Come leggere questo flusso",
      inNumbers: "In numeri",
      anonymizedNote: "Anonimizzato: nome dell'azienda, nomi dei prodotti nei link, credenziali, ID, numeri e e-mail sono stati sostituiti. I prompt sono in portoghese perché i clienti finali erano brasiliani.",
      stages: [
        "1 · Ingresso", "2 · Stato & Protezioni", "3 · Routing", "4 · Agenti IA", "5 · Tool (Sub-workflow)", "5 · Tool (Sub-workflow)", "6 · Output & Loop"
      ],
      tourSteps: [
        {
          target: "webhook",
          title: "1. Webhook di Ingresso + 12s Debounce",
          desc: "GoHighLevel invia un webhook per ogni messaggio del cliente. Un'attesa di 12 secondi raggruppa le raffiche di messaggi WhatsApp in un unico turno, evitando risposte duplicate o contraddittorie."
        },
        {
          target: "state",
          title: "2. Macchina a Stati nei Campi Custom del CRM",
          desc: "GoHighLevel è l'unica fonte di verità. Nina ricostruisce lo stato da un campo JSON, filtra i broadcast di marketing, verifica le protezioni di deduplicazione e controlla i flag di presa in carico umana."
        },
        {
          target: "router",
          title: "3. Router L0 (Classificatore Silenzioso)",
          desc: "Utilizza gpt-5-nano, il modello più economico del sistema. Non parla mai direttamente con il cliente. Valuta regole di priorità per selezionare l'agente specializzato e classificare l'intento."
        },
        {
          target: "l21",
          title: "4. Agenti di Prodotto Specializzati (L1 - L4)",
          desc: "Ogni famiglia di prodotto ha prompt e vincoli isolati. Ad esempio, L2.1 guida la configurazione delle poltrone reclinabili, calcola i prezzi e chiama il tool fotografico prima dell'upsell."
        },
        {
          target: "tool:l3_checkout_assistido",
          title: "5. Sub-workflow di Tool Strutturati (18 Totali)",
          desc: "I tool si collegano a Shopify GraphQL, Google Drive/CDN e corrieri. Prezzi, inventario e ordini bozza provengono dai sistemi operativi, non dalla memoria dell'LLM."
        },
        {
          target: "process",
          title: "6. Output Sanificato, Messaggi a Bolle & Loop",
          desc: "Il parser JSON resiliente rimuove i blocchi markdown. I reindirizzamenti sono limitati a 3 per turno. I messaggi vengono divisi in bolle naturali e inviati tramite l'API WhatsApp di Meta."
        }
      ]
    }
  };

  /* Card and Tool Portuguese translations map */
  var PT_CARDS = {
    webhook: { title: "Webhook de Entrada + Debounce (12s)", subtitle: "GoHighLevel para o n8n" },
    load: { title: "Carregar Contato e Histórico", subtitle: "Leituras da API do CRM" },
    state: { title: "Máquina de Estados + Proteções", subtitle: "Initialize State, Check Stop" },
    audio: { title: "Áudios do WhatsApp para Texto", subtitle: "Download, transcrição Whisper, substituição" },
    reengage: { title: "Limpeza de Tag de Reengajamento", subtitle: "Remover tag disparadora" },
    switch: { title: "Switch de Agentes", subtitle: "state.agente_atual" },
    router: { title: "L0 Roteador Silencioso", subtitle: "gpt-5-nano, sem texto livre" },
    sdr: { title: "L1 SDR (Qualificação)", subtitle: "Região, CEP, FAQ inicial" },
    l21: { title: "L2.1 Poltronas Reclináveis", subtitle: "Especialista em Catálogo" },
    l22: { title: "L2.2 Poltronas Cinema", subtitle: "Especialista em Catálogo" },
    l23: { title: "L2.3 Sofás Modulares", subtitle: "Especialista em Catálogo" },
    l24: { title: "L2.4 Linha Jardim / Externa", subtitle: "Especialista em Catálogo" },
    l25: { title: "L2.5 Camas", subtitle: "Especialista (Não roteado nesta versão)" },
    l3: { title: "L3 Acessórios & Upsell", subtitle: "Adicionais após o produto principal" },
    l4: { title: "L4 Checkout Assistido", subtitle: "Geração de Carrinho e Pedido Rascunho" },
    l5: { title: "L5 Suporte Pós-Venda", subtitle: "Pedidos, Rastreio, Transbordo Humano" },
    others: { title: "Tópicos Institucionais", subtitle: "Marketing, RH, Fornecedor, Marketplace" },
    process: { title: "Processar Saída do Agente", subtitle: "Sanitização JSON e aplicação de ações" },
    loop: { title: "Decisão de Loop", subtitle: "Redirecionar ou finalizar (máx. 3)" },
    payload: { title: "Preparar Carga para o CRM", subtitle: "Estado, tags, canal de envio" },
    bubbles: { title: "Divisão em Bolhas", subtitle: "Fatiamento em mensagens e mídias" },
    media: { title: "Ramo de Mídia Nativa", subtitle: "Envio de imagem/vídeo oficial WhatsApp" },
    send: { title: "Envio de Mensagem + Métrica SLA", subtitle: "API do CRM e webhook de resposta" },
    inactivity: { title: "Checagem de Inatividade", subtitle: "Transbordo para vendedor humano" }
  };

  var PT_TOOLS = {
    sdr_consultar_cep: { title: "Consulta de CEP", summary: "Valida CEP brasileiro com BrasilAPI e fallback para ViaCEP." },
    sdr_consultar_cadastro: { title: "Consulta de Cliente (SDR)", summary: "Busca cliente existente no Shopify GraphQL por telefone, e-mail ou CPF." },
    preco_a_partir_de_categoria: { title: "Preço a partir de Categoria", summary: "Chama endpoint MCP da loja para buscar preço base com desconto ativo." },
    l2_detalhes_produto: { title: "Detalhes de Produtos e Campanhas", summary: "Retorna conhecimento técnico e campanha vigente por categoria." },
    l2_consulta_preco_estoque: { title: "Consulta de Preço e Estoque", summary: "Resolve SKU exato e consulta tabela de preços e estoque em tempo real." },
    l2_frete_shopify: { title: "Cotação de Frete por Região", summary: "Lê zonas e taxas reais na Shopify e calcula prazo de entrega por UF." },
    frete_yampi: { title: "Prazo de Produção e Frete Grátis", summary: "Calcula regra de frete grátis e prazo estimado (fabricação + trânsito)." },
    l2_fotos_reais: { title: "Fotos Reais de Produtos", summary: "Localiza foto real no Google Drive, sobe para o CDN da loja e faz cache da URL." },
    l3_consultar_dados: { title: "Consulta de Dados para Checkout", summary: "Consulta CEP ou dados cadastrais para fechamento do pedido." },
    l3_checkout_manual: { title: "Link de Carrinho Rápido", summary: "Gera permalink de carrinho da Shopify com cupom, SKUs e CEP." },
    l3_checkout_assistido: { title: "Checkout Assistido (Draft Order)", summary: "Cria pedido em rascunho na API REST da Shopify e retorna link de pagamento seguro." },
    l3_simular_parcelamento: { title: "Simulação de Parcelamento", summary: "Calcula parcelamento em até 10x sem juros e desconto à vista no Pix." },
    l3_atualizar_link: { title: "Atualizar Link de Pagamento", summary: "Regenera o carrinho quando o cliente altera itens, cores ou cupom." },
    l5_shopify_manager: { title: "Gestão de Pedidos (REST)", summary: "Pesquisa pedido por número, status de envio e rastreio na Shopify REST." },
    l5_yampi_manager: { title: "Gestão de Pedidos (GraphQL)", summary: "Consulta histórico de transações, notas e atualiza endereço de entrega." },
    l5_rastreio_unificado: { title: "Rastreio Unificado de Cargas", summary: "Consulta status normalizado nas APIs de múltiplas transportadoras parceiras." },
    send_media_whatsapp: { title: "Envio de Mídia Nativa", summary: "Faz upload do arquivo para a Meta API e entrega como anexo oficial no WhatsApp." },
    checar_inatividade: { title: "Transbordo por Inatividade", summary: "Aguarda 15min/60min; se o cliente não responder, direciona para distribuição de leads humanos." }
  };

  /* Card and Tool Italian translations map */
  var IT_CARDS = {
    webhook: { title: "Webhook di Ingresso + Debounce (12s)", subtitle: "Da GoHighLevel a n8n" },
    load: { title: "Caricamento Contatto e Cronologia", subtitle: "Letture API del CRM" },
    state: { title: "Macchina a Stati + Protezioni", subtitle: "Initialize State, Check Stop" },
    audio: { title: "Da Audio WhatsApp a Testo", subtitle: "Download, trascrizione Whisper, sostituzione" },
    reengage: { title: "Pulizia Tag di Reingaggio", subtitle: "Rimuovi tag trigger" },
    switch: { title: "Switch Agenti", subtitle: "state.agente_atual" },
    router: { title: "Router Silenzioso L0", subtitle: "gpt-5-nano, senza testo libero" },
    sdr: { title: "L1 SDR (Qualificazione)", subtitle: "Regione, CAP, FAQ iniziale" },
    l21: { title: "L2.1 Poltrone Reclinabili", subtitle: "Specialista di Catalogo" },
    l22: { title: "L2.2 Poltrone Cinema", subtitle: "Specialista di Catalogo" },
    l23: { title: "L2.3 Divani Modulari", subtitle: "Specialista di Catalogo" },
    l24: { title: "L2.4 Linea Giardino / Outdoor", subtitle: "Specialista di Catalogo" },
    l25: { title: "L2.5 Letti", subtitle: "Specialista (Non instradato in questa versione)" },
    l3: { title: "L3 Accessori & Upsell", subtitle: "Prodotti aggiuntivi dopo la scelta principale" },
    l4: { title: "L4 Checkout Assistito", subtitle: "Generazione Carrello e Ordine Bozza" },
    l5: { title: "L5 Assistenza Post-Vendita", subtitle: "Ordini, Tracciamento, Human Handoff" },
    others: { title: "Argomenti Istituzionali", subtitle: "Marketing, HR, Fornitori, Marketplace" },
    process: { title: "Elaborazione Output Agente", subtitle: "Sanitizzazione JSON e applicazione azioni" },
    loop: { title: "Decisione di Loop", subtitle: "Reindirizza o finalizza (max 3)" },
    payload: { title: "Preparazione Payload CRM", subtitle: "Stato, tag, canale di invio" },
    bubbles: { title: "Suddivisione in Bolle", subtitle: "Spezzettamento in messaggi e media" },
    media: { title: "Ramo Media Nativo", subtitle: "Invio ufficiale immagine/video WhatsApp" },
    send: { title: "Invio Messaggio + Metrica SLA", subtitle: "API CRM e webhook di risposta" },
    inactivity: { title: "Verifica Inattività", subtitle: "Trasferimento a operatore umano" }
  };

  var IT_TOOLS = {
    sdr_consultar_cep: { title: "Verifica CAP e Indirizzo", summary: "Valida il codice postale tramite API postali e determina la zona di consegna." },
    sdr_consultar_cadastro: { title: "Verifica Anagrafica Cliente", summary: "Cerca clienti esistenti in Shopify GraphQL per telefono, e-mail o codice fiscale." },
    preco_a_partir_de_categoria: { title: "Prezzo Base per Categoria", summary: "Interroga l'endpoint MCP del negozio per trovare il prezzo promozionale di partenza." },
    l2_detalhes_produto: { title: "Specifiche Tecniche del Prodotto", summary: "Restituisce dettagli tecnici di costruzione e promozioni attive per categoria." },
    l2_consulta_preco_estoque: { title: "Verifica Prezzo e Giacenza", summary: "Risolve l'esatto SKU e interroga le tabelle prezzi e magazzino in tempo reale." },
    l2_frete_shopify: { title: "Preventivo Spedizione per Regione", summary: "Legge zone e tariffe su Shopify e calcola i tempi di consegna stimati." },
    frete_yampi: { title: "Tempi di Produzione e Spedizione", summary: "Calcola la soglia di spedizione gratuita e i tempi totali (fabbricazione + corriere)." },
    l2_fotos_reais: { title: "Foto Reali dei Prodotti", summary: "Trova foto ambientate su Google Drive, le carica sul CDN del negozio e memorizza l'URL in cache." },
    l3_consultar_dados: { title: "Dati per il Checkout", summary: "Verifica indirizzo e dati anagrafici per la conclusione dell'ordine." },
    l3_checkout_manual: { title: "Link Rapido al Carrello", summary: "Genera permalink di acquisto su Shopify con coupon, SKU e CAP." },
    l3_checkout_assistido: { title: "Checkout Assistito (Draft Order)", summary: "Crea un ordine in bozza nelle API REST di Shopify e restituisce un link di pagamento sicuro." },
    l3_simular_parcelamento: { title: "Simulazione Rateale", summary: "Calcola piani di pagamento rateali e sconti per bonifico immediato." },
    l3_atualizar_link: { title: "Aggiorna Link di Pagamento", summary: "Rigenera il carrello se il cliente modifica articoli, finiture o sconti." },
    l5_shopify_manager: { title: "Gestione Ordini (REST)", summary: "Cerca ordini per numero, stato spedizione e tracciamento su Shopify REST." },
    l5_yampi_manager: { title: "Gestione Ordini (GraphQL)", summary: "Consulta storico transazioni, fatture e aggiorna indirizzo di recapito." },
    l5_rastreio_unificado: { title: "Tracciamento Spedizioni", summary: "Consulta lo stato aggiornato presso le API dei corrieri logistici partner." },
    send_media_whatsapp: { title: "Invio Media Nativo", summary: "Carica il file su Meta Graph API e lo invia come allegato ufficiale in chat WhatsApp." },
    checar_inatividade: { title: "Handoff per Inattività", summary: "Attende 15min/60min; se il cliente non risponde, assegna la lead al team vendite umano." }
  };

  /* Simulator Scenarios Data */
  var SCENARIOS = [
    {
      id: "sofa_lead",
      icon: "🛋️",
      titleEn: "1. Cold Lead & Shipping Quote",
      titlePt: "1. Lead Frio & Cotação de Frete",
      titleIt: "1. Lead Freddo & Preventivo Spedizione",
      subEn: "SDR validates Curitiba/PR CEP, hands over to Modular Sofa specialist",
      subPt: "SDR valida CEP de Curitiba/PR, transfere para Especialista de Sofás",
      subIt: "L1 SDR valida il CAP di Curitiba/PR, trasferisce allo Specialista Divani Modulari",
      targetCard: "l23",
      targetTool: "l2_frete_shopify",
      activeAgentEn: "L1. SDR (gpt-5-mini) → Handover to L2.3 Modular Sofa Specialist",
      activeAgentPt: "L1. SDR (gpt-5-mini) → Handover para L2.3 Especialista em Sofás",
      activeAgentIt: "L1. SDR (gpt-5-mini) → Handover a L2.3 Specialista Divani Modulari",
      tools: ["sdr_consultar_cep", "preco_a_partir_de_categoria", "l2_frete_shopify"],
      state: {
        agente_atual: "l23",
        contato: { cep: "80010-000", cidade: "Curitiba", uf: "PR", canal: "whatsapp" },
        interesse: { categoria: "sofas_modulares", modelo: "sofa_modular_confort", tecido: "linho_soft" },
        orcamento: { preco_base: 3890.00, frete: 0.00, prazo_dias: 18, frete_gratis: true },
        redirecionamentos: 1,
        status_humano: false
      },
      notesEn: [
        "Debounce (12s) collected customer's multiple messages into one turn.",
        "L1 SDR prioritized region qualification before quoting specific product options.",
        "Postcode tool called BrasilAPI (fallback: ViaCEP) to ensure delivery zone accuracy.",
        "L2.3 specialist used Shopify MCP endpoint for current promotional price base."
      ],
      notesPt: [
        "Debounce de 12s agrupou as mensagens do cliente em uma única rodada.",
        "L1 SDR priorizou qualificar a região (CEP) antes de cotar detalhes do produto.",
        "Tool de CEP consultou BrasilAPI com fallback no ViaCEP para garantir zona de entrega.",
        "Especialista L2.3 utilizou o endpoint MCP da loja para obter o preço promocional vigente."
      ],
      notesIt: [
        "Il debounce (12s) ha raggruppato i molteplici messaggi del cliente in un unico turno.",
        "L1 SDR ha qualificato la regione (CAP) prima di quotare le opzioni specifiche del prodotto.",
        "Il tool CAP ha interrogato BrasilAPI (fallback: ViaCEP) per garantire la corretta zona di consegna.",
        "Lo specialista L2.3 ha utilizzato l'endpoint MCP del negozio per il prezzo promozionale di partenza."
      ],
      chat: [
        { sender: "out", text: "Olá! Vi o Sofá Modular no anúncio de vocês. Qual o valor e quanto fica o frete para Curitiba CEP 80010-000?", time: "14:20" },
        { sender: "in", text: "Olá! Que prazer te atender! 😊 Sou a Nina da equipe de atendimento.", time: "14:20" },
        { sender: "in", text: "O nosso Sofá Modular parte de R$ 3.890,00 na configuração de 2 módulos em Linho Soft. Ele é 100% personalizável em módulos, braços e cores!", time: "14:20" },
        { sender: "in", text: "Para Curitiba/PR (CEP 80010-000), você conta com FRETE GRÁTIS promocional e prazo de entrega de até 18 dias úteis na sua sala. Você prefere uma opção com chaise ou reto?", time: "14:20" }
      ]
    },
    {
      id: "real_photos",
      icon: "📸",
      titleEn: "2. Real Product Photos via CDN",
      titlePt: "2. Fotos Reais do Produto via CDN",
      titleIt: "2. Foto Reali del Prodotto via CDN",
      subEn: "Customer asks for Bouclé fabric photo; Google Drive CDN pipeline executes",
      subPt: "Cliente pede foto do tecido Bouclé; Pipeline Google Drive/CDN envia",
      subIt: "Il cliente richiede foto del tessuto Bouclé; la pipeline Google Drive/CDN invia l'immagine",
      targetCard: "l21",
      targetTool: "l2_fotos_reais",
      activeAgentEn: "L2.1 Recliner Chair Specialist (gpt-5-mini)",
      activeAgentPt: "L2.1 Especialista em Poltronas Reclináveis (gpt-5-mini)",
      activeAgentIt: "L2.1 Specialista Poltrone Reclinabili (gpt-5-mini)",
      tools: ["l2_fotos_reais", "send_media_whatsapp"],
      state: {
        agente_atual: "l21",
        contato: { canal: "whatsapp", cep: "01310-100", uf: "SP" },
        interesse: { categoria: "poltronas_reclinaveis", tecido: "boucle", cor: "off_white" },
        foto_cache_hit: true,
        midia_enviada: "https://cdn.shopify.com/s/files/1/0000/real-boucle-offwhite.jpg"
      },
      notesEn: [
        "Real Photo Gate: Triggered immediately when customer asked for ambient photos.",
        "Workflow browsed Google Drive folder tree, uploaded asset to Shopify CDN, and cached URL.",
        "Meta Graph API sent attachment as native WhatsApp media (not just a raw web link)."
      ],
      notesPt: [
        "Trava de Foto Real: disparada imediatamente quando o cliente pediu fotos ambientadas.",
        "Workflow buscou árvore no Google Drive, subiu para o CDN da loja e fez cache da URL.",
        "API oficial da Meta enviou anexo como imagem nativa de WhatsApp (sem link cru)."
      ],
      notesIt: [
        "Blocco Foto Reale: attivato immediatamente quando il cliente ha richiesto foto ambientate.",
        "Il workflow ha esplorato Google Drive, caricato l'asset sul CDN Shopify e memorizzato l'URL in cache.",
        "Meta Graph API ha inviato l'allegato come media WhatsApp nativo (non un semplice link testuale)."
      ],
      chat: [
        { sender: "out", text: "Vocês têm fotos reais do tecido Bouclé Off-White no ambiente? Fico com medo de ser muito claro.", time: "15:02" },
        { sender: "in", text: "Com certeza! O Bouclé Off-White é um dos nossos acabamentos mais elegantes e tem um toque super aconchegante. Veja só essa foto real dele montado:", time: "15:02" },
        { sender: "in", media: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80", caption: "Poltrona em Bouclé Off-White no ambiente", time: "15:02" },
        { sender: "in", text: "Ele conta com tratamento impermeabilizante de fábrica para facilitar a limpeza no dia a dia. Quer ver também uma opção em Bege Natural para comparar?", time: "15:02" }
      ]
    },
    {
      id: "assisted_checkout",
      icon: "💳",
      titleEn: "3. Assisted Checkout & Draft Order",
      titlePt: "3. Checkout Assistido & Draft Order",
      titleIt: "3. Checkout Assistito & Draft Order",
      subEn: "Customer requests 10x installments & payment link; L4 Checkout executes",
      subPt: "Cliente pede 10x sem juros e link; Agente L4 cria Draft Order na Shopify",
      subIt: "Il cliente richiede 10 rate senza interessi e link; L4 crea Draft Order su Shopify",
      targetCard: "l4",
      targetTool: "l3_checkout_assistido",
      activeAgentEn: "L4. Checkout Gatekeeper (gpt-5-mini)",
      activeAgentPt: "L4. Checkout Gatekeeper (gpt-5-mini)",
      activeAgentIt: "L4. Checkout Gatekeeper (gpt-5-mini)",
      tools: ["l3_simular_parcelamento", "l3_checkout_assistido"],
      state: {
        agente_atual: "l4",
        checkout_modo: "assistido",
        contato: { nome: "Marina Silva", telefone: "+5511999998888", cep: "04571-010" },
        carrinho: { sku: "POL-BOUCLE-OFF-ELEC", quantidade: 1, total: 2490.00, cupom: "NINA10" },
        parcelamento: { max_parcelas: 10, valor_parcela: 249.00, pix_desconto: 2241.00 },
        invoice_url: "https://loja.com.br/checkout/draft/inv_984210"
      },
      notesEn: [
        "Hard gate: L4 checks that product, fabric and delivery data are complete before creating a link.",
        "Installment simulator strictly calculates 10x without interest and 10% instant Pix discount.",
        "Assisted checkout created an official Draft Order in Shopify REST API, returning verified URL."
      ],
      notesPt: [
        "Trava obrigatória: o L4 confere se produto, tecido e CEP estão completos antes de gerar o link.",
        "Simulador calculou com precisão 10x sem juros no cartão ou 10% off no Pix.",
        "Checkout assistido gerou Pedido em Rascunho na API REST da Shopify com link seguro."
      ],
      notesIt: [
        "Blocco obbligatorio: L4 verifica che prodotto, tessuto e indirizzo siano completi prima di generare il link.",
        "Il simulatore calcola con precisione 10 rate a tasso zero o il 10% di sconto immediato con bonifico.",
        "Il checkout assistito ha generato una bozza d'ordine (Draft Order) nell'API REST di Shopify con link sicuro."
      ],
      chat: [
        { sender: "out", text: "Perfeito, quero fechar a poltrona em Bouclé! Vocês parcelam em 10x sem juros? Pode mandar o link de pagamento?", time: "16:45" },
        { sender: "in", text: "Excelente escolha! Preparei tudo para você com muito carinho. 🎉", time: "16:45" },
        { sender: "in", text: "Fica em 10x de R$ 249,00 sem juros no cartão de crédito, ou R$ 2.241,00 à vista no Pix com 10% de desconto adicional.", time: "16:45" },
        { sender: "in", link: "https://loja.com.br/checkout/draft/inv_984210", linkTitle: "Concluir Pagamento Seguro · Pedido #9842", time: "16:45" },
        { sender: "in", text: "Assim que você concluir pelo link acima, nosso sistema já avisa a fábrica para iniciar a produção!", time: "16:45" }
      ]
    },
    {
      id: "tracking_support",
      icon: "🚚",
      titleEn: "4. Unified Carrier Order Tracking",
      titlePt: "4. Rastreio Unificado de Pedido",
      titleIt: "4. Tracciamento Unificato della Spedizione",
      subEn: "Customer asks about order status; L5 Support queries carrier API directly",
      subPt: "Cliente pergunta status do pedido; L5 Suporte consulta transportadora",
      subIt: "Il cliente chiede lo stato dell'ordine; L5 Supporto interroga direttamente il corriere",
      targetCard: "l5",
      targetTool: "l5_rastreio_unificado",
      activeAgentEn: "L5. Support & Order Manager (gpt-5-mini)",
      activeAgentPt: "L5. Suporte & Gestão de Pedidos (gpt-5-mini)",
      activeAgentIt: "L5. Supporto & Gestione Ordini (gpt-5-mini)",
      tools: ["l5_shopify_manager", "l5_rastreio_unificado"],
      state: {
        agente_atual: "l5",
        pedido_consultado: "1042",
        transportadora: "Braspress",
        nfe: "45892",
        status_rastreio: "Em trânsito para a unidade de distribuição",
        previsao_entrega: "Quinta-feira, 19 de Novembro"
      },
      notesEn: [
        "L0 router identified order status keywords (#1042) and routed directly to L5 Support.",
        "L5 called Shopify REST to retrieve fulfillment records and carrier tracking token.",
        "Unified carrier tool normalized raw logistics status into plain, friendly Portuguese."
      ],
      notesPt: [
        "Roteador L0 identificou intenção de pós-venda (#1042) e encaminhou para L5 Suporte.",
        "L5 consultou Shopify REST para obter nota fiscal, transportadora e código de rastreio.",
        "Tool de rastreio unificado normalizou o status técnico em mensagem amigável."
      ],
      notesIt: [
        "Il router L0 ha identificato l'intento di post-vendita (#1042) e ha instradato a L5 Supporto.",
        "L5 ha consultato Shopify REST per recuperare dati di evasione e token di spedizione del corriere.",
        "Il tool di tracciamento unificato ha normalizzato lo stato logistico in un messaggio chiaro e cordiale."
      ],
      chat: [
        { sender: "out", text: "Oi Nina! Comprei semana passada e queria saber onde está meu pedido #1042?", time: "18:10" },
        { sender: "in", text: "Olá! Localizei o seu pedido #1042 aqui no sistema! 🚚", time: "18:10" },
        { sender: "in", text: "Ele já foi fabricado, passou pelo controle de qualidade e foi coletado pela transportadora Braspress com a NF-e 45892.", time: "18:10" },
        { sender: "in", text: "Última atualização: 'Carga em trânsito para a unidade de distribuição regional'. Previsão de entrega: quinta-feira, 19/Nov. Posso te ajudar com algo mais?", time: "18:10" }
      ]
    }
  ];

  var KIND_LABEL = {
    trigger: "Trigger", io: "CRM / I/O", logic: "Logic", agent: "AI agent",
    code: "Code", api: "API tool", mcp: "MCP tool", knowledge: "Knowledge tool"
  };
  var KIND_VAR = function (k) { return "var(--k-" + (KIND_LABEL[k] ? k : "code") + ")"; };
  var TYPE_KIND = {
    webhook: "trigger", executeWorkflowTrigger: "trigger", httpRequest: "io", code: "code", agent: "agent",
    lmChatOpenAi: "knowledge", toolWorkflow: "mcp", executeWorkflow: "mcp", openAi: "agent",
    if: "logic", switch: "logic", splitInBatches: "logic", wait: "logic", set: "code", dataTable: "knowledge", mcpTrigger: "trigger"
  };

  var view = "overview", toolSlug = null, selected = null, activeScenarioIdx = 0, tourStep = 0, tourActive = false;
  var tf = { x: 0, y: 0, k: 1 }, worldW = 1000, worldH = 800;

  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") el.textContent = attrs[k];
      else if (k === "html") el.innerHTML = attrs[k];
      else if (k === "class") el.className = attrs[k];
      else if (k.slice(0, 2) === "on") el.addEventListener(k.slice(2), attrs[k]);
      else if (k === "style") el.setAttribute("style", attrs[k]);
      else el.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function svgEl(tag, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function clear(el) { if (el) while (el.firstChild) el.removeChild(el.firstChild); }

  /* ---------- TRANSLATION HELPERS ---------- */
  function t(key) { return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key; }
  function cardText(c) {
    if (lang === "it" && IT_CARDS[c.id]) {
      return { title: IT_CARDS[c.id].title, subtitle: IT_CARDS[c.id].subtitle || c.subtitle, summary: c.summary };
    }
    if (lang === "pt" && PT_CARDS[c.id]) {
      return { title: PT_CARDS[c.id].title, subtitle: PT_CARDS[c.id].subtitle || c.subtitle, summary: c.summary };
    }
    return { title: c.title, subtitle: c.subtitle, summary: c.summary };
  }
  function toolText(tObj) {
    if (lang === "it" && IT_TOOLS[tObj.slug]) {
      return { title: IT_TOOLS[tObj.slug].title, summary: IT_TOOLS[tObj.slug].summary || tObj.summary };
    }
    if (lang === "pt" && PT_TOOLS[tObj.slug]) {
      return { title: PT_TOOLS[tObj.slug].title, summary: PT_TOOLS[tObj.slug].summary || tObj.summary };
    }
    return { title: tObj.title, summary: tObj.summary };
  }

  function applyLanguage() {
    $("badgeCaseStudy").textContent = t("badgeCaseStudy");
    $("tabOverview").querySelector(".tab-label").textContent = t("tabOverview");
    $("tabMap").querySelector(".tab-label").textContent = t("tabMap");
    $("tabSimulator").querySelector(".tab-label").textContent = t("tabSimulator");
    $("tabCanvas").querySelector(".tab-label").textContent = t("tabCanvas");
    $("tourBtn").querySelector(".btn-text").textContent = t("tourBtn");

    $("heroBadge").textContent = t("heroBadge");
    $("heroTitle").textContent = t("heroTitle");
    $("heroSubtitle").textContent = t("heroSubtitle");
    $("metricSales").textContent = t("metricSales");
    $("metricSalesSub").textContent = t("metricSalesSub");
    $("metricResponse").textContent = t("metricResponse");
    $("metricResponseSub").textContent = t("metricResponseSub");
    $("metricAgents").textContent = t("metricAgents");
    $("metricAgentsSub").textContent = t("metricAgentsSub");
    $("metricTools").textContent = t("metricTools");
    $("metricToolsSub").textContent = t("metricToolsSub");
    $("btnExploreMap").textContent = t("btnExploreMap");
    $("btnTrySimulator").textContent = t("btnTrySimulator");
    $("btnStartTour").textContent = t("btnStartTour");
    $("highlightsTitle").textContent = t("highlightsTitle");
    $("hl1Title").textContent = t("hl1Title");
    $("hl1Desc").textContent = t("hl1Desc");
    $("hl2Title").textContent = t("hl2Title");
    $("hl2Desc").textContent = t("hl2Desc");
    $("hl3Title").textContent = t("hl3Title");
    $("hl3Desc").textContent = t("hl3Desc");
    $("hl4Title").textContent = t("hl4Title");
    $("hl4Desc").textContent = t("hl4Desc");
    $("stackTitle").textContent = t("stackTitle");

    $("simScenariosTitle").textContent = t("simScenariosTitle");
    $("simScenariosDesc").textContent = t("simScenariosDesc");
    $("simHowTitle").textContent = t("simHowTitle");
    $("simHowDesc").textContent = t("simHowDesc");
    $("btnSimToMap").textContent = t("btnSimToMap");
    $("traceTitle").textContent = t("traceTitle");
    $("traceActiveAgentLabel").textContent = t("traceActiveAgentLabel");
    $("traceToolsLabel").textContent = t("traceToolsLabel");
    $("traceStateLabel").textContent = t("traceStateLabel");
    $("traceNotesLabel").textContent = t("traceNotesLabel");

    $("langPt").classList.toggle("on", lang === "pt");
    $("langPt").setAttribute("aria-pressed", lang === "pt");
    $("langEn").classList.toggle("on", lang === "en");
    $("langEn").setAttribute("aria-pressed", lang === "en");
    if ($("langIt")) {
      $("langIt").classList.toggle("on", lang === "it");
      $("langIt").setAttribute("aria-pressed", lang === "it");
    }

    if (view === "map") renderMap();
    if (view === "simulator") renderSimulator();
    if (tourActive) renderTourStep();
  }

  /* ---------- PAN / ZOOM (MAP & CANVAS) ---------- */
  function applyTf() { world.style.transform = "translate(" + tf.x + "px," + tf.y + "px) scale(" + tf.k + ")"; }
  function fit() {
    var r = viewport.getBoundingClientRect();
    var k = Math.min(r.width / worldW, r.height / worldH, 1.1);
    var floor = view === "map" ? 0.45 : 0.1;
    tf.k = Math.max(floor, k);
    tf.x = tf.k * worldW <= r.width ? (r.width - worldW * tf.k) / 2 : 12;
    tf.y = tf.k * worldH <= r.height ? Math.max(8, (r.height - worldH * tf.k) / 2) : 8;
    applyTf();
  }
  function zoomAt(f, cx, cy) {
    var nk = Math.min(2.5, Math.max(0.08, tf.k * f));
    tf.x = cx - (cx - tf.x) * (nk / tf.k);
    tf.y = cy - (cy - tf.y) * (nk / tf.k);
    tf.k = nk; applyTf();
  }
  viewport.addEventListener("wheel", function (e) {
    e.preventDefault();
    var r = viewport.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(e.deltaY < 0 ? 1.1 : 0.9, e.clientX - r.left, e.clientY - r.top);
    else { tf.x -= e.deltaX; tf.y -= e.deltaY; applyTf(); }
  }, { passive: false });
  var drag = null;
  viewport.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".card, .rnode")) return;
    drag = { x: e.clientX, y: e.clientY, tx: tf.x, ty: tf.y };
    viewport.classList.add("drag"); viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener("pointermove", function (e) {
    if (!drag) return;
    tf.x = drag.tx + e.clientX - drag.x; tf.y = drag.ty + e.clientY - drag.y; applyTf();
  });
  function endDrag() { drag = null; viewport.classList.remove("drag"); }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);
  $("zin").onclick = function () { var r = viewport.getBoundingClientRect(); zoomAt(1.2, r.width / 2, r.height / 2); };
  $("zout").onclick = function () { var r = viewport.getBoundingClientRect(); zoomAt(1 / 1.2, r.width / 2, r.height / 2); };
  $("zfit").onclick = fit;
  window.addEventListener("resize", function () { if (!selected && (view === "map" || view === "canvas" || view === "tool")) fit(); });

  /* ---------- EDGES & SVG ---------- */
  function edgePath(a, b, back) {
    if (back) {
      var y = Math.min(a.y, b.y) - 38;
      return "M" + (a.cx) + "," + a.y + " C" + a.cx + "," + y + " " + b.cx + "," + y + " " + b.cx + "," + b.y;
    }
    var dx = Math.max(40, Math.abs(b.x - a.x) / 2);
    return "M" + a.x + "," + a.y + " C" + (a.x + dx) + "," + a.y + " " + (b.x - dx) + "," + b.y + " " + b.x + "," + b.y;
  }
  function addMarker(svg) {
    var d = svgEl("defs", {});
    var m = svgEl("marker", { id: "arr", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" });
    m.appendChild(svgEl("path", { d: "M0,0 L10,5 L0,10 z", fill: "context-stroke" }));
    d.appendChild(m); svg.appendChild(d);
  }

  /* ---------- MAP VIEW ---------- */
  var CW = 250, CH = 98, GX = 300, GY = 120, OX = 40, OY = 64;
  var cardIndex = {}; D.cards.forEach(function (c) { cardIndex[c.id] = c; });
  function pos(item) { return { x: OX + item.col * GX, y: OY + item.row * GY }; }
  var toolList = Object.keys(D.tools).map(function (k) { return D.tools[k]; });

  function renderMap() {
    world.innerHTML = "";
    var maxCol = 6, maxRow = 9;
    worldW = OX * 2 + maxCol * GX + CW; worldH = OY + (maxRow + 1) * GY + 20;
    world.style.width = worldW + "px"; world.style.height = worldH + "px";
    var svg = svgEl("svg", { width: worldW, height: worldH }); addMarker(svg); world.appendChild(svg);

    var stagesArr = (I18N[lang] && I18N[lang].stages) || I18N.en.stages;
    D.stages.forEach(function (s, i) {
      if (i === 5) return;
      var p = pos({ col: s.col, row: 0 });
      var title = stagesArr[i] || s.title;
      world.appendChild(h("div", { class: "stagehead", style: "left:" + p.x + "px;top:" + (OY - 34) + "px", text: title }));
    });

    var geo = {};
    function reg(id, item) { var p = pos(item); geo[id] = { x: p.x, y: p.y, w: CW, h: CH, col: item.col }; }
    D.cards.forEach(function (c) { reg(c.id, c); });
    toolList.forEach(function (tObj) { reg("tool:" + tObj.slug, tObj); });

    var edges = [];
    D.cards.forEach(function (c) {
      (c.next || []).forEach(function (n) {
        var kind = "flow";
        if (c.kind === "agent" && n === "process") kind = "agentout";
        if (c.id === "loop" && n === "switch") kind = "loop";
        edges.push({ from: c.id, to: n, kind: kind });
      });
      (c.tools || []).forEach(function (tSlug) { edges.push({ from: c.id, to: "tool:" + tSlug, kind: "tool" }); });
    });
    toolList.forEach(function (tObj) {
      if (tObj.slug === "send_media_whatsapp") edges.push({ from: "media", to: "tool:" + tObj.slug, kind: "tool" });
      if (tObj.slug === "checar_inatividade") edges.push({ from: "inactivity", to: "tool:" + tObj.slug, kind: "tool" });
    });

    edges.forEach(function (e) {
      var a = geo[e.from], b = geo[e.to]; if (!a || !b) return;
      var path, A, B;
      if (e.kind === "loop") {
        A = { cx: a.x + a.w / 2, y: a.y }; B = { cx: b.x + b.w / 2, y: b.y };
        path = edgePath(A, B, true);
      } else if (a.col === b.col) {
        A = { x: a.x + a.w / 2, y: a.y + a.h }; B = { x: b.x + b.w / 2, y: b.y };
        path = "M" + A.x + "," + A.y + " L" + B.x + "," + B.y;
      } else if (b.col < a.col) {
        A = { x: a.x, y: a.y + a.h / 2 }; B = { x: b.x + b.w, y: b.y + b.h / 2 };
        path = edgePath({ x: A.x, y: A.y }, { x: B.x, y: B.y });
      } else {
        A = { x: a.x + a.w, y: a.y + a.h / 2 }; B = { x: b.x, y: b.y + b.h / 2 };
        path = edgePath(A, B);
      }
      var p = svgEl("path", { d: path, fill: "none", "marker-end": "url(#arr)", "data-from": e.from, "data-to": e.to, "data-kind": e.kind });
      p.setAttribute("stroke", e.kind === "tool" ? "var(--k-mcp)" : e.kind === "loop" ? "var(--k-logic)" : "var(--muted)");
      p.setAttribute("stroke-width", e.kind === "flow" || e.kind === "loop" ? "1.6" : "1.4");
      if (e.kind === "loop") p.setAttribute("stroke-dasharray", "6 5");
      p.dataset.kind = e.kind;
      p.style.opacity = (e.kind === "agentout" || e.kind === "tool") ? "0" : "0.75";
      svg.appendChild(p);
    });

    var lp = geo.loop, sp = geo["switch"];
    if (lp && sp) {
      world.appendChild(h("div", {
        class: "stagehead",
        style: "left:" + (sp.x + 20) + "px;top:" + (OY - 64) + "px;width:auto;color:var(--k-logic)",
        text: lang === "it" ? "Reindirizzamento verso un altro agente (max 3 per turno)" : (lang === "pt" ? "Redirecionamento para outro agente (máx. 3 por mensagem)" : "Redirect to another agent (max 3 per message)")
      }));
    }

    D.cards.forEach(function (c) { world.appendChild(cardEl(c, geo[c.id])); });
    toolList.forEach(function (tObj) { world.appendChild(toolCardEl(tObj, geo["tool:" + tObj.slug])); });
    renderLegend();
    fit();
    paintSelection();
  }

  function cardEl(c, g) {
    var txt = cardText(c);
    var nodeWord = c.nodes.length === 1 ? t("nodeSingular") : t("nodePlural");
    var el = h("button", {
      class: "card", "data-id": c.id,
      style: "left:" + g.x + "px;top:" + g.y + "px;--kc:" + KIND_VAR(c.kind),
      type: "button",
      onclick: function () { select({ type: "card", id: c.id }); }
    }, [
      h("div", { class: "t", text: txt.title }),
      h("div", { class: "s", text: txt.subtitle || "" }),
      h("div", { class: "m" }, [
        h("span", { class: "kind", text: KIND_LABEL[c.kind] }),
        h("span", { text: c.nodes.length + nodeWord })
      ])
    ]);
    return el;
  }

  function toolCardEl(tObj, g) {
    var kind = tObj.kind === "mcp" ? "mcp" : tObj.kind === "knowledge" ? "knowledge" : tObj.kind === "code" ? "code" : "api";
    var txt = toolText(tObj);
    return h("button", {
      class: "card", "data-id": "tool:" + tObj.slug,
      style: "left:" + g.x + "px;top:" + g.y + "px;--kc:" + KIND_VAR(kind),
      type: "button",
      onclick: function () { select({ type: "tool", id: tObj.slug }); }
    }, [
      h("div", { class: "t", text: txt.title }),
      h("div", { class: "s", text: (tObj.apis || []).join(" · ") }),
      h("div", { class: "m" }, [
        h("span", { class: "kind", text: kind === "mcp" ? "MCP tool" : kind === "knowledge" ? "Knowledge" : kind === "code" ? "Code" : "API tool" }),
        h("span", { text: tObj.graph.nodes.length + (lang === "it" ? " nodi" : (lang === "pt" ? " nós" : " nodes")) })
      ])
    ]);
  }

  function renderLegend() {
    var lg = $("legend"); lg.innerHTML = "";
    ["trigger", "io", "logic", "agent", "code", "api", "mcp", "knowledge"].forEach(function (k) {
      lg.appendChild(h("span", null, [h("i", { style: "background:" + KIND_VAR(k) }), KIND_LABEL[k]]));
    });
  }

  function paintSelection() {
    if (view !== "map") return;
    var rel = {};
    var selId = null;
    if (selected && selected.type === "card") {
      selId = selected.id; var c = cardIndex[selId];
      (c.tools || []).forEach(function (tSlug) { rel["tool:" + tSlug] = 1; });
      (c.next || []).forEach(function (n) { rel[n] = 1; });
    } else if (selected && selected.type === "tool") {
      selId = "tool:" + selected.id; var tObj = D.tools[selected.id];
      (tObj.usedBy || []).forEach(function (u) { rel[u] = 1; });
    }
    world.querySelectorAll(".card").forEach(function (el) {
      var id = el.getAttribute("data-id");
      el.classList.toggle("sel", id === selId);
      el.classList.toggle("rel", !!rel[id]);
    });
    world.querySelectorAll("path[data-kind]").forEach(function (p) {
      var k = p.dataset.kind, f = p.getAttribute("data-from"), to = p.getAttribute("data-to");
      var on = selId && (f === selId || to === selId);
      if (k === "agentout" || k === "tool") { p.style.opacity = on ? "0.95" : "0"; }
      else p.style.opacity = on ? "1" : "0.6";
      if (on) p.setAttribute("stroke-width", "2.4"); else p.setAttribute("stroke-width", k === "flow" || k === "loop" ? "1.6" : "1.4");
    });
  }

  /* ---------- RAW CANVAS ---------- */
  function rawKind(n) { return TYPE_KIND[n.type] || "code"; }
  function renderRaw(g, opts) {
    world.innerHTML = "";
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    g.nodes.forEach(function (n) { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x); maxY = Math.max(maxY, n.y); });
    var pad = 60, NW = 170, NH = 50;
    var sc = opts && opts.scale || 1;
    worldW = (maxX - minX) * sc + NW + pad * 2; worldH = (maxY - minY) * sc + NH + pad * 2;
    world.style.width = worldW + "px"; world.style.height = worldH + "px";
    var svg = svgEl("svg", { width: worldW, height: worldH }); addMarker(svg); world.appendChild(svg);
    var P = g.nodes.map(function (n) { return { x: (n.x - minX) * sc + pad, y: (n.y - minY) * sc + pad }; });
    g.edges.forEach(function (e) {
      var a = P[e[0]], b = P[e[1]], ai = String(e[2]).indexOf("ai_") === 0, path;
      if (ai) {
        var A = { x: a.x + NW / 2, y: a.y }, B = { x: b.x + NW / 2, y: b.y + NH };
        var my = (A.y + B.y) / 2;
        path = "M" + A.x + "," + A.y + " C" + A.x + "," + my + " " + B.x + "," + my + " " + B.x + "," + B.y;
      } else {
        path = edgePath({ x: a.x + NW, y: a.y + NH / 2 }, { x: b.x, y: b.y + NH / 2 });
      }
      var p = svgEl("path", { d: path, fill: "none", stroke: ai ? "var(--k-mcp)" : "var(--muted)", "stroke-width": "1.4", "marker-end": "url(#arr)", "data-a": e[0], "data-b": e[1] });
      if (ai) p.setAttribute("stroke-dasharray", "5 4");
      svg.appendChild(p);
    });
    g.nodes.forEach(function (n, i) {
      var label = n.type === "lmChatOpenAi" ? n.name + (n.model ? " · " + n.model : "") : n.name;
      var el = h("button", {
        class: "rnode", type: "button", "data-i": i,
        style: "left:" + P[i].x + "px;top:" + P[i].y + "px;--kc:" + KIND_VAR(rawKind(n)),
        onclick: function () { select({ type: "node", id: i, graph: opts && opts.tool || "brain" }); }
      }, [
        h("div", { class: "tp", text: n.type }), h("div", { text: label })
      ]);
      world.appendChild(el);
    });
    renderLegend(); fit();
  }
  function paintRaw() {
    if (view === "map") return;
    var sel = selected && selected.type === "node" ? selected.id : -1;
    world.querySelectorAll(".rnode").forEach(function (el) { el.classList.toggle("sel", +el.getAttribute("data-i") === sel); });
  }

  /* ---------- SIDE DETAIL PANEL ---------- */
  function nodeOf(graphName, i) { return (graphName === "brain" ? D.brain : D.tools[graphName].graph).nodes[i]; }

  function panelIntro() {
    clear(panel);
    panel.appendChild(h("h1", { text: D.title }));
    panel.appendChild(h("p", { class: "intro", text: lang === "it" ? "Un cliente invia un messaggio su WhatsApp, Instagram o Webchat. GoHighLevel (CRM) invia un webhook a n8n, che ricostruisce lo stato della conversazione, esegue l'agente di IA appropriato, aggiorna il CRM e invia la risposta." : (lang === "pt" ? "Um cliente envia uma mensagem no WhatsApp, Instagram ou Webchat. O GoHighLevel (CRM) dispara um webhook para o n8n, que reconstrói o estado da conversa, executa o agente de IA apropriado, atualiza o CRM e envia a resposta de volta." : D.intro) }));
    panel.appendChild(h("h2", { text: t("howToRead") }));
    panel.appendChild(h("ul", null, [
      h("li", { text: lang === "it" ? "Da sinistra a destra: ingresso, stato, instradamento, agenti, tool e uscita." : (lang === "pt" ? "Da esquerda para a direita: entrada, estado, roteamento, agentes, ferramentas e saída." : "Left to right: inbound message, state, routing, agents, tools, output.") }),
      h("li", { text: lang === "it" ? "Fai clic su un agente per vederne i tool, i modelli, il prompt completo e i nodi n8n." : (lang === "pt" ? "Clique em qualquer agente para ver suas ferramentas, modelo, prompt completo e nós do n8n." : "Click an agent to see its tools, models, full prompt and the n8n nodes behind it.") }),
      h("li", { text: lang === "it" ? "Fai clic su un tool per aprire il sub-workflow eseguito quando viene chiamato." : (lang === "pt" ? "Clique em uma ferramenta para abrir o sub-workflow que roda quando chamada." : "Click a tool to open the sub-workflow that runs when the agent calls it.") }),
      h("li", { text: lang === "it" ? "\"Canvas n8n Completo\" mostra il workflow reale con i 76 nodi." : (lang === "pt" ? "\"Canvas n8n Completo\" exibe o workflow real com os 76 nós." : "\"Full n8n canvas\" shows the real 76-node workflow with its original layout.") })
    ]));
    panel.appendChild(h("h2", { text: t("inNumbers") }));
    var agents = D.brain.nodes.filter(function (n) { return n.type === "agent"; }).length;
    var kv = h("div", { class: "kv" });
    [
      [lang === "it" ? "Nodi nel workflow principale" : (lang === "pt" ? "Nós no workflow principal" : "Nodes in the main workflow"), D.brain.nodes.length],
      [lang === "it" ? "Agenti di IA" : (lang === "pt" ? "Agentes de IA" : "AI agents"), agents],
      [lang === "it" ? "Sub-workflow di Tool" : (lang === "pt" ? "Sub-workflows de Ferramentas" : "Tool sub-workflows"), toolList.length],
      [lang === "it" ? "Modelli di IA" : (lang === "pt" ? "Modelos de IA" : "Models"), "gpt-5-nano (router), gpt-5-mini (agentes)"]
    ].forEach(function (r) { kv.appendChild(h("b", { text: r[0] })); kv.appendChild(h("span", { text: String(r[1]) })); });
    panel.appendChild(kv);
    panel.appendChild(h("p", { class: "muted", style: "margin-top:14px;font-size:12px", text: t("anonymizedNote") }));
  }

  function section(title, node) { var w = h("div"); w.appendChild(h("h2", { text: title })); w.appendChild(node); return w; }

  function promptBlock(text, title) {
    var d = h("details", null, [h("summary", { text: title + " (" + Math.round(text.length / 1000) + "k chars)" })]);
    var heads = [];
    var pre = h("pre", { class: "code" });
    var lines = text.split("\n"), buf = [], idx = 0;
    function flush() { if (buf.length) { pre.appendChild(document.createTextNode(buf.join("\n") + "\n")); buf = []; } }
    lines.forEach(function (ln) {
      var m = /^(#{1,3}) (.*)$/.exec(ln);
      if (m) {
        flush();
        var sp = h("span", { id: "ph" + idx, style: "font-weight:700;color:var(--k-agent)", text: ln + "\n" });
        pre.appendChild(sp); heads.push({ id: "ph" + idx, label: m[2].slice(0, 38), lvl: m[1].length }); idx++;
      } else buf.push(ln);
    });
    flush();
    var out = h("div", { class: "outline" });
    heads.filter(function (x) { return x.lvl <= 2; }).slice(0, 40).forEach(function (hd) {
      out.appendChild(h("button", { type: "button", text: hd.label, onclick: function () { var targetEl = pre.querySelector("#" + hd.id); if (targetEl) pre.scrollTop = targetEl.offsetTop - pre.offsetTop - 6; } }));
    });
    d.appendChild(out); d.appendChild(pre);
    return d;
  }

  function cardDetail(c) {
    clear(panel);
    var txt = cardText(c);
    panel.appendChild(h("span", { class: "badge", style: "--kc:" + KIND_VAR(c.kind), text: KIND_LABEL[c.kind] }));
    panel.appendChild(h("h1", { text: txt.title }));
    panel.appendChild(h("p", { class: "muted", text: txt.subtitle || "" }));
    panel.appendChild(h("p", { text: txt.summary }));
    if (c.points && c.points.length) panel.appendChild(section(lang === "it" ? "Cosa succede in questa fase" : (lang === "pt" ? "O que acontece nesta etapa" : "What happens"), h("ul", null, c.points.map(function (p) { return h("li", { text: p }); }))));
    if (c.why) panel.appendChild(section(lang === "it" ? "Perché è stato progettato così" : (lang === "pt" ? "Por que foi construído assim" : "Why it is built this way"), h("div", { class: "why", text: c.why })));

    var models = c.nodeIds.map(function (i) { return D.brain.nodes[i]; }).filter(function (n) { return n.type === "lmChatOpenAi"; });
    if (models.length) panel.appendChild(section(lang === "it" ? "Modello di IA" : (lang === "pt" ? "Modelo de IA" : "Model"), h("p", { text: models.map(function (m) { return m.model + (m.effort ? " (reasoning effort: " + m.effort + ")" : ""); }).join(", ") })));

    if (c.tools && c.tools.length) {
      var chips = h("div", { class: "chips" });
      c.tools.forEach(function (tSlug) {
        var tObj = D.tools[tSlug];
        var tTitle = toolText(tObj).title;
        chips.appendChild(h("button", { class: "chip link", type: "button", text: tTitle, onclick: function () { select({ type: "tool", id: tSlug }); } }));
      });
      panel.appendChild(section(lang === "it" ? "Tool chiamati da questo agente" : (lang === "pt" ? "Ferramentas que este agente chama" : "Tools this agent can call"), chips));
    }
    if (c.tool && D.tools[c.tool]) {
      var toolTitle = toolText(D.tools[c.tool]).title;
      panel.appendChild(h("button", { class: "btn solid", type: "button", text: (lang === "it" ? "Apri sub-workflow: " : (lang === "pt" ? "Abrir sub-workflow: " : "Open sub-workflow: ")) + toolTitle, onclick: function () { openTool(c.tool); } }));
    }

    var agentNode = c.nodeIds.map(function (i) { return D.brain.nodes[i]; }).filter(function (n) { return n.type === "agent"; })[0];
    if (agentNode) {
      panel.appendChild(promptBlock(agentNode.prompt, lang === "it" ? "Prompt Completo di Sistema" : (lang === "pt" ? "Prompt Completo do Sistema" : "Full system prompt")));
      panel.appendChild(section(lang === "it" ? "Input ricevuto a ogni turno" : (lang === "pt" ? "Input recebido a cada turno" : "What the agent receives every turn"), h("pre", { class: "code", text: agentNode.input.length > 3000 ? agentNode.input.slice(0, 3000) + "\n..." : agentNode.input })));
    }
    var chips2 = h("div", { class: "chips" });
    c.nodeIds.forEach(function (i) {
      chips2.appendChild(h("button", { class: "chip link", type: "button", text: D.brain.nodes[i].name, onclick: function () { select({ type: "node", id: i, graph: "brain", from: c.id }); } }));
    });
    panel.appendChild(section(lang === "it" ? "Nodi n8n dietro questa fase (clicca per il codice)" : (lang === "pt" ? "Nós do n8n por trás desta etapa" : "n8n nodes behind this step (click for code)"), chips2));
    panel.appendChild(h("button", { class: "btn", type: "button", text: lang === "it" ? "Visualizza nel Canvas n8n" : (lang === "pt" ? "Visualizar no Canvas n8n" : "Show in full n8n canvas"), onclick: function () { setView("canvas"); select({ type: "node", id: c.nodeIds[0], graph: "brain", from: c.id }); } }));
  }

  function toolDetail(slug) {
    var tObj = D.tools[slug]; clear(panel);
    var kind = tObj.kind === "mcp" ? "mcp" : tObj.kind === "knowledge" ? "knowledge" : tObj.kind === "code" ? "code" : "api";
    var txt = toolText(tObj);
    panel.appendChild(h("span", { class: "badge", style: "--kc:" + KIND_VAR(kind), text: kind === "mcp" ? "MCP tool" : "Tool sub-workflow" }));
    panel.appendChild(h("h1", { text: txt.title }));
    panel.appendChild(h("p", { text: txt.summary }));
    panel.appendChild(section(lang === "it" ? "Sistemi Esterni Collegati" : (lang === "pt" ? "Sistemas Externos Conectados" : "External systems"), h("div", { class: "chips" }, (tObj.apis || []).map(function (a) { return h("span", { class: "chip", text: a }); }))));
    if (tObj.usedBy && tObj.usedBy.length) {
      var chips = h("div", { class: "chips" });
      tObj.usedBy.forEach(function (u) {
        var cardTitle = cardText(cardIndex[u]).title;
        chips.appendChild(h("button", { class: "chip link", type: "button", text: cardTitle, onclick: function () { select({ type: "card", id: u }); } }));
      });
      panel.appendChild(section(lang === "it" ? "Chiamato da" : (lang === "pt" ? "Agentes que chamam esta ferramenta" : "Called by"), chips));
    }
    if (tObj.toolNodes && tObj.toolNodes.length) panel.appendChild(section(lang === "it" ? "Nomi dei tool visti dall'agente" : (lang === "pt" ? "Nomes das tools como o agente vê" : "Tool names the agent sees"), h("div", { class: "chips" }, tObj.toolNodes.map(function (n) { return h("span", { class: "chip", text: n }); }))));
    panel.appendChild(h("p", { class: "muted", text: tObj.graph.nodes.length + (lang === "it" ? " nodi in questo sub-workflow." : (lang === "pt" ? " nós neste sub-workflow." : " nodes in this sub-workflow.")) }));
    panel.appendChild(h("button", { class: "btn solid", type: "button", text: lang === "it" ? "Apri Workflow del Tool" : (lang === "pt" ? "Abrir Workflow da Tool" : "Open the workflow"), onclick: function () { openTool(slug); } }));
  }

  function nodeDetail(graphName, i, back) {
    var n = nodeOf(graphName, i);
    clear(panel);
    if (back) panel.appendChild(h("button", { class: "btn", type: "button", text: "← " + back.label, onclick: back.fn }));
    var k = rawKind(n);
    panel.appendChild(h("span", { class: "badge", style: "--kc:" + KIND_VAR(k), text: n.type }));
    panel.appendChild(h("h1", { text: n.name }));
    if (n.model) panel.appendChild(h("p", { text: "Model: " + n.model + (n.effort ? " · reasoning effort: " + n.effort : "") }));
    if (n.tool) {
      var toolTitle = D.tools[n.tool] ? toolText(D.tools[n.tool]).title : n.tool;
      panel.appendChild(h("p", { text: (lang === "it" ? "Chiama il sub-workflow: " : (lang === "pt" ? "Chama o sub-workflow: " : "Calls the sub-workflow: ")) + toolTitle }));
      if (D.tools[n.tool]) panel.appendChild(h("button", { class: "btn solid", type: "button", text: lang === "it" ? "Apri questo sub-workflow" : (lang === "pt" ? "Abrir sub-workflow" : "Open this tool workflow"), onclick: function () { openTool(n.tool); } }));
    }
    if (n.prompt) {
      panel.appendChild(promptBlock(n.prompt, lang === "it" ? "Prompt di Sistema" : (lang === "pt" ? "Prompt do Sistema" : "System prompt")));
      if (n.input) panel.appendChild(section(lang === "it" ? "Input inviato a ogni turno" : (lang === "pt" ? "Input enviado a cada turno" : "Input sent each turn"), h("pre", { class: "code", text: n.input })));
    }
    if (n.code) panel.appendChild(section(lang === "it" ? "Codice JavaScript" : (lang === "pt" ? "Código JavaScript" : "Code"), h("pre", { class: "code", text: n.code })));
    if (n.params && n.params.length > 4) panel.appendChild(section(lang === "it" ? "Parametri" : (lang === "pt" ? "Parâmetros" : "Parameters"), h("pre", { class: "code", text: n.params })));
  }

  /* ---------- SIMULATOR VIEW ---------- */
  function renderSimulator() {
    var scList = $("scenarioList");
    clear(scList);

    SCENARIOS.forEach(function (sc, idx) {
      var isCur = idx === activeScenarioIdx;
      var btn = h("div", {
        class: "scenario-btn" + (isCur ? " on" : ""),
        onclick: function () { activeScenarioIdx = idx; renderSimulator(); }
      }, [
        h("div", { class: "scenario-btn-title", text: (lang === "it" ? sc.titleIt : (lang === "pt" ? sc.titlePt : sc.titleEn)) }),
        h("div", { class: "scenario-btn-sub", text: (lang === "it" ? sc.subIt : (lang === "pt" ? sc.subPt : sc.subEn)) })
      ]);
      scList.appendChild(btn);
    });

    var cur = SCENARIOS[activeScenarioIdx];

    // Render WhatsApp Chat Messages
    var waChat = $("waChat");
    clear(waChat);
    cur.chat.forEach(function (msg) {
      var kids = [];
      if (msg.media) {
        var card = h("div", { class: "wa-media-card" }, [
          h("img", { class: "wa-media-img", src: msg.media, alt: msg.caption || "Media" })
        ]);
        kids.push(card);
      }
      if (msg.link) {
        var linkCard = h("div", { class: "wa-link-card" }, [
          h("div", { style: "font-weight:700;margin-bottom:2px", text: msg.linkTitle }),
          h("a", { href: "#", onclick: function (e) { e.preventDefault(); }, style: "color:var(--accent);word-break:break-all", text: msg.link })
        ]);
        kids.push(linkCard);
      }
      if (msg.text) {
        kids.push(h("div", { text: msg.text }));
      }
      kids.push(h("div", { class: "wa-time", text: msg.time + (msg.sender === "out" ? " ✓✓" : "") }));
      waChat.appendChild(h("div", { class: "wa-msg " + msg.sender }, kids));
    });
    waChat.scrollTop = waChat.scrollHeight;

    // Render Live Trace
    $("traceActiveAgent").textContent = lang === "it" ? cur.activeAgentIt : (lang === "pt" ? cur.activeAgentPt : cur.activeAgentEn);
    
    var toolsBox = $("traceTools");
    clear(toolsBox);
    cur.tools.forEach(function (tSlug) {
      var tObj = D.tools[tSlug];
      var tTitle = tObj ? toolText(tObj).title : tSlug;
      toolsBox.appendChild(h("button", {
        class: "trace-chip", type: "button", text: "⚡ " + tTitle,
        onclick: function () { setView("map"); select({ type: "tool", id: tSlug }); }
      }));
    });

    $("traceStateCode").textContent = JSON.stringify(cur.state, null, 2);

    var notesList = $("traceNotesList");
    clear(notesList);
    var notes = lang === "it" ? cur.notesIt : (lang === "pt" ? cur.notesPt : cur.notesEn);
    notes.forEach(function (nt) {
      notesList.appendChild(h("li", { text: nt }));
    });

    $("btnSimToMap").onclick = function () {
      setView("map");
      if (cur.targetCard) select({ type: "card", id: cur.targetCard });
    };
  }

  /* ---------- GUIDED TOUR ---------- */
  function startTour() {
    tourActive = true;
    tourStep = 0;
    $("tourBanner").hidden = false;
    setView("map");
    renderTourStep();
  }

  function endTour() {
    tourActive = false;
    $("tourBanner").hidden = true;
    world.querySelectorAll(".tour-highlight").forEach(function (el) { el.classList.remove("tour-highlight"); });
  }

  function renderTourStep() {
    var steps = (I18N[lang] && I18N[lang].tourSteps) || I18N.en.tourSteps;
    var step = steps[tourStep];
    $("tourStepBadge").textContent = (lang === "it" ? "Passaggio " : (lang === "pt" ? "Passo " : "Step ")) + (tourStep + 1) + " / " + steps.length;
    $("tourTitle").textContent = step.title;
    $("tourDesc").textContent = step.desc;

    $("tourPrev").style.visibility = tourStep > 0 ? "visible" : "hidden";
    $("tourNext").textContent = tourStep === steps.length - 1 ? (lang === "it" ? "Concludi ✓" : (lang === "pt" ? "Concluir ✓" : "Finish ✓")) : (lang === "it" ? "Avanti →" : (lang === "pt" ? "Próximo →" : "Next →"));

    world.querySelectorAll(".tour-highlight").forEach(function (el) { el.classList.remove("tour-highlight"); });

    if (step.target.indexOf("tool:") === 0) {
      var toolSlugTarget = step.target.slice(5);
      select({ type: "tool", id: toolSlugTarget });
    } else {
      select({ type: "card", id: step.target });
    }

    var targetEl = world.querySelector('.card[data-id="' + step.target + '"]');
    if (targetEl) targetEl.classList.add("tour-highlight");
  }

  $("tourPrev").onclick = function () {
    if (tourStep > 0) { tourStep--; renderTourStep(); }
  };
  $("tourNext").onclick = function () {
    var steps = (I18N[lang] && I18N[lang].tourSteps) || I18N.en.tourSteps;
    if (tourStep < steps.length - 1) { tourStep++; renderTourStep(); }
    else { endTour(); }
  };
  $("tourClose").onclick = endTour;
  $("tourBtn").onclick = startTour;
  $("btnStartTour").onclick = startTour;

  /* ---------- NAVIGATION & ROUTING ---------- */
  function select(s) {
    selected = s;
    if (s && s.type === "card") { cardDetail(cardIndex[s.id]); setHash("card=" + s.id); }
    else if (s && s.type === "tool") { if (view !== "map" && view !== "tool") setView("map"); toolDetail(s.id); setHash("tool=" + s.id); }
    else if (s && s.type === "node") {
      var back = s.from ? { label: cardText(cardIndex[s.from]).title, fn: function () { select({ type: "card", id: s.from }); } } : null;
      if (!back && view === "tool") back = { label: toolText(D.tools[toolSlug]).title, fn: function () { toolDetail(toolSlug); } };
      nodeDetail(s.graph, s.id, back);
    } else panelIntro();
    paintSelection(); paintRaw();
    panel.scrollTop = 0;
    if (s && view === "map" && (s.type === "card" || s.type === "tool")) reveal(s.type === "tool" ? "tool:" + s.id : s.id);
    if (s && s.type === "node" && view !== "map") reveal(s.id);

    // Auto-open panel on mobile if something was selected
    if (window.innerWidth <= 860 && s) {
      panel.classList.add("open");
    }
  }

  function reveal(id) {
    var el = world.querySelector('.card[data-id="' + id + '"]') || world.querySelector('.rnode[data-i="' + id + '"]'); if (!el) return;
    var vr = viewport.getBoundingClientRect(), er = el.getBoundingClientRect();
    var inside = er.left >= vr.left + 20 && er.right <= vr.right - 20 && er.top >= vr.top + 20 && er.bottom <= vr.bottom - 20;
    if (inside) return;
    tf.x += (vr.left + vr.width / 2) - (er.left + er.width / 2);
    tf.y += (vr.top + vr.height / 2) - (er.top + er.height / 2);
    applyTf();
  }

  function setHash(v) { try { history.replaceState(null, "", "#" + v); } catch (e) { } }

  function setView(v) {
    view = v; toolSlug = null; selected = null;
    document.querySelectorAll("#tabs button").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-view") === (v === "tool" ? "map" : v));
    });

    $("overviewView").hidden = (v !== "overview");
    $("simulatorView").hidden = (v !== "simulator");
    $("stage").hidden = (v === "overview" || v === "simulator");
    crumb.hidden = true;

    if (v === "overview") {
      // Clean view
    } else if (v === "simulator") {
      renderSimulator();
    } else if (v === "map") {
      renderMap();
      panelIntro();
    } else if (v === "canvas") {
      renderRaw(D.brain, { scale: 1, tool: "brain" });
      panelIntro();
    }
    if (v !== "map" && v !== "tool") endTour();
  }

  function openTool(slug) {
    view = "tool"; toolSlug = slug; selected = null;
    var tObj = D.tools[slug];
    clear(crumb); crumb.hidden = false;
    crumb.appendChild(h("button", { type: "button", text: lang === "it" ? "← Mappa di Architettura" : (lang === "pt" ? "← Mapa de Arquitetura" : "← Architecture map"), onclick: function () { setView("map"); select({ type: "tool", id: slug }); } }));
    crumb.appendChild(h("span", { text: toolText(tObj).title }));
    crumb.appendChild(h("span", { class: "muted", text: lang === "it" ? "Clicca su un nodo per vedere il codice" : (lang === "pt" ? "Clique em um nó para ver código" : "Click a node to read its code") }));
    renderRaw(tObj.graph, { scale: 1.15, tool: slug });
    toolDetail(slug); setHash("tool=" + slug);
  }

  document.querySelectorAll("#tabs button").forEach(function (b) {
    b.onclick = function () { setView(b.getAttribute("data-view")); };
  });

  $("btnExploreMap").onclick = function () { setView("map"); };
  $("btnTrySimulator").onclick = function () { setView("simulator"); };

  // Language switcher events
  $("langPt").onclick = function () {
    lang = "pt"; localStorage.setItem("nina_lang", "pt"); applyLanguage();
  };
  $("langEn").onclick = function () {
    lang = "en"; localStorage.setItem("nina_lang", "en"); applyLanguage();
  };
  if ($("langIt")) {
    $("langIt").onclick = function () {
      lang = "it"; localStorage.setItem("nina_lang", "it"); applyLanguage();
    };
  }

  // Theme switch
  $("themeBtn").onclick = function () {
    var root = document.documentElement, cur = root.getAttribute("data-theme");
    var dark = cur ? cur === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "light" : "dark");
  };

  // Mobile details toggle
  $("panelToggle").onclick = function () {
    panel.classList.toggle("open");
  };

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (tourActive) { endTour(); return; }
      selected = null;
      if (view === "tool") toolDetail(toolSlug); else panelIntro();
      paintSelection(); paintRaw();
      panel.classList.remove("open");
    }
  });

  viewport.addEventListener("click", function (e) {
    if (!e.target.closest(".card, .rnode") && selected && view === "map") {
      selected = null; panelIntro(); paintSelection();
    }
  });

  /* ---------- BOOTSTRAP ---------- */
  applyLanguage();
  setView("overview");

  var m = /^#(card|tool|view)=(.+)$/.exec(location.hash || "");
  if (m) {
    if (m[1] === "card" && cardIndex[m[2]]) { setView("map"); select({ type: "card", id: m[2] }); }
    else if (m[1] === "tool" && D.tools[m[2]]) { setView("map"); select({ type: "tool", id: m[2] }); }
    else if (m[1] === "view") { setView(m[2]); }
  }
})();
