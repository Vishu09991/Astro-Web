'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Info, MapPin, RotateCw } from 'lucide-react';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import { Modal } from '@/components/ui/Modal';
import { panchangName } from '@/data/translations/panchang';
import { cities } from '@/data/site';
import { dateInZone, monthDates } from '@/lib/panchang/types';
import type { PanchangSelection } from '@/lib/panchang/live';
import type { ShubhDayResponse, ShubhMonth } from '@/lib/panchang/shubh-normalizer';
import styles from './Festivals.module.css';

type Result<T> = { key: string; revision: number; data?: T; error?: string };

function useCalendarResult<T>(path: string, key: string, revision: number) {
  const [result, setResult] = useState<Result<T> | null>(null);
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetch(path + '?' + key, { signal: controller.signal })
      .then(async response => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error || 'unavailable');
        if (!controller.signal.aborted) setResult({ key, revision, data: body as T });
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({ key, revision, error: error.message });
      });
    return () => controller.abort();
  }, [path, key, revision]);
  return result?.key === key && result.revision === revision ? result : null;
}

export function Calendar({ location, setLocation }: PanchangSelection) {
  const { language, t } = useLanguage();
  const hi = language === 'hi';
  const locale = hi ? 'hi-IN' : 'en-IN';
  const name = (term: Parameters<typeof panchangName>[1], value: string) => panchangName(language, term, value);
  const [today, setToday] = useState('');
  const [selection, setSelection] = useState<{ year: number; month: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [detailRevision, setDetailRevision] = useState(0);
  const knownCity = cities.some(city => city.id === location.id);
  const locationQuery = new URLSearchParams(knownCity
    ? { city: location.id }
    : { latitude: String(location.latitude), longitude: String(location.longitude) });
  const currentMonth = { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) };
  const view = selection ?? currentMonth;
  const monthQuery = new URLSearchParams(locationQuery);
  monthQuery.set('year', String(view.year));
  monthQuery.set('month', String(view.month));
  const detailQuery = new URLSearchParams(locationQuery);
  if (selected) detailQuery.set('date', selected);

  const result = useCalendarResult<ShubhMonth>('/api/panchang', today ? monthQuery.toString() : '', revision);
  const detail = useCalendarResult<ShubhDayResponse>('/api/panchang/day', selected ? detailQuery.toString() : '', detailRevision);
  const month = result?.data;
  const data = detail?.data?.data;
  const timezone = month?.tz ?? location.timezone;

  useEffect(() => {
    const update = () => setToday(dateInZone(new Date(), timezone));
    const initial = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 60000);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, [timezone]);

  const months = Array.from({ length: 12 }, (_, index) => new Date(2000, index).toLocaleString(locale, { month: 'long' }));
  const dateFormat = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const displayDate = (date: string) => hi ? dateFormat.format(new Date(date + 'T12:00:00Z')) : date;
  const days = new Map(month?.days.map(day => [day.date, day]));
  const dates = today ? monthDates(view.year, view.month) : [];
  const first = dates.length ? new Date(dates[0] + 'T12:00:00Z').getUTCDay() : 0;
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const shortHindiWeekdays = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const festivalsOn = (date: string) => month?.festivals?.filter(item => item.date === date) ?? [];
  const festivals = month?.festivals && [...month.festivals].sort((first, second) => first.date.localeCompare(second.date));
  const festivalDateFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const ekadashiOn = (date: string) => month?.ekadashi?.filter(item => item.smartaDate === date || item.vaishnavaDate === date) ?? [];
  const formatTime = (value: string, zone = data?.tz ?? timezone) => new Intl.DateTimeFormat(locale, {
    timeZone: zone, month: 'short', day: 'numeric', hour: hi ? '2-digit' : 'numeric', minute: '2-digit',
    ...(hi ? { hourCycle: 'h23' } : { hour12: true }),
  }).format(new Date(value));

  function move(delta: number) {
    const next = new Date(Date.UTC(view.year, view.month - 1 + delta, 1));
    const year = next.getUTCFullYear();
    if (year >= 1900 && year <= 2100) setSelection({ year, month: next.getUTCMonth() + 1 });
  }

  const retry = () => setRevision(value => value + 1);
  const loading = !result && !month;
  const status = loading ? t('Loading Panchang…')
    : result?.error ? t('Panchang data unavailable')
    : t('Select a day for all transitions and timings. Times are local to the selected city.');

  return (
    <section id="calendar" className="section calendar-section">
      <div className="shell">
        <span className="eyebrow">{hi ? 'मासिक पंचांग' : 'Monthly Panchang'}</span>
        <div className="section-heading"><h2>{hi ? 'वैदिक पंचांग' : 'Vedic Calendar'}</h2></div>
        <div className="calendar-settings">
          <label><span><MapPin size={14} /> {t('Location')}</span><select value={location.id} onChange={event => {
            const city = cities.find(entry => entry.id === event.target.value);
            if (city) setLocation(city);
            setSelected(null);
          }}>
            {!knownCity && <option value={location.id}>{t(location.name)}</option>}
            {cities.map(city => <option key={city.id} value={city.id}>{t(city.name)}</option>)}
          </select></label>
          <p>{t('Amanta')}<br />{t('Daily values at local sunrise')}</p>
        </div>
        <div className="calendar-panel">
          <div className="calendar-toolbar">
            <div className="month-title"><CalendarDays size={24} /><h3>{today ? months[view.month - 1] : ''} <em>{today ? view.year : ''}</em></h3></div>
            <div className="calendar-controls">
              <button className="text-button" onClick={() => setSelection(null)}>{t('Today')}</button>
              <select aria-label={t('Month')} value={view.month || 1} disabled={!today} onChange={event => setSelection({ ...view, month: Number(event.target.value) })}>{months.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}</select>
              <select aria-label={t('Year')} value={view.year || 2026} disabled={!today} onChange={event => setSelection({ ...view, year: Number(event.target.value) })}>{Array.from({ length: 201 }, (_, index) => 1900 + index).map(year => <option key={year}>{year}</option>)}</select>
              <button className="icon-button" aria-label={t('Previous month')} disabled={!today || view.year === 1900 && view.month === 1} onClick={() => move(-1)}><ChevronLeft size={18} /></button>
              <button className="icon-button" aria-label={t('Next month')} disabled={!today || view.year === 2100 && view.month === 12} onClick={() => move(1)}><ChevronRight size={18} /></button>
            </div>
          </div>
          <div className="calendar-notice" role="status"><Info size={16} /><span>{status}</span>{result?.error && <button className="icon-button" aria-label={t('Retry calendar')} onClick={retry}><RotateCw size={16} /></button>}</div>
          <div className="calendar-scroll">
            <div className="calendar-grid" aria-busy={loading}>
              {weekdays.map((name, index) => <div className="weekday" key={name}>
                {hi ? <><span className="weekday-full">{t(name)}</span><abbr className="weekday-short" title={t(name)}>{shortHindiWeekdays[index]}</abbr></> : name.slice(0, 3)}
              </div>)}
              {Array.from({ length: first }, (_, index) => <div className="calendar-blank" key={index} />)}
              {dates.map(date => {
                const day = days.get(date);
                const labels = [...new Set([...(day?.markers ?? []), ...festivalsOn(date).map(item => item.name), ...ekadashiOn(date).map(item => item.name)].map(label => name('festival', label)))];
                const tithi = day?.tithiName && name('tithi', day.tithiName);
                return <button key={date} type="button" className={'calendar-day' + (date === today ? ' today' : '')} aria-current={date === today ? 'date' : undefined} aria-label={[displayDate(date), tithi ?? t('Panchang unavailable'), ...labels].join(', ')} onClick={() => setSelected(date)}>
                  <span className="day-number">{Number(date.slice(-2))}</span>
                  <span className="day-vaar">{t(weekdays[new Date(date + 'T12:00:00Z').getUTCDay()])}</span>
                  {tithi && <strong>{tithi}</strong>}{day?.paksha && <span>{name('paksha', day.paksha)}</span>}{day?.nakshatra && <strong>{name('nakshatra', day.nakshatra)}</strong>}
                  {labels.map(label => <span key={label} className="festival-tag">{label}</span>)}
                  {labels.length > 0 && <i className="calendar-festival-marker" aria-hidden="true" />}
                </button>;
              })}
            </div>
          </div>
          <div className="calendar-legend">
            <span><i /> {t('Today')}</span>
            <span className="calendar-desktop-legend">{t('Swipe to explore the full calendar on small screens')}</span>
            <span className="calendar-mobile-legend"><i /> {t('Festivals & Vrats')}</span>
          </div>
        </div>
        <section className={styles.panel} aria-labelledby="festivals-heading">
          <header className={styles.header}>
            <h3 id="festivals-heading">{t('Festivals This Month')}</h3>
            {today && <div className={styles.summary}>
              <span>{months[view.month - 1]} {view.year}</span>
              {festivals && <span className={styles.count}>
                {festivals.length.toLocaleString(locale)} {hi ? 'पर्व' : festivals.length === 1 ? 'festival' : 'festivals'}
              </span>}
            </div>}
          </header>
          {festivals?.length ? <ul className={styles.grid}>
            {festivals.map(item => {
              const parts = festivalDateFormat.formatToParts(new Date(item.date + 'T12:00:00Z'));
              return <li key={item.date + item.name}>
                <button type="button" className={styles.card} onClick={() => setSelected(item.date)}>
                  <time className={styles.date} dateTime={item.date}>
                    <span className={styles.day}>{parts.find(part => part.type === 'day')?.value}</span>
                    <span className={styles.month}>{parts.find(part => part.type === 'month')?.value}</span>
                  </time>
                  <strong className={styles.name}>{name('festival', item.name)}</strong>
                </button>
              </li>;
            })}
          </ul> : <p className={styles.empty}>
            {t(loading ? 'Loading festivals…' : festivals ? 'No festivals listed for this month.' : 'Festival dates are unavailable.')}
          </p>}
        </section>
      </div>
      {selected && <Modal title={(hi ? 'दैनिक पंचांग ' : 'Daily Panchang ') + displayDate(selected)} onClose={() => setSelected(null)}>
        <div className="modal-content">
          <span className="eyebrow">{t(location.name)}</span>
          <h2>{dateFormat.format(new Date(selected + 'T12:00:00Z'))}</h2>
          {data ? <>
            <div className="sun-times">{(['sunrise', 'sunset', 'moonrise', 'moonset'] as const).map((field, index) => {
              const instant = data[field];
              return instant && <span key={field}>{t(['Sunrise', 'Sunset', 'Moonrise', 'Moonset'][index])} · {formatTime(instant)}</span>;
            })}</div>
            {(['tithi', 'nakshatra', 'yoga', 'karana'] as const).map((field, index) => {
              const item = data[field];
              return item && <div className="detail-block" key={field}><h3>{(hi ? ['तिथि', 'नक्षत्र', 'योग', 'करण'] : ['Tithi', 'Nakshatra', 'Yoga', 'Karana'])[index]}</h3><p>{name(field, item.name)}{item.paksha && ' · ' + name('paksha', item.paksha)}{item.endsAt && ' · ' + t('ends') + formatTime(item.endsAt)}</p></div>;
            })}
            {!!detail?.data?.periods?.length && <div className="detail-block"><h3>{hi ? 'मुहूर्त और काल' : 'Day periods'}</h3>{detail.data.periods.map(period => <p key={period.name + period.start}>{name('period', period.name)} · {formatTime(period.start)} → {formatTime(period.end)}</p>)}</div>}
          </> : <div className="empty-state"><p role="status">{t(detail?.error ? 'Panchang data unavailable' : 'Loading Panchang…')}</p>{detail?.error && <button className="icon-button" aria-label={t('Retry calendar')} onClick={() => setDetailRevision(value => value + 1)}><RotateCw size={16} /></button>}</div>}
          {(festivalsOn(selected).length > 0 || ekadashiOn(selected).length > 0 || !!days.get(selected)?.markers.length) && <div className="detail-block"><h3>{t('Festivals & Vrats')}</h3>
            {days.get(selected)?.markers.map(marker => <p key={marker}>{name('festival', marker)}</p>)}
            {festivalsOn(selected).map(item => <p key={item.name}>{name('festival', item.name)}</p>)}
            {ekadashiOn(selected).map(item => <div key={item.name + item.smartaDate}>
              <strong>{name('festival', item.name)}</strong>
              {item.paksha && <p>{name('paksha', item.paksha)}{item.mahadwadashi ? ' · ' + name('festival', 'Mahadwadashi') : ''}</p>}
              {item.smartaDate && <p>{hi ? 'स्मार्त' : 'Smarta'} · {displayDate(item.smartaDate)}</p>}
              {item.vaishnavaDate && <p>{hi ? 'वैष्णव' : 'Vaishnava'} · {displayDate(item.vaishnavaDate)}</p>}
              {item.parana && <p>{hi ? 'पारण' : 'Parana'} · {formatTime(item.parana.start)} → {formatTime(item.parana.end)}</p>}
            </div>)}
          </div>}
        </div>
      </Modal>}
    </section>
  );
}
