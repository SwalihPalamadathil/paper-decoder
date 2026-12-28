function RotateIcon() {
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
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}

function RetakeIcon() {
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
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

export default function Preview({
  photo,
  onExplain,
  onRotate,
  onRetake,
  isPreparing,
  isSending,
  t,
}) {
  const isBusy = isPreparing || isSending;
  const warnings = [];

  if (photo.quality?.isDark) {
    warnings.push(t.warningDark);
  }
  if (photo.quality?.isBlurry) {
    warnings.push(t.warningBlurry);
  }

  return (
    <section className="paper-card preview-card">
      <div>
        <h1 className="screen-title">{t.previewTitle}</h1>
        <p className="helper-text">{t.previewHint}</p>
      </div>

      {warnings.length > 0 && (
        <div className="quality-warning" role="status" aria-live="polite">
          <p className="quality-warning-title">{t.warningHeading}</p>
          <ul className="quality-warning-list">
            {warnings.map((message, index) => (
              <li key={index}>{message}</li>
            ))}
          </ul>
          <p className="quality-warning-note">{t.warningContinueNote}</p>
        </div>
      )}

      <div className="preview-frame">
        <img
          src={photo.previewUrl}
          alt={t.previewAlt}
          className="preview-image"
        />
      </div>

      <div className="button-stack">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onExplain}
          disabled={isBusy}
        >
          {isSending ? t.sendingBtn : t.explainBtn}
        </button>

        <div className="secondary-actions-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRotate}
            disabled={isBusy}
          >
            <RotateIcon />
            <span>{t.rotateBtn}</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRetake}
            disabled={isBusy}
          >
            <RetakeIcon />
            <span>{t.retakeBtn}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
