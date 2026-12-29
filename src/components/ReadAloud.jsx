import { useEffect, useMemo, useRef, useState } from 'react';
import { buildSpeechText } from '../utils/format.js';

function pickMatchingVoice(voices, language) {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  if (language === 'ml') {
    // STRICT: Never fall back to an English or unrelated voice for Malayalam
    return (
      voices.find((voice) => voice.lang?.toLowerCase() === 'ml-in') ||
      voices.find((voice) => voice.lang?.toLowerCase().startsWith('ml')) ||
      null
    );
  }

  return (
    voices.find((voice) => voice.lang?.toLowerCase() === 'en-in') ||
    voices.find((voice) => voice.lang?.toLowerCase().startsWith('en-')) ||
    voices.find((voice) => voice.lang?.toLowerCase() === 'en') ||
    null
  );
}

export default function ReadAloud({ result, language, t }) {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function';

  const [voices, setVoices] = useState([]);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const [speechState, setSpeechState] = useState('idle'); // 'idle' | 'playing' | 'paused'
  const [isSlow, setIsSlow] = useState(false);
  const utteranceRef = useRef(null);

  useEffect(() => {
    if (!isSupported) return undefined;

    const synth = window.speechSynthesis;

    function loadVoices() {
      const list = synth.getVoices();
      setVoices(list);
      setVoicesLoaded(true);
    }

    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
      synth.cancel();
    };
  }, [isSupported]);

  // Stop speech when leaving the page or component unmounts
  useEffect(() => {
    if (!isSupported) return undefined;

    function stopOnLeave() {
      window.speechSynthesis.cancel();
      setSpeechState('idle');
    }

    window.addEventListener('pagehide', stopOnLeave);
    return () => {
      window.removeEventListener('pagehide', stopOnLeave);
      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const matchingVoice = useMemo(
    () => pickMatchingVoice(voices, language),
    [voices, language]
  );

  // Stop speech when result or language changes
  useEffect(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setSpeechState('idle');
  }, [isSupported, result, language]);

  const malayalamVoiceMissing =
    isSupported && voicesLoaded && language === 'ml' && !matchingVoice;

  const englishVoiceMissing =
    isSupported &&
    voicesLoaded &&
    language === 'en' &&
    voices.length > 0 &&
    !matchingVoice;

  const speechText = useMemo(() => buildSpeechText(result), [result]);
  const hasSpeechText = speechText.length > 0;

  const canPlay =
    isSupported &&
    hasSpeechText &&
    !malayalamVoiceMissing &&
    !englishVoiceMissing &&
    (language !== 'ml' || Boolean(matchingVoice));

  function handlePlay() {
    if (!isSupported || !canPlay) return;

    const synth = window.speechSynthesis;

    if (speechState === 'paused') {
      synth.resume();
      setSpeechState('playing');
      return;
    }

    // Re-check voice synchronously right before speaking (never speak Malayalam with non-Malayalam voice)
    const freshVoices = synth.getVoices();
    const voice = pickMatchingVoice(freshVoices, language);
    if (language === 'ml' && !voice) {
      setVoices(freshVoices);
      setVoicesLoaded(true);
      setSpeechState('idle');
      return;
    }

    synth.cancel();

    const text = buildSpeechText(result);
    if (!text) return;
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.lang = voice?.lang || (language === 'ml' ? 'ml-IN' : 'en-IN');
    if (voice) {
      utterance.voice = voice;
    }
    utterance.rate = isSlow ? 0.72 : 0.95;

    utterance.onend = () => {
      utteranceRef.current = null;
      setSpeechState('idle');
    };
    utterance.onerror = () => {
      utteranceRef.current = null;
      setSpeechState('idle');
    };

    utteranceRef.current = utterance;
    setSpeechState('playing');
    synth.speak(utterance);
  }

  function handlePause() {
    if (!isSupported || speechState !== 'playing') return;
    window.speechSynthesis.pause();
    setSpeechState('paused');
  }

  function handleStop() {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeechState('idle');
  }

  function handleToggleSpeed() {
    const nextSlow = !isSlow;
    setIsSlow(nextSlow);
    // Stop active speech so the user can replay clearly at the new speed
    if (speechState !== 'idle' && isSupported) {
      window.speechSynthesis.cancel();
      utteranceRef.current = null;
      setSpeechState('idle');
    }
  }

  return (
    <div className="read-aloud-box">
      <div className="read-aloud-header">
        <span className="section-heading">{t.readAloudHeading}</span>
        <button
          type="button"
          className={`speed-toggle-btn ${isSlow ? 'is-active' : ''}`}
          onClick={handleToggleSpeed}
          aria-pressed={isSlow}
          disabled={!isSupported || malayalamVoiceMissing}
        >
          {t.slowSpeedBtn}
        </button>
      </div>

      {!isSupported ? (
        <p className="read-aloud-note" role="status">
          {t.speechNotSupported}
        </p>
      ) : malayalamVoiceMissing ? (
        <div className="read-aloud-note" role="status">
          <p>{t.malayalamVoiceMissing}</p>
          <p className="read-aloud-subnote">{t.malayalamTtsSuggestion}</p>
        </div>
      ) : (
        <>
          <div className="read-aloud-controls">
            <button
              type="button"
              className="speech-btn is-play"
              onClick={handlePlay}
              disabled={!canPlay || speechState === 'playing'}
            >
              {speechState === 'paused' ? t.resumeBtn : t.playBtn}
            </button>

            <button
              type="button"
              className="speech-btn"
              onClick={handlePause}
              disabled={speechState !== 'playing'}
            >
              {t.pauseBtn}
            </button>

            <button
              type="button"
              className="speech-btn"
              onClick={handleStop}
              disabled={speechState === 'idle'}
            >
              {t.stopBtn}
            </button>
          </div>
          <p className="read-aloud-order-note">
            {hasSpeechText ? t.readOrderNote : t.noExplanationToRead}
          </p>
        </>
      )}
    </div>
  );
}
