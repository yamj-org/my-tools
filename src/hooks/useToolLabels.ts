import { useTranslations } from 'next-intl';
import type { ToolId } from '@/utils/ToolRegistry';

/**
 * Returns the translated name and description of every tool.
 * Keys are spelled out so the i18n checker can track them.
 * @returns The labels, keyed by tool id.
 */
export const useToolLabels = () => {
  const t = useTranslations('Tools');

  const labels: Record<ToolId, { name: string; description: string }> = {
    qr_code_generator: {
      name: t('qr_code_generator_name'),
      description: t('qr_code_generator_description'),
    },
    image_converter: {
      name: t('image_converter_name'),
      description: t('image_converter_description'),
    },
    image_metadata_remover: {
      name: t('image_metadata_remover_name'),
      description: t('image_metadata_remover_description'),
    },
    pdf_compressor: {
      name: t('pdf_compressor_name'),
      description: t('pdf_compressor_description'),
    },
    what_is_my_ip: {
      name: t('what_is_my_ip_name'),
      description: t('what_is_my_ip_description'),
    },
    wheel_of_names: {
      name: t('wheel_of_names_name'),
      description: t('wheel_of_names_description'),
    },
    text_diff: { name: t('text_diff_name'), description: t('text_diff_description') },
    js_beautify: { name: t('js_beautify_name'), description: t('js_beautify_description') },
    markdown_editor: {
      name: t('markdown_editor_name'),
      description: t('markdown_editor_description'),
    },
  };

  return labels;
};
