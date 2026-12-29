/* CATOLÉ CRED — configurações editáveis */
const SITE_CONFIG = {
  whatsappNumber: "5583999572402", // Andy: 83 99957-2402 (formato internacional, somente números)
  defaultMessage: "Olá! Acessei o site da Catolé Cred e gostaria de obter mais informações."
};

function whatsappUrl(message = SITE_CONFIG.defaultMessage) {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
document.querySelectorAll("[data-whatsapp]").forEach(link => {
  link.href = whatsappUrl();
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });
  mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

// Navegação ativa por Intersection Observer, respeitando o cabeçalho fixo.
const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
const observedSections = navLinks.map(link => document.querySelector(link.getAttribute("href"))).filter(Boolean);
if ("IntersectionObserver" in window && observedSections.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-28% 0px -62% 0px", threshold: 0 });
  observedSections.forEach(section => sectionObserver.observe(section));
}

// Revelação suave ao rolar; fallback mostra o conteúdo sem animação.
const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("visible"); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));
} else revealItems.forEach(item => item.classList.add("visible"));

// Máscaras de CPF e celular: os dados são usados apenas para montar a mensagem do WhatsApp.
const cpfInput = document.querySelector("#cpf");
if (cpfInput) cpfInput.addEventListener("input", () => {
  let v = cpfInput.value.replace(/\D/g, "").slice(0, 11);
  v = v.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  cpfInput.value = v;
});
const phoneInput = document.querySelector("#telefone");
if (phoneInput) phoneInput.addEventListener("input", () => {
  let v = phoneInput.value.replace(/\D/g, "").slice(0, 11);
  if (v.length > 10) v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, "($1) $2-$3");
  else if (v.length > 6) v = v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, "($1) $2-$3");
  else if (v.length > 2) v = v.replace(/^(\d{2})(\d+)/, "($1) $2");
  phoneInput.value = v;
});

const summaries = {
  "INSS": "Consignado para beneficiários elegíveis do INSS, sujeito à margem disponível, análise e regras da instituição.",
  "CLT": "Crédito consignado para trabalhadores elegíveis com carteira assinada, conforme as regras do Crédito do Trabalhador.",
  "FGTS": "Antecipação de valores futuros do saque-aniversário, sujeita à elegibilidade, saldo e regras vigentes.",
  "Consórcio": "Planejamento para aquisição de bens ou serviços por meio de grupo, com contemplação por sorteio ou lance.",
  "Portabilidade": "Consulta sobre transferência do contrato atual para outra instituição financeira.",
  "Refinanciamento": "Consulta sobre reorganização ou substituição do contrato atual junto à instituição financeira."
};
const modalitySelect = document.querySelector("#modalidade");
const modalitySummary = document.querySelector("#modality-summary");
if (modalitySelect && modalitySummary) modalitySelect.addEventListener("change", () => {
  modalitySummary.textContent = summaries[modalitySelect.value] || "Selecione uma modalidade para visualizar uma breve explicação.";
});

const form = document.querySelector("#simulation-form");
if (form) form.addEventListener("submit", event => {
  event.preventDefault();
  const feedback = document.querySelector("#form-feedback");
  const name = document.querySelector("#nome").value.trim();
  const cpf = document.querySelector("#cpf").value.replace(/\D/g, "");
  const phone = document.querySelector("#telefone").value.replace(/\D/g, "");
  const modality = modalitySelect ? modalitySelect.value : "";
  const consent = document.querySelector("#consentimento").checked;

  if (!modality || !name || cpf.length !== 11 || (phone.length !== 10 && phone.length !== 11) || !consent) {
    feedback.textContent = "Confira a modalidade, o nome, o CPF com 11 dígitos, o celular e a autorização para continuar.";
    feedback.style.color = "#b42318";
    return;
  }

  const cpfFormatted = cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  const message = [
    "Olá! Gostaria de realizar uma simulação pela Catolé Cred.",
    "",
    `Nome: ${name}`,
    `CPF: ${cpfFormatted}`,
    `Celular: ${document.querySelector("#telefone").value.trim()}`,
    `Modalidade: ${modality}`
  ].join("\n");

  // Abre o WhatsApp com a mensagem preenchida. O cliente confirma o envio no aplicativo.
  feedback.textContent = "O WhatsApp será aberto com sua solicitação preenchida. Confira os dados e toque em Enviar.";
  feedback.style.color = "#11813b";
  window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
});

document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

// Abas de consórcio e demais componentes com data-tab.
document.querySelectorAll("[data-tab]").forEach(button => button.addEventListener("click", () => {
  const group = button.closest("[data-tab-group]");
  if (!group) return;
  group.querySelectorAll("[data-tab]").forEach(tab => tab.setAttribute("aria-selected", String(tab === button)));
  group.querySelectorAll(".tab-panel").forEach(panel => panel.classList.toggle("active", panel.id === button.dataset.tab));
}));





