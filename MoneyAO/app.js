/**
 * MoneyAO - Motor Principal de Aplicação (Lógica de Apresentação e Fluxos)
 * Desenvolvido para gerir a interação visual e operações do utilizador em tempo real.
 */

// Listagem de Planos Disponíveis (idêntica ao backend React)
const PLANS_REGISTRY = [
  { id: "AO1", name: "AO1", aporte: 8000, dailyReturn: 600, monthlyReturn: 18000, oneHundredDaysReturn: 60000, annualReturn: 219000 },
  { id: "AO2", name: "AO2", aporte: 20000, dailyReturn: 2000, monthlyReturn: 60000, oneHundredDaysReturn: 200000, annualReturn: 730000 },
  { id: "AO3", name: "AO3", aporte: 55000, dailyReturn: 4300, monthlyReturn: 129000, oneHundredDaysReturn: 430000, annualReturn: 1569500 },
  { id: "AO4", name: "AO4", aporte: 150000, dailyReturn: 11000, monthlyReturn: 330000, oneHundredDaysReturn: 1100000, annualReturn: 4015000 },
  { id: "AO5", name: "AO5", aporte: 300000, dailyReturn: 24000, monthlyReturn: 720000, oneHundredDaysReturn: 2400000, annualReturn: 8760000 },
  { id: "AO6", name: "AO6", aporte: 500000, dailyReturn: 50000, monthlyReturn: 1500000, oneHundredDaysReturn: 5000000, annualReturn: 18250000 },
  { id: "AO7", name: "AO7", aporte: 1000000, dailyReturn: 100000, monthlyReturn: 3000000, oneHundredDaysReturn: 10000000, annualReturn: 36500000 }
];

// Dados dos Bancos (Sem Unitel Money ou PayPay, apenas bancos legítimos em Angola)
const BANK_DETAILS = {
  'BAI': { titular: "ANTÓNIO ARMANDO FERNANDO FRANCISCO", iban: "AO06004000003318817710129" },
  'Standard Bank': { titular: "LUIS CALEMBELA", iban: "AO06006001460100381484013" },
  'BFA': { titular: "LUIS CALEMBELA", iban: "AO06000600003345197230118" },
  'BIC': { titular: "LUIS CALEMBELA", iban: "AO06000500002625994110119" }
};

// Estado Local Temporário da Sessão do Cliente
let currentUser = null;
let activeTab = "dashboard";
let selectedAuthTab = "login";

// Inicializador da Aplicação
window.addEventListener("DOMContentLoaded", () => {
  // Verificar sessão ativa
  currentUser = window.auth.getCurrentUser();
  
  if (currentUser) {
    showMainApp();
  } else {
    showAuthScreen();
  }
  
  // Atualizar Lucide Icons iniciais
  if (window.lucide) {
    window.lucide.createIcons();
  }
});

// ================= VISTAS DE AUTENTICAÇÃO =================

function showAuthScreen() {
  document.getElementById("app-header").classList.add("hidden");
  document.getElementById("app-navigation").classList.add("hidden");
  document.getElementById("view-auth").classList.remove("hidden");
  
  // Ocultar todas as outras seções
  hideAllTabs();
}

function switchAuthTab(tab) {
  selectedAuthTab = tab;
  
  const loginBtn = document.getElementById("tab-login-btn");
  const signupBtn = document.getElementById("tab-signup-btn");
  const formLogin = document.getElementById("form-login");
  const formSignup = document.getElementById("form-signup");
  const alertBox = document.getElementById("auth-alert");
  
  alertBox.classList.add("hidden");
  
  if (tab === "login") {
    loginBtn.classList.add("bg-slate-800", "text-white");
    loginBtn.classList.remove("text-slate-400");
    signupBtn.classList.remove("bg-slate-800", "text-white");
    signupBtn.classList.add("text-slate-400");
    
    formLogin.classList.remove("hidden");
    formSignup.classList.add("hidden");
  } else {
    signupBtn.classList.add("bg-slate-800", "text-white");
    signupBtn.classList.remove("text-slate-400");
    loginBtn.classList.remove("bg-slate-800", "text-white");
    loginBtn.classList.add("text-slate-400");
    
    formSignup.classList.remove("hidden");
    formLogin.classList.add("hidden");
  }
}

function handleAuthSubmit(event, mode) {
  event.preventDefault();
  const alertBox = document.getElementById("auth-alert");
  alertBox.classList.add("hidden");
  
  let result;
  
  if (mode === "login") {
    const phone = document.getElementById("login-phone").value;
    const pass = document.getElementById("login-password").value;
    result = window.auth.login(phone, pass);
  } else {
    const name = document.getElementById("signup-name").value;
    const phone = document.getElementById("signup-phone").value;
    const pass = document.getElementById("signup-password").value;
    const invite = document.getElementById("signup-invite").value;
    result = window.auth.register(name, phone, pass, invite);
  }
  
  if (result.success) {
    currentUser = result.user;
    showMainApp();
    // Limpar formulários
    document.getElementById("form-login").reset();
    document.getElementById("form-signup").reset();
  } else {
    alertBox.className = "mb-4 p-3 rounded-xl text-xs font-medium border bg-rose-500/10 border-rose-500/20 text-rose-400";
    alertBox.textContent = result.message;
    alertBox.classList.remove("hidden");
  }
}

function handleLogout() {
  window.auth.logout();
  currentUser = null;
  showAuthScreen();
}

// ================= FLUXO PRINCIPAL DA APLICAÇÃO =================

function showMainApp() {
  document.getElementById("view-auth").classList.add("hidden");
  document.getElementById("app-header").classList.remove("hidden");
  document.getElementById("app-navigation").classList.remove("hidden");
  
  // Atualizar botões rápidos de Administrador se a conta for 942691403
  const isAdm = currentUser.phone === "942691403";
  const headerYieldBtn = document.getElementById("header-admin-yield");
  const dashYieldBtn = document.getElementById("dash-admin-trigger-card");
  const navAdmin = document.getElementById("nav-admin");
  
  if (isAdm) {
    headerYieldBtn.classList.remove("hidden");
    headerYieldBtn.onclick = () => triggerYieldDistribution();
    
    dashYieldBtn.classList.remove("hidden");
    document.getElementById("dash-admin-yield-btn").onclick = () => triggerYieldDistribution();
    
    navAdmin.classList.remove("hidden");
  } else {
    headerYieldBtn.classList.add("hidden");
    dashYieldBtn.classList.add("hidden");
    navAdmin.classList.add("hidden");
  }
  
  // Mudar para o painel por padrão
  changeTab("dashboard");
}

