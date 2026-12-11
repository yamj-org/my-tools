'use client';

import { useEffect } from 'react';

const KIT_MODULES = [
  '/assets/system.js',
  '/assets/motion/motion.js',
  '/assets/layout/layout.js',
  '/assets/diagrams/mount.js',
];

/**
 * Loads the design kit's modules once React has hydrated the page. The kit edits the DOM
 * (pause buttons, diagrams, moments), so running it earlier makes hydration fail.
 * @returns Nothing; the scripts are added to the body.
 */
export const KitScripts = () => {
  useEffect(() => {
    for (const src of KIT_MODULES) {
      if (!document.querySelector(`script[src="${src}"]`)) {
        const script = document.createElement('script');
        script.type = 'module';
        script.src = src;
        document.body.append(script);
      }
    }
  }, []);

  return null;
};
