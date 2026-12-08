'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, LockKeyhole, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { SocialIcon, socialPlatformNames } from '@/components/layout/SocialLinks';
import { services, serviceGroups } from '@/data/services';
import { site } from '@/data/site';
import { contactReceipt, contactSchema, whatsappUrl, type ContactEnquiry } from '@/lib/contact';
import styles from './Contact.module.css';

type ContactProps = {
  selectedService: string;
  onSelectedService: (service: string) => void;
  configured: boolean;
};

type Field = Exclude<keyof ContactEnquiry, 'website'>;
type Status = { kind: 'success' | 'error' | 'draft'; text: string };

export function Contact({ selectedService, onSelectedService, configured }: ContactProps) {
  const { t, language } = useLanguage();
  const hi = language === 'hi';
  const copy = (english: string, hindi: string) => hi ? hindi : english;
  const [errors, setErrors] = useState<Field[]>([]);
  const [status, setStatus] = useState<Status | null>(null);
  const [pending, setPending] = useState(false);
  const submitting = useRef(false);
  const [draft, setDraft] = useState<string | null>(null);

  const selected = services.find(service => service.id === selectedService)?.name[language];
  const whatsapp = whatsappUrl(site.whatsapp, selected ?? '', '', language);
  const directions = site.mapsUrl || (site.address
    ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(site.address)
    : '');

  const fieldError: Record<Field, string> = {
    name: copy('Enter your full name (2–120 characters).', 'अपना पूरा नाम लिखें (2 से 120 अक्षर)।'),
    phone: copy('Enter a mobile number with its country code, such as +91.', 'देश के फ़ोन कोड सहित मोबाइल नंबर लिखें, जैसे +91।'),
    email: copy('Enter a valid email address.', 'सही ईमेल पता लिखें।'),
    service: copy('Choose a service from the list.', 'सूची में से कोई सेवा चुनें।'),
    preferredDate: copy('Enter a valid date.', 'सही तारीख चुनें।'),
    preferredTime: copy('Enter a valid time.', 'सही समय चुनें।'),
    address: copy('Keep the location or address to 500 characters or fewer.', 'स्थान या पता अधिकतम 500 अक्षरों में लिखें।'),
    message: copy('Keep your message to 3,000 characters or fewer.', 'अपना संदेश अधिकतम 3,000 अक्षरों में लिखें।'),
  };
  const describe = (field: Field) => errors.includes(field)
    ? { 'aria-invalid': true, 'aria-describedby': 'enquiry-' + field + '-error' }
    : {};
  const errorFor = (field: Field) => errors.includes(field)
    ? <span className={styles.fieldError} id={'enquiry-' + field + '-error'}>{fieldError[field]}</span>
    : null;

  function clearField(name: string) {
    setErrors(current => current.includes(name as Field) ? current.filter(field => field !== name) : current);
    setStatus(null);
    setDraft(null);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || (!configured && !whatsapp)) return;

    const form = event.currentTarget;
    setStatus(null);
    setDraft(null);
    const parsed = contactSchema.safeParse(Object.fromEntries(new FormData(form)));
    const invalid = new Set<Field>();
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === 'string' && Object.hasOwn(fieldError, field)) invalid.add(field as Field);
      }
    }
    for (const name of ['preferredDate', 'preferredTime'] as const) {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement && field.validity.badInput) invalid.add(name);
    }
    setErrors([...invalid]);

    if (!parsed.success || invalid.size) {
      const first = form.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        [...invalid].map(field => '[name="' + field + '"]').join(',') || '[name="name"]',
      );
      setStatus({ kind: 'error', text: 'Please check your details.' });
      first?.focus();
      return;
    }

    if (!configured) {
      const enquiry = parsed.data;
      const details = [
        copy('Name', 'नाम') + ': ' + enquiry.name,
        copy('Mobile number', 'मोबाइल नंबर') + ': ' + enquiry.phone,
        enquiry.email && copy('Email address', 'ईमेल पता') + ': ' + enquiry.email,
        enquiry.preferredDate && copy('Preferred date', 'पसंदीदा तारीख') + ': ' + enquiry.preferredDate,
        enquiry.preferredTime && copy('Preferred local time', 'पसंदीदा स्थानीय समय') + ': ' + enquiry.preferredTime,
        enquiry.address && copy('Location or address', 'स्थान या पता') + ': ' + enquiry.address,
        enquiry.message && copy('Message', 'संदेश') + ': ' + enquiry.message,
      ].filter(Boolean).join('\n');
      setDraft(whatsappUrl(site.whatsapp, selected ?? '', details, language));
      setStatus({ kind: 'draft', text: '' });
      return;
    }

    submitting.current = true;
    setPending(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const result = await response.json();
      if (response.ok && result.message === contactReceipt) {
        setStatus({ kind: 'success', text: contactReceipt });
      } else {
        setStatus({ kind: 'error', text: typeof result.error === 'string' ? result.error : 'Delivery could not be confirmed.' });
      }
    } catch {
      setStatus({ kind: 'error', text: 'Delivery could not be confirmed. Please try again.' });
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  const translated = status ? t(status.text) : '';
  const statusText = status?.kind === 'draft'
    ? copy('Your draft is ready. Send it in WhatsApp to complete your enquiry.', 'आपका संदेश तैयार है। अनुरोध भेजने के लिए इसे WhatsApp में भेजें।')
    : status?.text === 'Please try again in a moment.'
      ? copy(status.text, 'कृपया थोड़ी देर बाद फिर प्रयास करें।')
      : hi && status?.text && translated === status.text
        ? t('Delivery could not be confirmed. Please try again.')
        : translated;
  const optional = <small>{t('(optional)')}</small>;
  const required = <span className={styles.required} aria-hidden="true">*</span>;

  return (
    <section id="contact" className="section shell" aria-labelledby="contact-heading">
      <header className={styles.sectionHeading}>
        <h2 id="contact-heading">{copy('Contact & Consultation', 'संपर्क एवं परामर्श')}</h2>
      </header>

      <div className={styles.columns}>
        <form id="consultation-form" className={styles.form} aria-labelledby="consultation-heading" aria-busy={pending} noValidate onSubmit={submit}
          onInput={event => {
            const field = event.target;
            if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) clearField(field.name);
          }}>
          <h3 id="consultation-heading">{copy('Consultation Enquiry Form', 'परामर्श अनुरोध प्रपत्र')}</h3>
          <div className={styles.fields}>
            <label>{t('Full name')} {required}
              <input name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder={t('Your full name')} {...describe('name')} />
              {errorFor('name')}
            </label>
            <label>{copy('Mobile number with country code', 'देश के फ़ोन कोड सहित मोबाइल नंबर')} {required}
              <input name="phone" type="tel" autoComplete="tel" required maxLength={25} placeholder={copy('e.g. +91 98765 43210', 'जैसे +91 98765 43210')} {...describe('phone')} />
              {errorFor('phone')}
            </label>
            <label>{copy('Email address', 'ईमेल पता')} {optional}
              <input name="email" type="email" autoComplete="email" maxLength={254} placeholder={copy('you@example.com', 'अपना ईमेल पता')} {...describe('email')} />
              {errorFor('email')}
            </label>
            <label>{copy('Service required', 'आवश्यक सेवा')} {required}
              <select id="selected-service" name="service" required value={selectedService} {...describe('service')} onChange={event => {
                onSelectedService(event.target.value);
                clearField('service');
              }}>
                <option value="general">{t('General consultation')}</option>
                {serviceGroups.map(group => <optgroup key={group.en} label={group[language]}>
                  {services.filter(service => service.group === group.en).map(service =>
                    <option key={service.id} value={service.id}>{service.name[language]}</option>)}
                </optgroup>)}
              </select>
              {errorFor('service')}
            </label>
            <label>{copy('Preferred date', 'पसंदीदा तारीख')} {optional}
              <input name="preferredDate" type="date" {...describe('preferredDate')} />
              {errorFor('preferredDate')}
            </label>
            <label>{copy('Preferred time (local)', 'पसंदीदा समय (स्थानीय)')} {optional}
              <input name="preferredTime" type="time" {...describe('preferredTime')} />
              {errorFor('preferredTime')}
            </label>
            <label className={styles.full}>{copy('Location or address', 'स्थान या पता')} {optional}
              <textarea name="address" autoComplete="street-address" maxLength={500} rows={2}
                placeholder={copy('City or venue address', 'शहर या आयोजन स्थल का पता')} {...describe('address')} />
              {errorFor('address')}
            </label>
            <label className={styles.full}>{copy('Message or specific requirements', 'संदेश या विशेष आवश्यकताएँ')} {optional}
              <textarea name="message" maxLength={3000} rows={3} placeholder={copy('Share anything Guruji should know', 'गुरुजी को बताने योग्य जानकारी लिखें')} {...describe('message')} />
              {errorFor('message')}
            </label>
          </div>
          <div className="honeypot" aria-hidden="true">
            <label>{t('Leave this blank')}<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <div className={styles.actions}>
            <button type="submit" className="button" disabled={pending || (!configured && !whatsapp)}>
              {pending ? t('Sending…') : configured ? copy('Submit Enquiry', 'परामर्श का अनुरोध भेजें')
                : whatsapp ? copy('Prepare WhatsApp enquiry', 'WhatsApp संदेश तैयार करें') : t('Online enquiries unavailable')}
              <Send size={16} aria-hidden="true" />
            </button>
            <p className={styles.note}>
              {configured ? copy('Your appointment is confirmed after Guruji replies.', 'गुरुजी का उत्तर मिलने पर ही परामर्श का समय तय होगा।')
                : copy('Online submission is unavailable. You can prepare your enquiry here and send it through WhatsApp.', 'अभी प्रपत्र से सीधे संदेश नहीं भेजा जा सकता। आप यहाँ संदेश तैयार करके उसे WhatsApp पर भेज सकते हैं।')}
            </p>
          </div>
          <p className={styles.feedback} data-kind={status?.kind} role="status">
            {pending ? t('Sending your enquiry…') : statusText}
          </p>
          {draft && <a className={`button secondary ${styles.draft}`} href={draft} target="_blank" rel="noopener noreferrer">
            {copy('Open WhatsApp draft', 'WhatsApp में संदेश खोलें')} <ArrowUpRight size={16} aria-hidden="true" />
          </a>}
        </form>

        <div className={styles.intro}>
          <h3>{copy('Get in Touch', 'संपर्क करें')}</h3>
          <p>{copy(
            'Speak with Guruji about Jyotish, Vastu Shastra, or a ceremony you would like to arrange.',
            'ज्योतिष, वास्तु शास्त्र या किसी पूजा अथवा संस्कार के आयोजन के लिए गुरुजी से संपर्क करें।',
          )}</p>

          <ul className={styles.channels}>
            {site.phone && <li>
              <a href={`tel:${site.phone.replace(/\s/g, '')}`}>
                <Phone size={17} aria-hidden="true" />
                <span><strong>{copy('Phone', 'फ़ोन')}</strong><span dir="ltr">{site.phone}</span></span>
              </a>
            </li>}
            {whatsapp && <li>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={17} aria-hidden="true" />
                <strong>{copy('Consult on WhatsApp', 'WhatsApp पर परामर्श लें')}</strong>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </li>}
            {site.email && <li>
              <a href={`mailto:${site.email}`}>
                <Mail size={17} aria-hidden="true" />
                <span><strong>{t('Email')}</strong><span>{site.email}</span></span>
              </a>
            </li>}
            {site.socialLinks.map(({ platform, url }) => {
              const name = socialPlatformNames[platform];
              return (
                <li key={platform}>
                  <a href={url} target="_blank" rel="noopener noreferrer"
                    aria-label={copy(`${name} (opens in a new tab)`, `${name} (नए टैब में खुलेगा)`)}>
                    <SocialIcon platform={platform} size={17} />
                    <strong>{name}</strong>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
            {(site.address || directions) && <li className={styles.visit}>
              <MapPin size={17} aria-hidden="true" />
              <span>
                <strong>{copy('Office location', 'कार्यालय का पता')}</strong>
                {site.address && <span>{site.address}</span>}
                {directions && <a href={directions} target="_blank" rel="noopener noreferrer">
                  {copy('Get directions', 'मार्ग देखें')} <ArrowUpRight size={14} aria-hidden="true" />
                </a>}
              </span>
            </li>}
          </ul>
          {site.consultationAvailability && <p className={styles.availability}>
            <strong>{copy('Consultation availability', 'परामर्श का समय')}</strong>
            <span>{site.consultationAvailability[language]}</span>
          </p>}
          <p className={styles.privacy}>
            <LockKeyhole size={15} aria-hidden="true" />
            <span>{copy('We use your details to respond to your enquiry.', 'आपकी जानकारी का उपयोग आपके अनुरोध का उत्तर देने के लिए किया जाता है।')}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