function hideAllTabs() {
  const tabs = ["dashboard", "plans", "deposits", "withdrawals", "affiliates", "profile", "admin"];
  tabs.forEach(t => {
    const section = document.getElementById(`view-${t}`);
    if (section) section.classList.add("hidden");
    
    // Atualizar cor nos botões de navegação
    const navBtn = document.getElementById(`nav-${t}`);
    if (navBtn) {
      navBtn.className = "flex flex-col items-center gap-1 flex-1 py-1 text-slate-400 hover:text-white transition-all";
    }
  });
}

function changeTab(tab) {
  // Verificações de segurança para a rota administrativa
  if (tab === "admin" && currentUser.phone !== "942691403") {
    alert("Erro de Ingressão: Esta área é restrita apenas ao Administrador.");
    return;
  }
  
  hideAllTabs();
  activeTab = tab;
  
  // Mostrar seção atual
  document.getElementById(`view-${tab}`).classList.remove("hidden");
  
  // Ativar cor no botão selecionado
  const activeBtn = document.getElementById(`nav-${tab}`);
  if (activeBtn) {
    if (tab === "admin") {
      activeBtn.className = "flex flex-col items-center gap-1 flex-1 py-1 text-red-500 font-extrabold transition-all";
    } else {
      activeBtn.className = "flex flex-col items-center gap-1 flex-1 py-1 text-emerald-400 font-extrabold transition-all";
    }
  }
  
  // Atualizar dados do cabeçalho e renderizar a vista específica
  syncHeaderAndSession();
  renderTabContent(tab);
  
  // Recriar ícones
  if (window.lucide) {
    window.lucide.createIcons();
  }
  
  // Scroll para o topo
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function syncHeaderAndSession() {
  // Sincronizar dados do utilizador com a base de dados
  const users = window.database.getUsers();
  const freshUser = users.find(u => u.phone === currentUser.phone);
  if (freshUser) {
    currentUser = freshUser;
    localStorage.setItem("moneyao_logged_in_user", JSON.stringify(freshUser));
  }
  
  // Atualizar saldo do cabeçalho
  document.getElementById("header-user-balance").textContent = Number(currentUser.balance).toLocaleString("pt-PT") + ",00 Kz";
}

function renderTabContent(tab) {
  switch (tab) {
    case "dashboard":
      renderDashboard();
      break;
    case "plans":
      renderPlans();
      break;
    case "deposits":
      renderDeposits();
      break;
    case "withdrawals":
      renderWithdrawals();
      break;
    case "affiliates":
      renderAffiliates();
      break;
    case "profile":
      renderProfile();
      break;
    case "admin":
      renderAdmin();
      break;
  }
}

// ================= RENDERIZADORES DE TAB / PÁGINAS =================

// 1. DASHBOARD PANEL
function renderDashboard() {
  // Saldo
  document.getElementById("dash-balance").textContent = Number(currentUser.balance).toLocaleString("pt-PT") + ",00 Kz";
  
  // Planos ativos count
  const allActive = window.database.getActivePlans();
  const myActive = allActive.filter(p => p.phone === currentUser.phone && p.status === "active");
  document.getElementById("dash-active-plans-count").textContent = `${myActive.length} Planos Ativos`;
  
  // Ganhos Rede
  const allComms = window.database.getCommissions();
  const myComms = allComms.filter(c => c.phone === currentUser.phone);
  const totalCommsAmount = myComms.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  document.getElementById("dash-network-gains").textContent = totalCommsAmount.toLocaleString("pt-PT") + ",00 Kz";
  
  // Último rendimento creditado
  const allTxs = window.database.getTransactions();
  const myTxs = allTxs.filter(t => t.phone === currentUser.phone);
  const myYieldTxs = myTxs.filter(t => t.type === "daily_yield");
  const lastYield = myYieldTxs.length > 0 ? Number(myYieldTxs[0].amount) : 0;
  document.getElementById("dash-last-yield").textContent = lastYield.toLocaleString("pt-PT") + ",00 Kz";
  
  // Extrato de Transações
  const txContainer = document.getElementById("dash-transactions-container");
  if (myTxs.length === 0) {
    txContainer.innerHTML = '<div class="text-center py-6 text-xs text-slate-500">Sem transações registadas.</div>';
  } else {
    txContainer.innerHTML = myTxs.map(tx => {
      const isNegative = tx.amount < 0;
      const typeIcons = {
        'deposit': 'plus-circle',
        'withdrawal': 'arrow-up-right',
        'plan_purchase': 'shopping-bag',
        'daily_yield': 'trending-up',
        'referral_bonus': 'users',
        'gift_code': 'gift'
      };
      const colors = isNegative ? 'text-rose-400' : 'text-emerald-400';
      const icon = typeIcons[tx.type] || 'circle';
      const sign = isNegative ? '' : '+';
      const formattedDate = new Date(tx.createdAt).toLocaleDateString("pt-PT", { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      
      let badgeColor = "bg-slate-900 border-slate-800 text-slate-400";
      if (tx.status === "completed") badgeColor = "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
      if (tx.status === "pending") badgeColor = "bg-amber-500/10 border-amber-500/20 text-amber-400";
      if (tx.status === "failed") badgeColor = "bg-rose-500/10 border-rose-500/20 text-rose-400";

      return `
        <div class="p-3.5 rounded-xl bg-slate-950/40 border border-slate-900 flex items-center justify-between gap-3 text-xs">
          <div class="flex items-center gap-3">
            <div class="h-8 w-8 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
              <i data-lucide="${icon}" class="h-4 w-4"></i>
            </div>
            <div>
              <p class="font-bold text-white leading-snug">${tx.details}</p>
              <span class="text-[9px] text-slate-500 font-semibold font-mono">${formattedDate}</span>
            </div>
          </div>
          <div class="text-right">
            <span class="font-bold font-mono ${colors}">${sign}${tx.amount.toLocaleString("pt-PT")} Kz</span>
            <span class="block text-[8px] font-bold border px-1.5 py-0.5 rounded ${badgeColor} w-max ml-auto mt-1">${tx.status.toUpperCase()}</span>
          </div>
        </div>
      `;
    }).join("");
  }
}

// 2. INVESTMENT PLANS
function renderPlans() {
  const container = document.getElementById("plans-grid-container");
  const allActive = window.database.getActivePlans();
  
  container.innerHTML = PLANS_REGISTRY.map(plan => {
    const myActiveCount = allActive.filter(p => p.phone === currentUser.phone && p.planId === plan.id && p.status === "active").length;
    const isLimitReached = myActiveCount >= 5;
    const canAfford = currentUser.balance >= plan.aporte;
    
    let btnText = `Comprar Plano (${plan.aporte.toLocaleString()} Kz)`;
    let btnClass = "bg-emerald-500 hover:bg-emerald-600 text-slate-950";
    if (isLimitReached) {
      btnText = "Limite de 5 Ativos Atingido";
      btnClass = "bg-slate-800 text-slate-500 border border-slate-700/60 cursor-not-allowed";
    } else if (!canAfford) {
      btnText = `Saldo Insuficiente`;
      btnClass = "bg-slate-900 text-slate-500 border border-slate-800 cursor-not-allowed";
    }
    
    return `
      <div class="rounded-2xl bg-slate-900/40 border ${isLimitReached ? 'border-slate-800/40 opacity-70' : 'border-slate-800 hover:border-emerald-500/40'} p-6 flex flex-col justify-between relative overflow-hidden transition-all">
        <div class="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none"></div>
        <div>
          <div class="flex justify-between items-center mb-4">
            <span class="text-lg font-black text-white tracking-tight">${plan.name}</span>
            <span class="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold">
              ~${(plan.dailyReturn / plan.aporte * 100).toFixed(1)}% / dia
            </span>
          </div>

          <div class="space-y-2 mb-6 text-xs">
            <div class="flex justify-between items-center py-1.5 border-b border-slate-800/40">
              <span class="text-slate-400">Aporte (Investimento):</span>
              <strong class="text-white font-mono">${plan.aporte.toLocaleString()} Kz</strong>
            </div>
            <div class="flex justify-between items-center py-1.5 border-b border-slate-800/40">
              <span class="text-slate-400">Rendimento Diário:</span>
              <strong class="text-emerald-400 font-mono">+${plan.dailyReturn.toLocaleString()} Kz</strong>
            </div>
            <div class="flex justify-between items-center py-1.5 border-b border-slate-800/40">
              <span class="text-slate-400">Retorno Mensal (30 dias):</span>
              <strong class="text-white font-mono">${plan.monthlyReturn.toLocaleString()} Kz</strong>
            </div>
            <div class="flex justify-between items-center py-1.5 border-b border-slate-800/40">
              <span class="text-slate-400">Retorno 100 Dias:</span>
              <strong class="text-white font-mono">${plan.oneHundredDaysReturn.toLocaleString()} Kz</strong>
            </div>
            <div class="flex justify-between items-center py-1.5">
              <span class="text-slate-400">Retorno Anual (365 d):</span>
              <strong class="text-white font-bold font-mono">${plan.annualReturn.toLocaleString()} Kz</strong>
            </div>
          </div>
        </div>

        <button onclick="purchasePlan('${plan.id}')" ${isLimitReached || !canAfford ? 'disabled' : ''} class="w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all active:scale-95 ${btnClass}">
          ${btnText}
        </button>
      </div>
    `;
  }).join("");
}

function purchasePlan(planId) {
  const plan = PLANS_REGISTRY.find(p => p.id === planId);
  if (!plan) return;
  
  const allActive = window.database.getActivePlans();
  const myActiveCount = allActive.filter(p => p.phone === currentUser.phone && p.planId === planId && p.status === "active").length;
  
  if (myActiveCount >= 5) {
    alert("Limite de planos da mesma categoria atingido! Pode ter no máximo 5 planos idênticos ativos.");
    return;
  }
  
  if (currentUser.balance < plan.aporte) {
    alert("Saldo insuficiente para adquirir este plano de investimento.");
    return;
  }
  
  // Confirmar compra
  if (confirm(`Deseja ativar o plano de investimento ${plan.name} por ${plan.aporte.toLocaleString()} Kz? O plano iniciará a render ${plan.dailyReturn.toLocaleString()} Kz diários imediatamente.`)) {
    // Deduzir saldo
    const users = window.database.getUsers();
    const myIdx = users.findIndex(u => u.phone === currentUser.phone);
    users[myIdx].balance -= plan.aporte;
    window.database.saveUsers(users);
    
    // Adicionar plano ativo
    const newActive = {
      id: "ACT-" + Math.floor(100000 + Math.random() * 900000),
      phone: currentUser.phone,
      planId: plan.id,
      name: plan.name,
      aporte: plan.aporte,
      dailyReturn: plan.dailyReturn,
      accumulated: 0,
      daysActive: 0,
      status: "active",
      createdAt: new Date().toISOString()
    };
    
    allActive.push(newActive);
    window.database.saveActivePlans(allActive);
    
    // Gravar Transação
    const allTxs = window.database.getTransactions();
    allTxs.unshift({
      id: "TX-" + Math.floor(100000 + Math.random() * 900000),
      phone: currentUser.phone,
      type: "plan_purchase",
      amount: -plan.aporte,
      status: "completed",
      details: `Ativação de Plano de Investimento ${plan.name}`,
      createdAt: new Date().toISOString()
    });
    window.database.saveTransactions(allTxs);
    
    // Mostrar feedback de sucesso
    const alertBox = document.getElementById("plans-purchase-alert");
    alertBox.className = "p-4 rounded-xl text-sm font-medium border bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
    alertBox.textContent = `Plano ${plan.name} ativado com sucesso! Bons rendimentos!`;
    alertBox.classList.remove("hidden");
    
    // Sincronizar dados e atualizar
    syncHeaderAndSession();
    renderPlans();
    
    setTimeout(() => {
      alertBox.classList.add("hidden");
    }, 4000);
  }
}

// 3. DEPOSITS PAGE
function renderDeposits() {
  updateBankDetails();
}

function updateBankDetails() {
  const selectedBank = document.getElementById("deposit-bank-select").value;
  const bank = BANK_DETAILS[selectedBank];
  
  if (bank) {
    document.getElementById("deposit-bank-holder").textContent = bank.titular;
    document.getElementById("deposit-bank-iban").textContent = bank.iban;
  }
}

function copyIbanText() {
  const iban = document.getElementById("deposit-bank-iban").textContent;
  navigator.clipboard.writeText(iban).then(() => {
    alert("Código IBAN copiado para a área de transferência com sucesso!");
  });
}

let loadedReceiptBase64 = null;
function updateProofFileName(input) {
  const file = input.files[0];
  const label = document.getElementById("deposit-file-label");
  if (file) {
    label.textContent = `Selecionado: ${file.name} (${Math.round(file.size / 1024)} KB)`;
    label.classList.add("text-emerald-400", "font-semibold");
    
    // Converter arquivo para data URL local para exibição no painel de auditoria do admin
    const reader = new FileReader();
    reader.onload = function(e) {
      loadedReceiptBase64 = e.target.result;
    };
    reader.readAsDataURL(file);
  } else {
    label.textContent = "Arraste ou clique para selecionar imagem do comprovativo";
    label.classList.remove("text-emerald-400", "font-semibold");
    loadedReceiptBase64 = null;
  }
}

function handleDepositSubmit(event) {
  event.preventDefault();
  const alertBox = document.getElementById("deposits-alert");
  alertBox.classList.add("hidden");
  
  const bank = document.getElementById("deposit-bank-select").value;
  const amount = Number(document.getElementById("deposit-amount").value);
  const ref = document.getElementById("deposit-reference").value;
  const fileInput = document.getElementById("deposit-proof-file");
  
  if (amount < 8000) {
    alert("O montante mínimo de depósito é de 8.000 Kz.");
    return;
  }
  
  if (!ref || ref.trim() === "") {
    alert("Por favor, preencha o ID da Transação / Referência de envio.");
    return;
  }
  
  // Comprovativo simulado
  const receiptName = fileInput.files[0] ? fileInput.files[0].name : "comprovativo_eletronico.png";
  const receiptUrl = loadedReceiptBase64 || "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=300";
  
  const allDeposits = window.database.getDeposits();
  
  // Validar duplicidade de referência
  const exists = allDeposits.some(d => d.txId === ref.trim());
  if (exists) {
    alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-rose-500/10 border-rose-500/20 text-rose-400 mb-4";
    alertBox.textContent = "Erro: Este ID de transação/comprovativo já foi submetido anteriormente.";
    alertBox.classList.remove("hidden");
    return;
  }
  
  // Criar depósito pendente
  const newDeposit = {
    id: "DEP-" + Math.floor(100000 + Math.random() * 900000),
    phone: currentUser.phone,
    userName: currentUser.name,
    amount: amount,
    method: "bank",
    bankName: bank,
    txId: ref.trim(),
    receiptName: receiptName,
    receiptUrl: receiptUrl,
    status: "pending",
    createdAt: new Date().toISOString()
  };
  
  allDeposits.push(newDeposit);
  window.database.saveDeposits(allDeposits);
  
  // Adicionar transação pendente
  const allTxs = window.database.getTransactions();
  allTxs.unshift({
    id: "TX-" + Math.floor(100000 + Math.random() * 900000),
    phone: currentUser.phone,
    type: "deposit",
    amount: amount,
    status: "pending",
    details: `Depósito Pendente (Banco ${bank})`,
    createdAt: new Date().toISOString()
  });
  window.database.saveTransactions(allTxs);
  
  // Feedback
  alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 mb-4";
  alertBox.textContent = "Depósito submetido com sucesso! A nossa equipa de auditoria validará em breve.";
  alertBox.classList.remove("hidden");
  
  // Limpar form
  document.getElementById("form-deposit").reset();
  document.getElementById("deposit-file-label").textContent = "Arraste ou clique para selecionar imagem do comprovativo";
  document.getElementById("deposit-file-label").classList.remove("text-emerald-400", "font-semibold");
  loadedReceiptBase64 = null;
  
  setTimeout(() => {
    alertBox.classList.add("hidden");
  }, 4000);
}

// 4. WITHDRAWALS PAGE
function renderWithdrawals() {
  document.getElementById("withdraw-amount").placeholder = `Saldo disponível: ${currentUser.balance.toLocaleString()} Kz`;
}

function handleWithdrawalSubmit(event) {
  event.preventDefault();
  const alertBox = document.getElementById("withdraw-alert");
  alertBox.classList.add("hidden");
  
  const bank = document.getElementById("withdraw-bank").value;
  const holder = document.getElementById("withdraw-holder").value;
  const iban = document.getElementById("withdraw-iban").value;
  const amount = Number(document.getElementById("withdraw-amount").value);
  
  if (amount < 5000) {
    alert("O montante mínimo de levantamento é de 5.000 Kz.");
    return;
  }
  
  if (amount > currentUser.balance) {
    alert("Saldo insuficiente para efetuar este levantamento.");
    return;
  }
  
  if (!iban.toUpperCase().startsWith("AO06") || iban.length < 21) {
    alert("Código IBAN de Angola inválido. Deve iniciar com AO06 e conter pelo menos 21 caracteres.");
    return;
  }
  
  if (confirm(`Deseja solicitar o levantamento de ${amount.toLocaleString()} Kz para a conta de ${holder} (Banco ${bank})?`)) {
    // Reduzir saldo do utilizador imediatamente
    const users = window.database.getUsers();
    const myIdx = users.findIndex(u => u.phone === currentUser.phone);
    users[myIdx].balance -= amount;
    window.database.saveUsers(users);
    
    // Adicionar saque pendente
    const allWithdrawals = window.database.getWithdrawals();
    allWithdrawals.push({
      id: "WIT-" + Math.floor(100000 + Math.random() * 900000),
      phone: currentUser.phone,
      userName: currentUser.name,
      amount: amount,
      bankName: bank,
      accountHolder: holder,
      iban: iban.toUpperCase().trim(),
      status: "pending",
      createdAt: new Date().toISOString()
    });
    window.database.saveWithdrawals(allWithdrawals);
    
    // Registar Transação Pendente
    const allTxs = window.database.getTransactions();
    allTxs.unshift({
      id: "TX-" + Math.floor(100000 + Math.random() * 900000),
      phone: currentUser.phone,
      type: "withdrawal",
      amount: -amount,
      status: "pending",
      details: `Levantamento Pendente (${bank})`,
      createdAt: new Date().toISOString()
    });
    window.database.saveTransactions(allTxs);
    
    // Feedback
    alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 mb-4";
    alertBox.textContent = "Pedido de levantamento registado! Aguarde o processamento bancário padrão.";
    alertBox.classList.remove("hidden");
    
    // Limpar form e atualizar
    document.getElementById("form-withdrawal").reset();
    syncHeaderAndSession();
    renderWithdrawals();
    
    setTimeout(() => {
      alertBox.classList.add("hidden");
    }, 4000);
  }
}

// 5. AFFILIATES PAGE
function renderAffiliates() {
  document.getElementById("affiliate-code-text").textContent = currentUser.referralCode;
  
  // Link de convite com URL da aplicação dev ou padrão
  const appUrl = window.location.origin + window.location.pathname;
  const referralLink = `${appUrl}?ref=${currentUser.referralCode}`;
  document.getElementById("affiliate-link-text").textContent = referralLink;
  
  // Obter utilizadores e filtragem de indicações
  const users = window.database.getUsers();
  const directReferrals = users.filter(u => u.referredBy === currentUser.referralCode);
  
  // Total de recomendados diretos
  document.getElementById("aff-total-members").textContent = directReferrals.length;
  
  // Total de comissões acumuladas
  const allComms = window.database.getCommissions();
  const myComms = allComms.filter(c => c.phone === currentUser.phone);
  const totalComms = myComms.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  document.getElementById("aff-total-commissions").textContent = totalComms.toLocaleString("pt-PT") + ",00 Kz";
  
  // Renderizar tabela de indicados diretos
  const refListContainer = document.getElementById("aff-referrals-list");
  
  if (directReferrals.length === 0) {
    refListContainer.innerHTML = '<div class="text-center py-6 text-xs text-slate-500">Ainda não convidou nenhum amigo. Partilhe o seu link acima!</div>';
  } else {
    refListContainer.innerHTML = directReferrals.map(ref => {
      const formattedDate = new Date(ref.createdAt).toLocaleDateString("pt-PT", { day: '2-digit', month: '2-digit', year: 'numeric' });
      const activePlans = window.database.getActivePlans().filter(p => p.phone === ref.phone && p.status === "active");
      const hasInvestment = activePlans.length > 0 ? "text-emerald-400" : "text-slate-400";
      
      return `
        <div class="p-3 rounded-xl bg-slate-950/40 border border-slate-900 flex items-center justify-between text-xs">
          <div>
            <p class="font-bold text-white">${ref.name}</p>
            <span class="text-[9px] text-slate-500 font-semibold font-mono">${ref.phone} | Membro desde: ${formattedDate}</span>
          </div>
          <div class="text-right">
            <span class="text-[10px] font-bold ${hasInvestment}">${activePlans.length > 0 ? 'INVESTIDOR ATIVO' : 'SEM ATIVOS'}</span>
          </div>
        </div>
      `;
    }).join("");
  }
}

function copyAffCode() {
  const code = document.getElementById("affiliate-code-text").textContent;
  navigator.clipboard.writeText(code).then(() => {
    alert("Código de convite copiado para a área de transferência!");
  });
}

function copyAffLink() {
  const link = document.getElementById("affiliate-link-text").textContent;
  navigator.clipboard.writeText(link).then(() => {
    alert("Link de indicação completo copiado com sucesso!");
  });
}

// 6. PROFILE & Settings
function renderProfile() {
  document.getElementById("profile-user-name").textContent = currentUser.name;
  document.getElementById("profile-user-phone").textContent = "+244 " + currentUser.phone;
  document.getElementById("gift-input-code").value = "";
}

function claimGiftCode() {
  const codeInput = document.getElementById("gift-input-code").value.trim().toUpperCase();
  const alertBox = document.getElementById("gift-alert");
  alertBox.classList.add("hidden");
  
  if (!codeInput) {
    alert("Por favor, introduza o código de presente.");
    return;
  }
  
  const allGifts = window.database.getGiftCodes();
  const gift = allGifts.find(g => g.code === codeInput);
  
  if (!gift) {
    alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-rose-500/10 border-rose-500/20 text-rose-400 mb-2";
    alertBox.textContent = "O código promocional inserido é totalmente inválido.";
    alertBox.classList.remove("hidden");
    return;
  }
  
  if (gift.uses >= gift.maxUses) {
    alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-rose-500/10 border-rose-500/20 text-rose-400 mb-2";
    alertBox.textContent = "Este código promocional atingiu o limite máximo de resgates.";
    alertBox.classList.remove("hidden");
    return;
  }
  
  // Evitar resgates múltiplos pelo mesmo utilizador (usando as transações como histórico)
  const myTxs = window.database.getTransactions().filter(t => t.phone === currentUser.phone);
  const alreadyUsed = myTxs.some(t => t.type === "gift_code" && t.details.includes(gift.code));
  
  if (alreadyUsed) {
    alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-rose-500/10 border-rose-500/20 text-rose-400 mb-2";
    alertBox.textContent = "Erro: Já resgatou este código de bónus anteriormente.";
    alertBox.classList.remove("hidden");
    return;
  }
  
  // Resgatar com sucesso
  // Acrescentar saldo ao utilizador
  const users = window.database.getUsers();
  const myIdx = users.findIndex(u => u.phone === currentUser.phone);
  users[myIdx].balance += gift.amount;
  window.database.saveUsers(users);
  
  // Incrementar usos do Gift Code
  const giftIdx = allGifts.findIndex(g => g.id === gift.id);
  allGifts[giftIdx].uses += 1;
  window.database.saveGiftCodes(allGifts);
  
  // Registar Transação
  const allTxs = window.database.getTransactions();
  allTxs.unshift({
    id: "TX-" + Math.floor(100000 + Math.random() * 900000),
    phone: currentUser.phone,
    type: "gift_code",
    amount: gift.amount,
    status: "completed",
    details: `Bónus Especial Resgatado (Código: ${gift.code})`,
    createdAt: new Date().toISOString()
  });
  window.database.saveTransactions(allTxs);
  
  // Feedback
  alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-emerald-500/10 border-emerald-500/20 text-emerald-400 mb-2";
  alertBox.textContent = `Código resgatado com sucesso! Recebeu +${gift.amount.toLocaleString()} Kz de bónus!`;
  alertBox.classList.remove("hidden");
  
  document.getElementById("gift-input-code").value = "";
  syncHeaderAndSession();
  
  setTimeout(() => {
    alertBox.classList.add("hidden");
  }, 5000);
}

function downloadApk() {
  alert("Descarregando o ficheiro MoneyAO_Official.apk... Por favor, confirme o descarregamento nas notificações e ative 'Fontes Desconhecidas' para instalar o aplicativo no seu telemóvel Android em segurança.");
}

// ================= PAINEL DE AUDITORIA E ADMINISTRAÇÃO =================

function renderAdmin() {
  const users = window.database.getUsers();
  const deposits = window.database.getDeposits();
  const withdrawals = window.database.getWithdrawals();
  const activePlans = window.database.getActivePlans();
  const txs = window.database.getTransactions();
  
  // Atualizar Métricas
  document.getElementById("adm-metric-users").textContent = users.length;
  
  const totalApprovedDeposits = deposits.filter(d => d.status === "approved").reduce((acc, curr) => acc + curr.amount, 0);
  document.getElementById("adm-metric-deposits").textContent = totalApprovedDeposits.toLocaleString("pt-PT") + ",00 Kz";
  
  const totalApprovedWithdrawals = withdrawals.filter(w => w.status === "approved").reduce((acc, curr) => acc + curr.amount, 0);
  document.getElementById("adm-metric-withdrawals").textContent = totalApprovedWithdrawals.toLocaleString("pt-PT") + ",00 Kz";
  
  const totalYieldPaid = txs.filter(t => t.type === "daily_yield").reduce((acc, curr) => acc + curr.amount, 0);
  document.getElementById("adm-metric-yields").textContent = totalYieldPaid.toLocaleString("pt-PT") + ",00 Kz";
  
  // Renderizar Depósitos Pendentes
  const depPending = deposits.filter(d => d.status === "pending");
  const depListContainer = document.getElementById("adm-deposits-list");
  
  if (depPending.length === 0) {
    depListContainer.innerHTML = '<p class="text-center py-6 text-xs text-slate-500">Nenhum depósito pendente para auditar.</p>';
  } else {
    depListContainer.innerHTML = depPending.map(dep => `
      <div class="p-4 rounded-xl bg-slate-950/40 border border-slate-900 space-y-3 text-xs">
        <div class="flex justify-between items-start">
          <div>
            <p class="font-bold text-white">${dep.userName}</p>
            <span class="text-[10px] text-slate-500 font-mono">${dep.phone} | Ref: ${dep.txId}</span>
          </div>
          <span class="font-mono text-emerald-400 font-black text-sm">${dep.amount.toLocaleString("pt-PT")} Kz</span>
        </div>
        <div class="flex items-center gap-2 py-1.5 px-2.5 rounded bg-slate-950 border border-slate-900 text-[10px] text-slate-400">
          <i data-lucide="wallet" class="h-3.5 w-3.5"></i>
          <span>Banco Destino: <strong>${dep.bankName}</strong></span>
        </div>
        
        <!-- Document Link -->
        <a href="${dep.receiptUrl}" target="_blank" class="block text-[10px] text-emerald-400 hover:underline font-semibold">
          Visualizar Comprovativo de Transferência ↗
        </a>
        
        <!-- Controls -->
        <div class="flex gap-2 pt-2 border-t border-slate-900">
          <button onclick="auditDeposit('${dep.id}', 'approved')" class="flex-1 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 font-bold text-slate-950 text-[10px] uppercase">Aprovar</button>
          <button onclick="auditDeposit('${dep.id}', 'rejected')" class="flex-1 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/20 text-rose-400 font-bold border border-rose-500/20 text-[10px] uppercase">Rejeitar</button>
        </div>
      </div>
    `).join("");
  }
  
  // Renderizar Levantamentos Pendentes
  const witPending = withdrawals.filter(w => w.status === "pending");
  const witListContainer = document.getElementById("adm-withdrawals-list");
  
  if (witPending.length === 0) {
    witListContainer.innerHTML = '<p class="text-center py-6 text-xs text-slate-500">Nenhum pedido de saque pendente.</p>';
  } else {
    witListContainer.innerHTML = witPending.map(wit => `
      <div class="p-4 rounded-xl bg-slate-950/40 border border-slate-900 space-y-3 text-xs">
        <div class="flex justify-between items-start">
          <div>
            <p class="font-bold text-white">${wit.userName}</p>
            <span class="text-[10px] text-slate-500 font-mono">${wit.phone}</span>
          </div>
          <span class="font-mono text-rose-400 font-black text-sm">${wit.amount.toLocaleString("pt-PT")} Kz</span>
        </div>
        <div class="p-2.5 rounded bg-slate-950 border border-slate-900 space-y-1 text-[10px] text-slate-400 font-mono">
          <p>Banco: <strong class="text-white">${wit.bankName}</strong></p>
          <p>Titular: <strong class="text-white">${wit.accountHolder}</strong></p>
          <p class="overflow-x-auto">IBAN: <strong class="text-white">${wit.iban}</strong></p>
        </div>
        <!-- Controls -->
        <div class="flex gap-2 pt-1.5 border-t border-slate-900">
          <button onclick="auditWithdrawal('${wit.id}', 'approved')" class="flex-1 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 font-bold text-slate-950 text-[10px] uppercase">Concluir Envio</button>
          <button onclick="auditWithdrawal('${wit.id}', 'rejected')" class="flex-1 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/20 text-rose-400 font-bold border border-rose-500/20 text-[10px] uppercase">Recusar</button>
        </div>
      </div>
    `).join("");
  }
}

// Auditoria de Depósitos
function auditDeposit(depositId, nextStatus) {
  const deposits = window.database.getDeposits();
  const depIdx = deposits.findIndex(d => d.id === depositId);
  if (depIdx === -1) return;
  
  const deposit = deposits[depIdx];
  const users = window.database.getUsers();
  const userIdx = users.findIndex(u => u.phone === deposit.phone);
  
  if (confirm(`Pretende ${nextStatus === 'approved' ? 'APROVAR' : 'REJEITAR'} o comprovativo do depósito de ${deposit.amount.toLocaleString()} Kz de ${deposit.userName}?`)) {
    // Atualizar depósito
    deposits[depIdx].status = nextStatus;
    window.database.saveDeposits(deposits);
    
    // Atualizar transação correspondente no extrato do utilizador
    const transactions = window.database.getTransactions();
    const txIdx = transactions.findIndex(t => t.phone === deposit.phone && t.type === 'deposit' && t.status === 'pending' && t.amount === deposit.amount);
    if (txIdx !== -1) {
      transactions[txIdx].status = nextStatus === 'approved' ? 'completed' : 'failed';
      transactions[txIdx].details = nextStatus === 'approved' ? `Depósito Aprovado (${deposit.bankName})` : `Depósito Rejeitado (Comprovativo Inválido)`;
    }
    
    // Se aprovado, creditar saldo ao investidor e processar comissões em rede
    if (nextStatus === "approved" && userIdx !== -1) {
      users[userIdx].balance += deposit.amount;
      
      // COMISSÕES DE REDE AFILIADOS EM NÍVEIS DE PROFUNDIDADE (10%, 5%, 2%)
      const depositor = users[userIdx];
      const commissions = window.database.getCommissions();
      
      // Nível 1 (10%)
      if (depositor.referredBy) {
        const sponsor1 = users.find(u => u.referralCode === depositor.referredBy);
        if (sponsor1) {
          const comm1 = deposit.amount * 0.10;
          sponsor1.balance += comm1;
          
          commissions.push({
            id: `COMM-L1-${Date.now()}`,
            phone: sponsor1.phone,
            fromPhone: depositor.phone,
            fromName: depositor.name,
            level: 1,
            amount: comm1,
            createdAt: new Date().toISOString()
          });
          
          transactions.unshift({
            id: `TX-COMM1-${Date.now()}`,
            phone: sponsor1.phone,
            type: 'referral_bonus',
            amount: comm1,
            status: 'completed',
            details: `Bónus recomendação Direta (Nível 1 de ${depositor.name})`,
            createdAt: new Date().toISOString()
          });
          
          // Nível 2 (5%)
          if (sponsor1.referredBy) {
            const sponsor2 = users.find(u => u.referralCode === sponsor1.referredBy);
            if (sponsor2) {
              const comm2 = deposit.amount * 0.05;
              sponsor2.balance += comm2;
              
              commissions.push({
                id: `COMM-L2-${Date.now()}`,
                phone: sponsor2.phone,
                fromPhone: depositor.phone,
                fromName: depositor.name,
                level: 2,
                amount: comm2,
                createdAt: new Date().toISOString()
              });
              
              transactions.unshift({
                id: `TX-COMM2-${Date.now()}`,
                phone: sponsor2.phone,
                type: 'referral_bonus',
                amount: comm2,
                status: 'completed',
                details: `Bónus recomendação Rede (Nível 2 de ${depositor.name})`,
                createdAt: new Date().toISOString()
              });
              
              // Nível 3 (2%)
              if (sponsor2.referredBy) {
                const sponsor3 = users.find(u => u.referralCode === sponsor2.referredBy);
                if (sponsor3) {
                  const comm3 = deposit.amount * 0.02;
                  sponsor3.balance += comm3;
                  
                  commissions.push({
                    id: `COMM-L3-${Date.now()}`,
                    phone: sponsor3.phone,
                    fromPhone: depositor.phone,
                    fromName: depositor.name,
                    level: 3,
                    amount: comm3,
                    createdAt: new Date().toISOString()
                  });
                  
                  transactions.unshift({
                    id: `TX-COMM3-${Date.now()}`,
                    phone: sponsor3.phone,
                    type: 'referral_bonus',
                    amount: comm3,
                    status: 'completed',
                    details: `Bónus recomendação Rede (Nível 3 de ${depositor.name})`,
                    createdAt: new Date().toISOString()
                  });
                }
              }
            }
          }
        }
      }
      
      window.database.saveCommissions(commissions);
    }
    
    // Se rejeitado, o saldo deduzido é nulo por ser depósito pendente.
    
    window.database.saveUsers(users);
    window.database.saveTransactions(transactions);
    
    syncHeaderAndSession();
    renderAdmin();
  }
}

// Auditoria de Levantamentos
function auditWithdrawal(withdrawalId, nextStatus) {
  const withdrawals = window.database.getWithdrawals();
  const witIdx = withdrawals.findIndex(w => w.id === withdrawalId);
  if (witIdx === -1) return;
  
  const withdrawal = withdrawals[witIdx];
  const users = window.database.getUsers();
  const userIdx = users.findIndex(u => u.phone === withdrawal.phone);
  
  if (confirm(`Deseja marcar o levantamento de ${withdrawal.amount.toLocaleString()} Kz de ${withdrawal.userName} como ${nextStatus === 'approved' ? 'PAGO / CONCLUÍDO' : 'RECUSADO / REJEITADO'}?`)) {
    // Atualizar saque
    withdrawals[witIdx].status = nextStatus;
    window.database.saveWithdrawals(withdrawals);
    
    // Atualizar transação
    const transactions = window.database.getTransactions();
    const txIdx = transactions.findIndex(t => t.phone === withdrawal.phone && t.type === 'withdrawal' && t.status === 'pending' && Math.abs(t.amount) === withdrawal.amount);
    if (txIdx !== -1) {
      transactions[txIdx].status = nextStatus === 'approved' ? 'completed' : 'failed';
      transactions[txIdx].details = nextStatus === 'approved' ? `Levantamento Concluído (${withdrawal.bankName})` : `Levantamento Recusado (Saldo Devolvido)`;
    }
    
    // Se recusado, devolver o dinheiro para a balança do investidor
    if (nextStatus === "rejected" && userIdx !== -1) {
      users[userIdx].balance += withdrawal.amount;
      window.database.saveUsers(users);
    }
    
    window.database.saveTransactions(transactions);
    
    syncHeaderAndSession();
    renderAdmin();
  }
}

// Criação de novos Gift Codes pelo Admin
function handleCreateGiftCode(event) {
  event.preventDefault();
  const alertBox = document.getElementById("adm-gift-alert");
  alertBox.classList.add("hidden");
  
  const code = document.getElementById("adm-gift-code").value.trim().toUpperCase();
  const amount = Number(document.getElementById("adm-gift-amount").value);
  const limit = Number(document.getElementById("adm-gift-limit").value);
  
  if (!code || amount <= 0 || limit <= 0) {
    alert("Por favor, preencha todos os parâmetros corretamente.");
    return;
  }
  
  const allGifts = window.database.getGiftCodes();
  const exists = allGifts.some(g => g.code === code);
  
  if (exists) {
    alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-rose-500/10 border-rose-500/20 text-rose-400";
    alertBox.textContent = "Erro: Este código de presente já existe no sistema.";
    alertBox.classList.remove("hidden");
    return;
  }
  
  // Criar código
  allGifts.push({
    id: "GIFT-" + Math.floor(100000 + Math.random() * 900000),
    code: code,
    amount: amount,
    maxUses: limit,
    uses: 0,
    createdAt: new Date().toISOString()
  });
  window.database.saveGiftCodes(allGifts);
  
  alertBox.className = "p-3 rounded-xl text-xs font-medium border bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
  alertBox.textContent = `Código de presente "${code}" com bónus de ${amount.toLocaleString()} Kz criado com sucesso!`;
  alertBox.classList.remove("hidden");
  
  document.getElementById("form-adm-create-gift").reset();
  
  setTimeout(() => {
    alertBox.classList.add("hidden");
  }, 4000);
}

// ================= DISTRIBUIÇÃO DIÁRIA DE RENDIMENTOS (AVANÇO 24H) =================

function triggerYieldDistribution() {
  const activePlans = window.database.getActivePlans();
  const activeCount = activePlans.filter(p => p.status === 'active').length;
  
  if (activeCount === 0) {
    alert("Forçou +24 horas! (Nenhum plano de investimento ativo no momento para creditar rendimentos). Adquira um plano primeiro!");
    return;
  }
  
  if (confirm(`ATENÇÃO ADMINISTRADOR:\nPretende simular o avanço de 24 horas no tempo de investimento e creditar os lucros diários a todos os planos de investimento ativos do sistema?`)) {
    const users = window.database.getUsers();
    const commissions = window.database.getCommissions();
    const transactions = window.database.getTransactions();
    
    // Incrementar dias e creditar lucros
    activePlans.forEach(plan => {
      if (plan.status !== "active") return;
      
      const nextDays = plan.daysActive + 1;
      const nextAccumulated = plan.accumulated + plan.dailyReturn;
      
      // Atualizar plano ativo
      plan.daysActive = nextDays;
      plan.accumulated = nextAccumulated;
      
      // Creditar balanço do proprietário
      const userIdx = users.findIndex(u => u.phone === plan.phone);
      if (userIdx !== -1) {
        const owner = users[userIdx];
        owner.balance += plan.dailyReturn;
        
        // Registar transação de rendimento
        transactions.unshift({
          id: `TX-YIELD-${Date.now()}-${Math.random()}`,
          phone: owner.phone,
          type: 'daily_yield',
          amount: plan.dailyReturn,
          status: 'completed',
          details: `Rendimento Diário do plano ${plan.name} (Dia ${nextDays})`,
          createdAt: new Date().toISOString()
        });
        
        // COMISSÃO RESIDUAL CONTÍNUA DO SPONSOR (Nível 1 ganha 5% do rendimento diário dos convidados!)
        if (owner.referredBy) {
          const sponsor = users.find(s => s.referralCode === owner.referredBy);
          if (sponsor) {
            const residual1 = Math.round(plan.dailyReturn * 0.05);
            sponsor.balance += residual1;
            
            commissions.push({
              id: `COMM-RES-${Date.now()}-${Math.random()}`,
              phone: sponsor.phone,
              fromPhone: owner.phone,
              fromName: owner.name,
              level: 1,
              amount: residual1,
              createdAt: new Date().toISOString()
            });
            
            transactions.unshift({
              id: `TX-RES1-${Date.now()}-${Math.random()}`,
              phone: sponsor.phone,
              type: 'referral_bonus',
              amount: residual1,
              status: 'completed',
              details: `Comissão Rede Residual (5% sobre Rendimento de ${owner.name})`,
              createdAt: new Date().toISOString()
            });
          }
        }
      }
    });
    
    // Gravar dados
    window.database.saveActivePlans(activePlans);
    window.database.saveUsers(users);
    window.database.saveCommissions(commissions);
    window.database.saveTransactions(transactions);
    
    alert(`Rendimentos diários creditados com sucesso! Avançou +24 horas no tempo de investimento. Todos os planos ativos renderam lucros diários que foram depositados com sucesso!`);
    
    // Atualizar vista atual
    syncHeaderAndSession();
    renderTabContent(activeTab);
  }
}
