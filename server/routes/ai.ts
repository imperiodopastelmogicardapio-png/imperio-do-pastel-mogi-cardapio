import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';
import { getDB } from '../db';

const router = Router();

router.post('/chat', async (req, res) => {
  const { message, storeId, history } = req.body;
  if (!message) {
    res.status(400).json({ error: 'Mensagem é obrigatória.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const db = getDB();
  const currentStoreId = storeId || 'store-matriz-01';
  const store = db.stores.find((s) => s.id === currentStoreId) || db.stores[0];
  const products = db.products.filter((p) => p.storeId === currentStoreId && p.available);
  const categories = db.categories.filter((c) => c.storeId === currentStoreId);

  const menuSummary = categories
    .map((cat) => {
      const catProds = products.filter((p) => p.categoryId === cat.id);
      return `${cat.name}:\n` + catProds.map((p) => `  - ${p.name}: R$ ${p.price.toFixed(2)} (${p.description})`).join('\n');
    })
    .join('\n\n');

  const systemInstruction = `Você é o assistente virtual inteligente de atendimento pelo WhatsApp e Cardápio da pastelaria "${store.name}".
Regras de Atendimento:
1. Responda com simpatia, em português do Brasil, de forma clara, educada e direta.
2. Seu objetivo é ajudar os clientes a conhecerem os sabores de pastéis, caldo de cana, acompanhamentos, tirarem dúvidas de horário de funcionamento e realizarem pedidos.
3. Cardápio Atualizado:
${menuSummary}
4. Horário de funcionamento: ${store.businessHours.map((h) => `${h.dayName}: ${h.isOpen ? h.shifts.map((s) => `${s.open} às ${s.close}`).join(', ') : 'Fechado'}`).join(' | ')}.
5. Taxa de entrega mínima: R$ ${store.minDeliveryOrder.toFixed(2)}. Tempo estimado de entrega: ${store.estimatedDeliveryTime}.
6. Se o cliente perguntar algo sobre status de pedido que você não possui, oriente-o a informar o número do pedido ou transferir para um atendente humano.
`;

  if (!apiKey) {
    // Graceful fallback if GEMINI_API_KEY is not configured
    res.json({
      reply: `[Modo de demonstração - IA Sem Chave API] Olá! Sou o assistente da ${store.name}. Temos deliciosos pastéis de carne, queijo, frango com catupiry, doces e caldo de cana gelado! Como posso te ajudar com seu pedido hoje?`,
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = 'gemini-2.5-flash';

    const response = await ai.models.generateContent({
      model,
      contents: [
        { role: 'user', parts: [{ text: `${systemInstruction}\n\nCliente: ${message}` }] },
      ],
    });

    const replyText = response.text || 'Desculpe, não consegui processar sua mensagem agora.';
    res.json({ reply: replyText });
  } catch (err: any) {
    console.error('Erro na API Gemini:', err);
    res.json({
      reply: `Olá! Sou o assistente da ${store.name}. Posso te ajudar com nossos sabores de pastéis salgados, doces e caldo de cana gelado. Qual é o seu pedido de hoje?`,
    });
  }
});

export default router;
