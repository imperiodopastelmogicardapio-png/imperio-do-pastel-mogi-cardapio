import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, Bot, Send, CheckCircle2, Sparkles, RefreshCw } from 'lucide-react';

export const WhatsAppView: React.FC = () => {
  const { currentStore } = useAuth();
  const [enabled, setEnabled] = useState(true);
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'bot'; text: string }>>([
    { role: 'bot', text: `Olá! Sou o assistente virtual da ${currentStore?.name || 'Pastelaria Pro'}. Como posso te ajudar com o cardápio de pastéis ou seu pedido hoje?` },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendTestMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userText = inputMessage;
    setInputMessage('');
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setLoading(true);

    try {
      const res = await apiFetch<{ reply: string }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: userText, storeId: currentStore?.id }),
      });

      setMessages((prev) => [...prev, { role: 'bot', text: res.reply }]);
    } catch (e: any) {
      setMessages((prev) => [...prev, { role: 'bot', text: 'Erro ao conectar com a IA.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-emerald-600" />
            <span>Robô Inteligente WhatsApp (Gemini AI)</span>
          </h2>
          <p className="text-xs text-neutral-500">Atendimento automatizado com inteligência artificial para tirada de dúvidas e pedidos</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-neutral-600">Status do Bot:</span>
          <button
            onClick={() => setEnabled(!enabled)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
              enabled ? 'bg-emerald-600 text-white' : 'bg-neutral-200 text-neutral-700'
            }`}
          >
            {enabled ? 'Ativo' : 'Pausado'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Settings */}
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs space-y-4 text-xs">
          <h3 className="font-extrabold text-base text-neutral-900 flex items-center gap-2">
            <Bot className="w-5 h-5 text-amber-600" />
            <span>Configurações das Regras do Bot IA</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block font-bold text-neutral-700 mb-1">Nome da Pastelaria no Atendimento:</label>
              <input
                type="text"
                defaultValue={currentStore?.name}
                className="w-full p-2.5 border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Prompt de Instruções Especiais:</label>
              <textarea
                rows={5}
                defaultValue="Sempre ofereça caldo de cana gelado e o pastel especial de carne seca ao cliente. Seja muito simpático e responda em português claro."
                className="w-full p-2.5 border border-neutral-300 rounded-lg"
              />
            </div>

            <button className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-xs">
              Salvar Instruções da IA
            </button>
          </div>
        </div>

        {/* Live Simulator Chat */}
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs flex flex-col h-96">
          <div className="pb-3 border-b border-neutral-200 flex justify-between items-center">
            <span className="font-bold text-xs text-neutral-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Simulador de Teste de Atendimento WhatsApp
            </span>
            <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Gemini 2.5 Conectado
            </span>
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-2 custom-scrollbar">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`p-3 rounded-xl max-w-[80%] text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-amber-600 text-white font-medium rounded-br-none'
                      : 'bg-neutral-100 text-neutral-900 font-normal rounded-bl-none border border-neutral-200'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-neutral-200 flex gap-2">
            <input
              type="text"
              placeholder="Digite uma pergunta (Ex: Quais pastéis doces vocês têm?)..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendTestMessage()}
              className="flex-1 p-2 border border-neutral-300 rounded-lg text-xs"
            />
            <button
              onClick={handleSendTestMessage}
              disabled={loading}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg flex items-center gap-1"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
