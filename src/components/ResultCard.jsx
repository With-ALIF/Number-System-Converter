import { useState } from 'react';
import { convertRationalToBase } from '../engine/converter.js';
import { NUMBER_SYSTEM_LIST } from '../engine/validator.js';
import { ArrowRightIcon, CheckIcon, CopyIcon } from './Icons.jsx';

const EXTRA_STAT_BASES = [
  { id: 'base32', name: 'Base 32', radix: 32 },
  { id: 'base36', name: 'Base 36', radix: 36 },
];

export default function ResultCard({ conversion, mode = 'standard' }) {
  const [copied, setCopied] = useState(false);

  if (!conversion) {
    return (
      <section className="card result-card result-empty" aria-live="polite">
        <div className="empty-state">
          <p className="empty-title">Ready to convert</p>
          <p className="empty-subtitle">
            Enter a number above and click <strong>Convert</strong> to view the
            result and mathematical derivation.
          </p>
        </div>
      </section>
    );
  }

  const {
    normalizedInput,
    sourceSystem,
    targetSystem,
    intBigInt,
    fracNum,
    fracDen,
    decimalString,
    result,
    isTruncated,
  } = conversion;

  const formatRadix = (radix) => (radix >= 10 ? `{${radix}}` : `${radix}`);

  const buildKatexText = () => {
    const lhs = `(${normalizedInput})_${formatRadix(sourceSystem.radix)}`;

    if (mode === 'custom') {
      const targetTerm = `(${result})_${formatRadix(targetSystem.radix)}`;
      if (sourceSystem.radix !== 10 && targetSystem.radix !== 10) {
        return `$${lhs} = (${decimalString})_{10} = ${targetTerm}$`;
      }
      return `$${lhs} = ${targetTerm}$`;
    }

    const orderedSystems = [
      targetSystem,
      ...NUMBER_SYSTEM_LIST.filter(
        (sys) => sys.id !== sourceSystem.id && sys.id !== targetSystem.id
      ),
    ];

    const rhsTerms = orderedSystems
      .filter((sys, idx, arr) => {
        if (sys.id === sourceSystem.id && sourceSystem.id !== targetSystem.id) {
          return false;
        }
        return arr.findIndex((item) => item.id === sys.id) === idx;
      })
      .map((sys) => {
        const val = convertRationalToBase(
          intBigInt,
          fracNum,
          fracDen,
          sys.radix
        ).result;
        return `(${val})_${formatRadix(sys.radix)}`;
      });

    return `$${lhs} = ${rhsTerms.join(' ')}$`;
  };

  const handleCopy = async () => {
    const textToCopy = buildKatexText();
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section className="card result-card" aria-live="polite">
      <div className="result-header">
        <div className="result-route">
          <span className="base-pill">{sourceSystem.name}</span>
          <ArrowRightIcon size={14} />
          <span className="base-pill base-pill-target">{targetSystem.name}</span>
        </div>
        <button
          type="button"
          className={`btn btn-secondary btn-sm ${copied ? 'btn-copied' : ''}`}
          onClick={handleCopy}
          aria-label="Copy converted result"
        >
          {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
          <span>{copied ? 'Copied' : 'Copy Result'}</span>
        </button>
      </div>

      <div className="result-main">
        <div className="result-expression">
          <span className="expr-source">
            {normalizedInput}
            <sub>{sourceSystem.radix}</sub>
          </span>
          <span className="expr-equals">=</span>
        </div>
        <div className="result-value-wrap">
          <output className="result-value" data-testid="conversion-result">
            {result}
          </output>
          <sub className="result-radix">{targetSystem.radix}</sub>
        </div>
        {isTruncated && (
          <p className="truncation-note">
            Non-terminating fraction — displayed to 16 fractional digits.
          </p>
        )}
      </div>

      {mode === 'custom' ? (
        <div
          className="custom-route-summary"
          aria-label="Two-step conversion summary"
        >
          <div className="base-mini-card">
            <span className="base-mini-label">
              Step 1: {sourceSystem.name} ({sourceSystem.radix})
            </span>
            <code className="base-mini-value">{normalizedInput}</code>
          </div>
          <div className="base-mini-card">
            <span className="base-mini-label">Intermediate Decimal (10)</span>
            <code className="base-mini-value">{decimalString}</code>
          </div>
          <div className="base-mini-card is-active">
            <span className="base-mini-label">
              Step 2: {targetSystem.name} ({targetSystem.radix})
            </span>
            <code className="base-mini-value">{result}</code>
          </div>
          {EXTRA_STAT_BASES.map((sys) => {
            const val = convertRationalToBase(
              intBigInt,
              fracNum,
              fracDen,
              sys.radix
            ).result;
            return (
              <div key={sys.id} className="base-mini-card">
                <span className="base-mini-label">
                  {sys.name} ({sys.radix})
                </span>
                <code className="base-mini-value">{val}</code>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="all-bases-grid" aria-label="Equivalent values in all bases">
          {[...NUMBER_SYSTEM_LIST, ...EXTRA_STAT_BASES].map((sys) => {
            const val = convertRationalToBase(
              intBigInt,
              fracNum,
              fracDen,
              sys.radix
            ).result;
            const isTarget = sys.id === targetSystem.id;
            return (
              <div
                key={sys.id}
                className={`base-mini-card ${isTarget ? 'is-active' : ''}`}
              >
                <span className="base-mini-label">
                  {sys.name} ({sys.radix})
                </span>
                <code className="base-mini-value">{val}</code>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
