import { useEffect, useMemo, useState } from 'react';
import ReadAloud from './ReadAloud.jsx';
import {
  buildShareText,
  formatDisplayDate,
  formatLastDateBadge,
  formatRupeeAmount,
  getLastDateStatus,
} from '../utils/format.js';

function copyWithFallback(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(text);
  }
  return new Promise((resolve, reject) => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (ok) resolve();
      else reject(new Error('COPY_FAILED'));
    } catch (err) {
      reject(err);
    }
  });
}

function getLocalizedView(rawResult, language) {
  const langKey = language === 'ml' ? 'ml' : 'en';
  const fallbackKey = langKey === 'ml' ? 'en' : 'ml';
  const text = rawResult.text?.[langKey] || rawResult.text?.[fallbackKey] || {};

  return {
    documentType: text.documentType || null,
    sender: rawResult.sender || null,
    summary: text.summary || null,
    actions: Array.isArray(text.actions) ? text.actions : [],
    warnings: Array.isArray(text.warnings) ? text.warnings : [],
    unclearParts: Array.isArray(text.unclearParts) ? text.unclearParts : [],
    lastDate: rawResult.lastDate || null,
    amountPayable: rawResult.amountPayable || null,
    dates: Array.isArray(rawResult.dates)
      ? rawResult.dates.map((item) => ({
          date: item.date,
          label: item.label?.[langKey] || item.label?.[fallbackKey] || '',
        }))
      : [],
    amounts: Array.isArray(rawResult.amounts)
      ? rawResult.amounts.map((item) => ({
          value: item.value,
          label: item.label?.[langKey] || item.label?.[fallbackKey] || '',
        }))
      : [],
  };
}

