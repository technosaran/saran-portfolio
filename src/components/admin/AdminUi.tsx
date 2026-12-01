'use client';

import React, { useState } from 'react';
import { Trash2, X } from 'lucide-react';

export const ADMIN_CARD_CLASS =
  'rounded-lg border border-[#1e222d] bg-[#0f1117]';

export const ADMIN_INPUT_CLASS =
  'mt-1.5 block w-full rounded-md border border-[#242936] bg-[#0b0c10] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/70 focus:outline-none transition-colors';

export const ADMIN_LABEL_CLASS =
  'block text-xs font-medium text-zinc-300';

export const ADMIN_PRIMARY_BTN_CLASS =
  'inline-flex items-center justify-center gap-1.5 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 font-medium px-4 py-2 text-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

export const ADMIN_SECONDARY_BTN_CLASS =
  'inline-flex items-center justify-center gap-1.5 rounded-md border border-[#242936] bg-[#0b0c10] hover:border-zinc-500 text-zinc-300 hover:text-white px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50';

interface InlineDeleteButtonProps {
  label: string;
  onConfirm: () => Promise<void> | void;
  compact?: boolean;
}

/**
 * Two-step inline delete control avoiding native blocking browser confirm dialogs.
 */
export function InlineDeleteButton({ label, onConfirm, compact = false }: InlineDeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (confirming) {
    return (
      <div className="inline-flex items-center gap-1 shrink-0">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onConfirm();
            } finally {
              setBusy(false);
              setConfirming(false);
            }
          }}
          className="rounded border border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25 px-2 py-1 text-[11px] font-medium text-rose-300 transition-colors cursor-pointer disabled:opacity-50"
        >
          {busy ? 'Deleting...' : 'Delete'}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setConfirming(false)}
          aria-label="Cancel delete"
          className="rounded border border-[#242936] bg-[#0b0c10] hover:border-zinc-500 p-1 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      aria-label={label}
      title={label}
      className={
        compact
          ? 'text-zinc-500 hover:text-rose-400 transition-colors ml-1 cursor-pointer'
          : 'text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 p-1.5 rounded-md transition-colors cursor-pointer'
      }
    >
      {compact ? '×' : <Trash2 className="h-3.5 w-3.5" />}
    </button>
  );
}
