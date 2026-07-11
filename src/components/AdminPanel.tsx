import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, Users, ArrowUpRight, ArrowDownLeft, FileText, Check, 
  X, Trash2, Plus, Gift, CreditCard, ExternalLink, Calendar, Ban,
  Eye, EyeOff
} from 'lucide-react';
import { User, Deposit, Withdrawal, GiftCode, Transaction } from '../types';

interface AdminPanelProps {
  currentUser: User;
  users: User[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  giftCodes: GiftCode[];
  transactions: Transaction[];
  onApproveDeposit: (depositId: string) => void;
  onRejectDeposit: (depositId: string) => void;
  onApproveWithdrawal: (withdrawalId: string) => void;
  onRejectWithdrawal: (withdrawalId: string) => void;
  onCreateGiftCode: (code: string, amount: number, maxUses: number) => void;
  onDeleteGiftCode: (codeId: string) => void;
  onDeleteUser: (phone: string) => void;
  onUpdateUserPassword: (phone: string, newPassword: string) => void;
}

export default function AdminPanel({
  currentUser,
  users,
  deposits,
  withdrawals,
  giftCodes,
  transactions,
  onApproveDeposit,
  onRejectDeposit,
  onApproveWithdrawal,
  onRejectWithdrawal,
  onCreateGiftCode,
  onDeleteGiftCode,
  onDeleteUser,
  onUpdateUserPassword
}: AdminPanelProps) {
  
  const [activeSubTab, setActiveSubTab] = useState<'deposits' | 'withdrawals' | 'giftcodes' | 'users'>('deposits');
  
  // Gift code generator state
  const [newCode, setNewCode] = useState('');
  const [giftAmount, setGiftAmount] = useState('');
  const [maxUses, setMaxUses] = useState('1');

  // Selected receipt popup state
  const [receiptUrlPopup, setReceiptUrlPopup] = useState<string | null>(null);

  // User password management state
  const [usrPasswords, setUsrPasswords] = useState<Record<string, string>>({});
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  const handlePasswordChange = (phone: string, value: string) => {
    setUsrPasswords(prev => ({ ...prev, [phone]: value }));
  };

  const togglePasswordVisibility = (phone: string) => {
    setVisiblePasswords(prev => ({ ...prev, [phone]: !prev[phone] }));
  };

  const handleSavePassword = (phone: string, originalPassword?: string) => {
    const newPass = usrPasswords[phone]?.trim();
    if (newPass === undefined || newPass === '') {
      alert("A palavra-passe não pode estar vazia.");
      return;
    }
    if (newPass === originalPassword) {
      alert("A palavra-passe é idêntica à atual.");
      return;
    }
    onUpdateUserPassword(phone, newPass);
    alert("Palavra-passe alterada com sucesso!");
    // Clear local changed state
    setUsrPasswords(prev => {
      const updated = { ...prev };
      delete updated[phone];
      return updated;
    });
  };

  // Statistics calculations
  const stats = useMemo(() => {
    const totalUsers = users.length;
    const pendingDep = deposits.filter(d => d.status === 'pending').length;
    const pendingWith = withdrawals.filter(w => w.status === 'pending').length;
    
    // Sum all approved deposits volume
    const depositVolume = deposits
      .filter(d => d.status === 'approved')
      .reduce((sum, d) => sum + d.amount, 0);

    return {
      totalUsers,
      pendingDep,
      pendingWith,
      depositVolume
    };
  }, [users, deposits, withdrawals]);

  // Handle gift code form submission
  const handleCreateGift = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCode.trim().toUpperCase().replace(/\s+/g, '');
    const amount = Number(giftAmount);
    const uses = Number(maxUses || 1);

    if (!code || isNaN(amount) || amount <= 0) {
      alert("Por favor, preencha os dados do bónus corretamente.");
      return;
    }

    onCreateGiftCode(code, amount, uses);
    alert(`Código de presente ${code} criado com sucesso!`);
    setNewCode('');
    setGiftAmount('');
    setMaxUses('1');
  };