export default function ResultCard({
  result,
  language,
  onLanguageChange,
  onDecodeAnother,
  t,
}) {
  const [checkedItems, setCheckedItems] = useState({});
  const [feedback, setFeedback] = useState(null);

  // Reset checklist ONLY when a brand new document result arrives (keep ticks on language toggle!)
  useEffect(() => {
    setCheckedItems({});
  }, [result]);

  // Clear temporary copy/share status banner when switching languages
  useEffect(() => {
    setFeedback(null);
  }, [result, language]);

  const view = useMemo(
    () => getLocalizedView(result, language),
    [result, language]
  );

  function stopSpeechNow() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function toggleActionCheck(index) {
    setCheckedItems((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }

  async function handleCopy() {
    const shareText = buildShareText(view, t, language);
    try {
      await copyWithFallback(shareText);
      setFeedback(t.copiedMsg);
    } catch {
      setFeedback(t.copyFailedMsg);
    }
  }

  async function handleShare() {
    const shareText = buildShareText(view, t, language);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: view.documentType || t.appName,
          text: shareText,
        });
        setFeedback(null);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') {
          return;
        }
      }
    }

    try {
      await copyWithFallback(shareText);
      setFeedback(t.shareCopiedFallback);
    } catch {
      setFeedback(t.copyFailedMsg);
    }
  }

  function handleDecodeAnotherClick() {
    stopSpeechNow();
    onDecodeAnother();
  }

  function handleLanguageBtn(nextLang) {
    if (nextLang === language) return;
    stopSpeechNow();
    onLanguageChange(nextLang);
  }

  const lastDateStatus = getLastDateStatus(view.lastDate);
  const lastDateBadge = formatLastDateBadge(lastDateStatus, t);
  const formattedLastDate = view.lastDate
    ? formatDisplayDate(view.lastDate, language)
    : null;
  const formattedAmount = formatRupeeAmount(view.amountPayable);

  const hasOtherDetails = view.dates.length > 0 || view.amounts.length > 0;

  return (
    <article
      className={`paper-card result-card ${language === 'ml' ? 'lang-ml' : 'lang-en'}`}
      lang={language}
      aria-live="polite"
    >
      {/* 1. What this is: document type, sender, language toggle */}
      <header className="result-header">
        <div className="result-top-row">
          <span className="section-heading">{t.sectionType}</span>
          <div className="inline-lang-switch" role="group" aria-label={t.languageLabel}>
            <button
              type="button"
              className={`inline-lang-btn ${language === 'en' ? 'is-active' : ''}`}
              aria-pressed={language === 'en'}
              onClick={() => handleLanguageBtn('en')}
            >
              English
            </button>
            <button
              type="button"
              className={`inline-lang-btn is-ml ${language === 'ml' ? 'is-active' : ''}`}
              aria-pressed={language === 'ml'}
              onClick={() => handleLanguageBtn('ml')}
            >
              മലയാളം
            </button>
          </div>
        </div>

        <h1 className="doc-type">{view.documentType || t.notFound}</h1>
        <p className="doc-sender">
          <span className="doc-sender-label">{t.sectionSender}:</span>{' '}
          <span>{view.sender || t.notFound}</span>
        </p>
      </header>

      {/* Warnings and scam signs (only when present, directly under section 1) */}
      {view.warnings.length > 0 && (
        <section className="result-warnings" role="alert">
          <h2 className="result-warnings-heading">{t.sectionWarnings}</h2>
          <ul className="result-warnings-list">
            {view.warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </section>
      )}

      {/* 2. Explanation (plus one short line if any part is unreadable) */}
      <section className="result-section">
        <h2 className="section-heading">{t.sectionSummary}</h2>
        <p className="summary-text">{view.summary || t.notFound}</p>
        {view.unclearParts.length > 0 && (
          <p className="unclear-line">
            <span className="unclear-line-label">{t.unclearInlineLabel}</span>{' '}
            {view.unclearParts.join(', ')}
          </p>
        )}
      </section>

      {/* 3. Read aloud (reads ONLY the explanation text) */}
      <ReadAloud result={view} language={language} t={t} />

      {/* 4. Last date and Amount to pay (highlighter yellow ONLY here) */}
      <div className="key-facts-grid">
        <div className="key-fact-box">
          <h2 className="section-heading">{t.sectionLastDate}</h2>
          {formattedLastDate ? (
            <>
              <span className="highlight-value">{formattedLastDate}</span>
              {lastDateBadge && (
                <span
                  className={`date-status-badge ${
                    lastDateStatus?.status === 'passed'
                      ? 'is-passed'
                      : lastDateStatus?.status === 'today'
                        ? 'is-today'
                        : 'is-upcoming'
                  }`}
                >
                  {lastDateBadge}
                </span>
              )}
            </>
          ) : (
            <span className="not-found-value">{t.notFound}</span>
          )}
        </div>

        <div className="key-fact-box">
          <h2 className="section-heading">{t.sectionAmount}</h2>
          {formattedAmount ? (
            <span className="highlight-value">{formattedAmount}</span>
          ) : (
            <span className="not-found-value">{t.notFound}</span>
          )}
        </div>
      </div>

      {/* 5. Other dates and amounts (collapsed by default) */}
      <details className="details-panel">
        <summary className="details-summary">{t.sectionOtherDetails}</summary>
        <div className="details-body">
          {hasOtherDetails ? (
            <>
              {view.dates.length > 0 && (
                <div className="details-group">
                  <h3 className="details-subheading">{t.otherDatesHeading}</h3>
                  <dl className="kv-list">
                    {view.dates.map((item, idx) => (
                      <div key={idx} className="kv-row">
                        <dt>{item.label}</dt>
                        <dd>{formatDisplayDate(item.date, language)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {view.amounts.length > 0 && (
                <div className="details-group">
                  <h3 className="details-subheading">{t.otherAmountsHeading}</h3>
                  <dl className="kv-list">
                    {view.amounts.map((item, idx) => (
                      <div key={idx} className="kv-row">
                        <dt>{item.label}</dt>
                        <dd>{formatRupeeAmount(item.value) || t.notFound}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </>
          ) : (
            <p className="helper-text">{t.notFound}</p>
          )}
        </div>
      </details>

      {/* 6. What you should do (checklist) */}
      <section className="result-section">
        <h2 className="section-heading">{t.sectionActions}</h2>
        {view.actions.length > 0 ? (
          <ul className="action-checklist">
            {view.actions.map((action, index) => {
              const checked = Boolean(checkedItems[index]);
              return (
                <li key={index}>
                  <label className={`checklist-row ${checked ? 'is-checked' : ''}`}>
                    <input
                      type="checkbox"
                      className="checklist-checkbox"
                      checked={checked}
                      onChange={() => toggleActionCheck(index)}
                    />
                    <span className="checklist-text">{action}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="summary-text">{t.noActions}</p>
        )}
      </section>

      {/* Action buttons */}
      <div className="result-actions">
        <div className="secondary-actions-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleCopy}
          >
            {t.copyBtn}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleShare}
          >
            {t.shareBtn}
          </button>
        </div>

        {feedback && (
          <p className="action-feedback" role="status" aria-live="polite">
            {feedback}
          </p>
        )}

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleDecodeAnotherClick}
        >
          {t.decodeAnotherBtn}
        </button>
      </div>

      {/* Check the original paper note */}
      <p className="check-original-note">{t.checkOriginalNote}</p>
    </article>
  );
}
