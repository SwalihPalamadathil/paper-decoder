import { useRef, useState } from 'react';

function CameraIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

function GalleryIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

function CheckDot() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export default function UploadScreen({
  language,
  onLanguageChange,
  onTakePhoto,
  onChooseGallery,
  onFilesDropped,
  isPreparing,
  t,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepthRef = useRef(0);

  function hasFiles(event) {
    return Array.from(event.dataTransfer?.types || []).includes('Files');
  }

  function handleDragEnter(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current += 1;
    setIsDragging(true);
  }

  function handleDragOver(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
  }

  function handleDragLeave(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  }

  function handleDrop(event) {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepthRef.current = 0;
    setIsDragging(false);

    if (isPreparing) return;
    const files = Array.from(event.dataTransfer?.files || []);
    if (files.length === 0) return;
    onFilesDropped(files);
  }

  return (
    <section
      className={`paper-card home-card ${isDragging ? 'is-dragging' : ''}`}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="home-intro">
        <h1 className="home-headline">{t.tagline}</h1>
      </div>

      <div className="lang-block">
        <span className="field-label" id="lang-toggle-label">
          {t.languageLabel}
        </span>
        <div
          className="lang-toggle"
          role="group"
          aria-labelledby="lang-toggle-label"
        >
          <button
            type="button"
            className={`lang-option ${language === 'en' ? 'is-active' : ''}`}
            onClick={() => onLanguageChange('en')}
            aria-pressed={language === 'en'}
          >
            {t.langEnglish}
          </button>
          <button
            type="button"
            className={`lang-option is-ml ${language === 'ml' ? 'is-active' : ''}`}
            onClick={() => onLanguageChange('ml')}
            aria-pressed={language === 'ml'}
          >
            {t.langMalayalam}
          </button>
        </div>
      </div>

      <div className="button-stack">
        <button
          type="button"
          className="btn btn-primary btn-hero"
          onClick={onTakePhoto}
          disabled={isPreparing}
        >
          <CameraIcon />
          <span>{isPreparing ? t.preparingPhoto : t.takePhotoBtn}</span>
        </button>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={onChooseGallery}
          disabled={isPreparing}
        >
          <GalleryIcon />
          <span>{t.chooseGalleryBtn}</span>
        </button>
      </div>

      <p className={`drop-hint ${isDragging ? 'is-active' : ''}`}>
        {isDragging ? t.dropActiveHint : t.dropHint}
      </p>

      <div className="tips-box">
        <h2 className="section-heading">{t.tipsHeading}</h2>
        <ul className="tips-list">
          <li>
            <CheckDot />
            <span>{t.tipFlat}</span>
          </li>
          <li>
            <CheckDot />
            <span>{t.tipLight}</span>
          </li>
          <li>
            <CheckDot />
            <span>{t.tipWholePage}</span>
          </li>
        </ul>
      </div>

      <p className="helper-text">{t.homeHint}</p>
    </section>
  );
}
