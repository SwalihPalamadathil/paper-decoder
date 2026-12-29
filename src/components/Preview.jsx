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

function PdfIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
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

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Preview({
  pages,
  activeIndex,
  pdfDoc,
  maxPages,
  onSelectPage,
  onAddPage,
  onRemovePage,
  onMovePage,
  onExplain,
  onRotate,
  onRetake,
  isPreparing,
  isSending,
  t,
}) {
  const isBusy = isPreparing || isSending;

  if (pdfDoc) {
    return (
      <section className="paper-card preview-card">
        <div>
          <h1 className="screen-title">{t.previewTitle}</h1>
          <p className="helper-text">{t.pdfPreviewHint}</p>
        </div>

        <div className="pdf-summary-box">
          <div className="pdf-icon-wrap">
            <PdfIcon />
          </div>
          <div className="pdf-meta">
            <p className="pdf-name">{pdfDoc.fileName}</p>
            <p className="pdf-details">
              {formatFileSize(pdfDoc.byteSize)}
              {pdfDoc.pageCount
                ? ` · ${t.pdfPageCount.replace('{count}', String(pdfDoc.pageCount))}`
                : ` · ${t.pdfPageCountUnknown}`}
            </p>
          </div>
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

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onRetake}
            disabled={isBusy}
          >
            {t.chooseAnotherBtn}
          </button>
        </div>
      </section>
    );
  }

  const activePage = pages[activeIndex] || pages[0];
  if (!activePage) return null;

  const warnings = [];
  if (activePage.quality?.isDark) {
    warnings.push(t.warningDark);
  }
  if (activePage.quality?.isBlurry) {
    warnings.push(t.warningBlurry);
  }

  const canAddMore = pages.length < maxPages;

  return (
    <section className="paper-card preview-card">
      <div>
        <h1 className="screen-title">{t.previewTitle}</h1>
        <p className="helper-text">
          {pages.length > 1
            ? t.pageCounter
                .replace('{current}', String(activeIndex + 1))
                .replace('{total}', String(pages.length))
            : t.previewHint}
        </p>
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
          src={activePage.previewUrl}
          alt={t.previewPageAlt.replace('{n}', String(activeIndex + 1))}
          className="preview-image"
        />
      </div>

      <div className="pages-strip-wrap">
        <div className="pages-strip" role="list" aria-label={t.pagesListLabel}>
          {pages.map((page, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={page.id}
                role="listitem"
                className={`page-thumb-card ${isActive ? 'is-active' : ''}`}
              >
                <button
                  type="button"
                  className="page-thumb-btn"
                  onClick={() => onSelectPage(index)}
                  disabled={isBusy}
                  aria-current={isActive ? 'true' : undefined}
                  aria-label={t.selectPageLabel.replace('{n}', String(index + 1))}
                >
                  <img
                    src={page.previewUrl}
                    alt=""
                    className="page-thumb-img"
                  />
                  <span className="page-thumb-num">{index + 1}</span>
                </button>

                <div className="page-thumb-controls">
                  <button
                    type="button"
                    className="thumb-ctrl-btn"
                    onClick={() => onMovePage(index, -1)}
                    disabled={isBusy || index === 0}
                    aria-label={t.moveLeftLabel.replace('{n}', String(index + 1))}
                    title={t.moveLeftTitle}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="thumb-ctrl-btn"
                    onClick={() => onMovePage(index, 1)}
                    disabled={isBusy || index === pages.length - 1}
                    aria-label={t.moveRightLabel.replace('{n}', String(index + 1))}
                    title={t.moveRightTitle}
                  >
                    →
                  </button>
                  <button
                    type="button"
                    className="thumb-ctrl-btn is-remove"
                    onClick={() => onRemovePage(index)}
                    disabled={isBusy}
                    aria-label={t.removePageLabel.replace('{n}', String(index + 1))}
                    title={t.removePageTitle}
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}

          {canAddMore && (
            <button
              type="button"
              className="add-page-tile"
              onClick={onAddPage}
              disabled={isBusy}
            >
              <span className="add-page-plus" aria-hidden="true">
                +
              </span>
              <span>{t.addPageBtn}</span>
            </button>
          )}
        </div>
        <p className="pages-limit-note">
          {t.pagesLimitNote
            .replace('{count}', String(pages.length))
            .replace('{max}', String(maxPages))}
        </p>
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
