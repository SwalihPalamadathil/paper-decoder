import { useEffect, useRef, useState } from 'react';
import { STRINGS } from './i18n/strings.js';
import { processImageFile } from './utils/image.js';
import UploadScreen from './components/UploadScreen.jsx';
import Preview from './components/Preview.jsx';

const REQUEST_TIMEOUT_MS = 45000;

function PaperIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="13" y2="17" />
    </svg>
  );
}

const KNOWN_UPLOAD_ERRORS = new Set([
  'FILE_TOO_LARGE',
  'IMAGE_TOO_SMALL',
  'HEIC_NOT_SUPPORTED',
  'UNSUPPORTED_IMAGE',
]);

export default function App() {
  const [language, setLanguage] = useState('en');
  const [step, setStep] = useState('home'); // 'home' | 'preview' | 'loading' | 'result' | 'error'
  const [sourceFile, setSourceFile] = useState(null);
  const [rotation, setRotation] = useState(0);
  const [photo, setPhoto] = useState(null); // { blob, previewUrl, base64, mimeType, width, height, rotation, quality }
  const [result, setResult] = useState(null);
  const [errorCode, setErrorCode] = useState(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const lastSourceRef = useRef('gallery');
  const activePreviewUrlRef = useRef(null);
  const sendingRef = useRef(false);

  const t = STRINGS[language];

  function releasePreviewUrl(url) {
    if (url) {
      URL.revokeObjectURL(url);
    }
  }

  function replacePhoto(nextPhoto) {
    if (
      activePreviewUrlRef.current &&
      activePreviewUrlRef.current !== nextPhoto?.previewUrl
    ) {
      releasePreviewUrl(activePreviewUrlRef.current);
    }
    activePreviewUrlRef.current = nextPhoto?.previewUrl || null;
    setPhoto(nextPhoto);
  }

  useEffect(() => {
    return () => {
      if (activePreviewUrlRef.current) {
        releasePreviewUrl(activePreviewUrlRef.current);
        activePreviewUrlRef.current = null;
      }
    };
  }, []);

  function openCameraPicker() {
    lastSourceRef.current = 'camera';
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
      cameraInputRef.current.click();
    }
  }

  function openGalleryPicker() {
    lastSourceRef.current = 'gallery';
    if (galleryInputRef.current) {
      galleryInputRef.current.value = '';
      galleryInputRef.current.click();
    }
  }

  function handleRetake() {
    if (lastSourceRef.current === 'camera') {
      openCameraPicker();
    } else {
      openGalleryPicker();
    }
  }

  function resetToHome() {
    replacePhoto(null);
    setSourceFile(null);
    setRotation(0);
    setResult(null);
    setErrorCode(null);
    setIsSending(false);
    sendingRef.current = false;
    setStep('home');
  }

  function showError(code) {
    setErrorCode(code);
    setStep('error');
  }

  async function ingestSingleFile(file) {
    setIsPreparing(true);
    setErrorCode(null);
    setResult(null);

    try {
      const prepared = await processImageFile(file, 0);
      setSourceFile(file);
      setRotation(0);
      replacePhoto(prepared);
      setStep('preview');
    } catch (err) {
      replacePhoto(null);
      setSourceFile(null);
      setRotation(0);
      const code = KNOWN_UPLOAD_ERRORS.has(err?.message)
        ? err.message
        : 'UNSUPPORTED_IMAGE';
      showError(code);
    } finally {
      setIsPreparing(false);
    }
  }

  async function handleFileChange(event, source) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    lastSourceRef.current = source;

    if (files.length > 1) {
      showError('MULTIPLE_FILES');
      return;
    }

    await ingestSingleFile(files[0]);
  }

  async function handleFilesDropped(files) {
    lastSourceRef.current = 'gallery';

    if (files.length > 1) {
      showError('MULTIPLE_FILES');
      return;
    }

    await ingestSingleFile(files[0]);
  }

  async function handleRotate() {
    if (!sourceFile || isPreparing || isSending) return;

    const nextRotation = (rotation + 90) % 360;
    setIsPreparing(true);

    try {
      const prepared = await processImageFile(sourceFile, nextRotation);
      setRotation(nextRotation);
      replacePhoto(prepared);
    } catch (err) {
      replacePhoto(null);
      setSourceFile(null);
      setRotation(0);
      const code = KNOWN_UPLOAD_ERRORS.has(err?.message)
        ? err.message
        : 'UNSUPPORTED_IMAGE';
      showError(code);
    } finally {
      setIsPreparing(false);
    }
  }

  async function handleExplain() {
    if (!photo || isPreparing || sendingRef.current) return;

    sendingRef.current = true;
    setIsSending(true);
    setStep('loading');
    setErrorCode(null);
    setResult(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch('/api/decode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageBase64: photo.base64,
          mimeType: photo.mimeType,
          language,
        }),
        signal: controller.signal,
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const code = payload?.error?.code;
        if (response.status === 413 || code === 'FILE_TOO_LARGE') {
          showError('FILE_TOO_LARGE');
        } else if (response.status === 429 || response.status === 503 || code === 'API_LIMIT') {
          showError('API_LIMIT');
        } else if (response.status === 504 || code === 'TIMEOUT') {
          showError('TIMEOUT');
        } else if (code === 'SERVER_CONFIG_ERROR') {
          showError('SERVER_CONFIG_ERROR');
        } else {
          showError('SERVER_ERROR');
        }
        return;
      }

      if (!payload || typeof payload !== 'object') {
        showError('SERVER_ERROR');
        return;
      }

      if (payload.isDocument === false) {
        showError('NOT_A_DOCUMENT');
        return;
      }

      if (payload.readable === false) {
        showError('UNREADABLE_PHOTO');
        return;
      }

      setResult({
        type: payload.type || null,
        summary: payload.summary || null,
        actions: Array.isArray(payload.actions) ? payload.actions : [],
        lastDate: payload.lastDate || null,
        amount: payload.amount || null,
      });
      setStep('result');
    } catch (err) {
      if (err?.name === 'AbortError') {
        showError('TIMEOUT');
      } else {
        showError('NETWORK_ERROR');
      }
    } finally {
      clearTimeout(timeoutId);
      setIsSending(false);
      sendingRef.current = false;
    }
  }

  const errorCopy =
    (errorCode && t.errors[errorCode]) || t.errors.SERVER_ERROR;

  return (
    <div
      className={`app-shell ${language === 'ml' ? 'lang-ml' : 'lang-en'}`}
      lang={language}
    >
      <header className="app-header">
        <button
          type="button"
          className="brand-btn"
          onClick={resetToHome}
          aria-label={t.appName}
        >
          <span className="brand-mark">
            <PaperIcon />
          </span>
          <span className="brand-name">{t.appName}</span>
        </button>
      </header>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="visually-hidden"
        onChange={(event) => handleFileChange(event, 'camera')}
        tabIndex={-1}
        aria-hidden="true"
      />

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="visually-hidden"
        onChange={(event) => handleFileChange(event, 'gallery')}
        tabIndex={-1}
        aria-hidden="true"
      />

      <main>
        {step === 'home' && (
          <UploadScreen
            language={language}
            onLanguageChange={setLanguage}
            onTakePhoto={openCameraPicker}
            onChooseGallery={openGalleryPicker}
            onFilesDropped={handleFilesDropped}
            isPreparing={isPreparing}
            t={t}
          />
        )}

        {step === 'preview' && photo && (
          <Preview
            photo={photo}
            onExplain={handleExplain}
            onRotate={handleRotate}
            onRetake={handleRetake}
            isPreparing={isPreparing}
            isSending={isSending}
            t={t}
          />
        )}

        {step === 'loading' && (
          <section
            className="paper-card loading-card"
            role="status"
            aria-live="polite"
          >
            <div className="spinner" aria-hidden="true" />
            <h1 className="screen-title">{t.loadingTitle}</h1>
            <p className="helper-text">{t.loadingHint}</p>
          </section>
        )}

        {step === 'result' && result && (
          <article className="paper-card" aria-live="polite">
            <div className="result-header">
              <h2 className="section-heading">{t.sectionType}</h2>
              <h1 className="doc-type">{result.type || t.unknownType}</h1>
            </div>

            <section className="result-section">
              <h2 className="section-heading">{t.sectionActions}</h2>
              {result.actions.length > 0 ? (
                <ul className="action-list">
                  {result.actions.map((action, index) => (
                    <li key={index}>{action}</li>
                  ))}
                </ul>
              ) : (
                <p className="summary-text">{t.noActions}</p>
              )}
            </section>

            <div className="key-facts-grid">
              <div className="key-fact-box">
                <h2 className="section-heading">{t.sectionLastDate}</h2>
                {result.lastDate ? (
                  <span className="highlight-value">{result.lastDate}</span>
                ) : (
                  <span className="not-found-value">{t.notFound}</span>
                )}
              </div>

              <div className="key-fact-box">
                <h2 className="section-heading">{t.sectionAmount}</h2>
                {result.amount ? (
                  <span className="highlight-value">{result.amount}</span>
                ) : (
                  <span className="not-found-value">{t.notFound}</span>
                )}
              </div>
            </div>

            <section className="result-section">
              <h2 className="section-heading">{t.sectionSummary}</h2>
              <p className="summary-text">{result.summary || t.noSummary}</p>
            </section>

            <button
              type="button"
              className="btn btn-primary"
              onClick={resetToHome}
            >
              {t.scanAnotherBtn}
            </button>
          </article>
        )}

        {step === 'error' && (
          <section
            className="paper-card error-card"
            role="alert"
            aria-live="assertive"
          >
            <div className="error-icon-wrap" aria-hidden="true">
              !
            </div>
            <h1 className="error-title">{errorCopy.title}</h1>
            <p className="error-message">{errorCopy.message}</p>

            <div className="button-stack">
              <button
                type="button"
                className="btn btn-primary"
                onClick={openCameraPicker}
                disabled={isPreparing || isSending}
              >
                {t.takePhotoBtn}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={openGalleryPicker}
                disabled={isPreparing || isSending}
              >
                {t.chooseGalleryBtn}
              </button>
              {photo &&
                errorCode !== 'NOT_A_DOCUMENT' &&
                errorCode !== 'UNREADABLE_PHOTO' &&
                errorCode !== 'FILE_TOO_LARGE' &&
                errorCode !== 'IMAGE_TOO_SMALL' &&
                errorCode !== 'HEIC_NOT_SUPPORTED' &&
                errorCode !== 'MULTIPLE_FILES' &&
                errorCode !== 'UNSUPPORTED_IMAGE' && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleExplain}
                    disabled={isSending}
                  >
                    {t.tryAgainBtn}
                  </button>
                )}
            </div>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <p className="disclaimer-text">{t.disclaimer}</p>
      </footer>
    </div>
  );
}
