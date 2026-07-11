import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownLeft, AlertCircle, Landmark, CheckCircle, HelpCircle } from 'lucide-react';
import { User, ActivePlan } from '../types';

interface WithdrawalsProps {
  currentUser: User;
  activePlans: ActivePlan[];
  onSubmitWithdrawal: (amount: number, bankName: string, accountHolder: string, iban: string) => void;
}

export default function Withdrawals({
  currentUser,
  activePlans,
  onSubmitWithdrawal
}: WithdrawalsProps) {
  const [bank, setBank] = useState('BAI');
  const [amount, setAmount] = useState('');
  const [holder, setHolder] = useState(currentUser.name);
  const [iban, setIban] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const hasActivePlan = activePlans.some(p => p.status === 'active');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount < 3000) {
      setError("O valor mínimo para qualquer levantamento é de 3.000 Kz.");
      return;
    }

    if (numericAmount > currentUser.balance) {
      setError("Saldo insuficiente na carteira para efetuar este levantamento.");
      return;
    }

    if (!hasActivePlan) {
      setError("Operação recusada. De acordo com os termos (FAQ 3), apenas investidores com pelo menos um plano ativo podem efetuar levantamentos.");
      return;
    }

    if (!holder.trim()) {
      setError("Por favor, indique o titular da conta bancária de destino.");
      return;
    }

    if (!iban.trim()) {
      setError("O IBAN de destino é obrigatório.");
      return;
    }

    onSubmitWithdrawal(numericAmount, bank, holder, iban);
    setSuccess(`Solicitação de levantamento de ${numericAmount.toLocaleString('pt-PT')} Kz enviada com sucesso! Aguarde a validação do administrador (até 24 horas).`);
    setAmount('');
    setIban('');
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans pb-12 selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Header */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h1 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <ArrowDownLeft className="h-5 w-5 text-emerald-400" />
          Solicitar Levantamento de Saldo
        </h1>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Retire os seus lucros acumulados diretamente para a sua conta bancária pessoal em Angola ou carteira mobile de eleição. Certifique-se de que o nome do titular corresponde exatamente ao seu perfil registado.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (Span 2) - Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-5">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">Formulário de Transferência</h3>

            {error && (
              <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium flex gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium flex gap-2">
                <CheckCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Bank Selector */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Banco de Destino
                </label>
                <select
                  value={bank}
                  onChange={e => setBank(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-emerald-500 transition-colors text-sm font-semibold"
                >
                  <option value="BAI">Banco BAI</option>
                  <option value="Standard Bank">Standard Bank</option>
                  <option value="BFA">Banco BFA</option>
                  <option value="BIC">Banco BIC</option>
                </select>
              </div>

              {/* Amount field */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Montante a Levantar (Kz)
                </label>
                <input
                  type="number"
                  required
                  min="3000"
                  placeholder="Mínimo 3000 Kz"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono"
                />
              </div>

              {/* Account Holder */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Titular da Conta de Destino
                </label>
                <input
                  type="text"
                  required
                  placeholder="Introduza o nome do titular"
                  value={holder}
                  onChange={e => setHolder(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-semibold"
                />
              </div>

              {/* IBAN / Phone */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  IBAN do Destinatário (ou Telefone se Carteira)
                </label>
                <input
                  type="text"
                  required
                  placeholder="AO06.0000..."
                  value={iban}
                  onChange={e => setIban(e.target.value)}
                  className="block w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono"
                />
              </div>

            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
            >
              Solicitar Levantamento
            </button>
          </form>
        </div>

        {/* Right Column - Status information */}
        <div className="space-y-6">
          
          {/* Quick Balance display */}
          <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80 space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Disponível para Levantamento</h3>
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850">
              <span className="text-[10px] font-semibold text-slate-500 block mb-1">Saldo da Carteira</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-white">{currentUser.balance.toLocaleString('pt-PT')}</span>
                <span className="text-xs font-semibold text-emerald-400 font-mono">Kz</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800/40">
                <span className="text-slate-400">Plano Ativo Obrigatório:</span>
                <span className={`font-bold ${hasActivePlan ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {hasActivePlan ? '✓ Confirmado' : '✗ Em falta'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/40">
                <span className="text-slate-400">Levantamento Mínimo:</span>
                <span className="font-semibold text-white font-mono">3.000 Kz</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Taxa de Saque:</span>
                <span className="font-bold text-emerald-400">0% (Sem taxas ocultas)</span>
              </div>
            </div>
          </div>

          {/* Quick instructions box */}
          <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80 flex gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-white">Informação Importante</p>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                De acordo com os regulamentos de segurança, os levantamentos são processados em até <strong className="text-white">24 horas úteis</strong>. Para segurança extra e combate ao branqueamento de capitais, a conta bancária beneficiária deve ser em nome do utilizador titular cadastrado.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
