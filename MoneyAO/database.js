/**
 * MoneyAO - Motor de Banco de Dados Local (LocalStorage)
 * Desenvolvido para persistência de dados em navegadores e editores como Spck.
 */

const DB_PREFIX = "moneyao_";

const database = {
  // Obter itens genéricos do localStorage
  get(key, defaultValue = []) {
    try {
      const data = localStorage.getItem(DB_PREFIX + key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      console.error("Erro ao ler do localStorage:", e);
      return defaultValue;
    }
  },

  // Gravar itens genéricos no localStorage
  set(key, value) {
    try {
      localStorage.setItem(DB_PREFIX + key, JSON.stringify(value));
    } catch (e) {
      console.error("Erro ao escrever no localStorage:", e);
    }
  },

  // Obter todos os utilizadores
  getUsers() {
    return this.get("users", []);
  },

  // Gravar todos os utilizadores
  saveUsers(users) {
    this.set("users", users);
  },

  // Obter planos de investimento ativos
  getActivePlans() {
    return this.get("activePlans", []);
  },

  // Gravar planos de investimento ativos
  saveActivePlans(plans) {
    this.set("activePlans", plans);
  },

  // Obter depósitos
  getDeposits() {
    return this.get("deposits", []);
  },

  // Gravar depósitos
  saveDeposits(deposits) {
    this.set("deposits", deposits);
  },

  // Obter levantamentos/saques
  getWithdrawals() {
    return this.get("withdrawals", []);
  },

  // Gravar levantamentos/saques
  saveWithdrawals(withdrawals) {
    this.set("withdrawals", withdrawals);
  },

  // Obter códigos de presente (Gift Codes)
  getGiftCodes() {
    return this.get("giftcodes", []);
  },

  // Gravar códigos de presente
  saveGiftCodes(codes) {
    this.set("giftcodes", codes);
  },

  // Obter histórico de transações
  getTransactions() {
    return this.get("transactions", []);
  },

  // Gravar histórico de transações
  saveTransactions(transactions) {
    this.set("transactions", transactions);
  },

  // Obter comissões de rede
  getCommissions() {
    return this.get("commissions", []);
  },

  // Gravar comissões de rede
  saveCommissions(commissions) {
    this.set("commissions", commissions);
  },

  // Resetar toda a base de dados
  clearAll() {
    localStorage.removeItem(DB_PREFIX + "users");
    localStorage.removeItem(DB_PREFIX + "activePlans");
    localStorage.removeItem(DB_PREFIX + "deposits");
    localStorage.removeItem(DB_PREFIX + "withdrawals");
    localStorage.removeItem(DB_PREFIX + "giftcodes");
    localStorage.removeItem(DB_PREFIX + "transactions");
    localStorage.removeItem(DB_PREFIX + "commissions");
    localStorage.removeItem(DB_PREFIX + "logged_in_user");
    this.seed();
  },

  // Inicializar dados de simulação (Seed inicial)
  seed() {
    if (this.getUsers().length > 0) return; // Já semeado

    const initialUsers = [
      {
        phone: "942691403",
        name: "LUIS CALEMBELA Admin",
        role: "admin",
        balance: 500000,
        referralCode: "ADM100",
        createdAt: new Date().toISOString(),
        password: "admin"
      },
      {
        phone: "923444555",
        name: "António Armando",
        role: "user",
        balance: 15000,
        referralCode: "ANT982",
        referredBy: "ADM100",
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        password: "user123"
      }
    ];

    const initialActivePlans = [
      {
        id: "ACT-1001",
        phone: "923444555",
        planId: "AO1",
        name: "AO1",
        aporte: 8000,
        dailyReturn: 600,
        accumulated: 2400,
        daysActive: 4,
        status: "active",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    const initialDeposits = [
      {
        id: "DEP-101",
        phone: "923444555",
        userName: "António Armando",
        amount: 8000,
        method: "bank",
        bankName: "BAI",
        txId: "REF10928374",
        receiptName: "comprovativo_bai.png",
        receiptUrl: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=300",
        status: "approved",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "DEP-102",
        phone: "923444555",
        userName: "António Armando",
        amount: 15000,
        method: "bank",
        bankName: "BFA",
        txId: "REF99283711",
        receiptName: "comprovativo_bfa.png",
        receiptUrl: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=300",
        status: "pending",
        createdAt: new Date().toISOString()
      }
    ];

    const initialWithdrawals = [
      {
        id: "WIT-101",
        phone: "923444555",
        userName: "António Armando",
        amount: 5000,
        bankName: "BFA",
        accountHolder: "António Armando",
        iban: "AO06000600001234567890123",
        status: "pending",
        createdAt: new Date().toISOString()
      }
    ];

    const initialGiftCodes = [
      {
        id: "GIFT-1",
        code: "MONEYAO2026",
        amount: 2500,
        maxUses: 100,
        uses: 4,
        createdAt: new Date().toISOString()
      },
      {
        id: "GIFT-2",
        code: "BALEIA",
        amount: 10000,
        maxUses: 10,
        uses: 1,
        createdAt: new Date().toISOString()
      }
    ];

    const initialTransactions = [
      {
        id: "TX-101",
        phone: "923444555",
        type: "deposit",
        amount: 8000,
        status: "completed",
        details: "Depósito Aprovado (Banco BAI)",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "TX-102",
        phone: "923444555",
        type: "plan_purchase",
        amount: -8000,
        status: "completed",
        details: "Ativação de Plano de Investimento AO1",
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: "TX-103",
        phone: "923444555",
        type: "daily_yield",
        amount: 600,
        status: "completed",
        details: "Rendimento Diário (Plano AO1)",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    const initialCommissions = [
      {
        id: "COMM-1",
        phone: "942691403", // Admin
        fromPhone: "923444555",
        fromName: "António Armando",
        level: 1,
        amount: 800, // 10% on 8000
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    this.saveUsers(initialUsers);
    this.saveActivePlans(initialActivePlans);
    this.saveDeposits(initialDeposits);
    this.saveWithdrawals(initialWithdrawals);
    this.saveGiftCodes(initialGiftCodes);
    this.saveTransactions(initialTransactions);
    this.saveCommissions(initialCommissions);
  }
};

// Executa o seed automaticamente ao carregar
database.seed();
window.database = database; // Torna global para importar
