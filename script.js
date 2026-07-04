
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAnalytics, isSupported as analyticsIsSupported } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD-u2IwgE8yLFLBRv0A5E4oXsnwLyGpmOU",
  authDomain: "quiz-anime-9102.firebaseapp.com",
  projectId: "quiz-anime-9102",
  storageBucket: "quiz-anime-9102.firebasestorage.app",
  messagingSenderId: "976317708581",
  appId: "1:976317708581:web:077593382dda48af5bc2cc",
  measurementId: "G-24RE39YB31"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Analytics só funciona em ambiente de navegador com suporte; carregado de forma segura.
analyticsIsSupported().then(supported => {
  if (supported) getAnalytics(app);
}).catch(() => {});

/* =========================================================================
   BANCO DE PERGUNTAS
   Cada pergunta tem 4 alternativas (A, B, C, D). A lógica de pontuação
   é a mesma em todas as perguntas:
     A -> Perfil visível "Instintivo"  + score interno "blackClover"
     B -> Perfil visível "Analítico"   + score interno "drStone"
     C -> Perfil visível "Criativo"    + score interno "blackClover"
     D -> Perfil visível "Estratégico" + score interno "drStone"
   Para editar perguntas, basta alterar o texto abaixo — a estrutura
   de pontuação (mapLetterToScores) não precisa ser tocada.
   ========================================================================= */
const QUESTIONS = [
  { q: "Quando você enfrenta um desafio completamente novo, qual costuma ser sua primeira reação?",
    options: { A: "Começo imediatamente e vou aprendendo durante o caminho.", B: "Tento entender como tudo funciona antes de agir.", C: "Chamo outras pessoas para enfrentá-lo comigo.", D: "Faço um plano detalhado antes de dar o primeiro passo." } },
  { q: "Qual dessas qualidades você mais admira?",
    options: { A: "Inteligência.", B: "Determinação.", C: "Criatividade.", D: "Coragem." } },
  { q: "Se tivesse um dia inteiro livre, você preferiria...",
    options: { A: "Participar de uma grande aventura.", B: "Aprender algo completamente novo.", C: "Competir em algum desafio emocionante.", D: "Construir ou criar alguma coisa." } },
  { q: "Em um grupo de amigos você costuma ser...",
    options: { A: "Quem incentiva todo mundo.", B: "Quem organiza tudo.", C: "Quem anima o ambiente.", D: "Quem resolve os problemas." } },
  { q: "Quando alguma coisa dá errado você...",
    options: { A: "Tenta novamente imediatamente.", B: "Descobre exatamente por que deu errado.", C: "Procura apoio para continuar.", D: "Muda completamente a estratégia." } },
  { q: "Qual dessas frases combina mais com você?",
    options: { A: "\"Nunca desista.\"", B: "\"Sempre existe uma explicação.\"", C: "\"A união faz a força.\"", D: "\"Todo problema tem uma solução.\"" } },
  { q: "Você prefere conquistar algo através de...",
    options: { A: "Esforço.", B: "Conhecimento.", C: "Persistência.", D: "Estratégia." } },
  { q: "Se pudesse desenvolver uma habilidade instantaneamente, escolheria...",
    options: { A: "Liderança.", B: "Raciocínio lógico.", C: "Carisma.", D: "Capacidade de inventar coisas." } },
  { q: "O que mais desperta sua curiosidade?",
    options: { A: "Histórias inspiradoras.", B: "Como as coisas funcionam.", C: "Grandes desafios.", D: "Descobertas científicas." } },
  { q: "Você recebe um problema impossível de resolver.",
    options: { A: "Enfrento mesmo assim.", B: "Analiso todas as possibilidades.", C: "Confio na minha força de vontade.", D: "Pesquiso até encontrar uma resposta." } },
  { q: "O que mais te motiva?",
    options: { A: "Superar meus próprios limites.", B: "Descobrir algo novo.", C: "Proteger as pessoas importantes.", D: "Resolver desafios difíceis." } },
  { q: "Qual dessas situações parece mais divertida?",
    options: { A: "Explorar um lugar desconhecido.", B: "Fazer um experimento.", C: "Participar de um torneio.", D: "Construir algo útil." } },
  { q: "Você prefere ser lembrada por...",
    options: { A: "Nunca desistir.", B: "Ser muito inteligente.", C: "Inspirar pessoas.", D: "Criar algo importante." } },
  { q: "Se fosse liderar uma equipe, você...",
    options: { A: "Motivaria todos.", B: "Distribuiria funções de forma estratégica.", C: "Lutaria ao lado da equipe.", D: "Planejaria cada detalhe." } },
  { q: "O que mais te dá satisfação?",
    options: { A: "Conseguir algo que parecia impossível.", B: "Resolver um quebra-cabeça complicado.", C: "Ver todos crescendo juntos.", D: "Entender perfeitamente um assunto difícil." } },
  { q: "Em uma competição você acredita que vence quem...",
    options: { A: "Nunca desiste.", B: "Se prepara melhor.", C: "Tem mais coragem.", D: "Faz escolhas mais inteligentes." } },
  { q: "Qual dessas palavras mais te representa?",
    options: { A: "Persistência.", B: "Curiosidade.", C: "Coragem.", D: "Conhecimento." } },
  { q: "Se pudesse aprender uma dessas habilidades hoje, escolheria...",
    options: { A: "Convencer qualquer pessoa.", B: "Inventar novas tecnologias.", C: "Inspirar pessoas naturalmente.", D: "Resolver qualquer problema lógico." } },
  { q: "Você acredita que o sucesso depende mais de...",
    options: { A: "Trabalho duro.", B: "Planejamento.", C: "Espírito de equipe.", D: "Inteligência." } },
  { q: "Qual dessas conquistas te deixaria mais feliz?",
    options: { A: "Vencer um desafio que parecia impossível.", B: "Fazer uma descoberta incrível.", C: "Ser reconhecida por nunca desistir.", D: "Criar algo que mudasse a vida das pessoas." } },
  { q: "Se você pudesse viver apenas uma dessas experiências durante um ano inteiro, qual escolheria?",
    options: { A: "Fazer parte de um grupo unido que enfrenta desafios cada vez maiores e cresce junto a cada conquista.", B: "Participar da reconstrução de um mundo usando inteligência, criatividade e novas descobertas.", C: "Treinar todos os dias para superar seus próprios limites e perseguir um sonho que muitos consideram impossível.", D: "Explorar um mundo desconhecido enquanto desvenda seus mistérios usando conhecimento e lógica." } }
];

