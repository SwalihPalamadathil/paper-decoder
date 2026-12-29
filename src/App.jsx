import { useEffect, useRef, useState } from 'react';
import { STRINGS } from './i18n/strings.js';
import {
  MAX_IMAGE_PAGES,
  isPdfFile,
  prepareImagePagesForUpload,
  processImageFile,
  processPdfFile,
} from './utils/image.js';
import UploadScreen from './components/UploadScreen.jsx';
import Preview from './components/Preview.jsx';
import ResultCard from './components/ResultCard.jsx';

const REQUEST_TIMEOUT_MS = 45000;
const LANGUAGE_STORAGE_KEY = 'paper-decoder:lang';

function readSavedLanguage() {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return saved === 'ml' ? 'ml' : 'en';
  } catch {
    return 'en';
  }
}

function saveLanguagePreference(lang) {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors in private browsing modes
  }
}

function stopActiveSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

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
  'PDF_TOO_LARGE',
  'INVALID_PDF',
  'TOO_MANY_PAGES',
  'MIXED_FILE_TYPES',
  'MULTIPLE_FILES',
]);

export default function App() {
  const [language, setLanguage] = useState(readSavedLanguage);
  const [step, setStep] = useState('home'); // 'home' | 'preview' | 'loading' | 'result' | 'error'
  const [pages, setPages] = useState([]); // [{ id, file, rotation, previewUrl, base64, mimeType, width, height, quality }]
  const [activeIndex, setActiveIndex] = useState(0);
  const [pdfDoc, setPdfDoc] = useState(null); // { fileName, byteSize, pageCount, base64, mimeType }
  const [result, setResult] = useState(null);
  const [errorCode, setErrorCode] = useState(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const addPageInputRef = useRef(null);
  const lastSourceRef = useRef('gallery');
  const pagesRef = useRef([]);
  const nextIdRef = useRef(1);
  const sendingRef = useRef(false);

  const t = STRINGS[language];

  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);

  useEffect(() => {
    return () => {
      for (const page of pagesRef.current) {
        if (page.previewUrl) {
          URL.revokeObjectURL(page.previewUrl);
        }
      }
    };
  }, []);

  function revokePages(list) {
    for (const page of list) {
      if (page.previewUrl) {
        URL.revokeObjectURL(page.previewUrl);
      }
    }
  }

  function clearMedia() {
    revokePages(pagesRef.current);
    pagesRef.current = [];
    setPages([]);
    setActiveIndex(0);
    setPdfDoc(null);
  }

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

  function openAddPagePicker() {
    if (addPageInputRef.current) {
      addPageInputRef.current.value = '';
      addPageInputRef.current.click();
    }
  }

  function handleRetake() {
    if (lastSourceRef.current === 'camera') {
      openCameraPicker();
    } else {
      openGalleryPicker();
    }
  }

  function handleLanguageChange(nextLang) {
    const validLang = nextLang === 'ml' ? 'ml' : 'en';
    stopActiveSpeech();
    setLanguage(validLang);
    saveLanguagePreference(validLang);
  }

  function resetToHome() {
    stopActiveSpeech();
    clearMedia();
    setResult(null);
    setErrorCode(null);
    setIsSending(false);
    sendingRef.current = false;
    setStep('home');
  }

  function showError(code) {
    stopActiveSpeech();
    setErrorCode(code);
    setStep('error');
  }

  async function ingestFiles(files, { append = false } = {}) {
    if (!files || files.length === 0) return;

    const pdfFiles = files.filter((file) => isPdfFile(file));
    const nonPdfFiles = files.filter((file) => !isPdfFile(file));

    if (pdfFiles.length > 0 && nonPdfFiles.length > 0) {
      showError('MIXED_FILE_TYPES');
      return;
    }

    if (pdfFiles.length > 1) {
      showError('MULTIPLE_FILES');
      return;
    }

    setIsPreparing(true);
    setErrorCode(null);
    setResult(null);

    try {
      if (pdfFiles.length === 1) {
        if (append) {
          showError('MIXED_FILE_TYPES');
          return;
        }
        const processedPdf = await processPdfFile(pdfFiles[0]);
        clearMedia();
        setPdfDoc(processedPdf);
        setStep('preview');
        return;
      }

      const existingCount = append ? pagesRef.current.length : 0;
      if (existingCount + nonPdfFiles.length > MAX_IMAGE_PAGES) {
        showError('TOO_MANY_PAGES');
        return;
      }

      const preparedNewPages = [];
      try {
        for (const file of nonPdfFiles) {
          const processed = await processImageFile(file, 0);
          preparedNewPages.push({
            id: nextIdRef.current++,
            file,
            rotation: 0,
            previewUrl: processed.previewUrl,
            base64: processed.base64,
            mimeType: processed.mimeType,
            width: processed.width,
            height: processed.height,
            quality: processed.quality,
          });
        }
      } catch (err) {
        revokePages(preparedNewPages);
        throw err;
      }

      if (append) {
        const nextPages = [...pagesRef.current, ...preparedNewPages];
        pagesRef.current = nextPages;
        setPages(nextPages);
        setActiveIndex(nextPages.length - 1);
      } else {
        clearMedia();
        pagesRef.current = preparedNewPages;
        setPages(preparedNewPages);
        setActiveIndex(0);
      }
      setStep('preview');
    } catch (err) {
      const code = KNOWN_UPLOAD_ERRORS.has(err?.message)
        ? err.message
        : 'UNSUPPORTED_IMAGE';
      if (!append) {
        clearMedia();
      }
      showError(code);
    } finally {
      setIsPreparing(false);
    }
  }

  async function handleFileChange(event, source, options = {}) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    if (!options.append) {
      lastSourceRef.current = source;
    }

    await ingestFiles(files, options);
  }

  async function handleFilesDropped(files) {
    lastSourceRef.current = 'gallery';
    await ingestFiles(files, { append: false });
  }

  function handleSelectPage(index) {
    if (index >= 0 && index < pages.length) {
      setActiveIndex(index);
    }
  }

  function handleRemovePage(index) {
    if (isPreparing || isSending) return;
    const target = pages[index];
    if (!target) return;

    if (target.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }

    const nextPages = pages.filter((_, i) => i !== index);
    pagesRef.current = nextPages;
    setPages(nextPages);

    if (nextPages.length === 0) {
      resetToHome();
      return;
    }

    setActiveIndex((current) => Math.min(current, nextPages.length - 1));
  }

  function handleMovePage(index, direction) {
    if (isPreparing || isSending) return;
    const swapIndex = index + direction;
    if (swapIndex < 0 || swapIndex >= pages.length) return;

    const nextPages = [...pages];
    const [moved] = nextPages.splice(index, 1);
    nextPages.splice(swapIndex, 0, moved);

    pagesRef.current = nextPages;
    setPages(nextPages);

    if (activeIndex === index) {
      setActiveIndex(swapIndex);
    } else if (activeIndex === swapIndex) {
      setActiveIndex(index);
    }
  }

  async function handleRotate() {
    const target = pages[activeIndex];
    if (!target || isPreparing || isSending) return;

    const nextRotation = (target.rotation + 90) % 360;
    setIsPreparing(true);

    try {
      const processed = await processImageFile(target.file, nextRotation);
      if (target.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }

      const nextPages = pages.map((page, index) =>
        index === activeIndex
          ? {
              ...page,
              rotation: nextRotation,
              previewUrl: processed.previewUrl,
              base64: processed.base64,
              mimeType: processed.mimeType,
              width: processed.width,
              height: processed.height,
              quality: processed.quality,
            }
          : page
      );
      pagesRef.current = nextPages;
      setPages(nextPages);
    } catch (err) {
      const code = KNOWN_UPLOAD_ERRORS.has(err?.message)
        ? err.message
        : 'UNSUPPORTED_IMAGE';
      showError(code);
    } finally {
      setIsPreparing(false);
    }
  }

  async function handleExplain() {
    if ((!pdfDoc && pages.length === 0) || isPreparing || sendingRef.current) {
      return;
    }

    stopActiveSpeech();
    sendingRef.current = true;
    setIsSending(true);
    setStep('loading');
    setErrorCode(null);
    setResult(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      let uploadPages;
      if (pdfDoc) {
        uploadPages = [{ data: pdfDoc.base64, mimeType: pdfDoc.mimeType }];
      } else {
        uploadPages = await prepareImagePagesForUpload(pages);
      }

      const response = await fetch('/api/decode', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pages: uploadPages,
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
        } else if (code === 'PDF_TOO_LARGE') {
          showError('PDF_TOO_LARGE');
        } else if (code === 'TOO_MANY_PAGES') {
          showError('TOO_MANY_PAGES');
        } else if (
          response.status === 429 ||
          response.status === 503 ||
          code === 'API_LIMIT'
        ) {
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
        sender: payload.sender || null,
        dates: Array.isArray(payload.dates) ? payload.dates : [],
        lastDate: payload.lastDate || null,
        amounts: Array.isArray(payload.amounts) ? payload.amounts : [],
        amountPayable: payload.amountPayable || null,
        text: {
          en: payload.text?.en || {
            documentType: null,
            summary: null,
            actions: [],
            warnings: [],
            unclearParts: [],
          },
          ml: payload.text?.ml || {
            documentType: null,
            summary: null,
            actions: [],
            warnings: [],
            unclearParts: [],
          },
        },
      });
      setStep('result');
    } catch (err) {
      if (err?.message === 'FILE_TOO_LARGE') {
        showError('FILE_TOO_LARGE');
      } else if (err?.name === 'AbortError') {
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

  const hasMedia = Boolean(pdfDoc) || pages.length > 0;
  const canRetrySameMedia =
    hasMedia &&
    errorCode !== 'NOT_A_DOCUMENT' &&
    errorCode !== 'UNREADABLE_PHOTO' &&
    errorCode !== 'FILE_TOO_LARGE' &&
    errorCode !== 'PDF_TOO_LARGE' &&
    errorCode !== 'INVALID_PDF' &&
    errorCode !== 'TOO_MANY_PAGES' &&
    errorCode !== 'MIXED_FILE_TYPES' &&
    errorCode !== 'IMAGE_TOO_SMALL' &&
    errorCode !== 'HEIC_NOT_SUPPORTED' &&
    errorCode !== 'MULTIPLE_FILES' &&
    errorCode !== 'UNSUPPORTED_IMAGE';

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
        onChange={(event) => handleFileChange(event, 'camera', { append: false })}
        tabIndex={-1}
        aria-hidden="true"
      />

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*,application/pdf,.pdf"
        multiple
        className="visually-hidden"
        onChange={(event) => handleFileChange(event, 'gallery', { append: false })}
        tabIndex={-1}
        aria-hidden="true"
      />

      <input
        ref={addPageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="visually-hidden"
        onChange={(event) => handleFileChange(event, 'gallery', { append: true })}
        tabIndex={-1}
        aria-hidden="true"
      />

      <main>
        {step === 'home' && (
          <UploadScreen
            language={language}
            onLanguageChange={handleLanguageChange}
            onTakePhoto={openCameraPicker}
            onChooseGallery={openGalleryPicker}
            onFilesDropped={handleFilesDropped}
            isPreparing={isPreparing}
            t={t}
          />
        )}

        {step === 'preview' && hasMedia && (
          <Preview
            pages={pages}
            activeIndex={activeIndex}
            pdfDoc={pdfDoc}
            maxPages={MAX_IMAGE_PAGES}
            onSelectPage={handleSelectPage}
            onAddPage={openAddPagePicker}
            onRemovePage={handleRemovePage}
            onMovePage={handleMovePage}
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
          <ResultCard
            result={result}
            language={language}
            onLanguageChange={handleLanguageChange}
            onDecodeAnother={resetToHome}
            t={t}
          />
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
              {canRetrySameMedia && (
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
        {step !== 'result' && <p className="disclaimer-text">{t.disclaimer}</p>}
      </footer>
    </div>
  );
}
