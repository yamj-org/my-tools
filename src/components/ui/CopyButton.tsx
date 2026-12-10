'use client';

import { Check, Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';

const RESET_DELAY_MS = 1500;

export const CopyButton = (props: {
  getText: () => string;
  label?: string;
  disabled?: boolean;
}) => {
  const t = useTranslations('CopyButton');
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(props.getText());
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, RESET_DELAY_MS);
  };

  return (
    <Button
      disabled={props.disabled}
      onClick={() => {
        void copy();
      }}
    >
      {copied ? (
        <Check className="size-4 text-green-600" aria-hidden />
      ) : (
        <Copy className="size-4" aria-hidden />
      )}
      {copied ? t('copied') : (props.label ?? t('copy'))}
    </Button>
  );
};
