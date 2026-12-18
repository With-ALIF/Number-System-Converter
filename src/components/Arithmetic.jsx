import { useState } from 'react';
import { ARITHMETIC_OPERATIONS, performArithmetic } from '../engine/arithmetic.js';
import {
  NUMBER_SYSTEMS,
  NUMBER_SYSTEM_LIST,
  validateInput,
} from '../engine/validator.js';
import NumberSystemSelector from './NumberSystemSelector.jsx';
import { CheckIcon, CopyIcon } from './Icons.jsx';

export default function Arithmetic() {
  const [base, setBase] = useState('binary');
  const [operation, setOperation] = useState('add');
  const [numA, setNumA] = useState('');
  const [numB, setNumB] = useState('');
  const [error, setError] = useState('');
  const [outcome, setOutcome] = useState(null);
  const [copied, setCopied] = useState(false);

  const system = NUMBER_SYSTEMS[base];

  const validateLiveField = (raw, label, activeBase) => {
    const trimmed = raw.trim();
    if (trimmed.length === 0) return '';
    const isNeg = trimmed.startsWith('-');
    const unsigned = isNeg ? trimmed.slice(1).trim() : trimmed;
    if (isNeg && unsigned.length === 0) {
      return `${label}: Please enter digits after the "-" sign.`;
    }
    const check = validateInput(unsigned, activeBase);
    if (!check.valid) return `${label}: ${check.error}`;
    return '';
  };

  const validateBothLive = (nextA, nextB, activeBase) => {
    const err =
      validateLiveField(nextA, 'First number', activeBase) ||
      validateLiveField(nextB, 'Second number', activeBase);
    setError(err);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = performArithmetic(numA, numB, base, operation);
    if (!res.valid) {
      setError(res.error);
      setOutcome(null);
      return;
    }
    setError('');
    setOutcome(res);
  };

  const handleClear = () => {
    setNumA('');
    setNumB('');
    setError('');
    setOutcome(null);
  };

  const handleCopy = async () => {
    if (!outcome) return;
    const text =
      outcome.remainder !== null
        ? `${outcome.result} (Remainder: ${outcome.remainder})`
        : outcome.result;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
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
    <div className="arithmetic-layout" id="arithmetic">
      <div className="left-panel">
        <section
          className="card converter-card"
          aria-label="Number system arithmetic calculator"
        >
          <form onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <NumberSystemSelector
                id="arith-base"
                label="Number System"
                value={base}
                systems={NUMBER_SYSTEM_LIST}
                onChange={(val) => {
                  setBase(val);
                  setOutcome(null);
                  validateBothLive(numA, numB, val);
                }}
              />
            </div>

            <div className="input-group">
              <span className="field-label">Operation</span>
              <div className="op-grid" role="radiogroup" aria-label="Arithmetic operation">
                {ARITHMETIC_OPERATIONS.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    role="radio"
                    aria-checked={operation === op.id}
                    className={`op-btn ${operation === op.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setOperation(op.id);
                      setError('');
                    }}
                  >
                    <span className="op-symbol">{op.symbol}</span>
                    <span className="op-name">{op.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="arith-inputs-row">
              <div className="input-group">
                <label htmlFor="arith-num-a" className="field-label">
                  First Number ({system.name})
                </label>
                <input
                  id="arith-num-a"
                  type="text"
                  className={`number-input mono ${error ? 'has-error' : ''}`}
                  value={numA}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setNumA(nextVal);
                    validateBothLive(nextVal, numB, base);
                  }}
                  placeholder={system.placeholder}
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>

              <div className="input-group">
                <label htmlFor="arith-num-b" className="field-label">
                  Second Number ({system.name})
                </label>
                <input
                  id="arith-num-b"
                  type="text"
                  className={`number-input mono ${error ? 'has-error' : ''}`}
                  value={numB}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setNumB(nextVal);
                    validateBothLive(numA, nextVal, base);
                  }}
                  placeholder={system.placeholder}
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
            </div>

            {error && (
              <p className="error-message" role="alert" style={{ marginBottom: '0.9rem' }}>
                {error}
              </p>
            )}

            <div className="actions-row">
              <button type="submit" className="btn btn-primary">
                Calculate
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClear}
              >
                Clear
              </button>
            </div>
          </form>
        </section>
      </div>

      <div className="right-panel">
        {!outcome ? (
          <section className="card result-card result-empty" aria-live="polite">
            <div className="empty-state">
              <p className="empty-title">Ready to calculate</p>
              <p className="empty-subtitle">
                Enter two numbers, choose an operation, and click{' '}
                <strong>Calculate</strong> to see the result.
              </p>
            </div>
          </section>
        ) : (
          <section className="card result-card" aria-live="polite">
            <div className="result-header">
              <div className="result-route">
                <span className="base-pill base-pill-target">
                  {outcome.system.name} (Base {outcome.system.radix})
                </span>
              </div>
              <button
                type="button"
                className={`btn btn-secondary btn-sm ${copied ? 'btn-copied' : ''}`}
                onClick={handleCopy}
              >
                {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                <span>{copied ? 'Copied' : 'Copy Result'}</span>
              </button>
            </div>

            <div className="result-main">
              <div className="result-expression">
                <span className="expr-source">
                  {outcome.operandA}
                  <sub>{outcome.system.radix}</sub> {outcome.operatorSymbol}{' '}
                  {outcome.operandB}
                  <sub>{outcome.system.radix}</sub> =
                </span>
              </div>
              <div className="result-value-wrap">
                <output className="result-value">{outcome.result}</output>
                <sub className="result-radix">{outcome.system.radix}</sub>
              </div>
              {outcome.remainder !== null && (
                <p className="truncation-note">
                  Quotient: <code>{outcome.result}</code> · Remainder:{' '}
                  <code>{outcome.remainder}</code>
                </p>
              )}
              {outcome.isTruncated && (
                <p className="truncation-note">
                  Non-terminating fraction — displayed to 16 fractional digits.
                </p>
              )}
            </div>

            <div className="custom-route-summary">
              <div className="base-mini-card">
                <span className="base-mini-label">Decimal Equivalent</span>
                <code className="base-mini-value">
                  {outcome.decimalA} {outcome.operatorSymbol} {outcome.decimalB} ={' '}
                  {outcome.decimalResult}
                </code>
              </div>
              <div className="base-mini-card is-active">
                <span className="base-mini-label">
                  Result ({outcome.system.name})
                </span>
                <code className="base-mini-value">{outcome.result}</code>
              </div>
              {outcome.remainder !== null && (
                <div className="base-mini-card">
                  <span className="base-mini-label">Remainder</span>
                  <code className="base-mini-value">{outcome.remainder}</code>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
