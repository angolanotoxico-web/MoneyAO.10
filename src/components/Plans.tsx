import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, TrendingUp, HelpCircle, Check, X, CreditCard, ChevronRight } from 'lucide-react';
import { User, InvestmentPlan, ActivePlan } from '../types';
import { Zp } from '../data/plans';

interface PlansProps {
  currentUser: User;
  activePlans: ActivePlan[];
  onPurchasePlan: (plan: InvestmentPlan) => void;
  setActiveTab: (tab: string) => void;
}

export default function Plans({
  currentUser,
  activePlans,
  onPurchasePlan,
  setActiveTab
}: PlansProps) {
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handlePurchaseClick = (plan: InvestmentPlan) => {
    const activeCount = activePlans.filter(p => p.planId === plan.id && p.status === 'active').length;
    if (activeCount >= 5) return; // Limit reached
    if (currentUser.balance < plan.aporte) return; // Insufficient balance
    
    setSelectedPlan(plan);
  };

  const confirmPurchase = () => {
    if (!selectedPlan) return;
    
    onPurchasePlan(selectedPlan);
    setSuccessMsg(`Plano ${selectedPlan.name} ativado com sucesso!`);
    setSelectedPlan(null);
    
    setTimeout(() => {
      setSuccessMsg(null);
    }, 3000);
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans pb-12 selection:bg-emerald-500 selection:text-slate-900">
      
      {/* Header */}
      <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800/80">
        <h1 className="text-xl font-bold text-white uppercase tracking-wider flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-400" />
          Planos de Investimento AO
        </h1>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
          Selecione o seu plano e ative canais automáticos de rendimento passivo. Cada plano rende juros creditados a cada 24 horas na sua carteira. Pode manter até <strong className="text-emerald-400">5 planos ativos de cada categoria</strong> em simultâneo.
        </p>
      </div>

      {successMsg && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium flex items-center gap-2"
        >
          <Check className="h-4 w-4" />
          {successMsg}
        </motion.div>
      )}

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Zp.map((plan) => {
          const activeCount = activePlans.filter(p => p.planId === plan.id && p.status === 'active').length;
          const isLimitReached = activeCount >= 5;
          const isSufficientBalance = currentUser.balance >= plan.aporte;

          return (
            <motion.div
              key={plan.id}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              className={`rounded-2xl bg-slate-900/40 border p-6 flex flex-col justify-between relative overflow-hidden ${
                isLimitReached 
                  ? 'border-slate-800/50 opacity-75' 
                  : isSufficientBalance 
                    ? 'border-slate-800 hover:border-emerald-500/40' 
                    : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              {/* Highlight background glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

              <div>
                {/* Card Title & Badges */}
                <div className="flex justify-between items-center mb-5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-black text-white tracking-tight">{plan.name}</span>
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2 py-0.5 rounded-md font-bold">
                      ~{(plan.dailyReturn / plan.aporte * 100).toFixed(1)}% / dia
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-semibold font-mono bg-slate-950 px-2 py-0.5 rounded-md border border-slate-850">
                    Ativos: {activeCount}/5
                  </span>
                </div>

                {/* Main Price */}
                <div className="mb-6 bg-slate-950 p-4 rounded-xl border border-slate-850">
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">Aporte Obrigatório</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black text-white tracking-tight">{plan.aporte.toLocaleString('pt-PT')}</span>
                    <span className="text-xs font-bold text-emerald-400 font-mono">Kz</span>
                  </div>
                </div>

                {/* Returns Table */}
                <div className="space-y-2.5 text-xs mb-8">
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                    <span className="text-slate-400 flex items-center gap-1">Rendimento Diário</span>
                    <span className="font-bold text-emerald-400 font-mono">+{plan.dailyReturn.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                    <span className="text-slate-400">Rendimento Mensal</span>
                    <span className="font-semibold text-white font-mono">+{plan.monthlyReturn.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/40">
                    <span className="text-slate-400">Retorno em 100 Dias</span>
                    <span className="font-semibold text-white font-mono">+{plan.oneHundredDaysReturn.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-400">Rendimento Anual</span>
                    <span className="font-bold text-emerald-500 font-mono">+{plan.annualReturn.toLocaleString('pt-PT')} Kz</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div>
                {isLimitReached ? (
                  <button
                    disabled
                    className="w-full py-3 rounded-xl text-xs font-bold bg-slate-950 text-slate-600 border border-slate-800 cursor-not-allowed"
                  >
                    Limite de 5/5 Atingido
                  </button>
                ) : !isSufficientBalance ? (
                  <div className="space-y-2">
                    <button
                      disabled
                      className="w-full py-3 rounded-xl text-xs font-bold bg-slate-950 text-slate-500 border border-slate-850 cursor-not-allowed"
                    >
                      Saldo Insuficiente
                    </button>
                    <button
                      onClick={() => setActiveTab('deposits')}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/30 transition-all cursor-pointer"
                    >
                      <span>Depositar Kwanza</span>
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => handlePurchaseClick(plan)}
                    className="w-full py-3 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 active:scale-95 transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
                  >
                    Comprar Plano ({plan.aporte.toLocaleString('pt-PT')} Kz)
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPlan(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 relative z-10 shadow-2xl"
              id="confirm-purchase-modal"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-emerald-400" />
                  <h3 className="font-bold text-white text-base">Confirmar Ativação</h3>
                </div>
                <button
                  onClick={() => setSelectedPlan(null)}
                  className="text-slate-400 hover:text-white rounded-lg p-1 hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Tem certeza que deseja comprar e ativar o plano <strong className="text-white">{selectedPlan.name}</strong> por <strong className="text-emerald-400">{selectedPlan.aporte.toLocaleString('pt-PT')} Kz</strong>?
                </p>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Saldo Atual:</span>
                    <span className="text-slate-300 font-mono">{currentUser.balance.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-500">Preço do Plano:</span>
                    <span className="text-rose-400 font-mono">-{selectedPlan.aporte.toLocaleString('pt-PT')} Kz</span>
                  </div>
                  <div className="flex justify-between text-xs border-t border-slate-800 pt-2 font-bold">
                    <span className="text-slate-400">Novo Saldo Restante:</span>
                    <span className="text-emerald-400 font-mono">{(currentUser.balance - selectedPlan.aporte).toLocaleString('pt-PT')} Kz</span>
                  </div>
                </div>

                <div className="bg-emerald-500/5 p-3.5 rounded-lg border border-emerald-500/10 flex gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Este plano creditará <strong className="text-emerald-400">+{selectedPlan.dailyReturn.toLocaleString('pt-PT')} Kz</strong> de rendimentos automáticos a cada 24 horas na sua carteira.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setSelectedPlan(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-800 hover:bg-slate-800 text-xs text-slate-400 hover:text-white font-bold cursor-pointer transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmPurchase}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-lg shadow-emerald-500/10"
                >
                  Confirmar Compra
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
