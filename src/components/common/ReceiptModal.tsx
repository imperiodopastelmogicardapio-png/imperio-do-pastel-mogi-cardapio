import React, { useState, useEffect } from 'react';
import { X, Printer, Check } from 'lucide-react';
import { apiFetch } from '../../services/api';

interface ReceiptModalProps {
  orderId: string | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ orderId, onClose }) => {
  const [receiptText, setReceiptText] = useState<string>('Carregando cupom não fiscal...');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (orderId) {
      apiFetch<string>(`/orders/${orderId}/print`, { headers: { Accept: 'text/plain' } })
        .then((text) => setReceiptText(typeof text === 'string' ? text : JSON.stringify(text, null, 2)))
        .catch(() => setReceiptText('Erro ao gerar cupom para impressão.'));
    }
  }, [orderId]);

  if (!orderId) return null;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`<pre style="font-family: monospace; font-size: 13px; font-weight: bold; padding: 20px;">${receiptText}</pre>`);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-amber-50 rounded-xl shadow-2xl max-w-md w-full border border-amber-200 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 bg-amber-800 text-amber-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-amber-300" />
            <h3 className="font-bold text-lg">Impressão do Pedido</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-amber-700 rounded-lg transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto font-mono text-xs text-neutral-800 bg-amber-50 border-y border-amber-200 leading-relaxed whitespace-pre-wrap select-all">
          {receiptText}
        </div>

        <div className="p-4 bg-amber-100/60 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              navigator.clipboard.writeText(receiptText);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="flex-1 py-2.5 px-4 rounded-lg border border-amber-300 text-amber-900 font-medium hover:bg-amber-200 flex items-center justify-center gap-2 text-sm transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : null}
            {copied ? 'Copiado!' : 'Copiar Texto'}
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center justify-center gap-2 text-sm shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            Imprimir Cupom
          </button>
        </div>
      </div>
    </div>
  );
};
