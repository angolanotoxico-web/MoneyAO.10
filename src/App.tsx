import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, ActivePlan, Deposit, Withdrawal, GiftCode, Transaction, NetworkCommission 
} from './types';
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Plans from './components/Plans';
import Deposits from './components/Deposits';
import Withdrawals from './components/Withdrawals';
import Affiliates from './components/Affiliates';
import Profile from './components/Profile';
import AdminPanel from './components/AdminPanel';

// Seed some initial demo data if localStorage is empty
const seedInitialData = () => {
  const initialUsers: User[] = [
    {
      phone: '942691403',
      name: 'Luis Calembela',
      role: 'admin',
      balance: 155000,
      referralCode: 'AO001',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      password: '15881588'
    },
    {
      phone: '911223344',
      name: 'Manuel Francisco',
      role: 'user',
      balance: 82000,
      referralCode: 'AO002',
      referredBy: 'AO001',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      password: 'user123'
    },
    {
      phone: '933445566',
      name: 'Isabel dos Santos',
      role: 'user',
      balance: 500,
      referralCode: 'AO003',
      referredBy: 'AO002',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      password: 'user456'
    }
  ];

  const initialActivePlans: ActivePlan[] = [
    {
      id: 'AP-1',
      phone: '911223344',
      planId: 'AO2',
      name: 'AO2',
      aporte: 20000,
      dailyReturn: 2000,
      accumulated: 6000,
      daysActive: 3,
      status: 'active',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const initialDeposits: Deposit[] = [
    {
      id: 'DEP-1',
      phone: '933445566',
      userName: 'Isabel dos Santos',
      amount: 20000,
      method: 'bank',
      bankName: 'BAI',
      txId: 'REF10293847291',
      receiptName: 'comprovativo_isabel_bai.png',
      receiptUrl: 'placeholder_comprovante_url',
      status: 'pending',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'DEP-2',
      phone: '911223344',
      userName: 'Manuel Francisco',
      amount: 50000,
      method: 'bank',
      bankName: 'BFA',
      txId: 'FT102938472910',
      receiptName: 'comprovativo_manuel_bfa.png',
      receiptUrl: 'placeholder_comprovante_url',
      status: 'approved',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const initialWithdrawals: Withdrawal[] = [
    {
      id: 'WITH-1',
      phone: '911223344',
      userName: 'Manuel Francisco',
      amount: 5000,
      bankName: 'Standard Bank',
      accountHolder: 'Manuel Francisco',
      iban: 'AO06006001460100381484013',
      status: 'pending',
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString()
    }
  ];

  const initialGiftCodes: GiftCode[] = [
    {
      id: 'GC-1',
      code: 'FIDELIDADE-KWANZA',
      amount: 10000,
      maxUses: 10,
      uses: 2,
      createdAt: new Date().toISOString()
    },
    {
      id: 'GC-2',
      code: 'BONUS-AO-NIGHT',
      amount: 2500,
      maxUses: 50,
      uses: 12,
      createdAt: new Date().toISOString()
    }
  ];

  const initialTransactions: Transaction[] = [
    {
      id: 'TX-1',
      phone: '911223344',
      type: 'deposit',
      amount: 50000,
      status: 'completed',
      details: 'Depósito Aprovado (BFA)',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TX-2',
      phone: '911223344',
      type: 'plan_purchase',
      amount: 20000,
      status: 'completed',
      details: 'Ativação Plano AO2',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TX-3',
      phone: '911223344',
      type: 'daily_yield',
      amount: 2000,
      status: 'completed',
      details: 'Rendimento Diário AO2 (Dia 1)',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TX-4',
      phone: '911223344',
      type: 'daily_yield',
      amount: 2000,
      status: 'completed',
      details: 'Rendimento Diário AO2 (Dia 2)',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'TX-5',
      phone: '911223344',
      type: 'daily_yield',
      amount: 2000,
      status: 'completed',
      details: 'Rendimento Diário AO2 (Dia 3)',
      createdAt: new Date().toISOString()
    }
  ];

  const initialCommissions: NetworkCommission[] = [
    {
      id: 'COMM-1',
      phone: '942691403', // luis calembela gets 10% of Manuel Francisco's deposit
      fromPhone: '911223344',
      fromName: 'Manuel Francisco',
      level: 1,
      amount: 5000,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  localStorage.setItem('moneyao_users', JSON.stringify(initialUsers));
  localStorage.setItem('moneyao_activePlans', JSON.stringify(initialActivePlans));
  localStorage.setItem('moneyao_deposits', JSON.stringify(initialDeposits));
  localStorage.setItem('moneyao_withdrawals', JSON.stringify(initialWithdrawals));
  localStorage.setItem('moneyao_giftcodes', JSON.stringify(initialGiftCodes));
  localStorage.setItem('moneyao_transactions', JSON.stringify(initialTransactions));
  localStorage.setItem('moneyao_commissions', JSON.stringify(initialCommissions));
};

export default function App() {
  // Check if we need to seed the data
  if (!localStorage.getItem('moneyao_users')) {
    seedInitialData();
  }

  // Load state from localStorage
  const [users, setUsers] = useState<User[]>(() => JSON.parse(localStorage.getItem('moneyao_users') || '[]'));
  const [activePlans, setActivePlans] = useState<ActivePlan[]>(() => JSON.parse(localStorage.getItem('moneyao_activePlans') || '[]'));
  const [deposits, setDeposits] = useState<Deposit[]>(() => JSON.parse(localStorage.getItem('moneyao_deposits') || '[]'));
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>(() => JSON.parse(localStorage.getItem('moneyao_withdrawals') || '[]'));
  const [giftCodes, setGiftCodes] = useState<GiftCode[]>(() => JSON.parse(localStorage.getItem('moneyao_giftcodes') || '[]'));
  const [transactions, setTransactions] = useState<Transaction[]>(() => JSON.parse(localStorage.getItem('moneyao_transactions') || '[]'));
  const [commissions, setCommissions] = useState<NetworkCommission[]>(() => JSON.parse(localStorage.getItem('moneyao_commissions') || '[]'));

  // Authentication & Navigation
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('moneyao_logged_in_user');
    return cached ? JSON.parse(cached) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAdminMode, setIsAdminMode] = useState(false);

  // Run a one-time migration to change admin phone 923456789 to 942691403 and ensure security rules
  useEffect(() => {
    // 1. Update users
    setUsers(prev => {
      let changed = false;
      const updated = prev.map(u => {
        let uPhone = u.phone;
        let uPassword = u.password;
        let uRole = u.role;
        let uRefCode = u.referralCode;
        let uRefBy = u.referredBy;
        let needsUpdate = false;

        // Migrate old phone
        if (uPhone === '923456789') {
          uPhone = '942691403';
          needsUpdate = true;
        }

        // Migrate old referral codes
        if (uRefCode === 'LUIS-1029') { uRefCode = 'AO001'; needsUpdate = true; }
        if (uRefCode === 'MANU-5524') { uRefCode = 'AO002'; needsUpdate = true; }
        if (uRefCode === 'ISAB-9182') { uRefCode = 'AO003'; needsUpdate = true; }

        if (uRefBy === 'LUIS-1029') { uRefBy = 'AO001'; needsUpdate = true; }
        if (uRefBy === 'MANU-5524') { uRefBy = 'AO002'; needsUpdate = true; }
        if (uRefBy === 'ISAB-9182') { uRefBy = 'AO003'; needsUpdate = true; }

        // Role & Password security
        if (uPhone === '942691403') {
          if (uPassword !== '15881588') {
            uPassword = '15881588';
            needsUpdate = true;
          }
          if (uRole !== 'admin') {
            uRole = 'admin';
            needsUpdate = true;
          }
        } else {
          if (!uPassword) {
            uPassword = '123456';
            needsUpdate = true;
          }
          if (uRole === 'admin') {
            uRole = 'user';
            needsUpdate = true;
          }
        }

        if (needsUpdate) {
          changed = true;
          return { ...u, phone: uPhone, password: uPassword, role: uRole, referralCode: uRefCode, referredBy: uRefBy };
        }
        return u;
      });

      // Ensure admin user actually exists in the array
      const hasAdmin = updated.some(u => u.phone === '942691403');
      if (!hasAdmin) {
        updated.push({
          phone: '942691403',
          name: 'Luis Calembela',
          role: 'admin',
          balance: 155000,
          referralCode: 'AO001',
          createdAt: new Date().toISOString(),
          password: '15881588'
        });
        changed = true;
      }

      if (changed) {
        return updated;
      }
      return prev;
    });

    // 2. Update currentUser
    if (currentUser) {
      let uPhone = currentUser.phone;
      let uPassword = currentUser.password;
      let uRole = currentUser.role;
      let uRefCode = currentUser.referralCode;
      let uRefBy = currentUser.referredBy;
      let needsUpdate = false;

      if (uPhone === '923456789') {
        uPhone = '942691403';
        needsUpdate = true;
      }

      if (uRefCode === 'LUIS-1029') { uRefCode = 'AO001'; needsUpdate = true; }
      if (uRefCode === 'MANU-5524') { uRefCode = 'AO002'; needsUpdate = true; }
      if (uRefCode === 'ISAB-9182') { uRefCode = 'AO003'; needsUpdate = true; }

      if (uRefBy === 'LUIS-1029') { uRefBy = 'AO001'; needsUpdate = true; }
      if (uRefBy === 'MANU-5524') { uRefBy = 'AO002'; needsUpdate = true; }
      if (uRefBy === 'ISAB-9182') { uRefBy = 'AO003'; needsUpdate = true; }

      if (uPhone === '942691403') {
        if (uPassword !== '15881588') {
          uPassword = '15881588';
          needsUpdate = true;
        }
        if (uRole !== 'admin') {
          uRole = 'admin';
          needsUpdate = true;
        }
      } else {
        if (!uPassword) {
          uPassword = '123456';
          needsUpdate = true;
        }
        if (uRole === 'admin') {
          uRole = 'user';
          needsUpdate = true;
        }
      }

      if (needsUpdate) {
        const updatedUser: User = { 
          ...currentUser, 
          phone: uPhone, 
          password: uPassword, 
          role: uRole as 'user' | 'admin', 
          referralCode: uRefCode, 
          referredBy: uRefBy 
        };
        setCurrentUser(updatedUser);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify(updatedUser));
      }
    }

    // 3. Update activePlans
    const hasOldPlans = activePlans.some(p => p.phone === '923456789');
    if (hasOldPlans) {
      setActivePlans(prev => prev.map(p => p.phone === '923456789' ? { ...p, phone: '942691403' } : p));
    }

    // 4. Update deposits
    const hasOldDeposits = deposits.some(d => d.phone === '923456789');
    if (hasOldDeposits) {
      setDeposits(prev => prev.map(d => d.phone === '923456789' ? { ...d, phone: '942691403' } : d));
    }

    // 5. Update withdrawals
    const hasOldWithdrawals = withdrawals.some(w => w.phone === '923456789');
    if (hasOldWithdrawals) {
      setWithdrawals(prev => prev.map(w => w.phone === '923456789' ? { ...w, phone: '942691403' } : w));
    }

    // 6. Update transactions
    const hasOldTx = transactions.some(t => t.phone === '923456789');
    if (hasOldTx) {
      setTransactions(prev => prev.map(t => t.phone === '923456789' ? { ...t, phone: '942691403' } : t));
    }

    // 7. Update commissions
    const hasOldComm = commissions.some(c => c.phone === '923456789' || c.fromPhone === '923456789');
    if (hasOldComm) {
      setCommissions(prev => prev.map(c => {
        const updated = { ...c };
        if (c.phone === '923456789') updated.phone = '942691403';
        if (c.fromPhone === '923456789') updated.fromPhone = '942691403';
        return updated;
      }));
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('moneyao_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('moneyao_activePlans', JSON.stringify(activePlans));
  }, [activePlans]);

  useEffect(() => {
    localStorage.setItem('moneyao_deposits', JSON.stringify(deposits));
  }, [deposits]);

  useEffect(() => {
    localStorage.setItem('moneyao_withdrawals', JSON.stringify(withdrawals));
  }, [withdrawals]);

  useEffect(() => {
    localStorage.setItem('moneyao_giftcodes', JSON.stringify(giftCodes));
  }, [giftCodes]);

  useEffect(() => {
    localStorage.setItem('moneyao_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('moneyao_commissions', JSON.stringify(commissions));
  }, [commissions]);

  // Handle Login
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('moneyao_logged_in_user', JSON.stringify(user));
    setIsAdminMode(user.role === 'admin');
    setActiveTab('dashboard');
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('moneyao_logged_in_user');
    setIsAdminMode(false);
  };

  // Handle Register
  const handleRegister = (name: string, phone: string, password: string, refCode?: string): User | null => {
    // Check if phone already registered
    if (users.some(u => u.phone === phone)) {
      return null;
    }

    // Validate upline if referral code supplied
    let verifiedReferredBy: string | undefined = undefined;
    if (refCode) {
      const sponsor = users.find(u => u.referralCode === refCode);
      if (sponsor) {
        verifiedReferredBy = refCode;
      }
    }

    // Generate sequential referral code like AO001, AO002...
    let maxNum = 0;
    users.forEach(u => {
      const match = u.referralCode.match(/^AO(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) {
          maxNum = num;
        }
      }
    });
    const nextNum = maxNum > 0 ? maxNum + 1 : users.length + 1;
    const sequentialRefCode = `AO${String(nextNum).padStart(3, '0')}`;

    const newUser: User = {
      phone,
      name,
      role: 'user',
      balance: 0,
      referralCode: sequentialRefCode,
      referredBy: verifiedReferredBy,
      createdAt: new Date().toISOString(),
      password
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    
    return newUser;
  };

  // Handle Deposit Submit
  const handleDepositSubmit = (
    amount: number, 
    method: 'bank' | 'crypto', 
    bankName: string, 
    txId: string, 
    receiptName: string, 
    receiptUrl: string
  ) => {
    if (!currentUser) return;

    const newDep: Deposit = {
      id: `DEP-${Date.now()}`,
      phone: currentUser.phone,
      userName: currentUser.name,
      amount,
      method,
      bankName: method === 'crypto' ? undefined : bankName,
      txId,
      receiptName,
      receiptUrl,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setDeposits(prev => [newDep, ...prev]);

    // Log a pending transaction
    const tx: Transaction = {
      id: `TX-DEP-${Date.now()}`,
      phone: currentUser.phone,
      type: 'deposit',
      amount,
      status: 'pending',
      details: `Depósito pendente via ${method === 'crypto' ? 'Cripto' : bankName}`,
      createdAt: new Date().toISOString()
    };

    setTransactions(prev => [tx, ...prev]);
  };

  // Handle Withdrawal Submit
  const handleWithdrawalSubmit = (
    amount: number, 
    bankName: string, 
    accountHolder: string, 
    iban: string
  ) => {
    if (!currentUser) return;

    // Deduct balance from current user
    const updatedUsers = users.map(u => {
      if (u.phone === currentUser.phone) {
        const newBal = u.balance - amount;
        // Update current user state as well
        setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        return { ...u, balance: newBal };
      }
      return u;
    });

    setUsers(updatedUsers);

    const newWith: Withdrawal = {
      id: `WITH-${Date.now()}`,
      phone: currentUser.phone,
      userName: currentUser.name,
      amount,
      bankName,
      accountHolder,
      iban,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setWithdrawals(prev => [newWith, ...prev]);

    // Log a pending transaction
    const tx: Transaction = {
      id: `TX-WITH-${Date.now()}`,
      phone: currentUser.phone,
      type: 'withdrawal',
      amount,
      status: 'pending',
      details: `Saque solicitado para ${bankName}`,
      createdAt: new Date().toISOString()
    };

    setTransactions(prev => [tx, ...prev]);
  };

  // Handle Purchase Plan
  const handlePurchasePlan = (plan: typeof import('./data/plans').Zp[0]) => {
    if (!currentUser) return;

    // Deduct balance
    const updatedUsers = users.map(u => {
      if (u.phone === currentUser.phone) {
        const newBal = u.balance - plan.aporte;
        setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        return { ...u, balance: newBal };
      }
      return u;
    });
    setUsers(updatedUsers);

    // Create active plan
    const newActive: ActivePlan = {
      id: `AP-${Date.now()}`,
      phone: currentUser.phone,
      planId: plan.id,
      name: plan.name,
      aporte: plan.aporte,
      dailyReturn: plan.dailyReturn,
      accumulated: 0,
      daysActive: 0,
      status: 'active',
      createdAt: new Date().toISOString()
    };
    setActivePlans(prev => [newActive, ...prev]);

    // Log complete transaction
    const tx: Transaction = {
      id: `TX-PURCH-${Date.now()}`,
      phone: currentUser.phone,
      type: 'plan_purchase',
      amount: plan.aporte,
      status: 'completed',
      details: `Compra de Plano ${plan.name}`,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [tx, ...prev]);
  };

  // Handle Redeem Gift Code
  const handleRedeemGiftCode = (code: string) => {
    if (!currentUser) return { success: false, error: 'Inicie sessão para resgatar.' };

    const found = giftCodes.find(gc => gc.code === code);
    if (!found) {
      return { success: false, error: 'Código de presente inválido.' };
    }

    if (found.uses >= found.maxUses) {
      return { success: false, error: 'Código de bónus atingiu o limite de utilizações.' };
    }

    // Check if user already redeemed this code
    const alreadyRedeemed = transactions.some(
      t => t.phone === currentUser.phone && t.type === 'gift_code' && t.details.includes(code)
    );
    if (alreadyRedeemed) {
      return { success: false, error: 'Já resgatou este código de bónus anteriormente.' };
    }

    // Update gift code uses
    setGiftCodes(prev => prev.map(gc => {
      if (gc.id === found.id) {
        return { ...gc, uses: gc.uses + 1 };
      }
      return gc;
    }));

    // Add balance to current user
    const updatedUsers = users.map(u => {
      if (u.phone === currentUser.phone) {
        const newBal = u.balance + found.amount;
        setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        return { ...u, balance: newBal };
      }
      return u;
    });
    setUsers(updatedUsers);

    // Log transaction
    const tx: Transaction = {
      id: `TX-GIFT-${Date.now()}`,
      phone: currentUser.phone,
      type: 'gift_code',
      amount: found.amount,
      status: 'completed',
      details: `Código de Presente: ${code}`,
      createdAt: new Date().toISOString()
    };
    setTransactions(prev => [tx, ...prev]);

    return { success: true, amount: found.amount };
  };

  // --- ADMIN ACTIONS ---

  // Approve Deposit
  const handleApproveDeposit = (depositId: string) => {
    const deposit = deposits.find(d => d.id === depositId);
    if (!deposit) return;

    // Approve the deposit
    setDeposits(prev => prev.map(d => {
      if (d.id === depositId) return { ...d, status: 'approved' };
      return d;
    }));

    // Update user balance
    let userPhone = deposit.phone;
    let uplineSponsor1: string | undefined = undefined;
    let uplineSponsor2: string | undefined = undefined;
    let uplineSponsor3: string | undefined = undefined;

    const updatedUsers = users.map(u => {
      if (u.phone === userPhone) {
        const newBal = u.balance + deposit.amount;
        if (currentUser && currentUser.phone === userPhone) {
          setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
          localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        }
        uplineSponsor1 = u.referredBy; // track first sponsor
        return { ...u, balance: newBal };
      }
      return u;
    });

    setUsers(updatedUsers);

    // Update corresponding pending deposit transaction
    setTransactions(prev => prev.map(t => {
      if (t.phone === userPhone && t.type === 'deposit' && t.status === 'pending' && t.amount === deposit.amount) {
        return { ...t, status: 'completed', details: `Depósito Aprovado (${deposit.bankName || 'Cripto'})` };
      }
      return t;
    }));

    // Handle affiliate commissions rewards if referrer exists (up to 3 levels)
    const newComms: NetworkCommission[] = [];
    const newCommTxs: Transaction[] = [];

    // LEVEL 1 COMMISSION (10%)
    if (uplineSponsor1) {
      const sponsor1Code = uplineSponsor1 as string;
      const sponsor1 = users.find(u => u.referralCode === sponsor1Code);
      if (sponsor1) {
        const comm1 = deposit.amount * 0.10;
        uplineSponsor2 = sponsor1.referredBy; // Level 2 sponsor code

        newComms.push({
          id: `COMM-L1-${Date.now()}`,
          phone: sponsor1.phone,
          fromPhone: userPhone,
          fromName: deposit.userName,
          level: 1,
          amount: comm1,
          createdAt: new Date().toISOString()
        });

        newCommTxs.push({
          id: `TX-COMM1-${Date.now()}`,
          phone: sponsor1.phone,
          type: 'referral_bonus',
          amount: comm1,
          status: 'completed',
          details: `Bónus recomendação Direta (Nível 1 de ${deposit.userName})`,
          createdAt: new Date().toISOString()
        });

        // Add to sponsor 1 balance
        setUsers(prev => prev.map(u => {
          if (u.phone === sponsor1.phone) {
            const newBal = u.balance + comm1;
            if (currentUser && currentUser.phone === sponsor1.phone) {
              setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
              localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
            }
            return { ...u, balance: newBal };
          }
          return u;
        }));
      }
    }

    // LEVEL 2 COMMISSION (5%)
    if (uplineSponsor2) {
      const sponsor2Code = uplineSponsor2 as string;
      const sponsor2 = users.find(u => u.referralCode === sponsor2Code);
      if (sponsor2) {
        const comm2 = deposit.amount * 0.05;
        uplineSponsor3 = sponsor2.referredBy; // Level 3 sponsor code

        newComms.push({
          id: `COMM-L2-${Date.now()}`,
          phone: sponsor2.phone,
          fromPhone: userPhone,
          fromName: deposit.userName,
          level: 2,
          amount: comm2,
          createdAt: new Date().toISOString()
        });

        newCommTxs.push({
          id: `TX-COMM2-${Date.now()}`,
          phone: sponsor2.phone,
          type: 'referral_bonus',
          amount: comm2,
          status: 'completed',
          details: `Bónus recomendação Rede (Nível 2 de ${deposit.userName})`,
          createdAt: new Date().toISOString()
        });

        // Add to sponsor 2 balance
        setUsers(prev => prev.map(u => {
          if (u.phone === sponsor2.phone) {
            const newBal = u.balance + comm2;
            if (currentUser && currentUser.phone === sponsor2.phone) {
              setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
              localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
            }
            return { ...u, balance: newBal };
          }
          return u;
        }));
      }
    }

    // LEVEL 3 COMMISSION (2%)
    if (uplineSponsor3) {
      const sponsor3Code = uplineSponsor3 as string;
      const sponsor3 = users.find(u => u.referralCode === sponsor3Code);
      if (sponsor3) {
        const comm3 = deposit.amount * 0.02;

        newComms.push({
          id: `COMM-L3-${Date.now()}`,
          phone: sponsor3.phone,
          fromPhone: userPhone,
          fromName: deposit.userName,
          level: 3,
          amount: comm3,
          createdAt: new Date().toISOString()
        });

        newCommTxs.push({
          id: `TX-COMM3-${Date.now()}`,
          phone: sponsor3.phone,
          type: 'referral_bonus',
          amount: comm3,
          status: 'completed',
          details: `Bónus recomendação Rede (Nível 3 de ${deposit.userName})`,
          createdAt: new Date().toISOString()
        });

        // Add to sponsor 3 balance
        setUsers(prev => prev.map(u => {
          if (u.phone === sponsor3.phone) {
            const newBal = u.balance + comm3;
            if (currentUser && currentUser.phone === sponsor3.phone) {
              setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
              localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
            }
            return { ...u, balance: newBal };
          }
          return u;
        }));
      }
    }

    if (newComms.length > 0) {
      setCommissions(prev => [...newComms, ...prev]);
      setTransactions(prev => [...newCommTxs, ...prev]);
    }
  };

  // Reject Deposit
  const handleRejectDeposit = (depositId: string) => {
    const deposit = deposits.find(d => d.id === depositId);
    if (!deposit) return;

    setDeposits(prev => prev.map(d => {
      if (d.id === depositId) return { ...d, status: 'rejected' };
      return d;
    }));

    // Update pending deposit transaction to failed
    setTransactions(prev => prev.map(t => {
      if (t.phone === deposit.phone && t.type === 'deposit' && t.status === 'pending' && t.amount === deposit.amount) {
        return { ...t, status: 'failed', details: `Depósito Rejeitado (Comprovante Inválido)` };
      }
      return t;
    }));
  };

  // Approve Withdrawal
  const handleApproveWithdrawal = (withdrawalId: string) => {
    const withdr = withdrawals.find(w => w.id === withdrawalId);
    if (!withdr) return;

    setWithdrawals(prev => prev.map(w => {
      if (w.id === withdrawalId) return { ...w, status: 'approved' };
      return w;
    }));

    // Update withdrawal transaction to completed
    setTransactions(prev => prev.map(t => {
      if (t.phone === withdr.phone && t.type === 'withdrawal' && t.status === 'pending' && t.amount === withdr.amount) {
        return { ...t, status: 'completed', details: `Saque Concluído (${withdr.bankName})` };
      }
      return t;
    }));
  };

  // Reject Withdrawal (Refunds User Balance)
  const handleRejectWithdrawal = (withdrawalId: string) => {
    const withdr = withdrawals.find(w => w.id === withdrawalId);
    if (!withdr) return;

    setWithdrawals(prev => prev.map(w => {
      if (w.id === withdrawalId) return { ...w, status: 'rejected' };
      return w;
    }));

    // Refund user balance
    const updatedUsers = users.map(u => {
      if (u.phone === withdr.phone) {
        const newBal = u.balance + withdr.amount;
        if (currentUser && currentUser.phone === withdr.phone) {
          setCurrentUser(prev => prev ? { ...prev, balance: newBal } : null);
          localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
        }
        return { ...u, balance: newBal };
      }
      return u;
    });
    setUsers(updatedUsers);

    // Update transaction to refunded / failed
    setTransactions(prev => prev.map(t => {
      if (t.phone === withdr.phone && t.type === 'withdrawal' && t.status === 'pending' && t.amount === withdr.amount) {
        return { ...t, status: 'refunded', details: `Saque Recusado (Saldo Devolvido)` };
      }
      return t;
    }));
  };

  // Create Gift Code
  const handleCreateGiftCode = (code: string, amount: number, maxUses: number) => {
    const newGc: GiftCode = {
      id: `GC-${Date.now()}`,
      code,
      amount,
      maxUses,
      uses: 0,
      createdAt: new Date().toISOString()
    };
    setGiftCodes(prev => [newGc, ...prev]);
  };

  // Delete Gift Code
  const handleDeleteGiftCode = (id: string) => {
    setGiftCodes(prev => prev.filter(gc => gc.id !== id));
  };

  // Delete User Critical Action
  const handleDeleteUser = (phone: string) => {
    setUsers(prev => prev.filter(u => u.phone !== phone));
    setActivePlans(prev => prev.filter(p => p.phone !== phone));
    setDeposits(prev => prev.filter(d => d.phone !== phone));
    setWithdrawals(prev => prev.filter(w => w.phone !== phone));
    setTransactions(prev => prev.filter(t => t.phone !== phone));
    setCommissions(prev => prev.filter(c => c.phone !== phone && c.fromPhone !== phone));
  };

  // Update User Password
  const handleUpdateUserPassword = (phone: string, newPassword: string) => {
    setUsers(prev => prev.map(u => {
      if (u.phone === phone) {
        return { ...u, password: newPassword };
      }
      return u;
    }));

    // Sync current user session if updating self
    if (currentUser && currentUser.phone === phone) {
      const updatedUser = { ...currentUser, password: newPassword };
      setCurrentUser(updatedUser);
      localStorage.setItem('moneyao_logged_in_user', JSON.stringify(updatedUser));
    }
  };

  // --- ACTION: Fast forward 24 Hours (Daily Yield Distribution) ---
  const handleFastForward24h = () => {
    if (activePlans.filter(p => p.status === 'active').length === 0) {
      alert("Avançou +24 horas! (Nenhum plano de investimento ativo no momento para render juros). Adquira um plano primeiro!");
      return;
    }

    const currentActivePlans = activePlans.filter(p => p.status === 'active');
    const newTxs: Transaction[] = [];
    const newComms: NetworkCommission[] = [];

    // Fast forward each active plan
    setActivePlans(prev => prev.map(plan => {
      if (plan.status === 'active') {
        const nextDays = plan.daysActive + 1;
        const nextAccumulated = plan.accumulated + plan.dailyReturn;
        
        // Log daily yield transaction
        newTxs.push({
          id: `TX-YIELD-${plan.id}-${nextDays}-${Date.now()}`,
          phone: plan.phone,
          type: 'daily_yield',
          amount: plan.dailyReturn,
          status: 'completed',
          details: `Rendimento Diário ${plan.name} (Dia ${nextDays})`,
          createdAt: new Date().toISOString()
        });

        // Pay the user balance
        setUsers(prevUsers => prevUsers.map(u => {
          if (u.phone === plan.phone) {
            const newBal = u.balance + plan.dailyReturn;
            
            // If it's the current logged in user, update current session
            if (currentUser && currentUser.phone === plan.phone) {
              setCurrentUser(prevLogged => prevLogged ? { ...prevLogged, balance: newBal } : null);
              localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...u, balance: newBal }));
            }
            
            // Generate sponsor residual commission earnings (FAQ 5 - continuous percentages on yields)
            // Sponsor gets 5% of their downline's daily yield!
            if (u.referredBy) {
              const sponsor = prevUsers.find(s1 => s1.referralCode === u.referredBy);
              if (sponsor) {
                const residual1 = Math.round(plan.dailyReturn * 0.05);
                
                newComms.push({
                  id: `COMM-RES1-${Date.now()}`,
                  phone: sponsor.phone,
                  fromPhone: plan.phone,
                  fromName: u.name,
                  level: 1,
                  amount: residual1,
                  createdAt: new Date().toISOString()
                });

                newTxs.push({
                  id: `TX-RES1-${Date.now()}`,
                  phone: sponsor.phone,
                  type: 'referral_bonus',
                  amount: residual1,
                  status: 'completed',
                  details: `Comissão Rede Residual (5% sobre Rendimento de ${u.name})`,
                  createdAt: new Date().toISOString()
                });

                // Add to sponsor 1 balance
                setTimeout(() => {
                  setUsers(prevUsersSub => prevUsersSub.map(uSub => {
                    if (uSub.phone === sponsor.phone) {
                      const newBalSub = uSub.balance + residual1;
                      if (currentUser && currentUser.phone === sponsor.phone) {
                        setCurrentUser(prevLogged => prevLogged ? { ...prevLogged, balance: newBalSub } : null);
                        localStorage.setItem('moneyao_logged_in_user', JSON.stringify({ ...uSub, balance: newBalSub }));
                      }
                      return { ...uSub, balance: newBalSub };
                    }
                    return uSub;
                  }));
                }, 0);
              }
            }

            return { ...u, balance: newBal };
          }
          return u;
        }));

        return {
          ...plan,
          daysActive: nextDays,
          accumulated: nextAccumulated
        };
      }
      return plan;
    }));

    if (newTxs.length > 0) {
      setTransactions(prev => [...newTxs, ...prev]);
    }
    if (newComms.length > 0) {
      setCommissions(prev => [...newComms, ...prev]);
    }

    alert(`Rendimentos diários creditados com sucesso! Avançou +24 horas no tempo de investimento. Todos os planos ativos renderam lucros diários que foram depositados com sucesso!`);
  };

  // If user not authenticated, render Login/Sign up
  if (!currentUser) {
    return (
      <Auth 
        onLogin={handleLogin} 
        users={users} 
        onRegister={handleRegister} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Glow background effects */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-emerald-950/10 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-emerald-950/5 rounded-full blur-3xl pointer-events-none translate-x-1/2 translate-y-1/2" />

      {/* Main navigation */}
      <Navbar 
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        onFastForward={handleFastForward24h}
        isAdminMode={isAdminMode}
        setIsAdminMode={setIsAdminMode}
      />

      {/* Primary container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        
        <AnimatePresence mode="wait">
          
          {/* Admin panel switch */}
          {(isAdminMode && currentUser.phone === '942691403') ? (
            <motion.div
              key="admin-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AdminPanel 
                currentUser={currentUser}
                users={users}
                deposits={deposits}
                withdrawals={withdrawals}
                giftCodes={giftCodes}
                transactions={transactions}
                onApproveDeposit={handleApproveDeposit}
                onRejectDeposit={handleRejectDeposit}
                onApproveWithdrawal={handleApproveWithdrawal}
                onRejectWithdrawal={handleRejectWithdrawal}
                onCreateGiftCode={handleCreateGiftCode}
                onDeleteGiftCode={handleDeleteGiftCode}
                onDeleteUser={handleDeleteUser}
                onUpdateUserPassword={handleUpdateUserPassword}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`${activeTab}-tab`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && (
                <Dashboard 
                  currentUser={currentUser}
                  activePlans={activePlans.filter(p => p.phone === currentUser.phone)}
                  transactions={transactions}
                  setActiveTab={setActiveTab}
                  onFastForward={handleFastForward24h}
                />
              )}

              {activeTab === 'plans' && (
                <Plans 
                  currentUser={currentUser}
                  activePlans={activePlans.filter(p => p.phone === currentUser.phone)}
                  onPurchasePlan={handlePurchasePlan}
                  setActiveTab={setActiveTab}
                />
              )}

              {activeTab === 'deposits' && (
                <Deposits 
                  currentUser={currentUser}
                  onSubmitDeposit={handleDepositSubmit}
                />
              )}

              {activeTab === 'withdrawals' && (
                <Withdrawals 
                  currentUser={currentUser}
                  activePlans={activePlans.filter(p => p.phone === currentUser.phone)}
                  onSubmitWithdrawal={handleWithdrawalSubmit}
                />
              )}

              {activeTab === 'affiliates' && (
                <Affiliates 
                  currentUser={currentUser}
                  users={users}
                  commissions={commissions}
                />
              )}

              {activeTab === 'support' && (
                <Profile 
                  currentUser={currentUser}
                  onRedeemGift={handleRedeemGiftCode}
                  giftCodes={giftCodes}
                />
              )}
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Footer */}
      <footer className="w-full bg-slate-900/40 border-t border-slate-800/80 py-4 text-center text-[10px] text-slate-500 font-mono relative z-10 select-none">
        <p>© 2026 MoneyAO. Todos os direitos reservados. Licenciado para operação em Angola (WAT, UTC+1).</p>
      </footer>

    </div>
  );
}