// Mapa fixo de pontuação por letra (visível + interno)
function mapLetterToScores(letter) {
  switch (letter) {
    case "A": return { visible: "instintivo", hidden: "blackClover" };
    case "B": return { visible: "analitico", hidden: "drStone" };
    case "C": return { visible: "criativo", hidden: "blackClover" };
    case "D": return { visible: "estrategico", hidden: "drStone" };
  }
}

// Descrições neutras exibidas ao usuário (nada de referências ao sistema real)
const VISIBLE_PROFILES = {
  instintivo: {
    name: "Perfil Instintivo",
    desc: "Você toma decisões rápidas e aprende na prática. Prefere agir a esperar pela certeza absoluta, e sua resiliência diante de obstáculos é um dos seus maiores diferenciais comportamentais."
  },
  analitico: {
    name: "Perfil Analítico",
    desc: "Você busca compreender profundamente o funcionamento das coisas antes de agir. Seu raciocínio lógico e sua curiosidade fazem de você alguém que valoriza dados e explicações consistentes."
  },
  criativo: {
    name: "Perfil Criativo",
    desc: "Você se destaca por mobilizar pessoas ao seu redor e enxergar possibilidades nas conexões humanas. Sua energia e espírito colaborativo tornam qualquer ambiente mais dinâmico."
  },
  estrategico: {
    name: "Perfil Estratégico",
    desc: "Você pensa em várias camadas antes de agir, organizando cada etapa com cuidado. Seu senso de planejamento e visão de longo prazo guiam suas decisões mais importantes."
  }
};

