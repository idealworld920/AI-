/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { getLegalDoc, LegalDocId } from './legalContent';

interface LegalModalProps {
  docId: LegalDocId;
  lang: string;
  onClose: () => void;
}

export function LegalModal({ docId, lang, onClose }: LegalModalProps) {
  const doc = getLegalDoc(docId, lang);
  const closeLabel = lang === 'ko' ? '닫기' : lang === 'ja' ? '閉じる' : 'Close';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center px-4 sm:px-0"
    >
      <div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="relative w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden glass bg-white/80 dark:bg-[#0f172a]/90 border-white/40 dark:border-white/10 rounded-3xl shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-black/10 dark:border-white/10">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{doc.title}</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{doc.effectiveDate}</p>
          </div>
          <button
            onClick={onClose}
            aria-label={closeLabel}
            className="p-2 -mr-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-5 space-y-6">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{doc.intro}</p>

          {doc.sections.map((section, i) => (
            <div key={i} className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{section.heading}</h3>
              {section.body.map((line, j) => (
                <p key={j} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-black/10 dark:border-white/10">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
          >
            {closeLabel}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
