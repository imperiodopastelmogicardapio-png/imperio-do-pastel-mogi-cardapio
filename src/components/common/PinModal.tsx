import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Lock, Delete, X } from 'lucide-react';

interface PinModalProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const PinModal: React.FC<PinModalProps> = ({ onSuccess, onCancel }) => {
  const { authenticatePin } = useAuth();
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleKeyPress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      setError(null);
      if (newPin.length === 4) {
        verifyPin(newPin);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
    setError(null);
  };

  const verifyPin = (pinCode: string) => {
    const ok = authenticatePin(pinCode);
    if (ok) {
      onSuccess();
    } else {
      setError('PIN incorreto ou sem permissão para este módulo.');
      setPin('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xs w-full p-6 text-center space-y-5 border border-amber-200 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <button onClick={onCancel} className="text-neutral-400 hover:text-neutral-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-lg font-extrabold text-amber-950">Acesso Restrito</h3>
          <p className="text-xs text-neutral-500 mt-1">Digite seu PIN numérico de 4 dígitos para liberar este módulo</p>
        </div>

        {/* PIN Display Dots */}
        <div className="flex justify-center gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border-2 transition-all ${
                i < pin.length
                  ? 'bg-amber-600 border-amber-600 scale-110 shadow-xs'
                  : 'bg-neutral-100 border-neutral-300'
              }`}
            />
          ))}
        </div>

        {error && <div className="text-[11px] font-bold text-red-600 bg-red-50 p-2 rounded-lg">{error}</div>}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num)}
              className="py-3 bg-neutral-100 hover:bg-amber-100 text-neutral-900 hover:text-amber-950 font-black text-lg rounded-xl transition-all shadow-2xs active:scale-95"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleKeyPress('0')}
            className="py-3 bg-neutral-100 hover:bg-amber-100 text-neutral-900 hover:text-amber-950 font-black text-lg rounded-xl transition-all shadow-2xs active:scale-95"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="py-3 bg-red-50 hover:bg-red-100 text-red-700 font-bold flex items-center justify-center rounded-xl transition-all active:scale-95"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