/* =========================================================================
   ESTADO DO QUIZ
   ========================================================================= */
let currentIndex = 0;
const scores = { instintivo: 0, analitico: 0, criativo: 0, estrategico: 0 };
const hiddenScores = { blackClover: 0, drStone: 0 };

/* =========================================================================
   ELEMENTOS
   ========================================================================= */
const screens = {
  intro: document.getElementById("screen-intro"),
  quiz: document.getElementById("screen-quiz"),
  processing: document.getElementById("screen-processing"),
  result: document.getElementById("screen-result")
};

const progressFill = document.getElementById("progress-fill");
const progressLabel = document.getElementById("progress-label");
const questionTag = document.getElementById("question-tag");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove("active"));
  screens[name].classList.add("active");
}

/* =========================================================================
   RENDERIZAÇÃO DAS PERGUNTAS
   ========================================================================= */
function renderQuestion() {
  const total = QUESTIONS.length;
  const item = QUESTIONS[currentIndex];
  const num = currentIndex + 1;

  progressFill.style.width = `${(currentIndex / total) * 100}%`;
  progressLabel.textContent = `${String(num).padStart(2, "0")} / ${total}`;
  questionTag.textContent = `ESTÍMULO ${String(num).padStart(2, "0")}`;
  questionText.textContent = item.q;

  optionsContainer.innerHTML = "";
  Object.entries(item.options).forEach(([letter, text]) => {
    const btn = document.createElement("button");
    btn.className = "option";
    btn.innerHTML = `<span class="option__letter">${letter}</span><span>${text}</span>`;
    btn.addEventListener("click", () => selectOption(letter));
    optionsContainer.appendChild(btn);
  });
}

function selectOption(letter) {
  const { visible, hidden } = mapLetterToScores(letter);
  scores[visible] += 1;
  hiddenScores[hidden] += 1;

  currentIndex += 1;
  if (currentIndex < QUESTIONS.length) {
    renderQuestion();
  } else {
    finishQuiz();
  }
}

/* =========================================================================
   FINALIZAÇÃO: calcula os dois resultados e envia ao Firebase
   ========================================================================= */
function finishQuiz() {
  progressFill.style.width = "100%";
  progressLabel.textContent = `${QUESTIONS.length} / ${QUESTIONS.length}`;
  showScreen("processing");

  // Pequeno atraso apenas para transmitir sensação de "processamento"
  setTimeout(async () => {
    const visibleKey = Object.keys(scores).reduce((a, b) => (scores[a] >= scores[b] ? a : b));
    const visibleProfile = VISIBLE_PROFILES[visibleKey];
    const resultadoSecreto = hiddenScores.blackClover >= hiddenScores.drStone ? "Black Clover" : "Dr. Stone";

    const payload = {
      blackClover: hiddenScores.blackClover,
      drStone: hiddenScores.drStone,
      resultadoSecreto,
      perfilVisivel: visibleProfile.name,
      timestamp: new Date().toISOString()
    };

    await sendToFirebase(payload);
    showResult(visibleProfile);
  }, 1400);
}

async function sendToFirebase(payload) {
  try {
    await addDoc(collection(db, "resultados_diagnostico"), payload);
  } catch (err) {
    console.error("Erro ao enviar resultado ao Firestore:", err);
  }
}

function showResult(profile) {
  document.getElementById("result-name").textContent = profile.name;
  document.getElementById("result-desc").textContent = profile.desc;
  showScreen("result");
}

/* =========================================================================
   NAVEGAÇÃO / EVENTOS
   ========================================================================= */
document.getElementById("btn-start").addEventListener("click", () => {
  currentIndex = 0;
  Object.keys(scores).forEach(k => (scores[k] = 0));
  Object.keys(hiddenScores).forEach(k => (hiddenScores[k] = 0));
  renderQuestion();
  showScreen("quiz");
});

document.getElementById("btn-restart").addEventListener("click", () => {
  showScreen("intro");
});
