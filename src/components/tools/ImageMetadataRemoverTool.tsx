'use client';

import { ImageUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { inspectImageMetadata, stripImageMetadata } from '@/libs/tools/ImageMetadata';
import { BatchFileTool } from './BatchFileTool';

export const ImageMetadataRemoverTool = () => {
  const t = useTranslations('ImageMetadataRemover');
  const [keepProfile, setKeepProfile] = useState(true);
  const labels = {
    exif: t('exif'),
    gps: t('gps'),
    camera: t('camera'),
    xmp: t('xmp'),
    iptc: t('iptc'),
    comments: t('comments'),
    text: t('text'),
    timestamp: t('timestamp'),
    profile: t('profile'),
    application: t('application'),
  };

  return (
    <BatchFileTool
      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
      icon={ImageUp}
      title={t('drop_title')}
      hint={t('drop_hint')}
      choose={t('choose_files')}
      action={t('remove_button')}
      archive="images-without-metadata.zip"
      inspect={async (file) => inspectImageMetadata(new Uint8Array(await file.arrayBuffer()))}
      describe={(details) => (
        <>
          {details.findings.size ? (
            <ul className="my-1 flex flex-wrap gap-1">
              {[...details.findings].map((finding) => (
                <li
                  key={finding}
                  className={`rounded px-1.5 py-0.5 ${finding === 'gps' ? 'bg-amber-100 font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200' : 'bg-zinc-100 dark:bg-zinc-800'}`}
                >
                  {labels[finding]}
                </li>
              ))}
            </ul>
          ) : (
            <p>{t('no_metadata')}</p>
          )}
          {details.rotated && details.format !== 'jpeg' && (
            <p className="text-amber-700 dark:text-amber-300">{t('rotation_note')}</p>
          )}
        </>
      )}
      process={({ details }) => {
        if (!details) {
          throw new Error('Image has not been inspected');
        }
        return new Blob([stripImageMetadata(details, keepProfile)], {
          type: `image/${details.format}`,
        });
      }}
    >
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={keepProfile}
          className="accent-blue-600 dark:accent-blue-300"
          onChange={(event) => {
            setKeepProfile(event.target.checked);
          }}
        />
        {t('keep_profile')}
      </label>
    </BatchFileTool>
  );
};
