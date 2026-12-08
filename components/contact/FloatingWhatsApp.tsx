'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { site } from '@/data/site';
import { whatsappUrl } from '@/lib/contact';
import styles from './FloatingWhatsApp.module.css';

export function FloatingWhatsApp() {
  const { language } = useLanguage();
  const href = whatsappUrl(site.whatsapp, '', '', language);
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    const form = document.getElementById('consultation-form');
    if (!form || !href) return;

    const observer = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, [href]);

  if (!href) return null;

  const label = language === 'hi' ? 'WhatsApp पर संपर्क करें' : 'Chat on WhatsApp';

  return (
    <a className={styles.button} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
      data-form-visible={formVisible || undefined}>
      <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.149-.67.15-.197.297-.767.966-.94 1.164-.174.199-.347.224-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.67-1.612-.916-2.207-.242-.579-.487-.5-.67-.51l-.57-.01c-.198 0-.52.074-.793.372-.272.297-1.04 1.017-1.04 2.48 0 1.464 1.065 2.878 1.213 3.076.149.199 2.096 3.2 5.077 4.487.709.306 1.262.489 1.693.626.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.414.248-.694.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.377l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.002-5.45 4.436-9.884 9.889-9.884a9.82 9.82 0 0 1 7.021 2.91 9.82 9.82 0 0 1 2.9 7.03c-.003 5.451-4.437 9.835-9.926 9.835m8.413-18.297A11.82 11.82 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.144 1.586 5.955L.057 24l6.304-1.654a11.9 11.9 0 0 0 5.684 1.447h.005c6.554 0 11.89-5.335 11.893-11.892a11.82 11.82 0 0 0-3.48-8.413Z" />
      </svg>
      <span className={styles.label} aria-hidden="true">{label}</span>
    </a>
  );
}
