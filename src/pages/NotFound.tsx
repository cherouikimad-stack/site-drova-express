import React from 'react';
import { BrandLogo } from '../components/common/BrandLogo.tsx';
import { ArrowLeft, Home, Search } from 'lucide-react';

interface NotFoundProps {
  onNavigate: (path: string) => void;
}

export const NotFound: React.FC<NotFoundProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#0C0C0C] text-white flex items-center justify-center px-4 py-24">
      <div className="max-w-md w-full bg-[#141414] border border-white/10 rounded-2xl p-8 sm:p-10 text-center shadow-2xl space-y-6">
        <BrandLogo size="md" className="mx-auto" />

        <div className="space-y-2">
          <div className="text-6xl sm:text-7xl font-mono font-black text-[#FF0000] tracking-wider">
            404
          </div>
          <h2 className="text-xl font-bold text-white">
            Page Introuvable / الصفحة غير موجودة
          </h2>
          <p className="text-xs text-neutral-400 leading-relaxed">
            L'adresse demandée n'existe pas ou a été déplacée. Même si « Nothing is far away », cette destination est introuvable.
          </p>
        </div>

        <div className="pt-2 flex flex-col gap-3">
          <button
            onClick={() => onNavigate('/')}
            className="w-full py-3 bg-[#FF0000] hover:bg-[#e00000] text-white text-xs font-bold uppercase tracking-wider rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <Home className="w-4 h-4" />
            <span>Retour à l'accueil</span>
          </button>
          <button
            onClick={() => onNavigate('/tracking')}
            className="w-full py-2.5 bg-[#1C1C1C] hover:bg-[#252525] border border-white/10 text-neutral-300 text-xs font-semibold rounded-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Suivre un colis</span>
          </button>
        </div>
      </div>
    </div>
  );
};