  // Handle delete gift code
  const handleDeleteGift = (id: string, code: string) => {
    if (window.confirm(`Deseja eliminar definitivamente o código de presente "${code}"?`)) {
      onDeleteGiftCode(id);
    }
  };

  // Handle delete user
  const handleDeleteUserClick = (phone: string, name: string) => {
    const confirmMsg = `ATENÇÃO DE SEGURANÇA CRÍTICA!

Tem certeza absoluta que deseja excluir definitivamente o utilizador ${name} (${phone}) do sistema?

Esta ação é IRREVERSÍVEL e removerá completamente:
- Perfil do utilizador
- Todos os depósitos efetuados
- Todos os investimentos ativos
- Todas as comissões de rede geradas
- Todo o histórico de transações

Deseja continuar?`;

    if (window.confirm(confirmMsg)) {
      onDeleteUser(phone);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans pb-12 selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Header */}
      <div className="bg-red-950/20 p-6 rounded-2xl border border-red-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-red-400 uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            Painel de Auditoria & Administração
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Modo Auditor ativo. Utilize esta interface para aprovar comprovativos de depósitos, gerir saques de utilizadores, criar gift codes e moderar contas em tempo real.
          </p>
        </div>
        <div className="text-xs font-semibold text-red-400 bg-red-500/10 border border-red-500/10 px-3 py-1.5 rounded-lg flex items-center gap-1.5 self-start">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          MODO ADMIN ATIVO
        </div>
      </div>

      {/* Admin Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Total Utilizadores</span>
          <div className="text-2xl font-black text-white mt-2">{stats.totalUsers}</div>
        </div>
        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Depósitos Pendentes</span>
          <div className={`text-2xl font-black mt-2 ${stats.pendingDep > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
            {stats.pendingDep}
          </div>
        </div>
        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Saques Pendentes</span>
          <div className={`text-2xl font-black mt-2 ${stats.pendingWith > 0 ? 'text-amber-400' : 'text-slate-400'}`}>
            {stats.pendingWith}
          </div>
        </div>
        <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800">
          <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Volume de Depósitos</span>
          <div className="text-xl font-bold text-emerald-400 mt-2 font-mono">{stats.depositVolume.toLocaleString('pt-PT')} Kz</div>
        </div>
      </div>

      {/* Admin Subtabs Menu */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
        <button
          onClick={() => setActiveSubTab('deposits')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer transition-all ${
            activeSubTab === 'deposits' 
              ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          Depósitos ({deposits.filter(d => d.status === 'pending').length})
        </button>
        <button
          onClick={() => setActiveSubTab('withdrawals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer transition-all ${
            activeSubTab === 'withdrawals' 
              ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          Levantamentos ({withdrawals.filter(w => w.status === 'pending').length})
        </button>
        <button
          onClick={() => setActiveSubTab('giftcodes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer transition-all ${
            activeSubTab === 'giftcodes' 
              ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          Códigos de Presente ({giftCodes.length})
        </button>
        <button
          onClick={() => setActiveSubTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer transition-all ${
            activeSubTab === 'users' 
              ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
              : 'text-slate-400 hover:text-white hover:bg-slate-800/20'
          }`}
        >
          Utilizadores ({users.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        
        {/* Subtab 1: Deposits Auditing */}
        {activeSubTab === 'deposits' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Comprovativos de Depósitos em Auditoria</h3>

            {deposits.filter(d => d.status === 'pending').length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs font-medium">
                Nenhum depósito pendente para aprovação no momento.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {deposits.filter(d => d.status === 'pending').map((dep) => (
                  <div key={dep.id} className="bg-slate-950 p-5 rounded-xl border border-slate-850 flex flex-col justify-between">
                    <div className="space-y-4">
                      
                      {/* User Header */}
                      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                        <div>
                          <p className="text-xs font-bold text-white">{dep.userName}</p>
                          <p className="text-[9px] text-slate-500 font-mono">{dep.phone}</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/10">
                          {dep.amount.toLocaleString('pt-PT')} Kz
                        </span>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 gap-3 text-[10px]">
                        <div>
                          <span className="text-slate-500 uppercase font-semibold">Método:</span>
                          <p className="text-white font-medium capitalize">{dep.method === 'crypto' ? 'Cripto TRC20' : `Banco (${dep.bankName})`}</p>
                        </div>
                        <div>
                          <span className="text-slate-500 uppercase font-semibold">ID Transação:</span>
                          <p className="text-white font-mono break-all font-bold">{dep.txId}</p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-500 uppercase font-semibold">Ficheiro Comprovativo:</span>
                          <div className="flex items-center gap-1.5 mt-1">
                            <FileText className="h-4 w-4 text-emerald-400" />
                            <span className="text-slate-300 font-bold truncate max-w-[160px]">{dep.receiptName}</span>
                            <button
                              onClick={() => setReceiptUrlPopup(dep.receiptUrl)}
                              className="text-[9px] text-emerald-400 hover:text-emerald-300 hover:underline flex items-center gap-0.5 cursor-pointer font-bold ml-auto"
                            >
                              <span>Visualizar</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Actions buttons */}
                    <div className="flex gap-2.5 mt-5 pt-3 border-t border-slate-900">
                      <button
                        onClick={() => onRejectDeposit(dep.id)}
                        className="flex-1 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-xs font-bold cursor-pointer transition-colors flex items-center justify-center gap-1"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Rejeitar</span>
                      </button>
                      <button
                        onClick={() => onApproveDeposit(dep.id)}
                        className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-1 shadow-lg shadow-emerald-500/5"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Aprovar Depósito</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Subtab 2: Withdrawals Auditing */}
        {activeSubTab === 'withdrawals' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Pedidos de Levantamentos em Fila</h3>

            {withdrawals.filter(w => w.status === 'pending').length === 0 ? (
              <div className="text-center py-10 text-slate-500 text-xs font-medium">
                Nenhuma solicitação de levantamento pendente.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider text-[9px]">
                      <th className="py-3 px-4 font-bold">Utilizador</th>
                      <th className="py-3 px-4 font-bold">Banco</th>
                      <th className="py-3 px-4 font-bold">Titular da Conta</th>
                      <th className="py-3 px-4 font-bold">IBAN / Contacto</th>
                      <th className="py-3 px-4 font-bold text-right">Montante</th>
                      <th className="py-3 px-4 font-bold text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-slate-300">
                    {withdrawals.filter(w => w.status === 'pending').map((withdr) => (
                      <tr key={withdr.id} className="hover:bg-slate-950/20">
                        <td className="py-3 px-4">
                          <p className="font-bold text-white">{withdr.userName}</p>
                          <p className="text-[9px] text-slate-500 font-mono">{withdr.phone}</p>
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-300">{withdr.bankName}</td>
                        <td className="py-3 px-4 text-slate-300">{withdr.accountHolder}</td>
                        <td className="py-3 px-4 font-mono text-slate-400">{withdr.iban}</td>
                        <td className="py-3 px-4 text-right font-extrabold text-white font-mono">
                          {withdr.amount.toLocaleString('pt-PT')} Kz
                        </td>
                        <td className="py-3 px-4 text-center">
                          <div className="inline-flex gap-1.5 justify-center">
                            <button
                              onClick={() => onRejectWithdrawal(withdr.id)}
                              className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer"
                              title="Recusar Levantamento e Devolver Saldo"
                            >
                              <X className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => onApproveWithdrawal(withdr.id)}
                              className="p-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/10 text-emerald-400 rounded-lg transition-all cursor-pointer"
                              title="Confirmar Conclusão da Transferência"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Subtab 3: Gift Codes Generation */}
        {activeSubTab === 'giftcodes' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Creator Form */}
            <div className="lg:col-span-1 bg-slate-950 p-5 rounded-xl border border-slate-850">
              <form onSubmit={handleCreateGift} className="space-y-4">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-red-400" />
                  Gerar Novo Código
                </h3>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Código Único</label>
                  <input
                    type="text"
                    required
                    placeholder="EX: NATAL-AO-2026"
                    value={newCode}
                    onChange={e => setNewCode(e.target.value.toUpperCase().replace(/\s+/g, ''))}
                    className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono text-xs uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Valor de Bónus (Kz)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Ex: 5000"
                    value={giftAmount}
                    onChange={e => setGiftAmount(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Nº de Utilizações Máximas</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="1"
                    value={maxUses}
                    onChange={e => setMaxUses(e.target.value)}
                    className="block w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white font-mono text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg text-xs font-bold bg-red-500 hover:bg-red-400 text-slate-950 active:scale-95 transition-all cursor-pointer"
                >
                  Criar Código de Presente
                </button>
              </form>
            </div>

            {/* List of existing gift codes */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Códigos Disponíveis no Sistema</h3>
              
              {giftCodes.length === 0 ? (
                <div className="text-center py-10 text-slate-600 text-xs">
                  Nenhum código de presente registado. Crie um no formulário ao lado.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {giftCodes.map(gc => (
                    <div key={gc.id} className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-mono font-bold text-white bg-red-500/15 px-2 py-0.5 rounded border border-red-500/10">
                          {gc.code}
                        </span>
                        <div className="space-y-0.5 mt-2.5 text-[10px] text-slate-400">
                          <p>Bónus: <strong className="text-emerald-400">{gc.amount.toLocaleString('pt-PT')} Kz</strong></p>
                          <p>Usos: <strong className="text-white">{gc.uses} / {gc.maxUses}</strong></p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteGift(gc.id, gc.code)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 rounded-lg transition-colors cursor-pointer"
                        title="Eliminar Código"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* Subtab 4: Users Management List */}
        {activeSubTab === 'users' && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Ficha de Utilizadores Ativos no Sistema</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 uppercase tracking-wider text-[9px]">
                    <th className="py-3 px-4 font-bold">Utilizador</th>
                    <th className="py-3 px-4 font-bold">Contacto Telefónico</th>
                    <th className="py-3 px-4 font-bold">Função / Cargo</th>
                    <th className="py-3 px-4 font-bold">Referido Por</th>
                    <th className="py-3 px-4 font-bold text-right">Saldo da Carteira</th>
                    <th className="py-3 px-4 font-bold text-center">Palavra-passe</th>
                    <th className="py-3 px-4 font-bold text-center">Excluir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-slate-300">
                  {users.map((usr) => (
                    <tr key={usr.phone} className="hover:bg-slate-950/20">
                      <td className="py-3 px-4 font-bold text-white flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] text-emerald-400 font-bold">
                          {usr.name.substring(0, 2).toUpperCase()}
                        </div>
                        {usr.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-400">{usr.phone}</td>
                      <td className="py-3 px-4 capitalize">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          usr.role === 'admin' ? 'bg-red-500/10 text-red-400 border border-red-500/10' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {usr.role === 'admin' ? 'Administrador' : 'Utilizador'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-500">{usr.referredBy || '-'}</td>
                      <td className="py-3 px-4 text-right font-extrabold text-emerald-400 font-mono">
                        {usr.balance.toLocaleString('pt-PT')} Kz
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5 justify-center">
                          <input
                            type={visiblePasswords[usr.phone] ? "text" : "password"}
                            value={usrPasswords[usr.phone] !== undefined ? usrPasswords[usr.phone] : (usr.password || '123456')}
                            onChange={(e) => handlePasswordChange(usr.phone, e.target.value)}
                            className="w-24 px-2 py-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-mono text-white text-center focus:outline-none focus:border-emerald-500 transition-colors"
                          />
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility(usr.phone)}
                            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-all cursor-pointer"
                            title={visiblePasswords[usr.phone] ? "Ocultar senha" : "Ver senha"}
                          >
                            {visiblePasswords[usr.phone] ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                          {usrPasswords[usr.phone] !== undefined && usrPasswords[usr.phone] !== usr.password && (
                            <button
                              type="button"
                              onClick={() => handleSavePassword(usr.phone, usr.password)}
                              className="p-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded transition-all cursor-pointer font-bold"
                              title="Gravar Nova Palavra-passe"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleDeleteUserClick(usr.phone, usr.name)}
                          disabled={usr.phone === currentUser.phone} // cannot delete oneself
                          className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 rounded-lg transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          title="Eliminar Utilizador Definitivamente"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Full-Fidelity Visualizer Document Receipt Popup Modal */}
      {receiptUrlPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm" onClick={() => setReceiptUrlPopup(null)} />
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 relative z-10 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-emerald-400" />
                <div>
                  <h4 className="font-bold text-white text-sm">Visualizador de Documentos & Comprovativos</h4>
                  <p className="text-[9px] text-slate-500">Verificação eletrónica de aportes no sistema MoneyAO</p>
                </div>
              </div>
              <button
                onClick={() => setReceiptUrlPopup(null)}
                className="text-slate-400 hover:text-white rounded-lg p-1 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Document display container */}
            <div className="flex-1 overflow-auto bg-slate-950 border border-slate-850 rounded-xl p-8 flex flex-col items-center justify-center min-h-[300px]">
              
              {/* If it is an uploaded image, we can render the object url directly! */}
              {receiptUrlPopup.startsWith('blob:') || receiptUrlPopup.startsWith('data:image') ? (
                <img 
                  src={receiptUrlPopup} 
                  alt="Comprovante de pagamento" 
                  className="max-h-[50vh] max-w-full rounded-lg object-contain shadow-md"
                  referrerPolicy="no-referrer"
                />
              ) : (
                // Custom beautiful dummy digital receipt graphic
                <div className="w-full max-w-sm bg-white text-slate-900 p-6 rounded-lg shadow-xl font-mono text-xs border border-slate-300">
                  <div className="text-center border-b border-dashed border-slate-400 pb-4 mb-4">
                    <h5 className="font-black text-sm tracking-widest text-emerald-600">MONEYAO COMPROVANTE</h5>
                    <p className="text-[9px] text-slate-500">Aportes Internacionais, S.A.</p>
                    <p className="text-[9px] text-slate-500">Luanda, Angola</p>
                  </div>
                  
                  <div className="space-y-2 text-[10px]">
                    <div className="flex justify-between">
                      <span>Ref Transação:</span>
                      <span className="font-bold">M_DEP_MOCK_10293</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Data de Processamento:</span>
                      <span>{new Date().toLocaleDateString('pt-PT')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Destino:</span>
                      <span className="font-bold">Aportes MoneyAO BAI</span>
                    </div>
                    <div className="flex justify-between border-t border-dashed border-slate-300 pt-2 mt-2 font-bold text-xs text-emerald-700">
                      <span>Montante Creditado:</span>
                      <span>80.000,00 Kz</span>
                    </div>
                  </div>

                  <div className="text-center border-t border-dashed border-slate-300 pt-4 mt-6 text-[8px] text-slate-400 leading-normal">
                    Este documento é a representação visual do comprovativo enviado eletronicamente pelo utilizador de forma segura.
                  </div>
                </div>
              )}

            </div>

            <button
              onClick={() => setReceiptUrlPopup(null)}
              className="w-full mt-4 py-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-400 hover:text-white rounded-xl transition-all cursor-pointer"
            >
              Fechar Visualizador
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
