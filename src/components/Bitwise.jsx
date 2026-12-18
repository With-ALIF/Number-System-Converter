import { useState } from 'react';
import {
  BITWISE_OPERATIONS,
  NOT_BIT_LENGTHS,
  performBitwiseOperation,
} from '../engine/bitwise.js';
import { validateInput } from '../engine/validator.js';
import { CheckIcon, CopyIcon } from './Icons.jsx';

const BITWISE_GROUP = BITWISE_OPERATIONS.filter((op) => op.group === 'bitwise');

export default function Bitwise() {
  const [operation, setOperation] = useState('and');
  const [numA, setNumA] = useState('');
  const [numB, setNumB] = useState('');
  const [bitLength, setBitLength] = useState('8');
  const [error, setError] = useState('');
  const [outcome, setOutcome] = useState(null);
  const [copied, setCopied] = useState(false);

  const isNot = operation === 'not';
  const isShift = operation === 'shl' || operation === 'shr';

  const validateLiveField = (raw, label, base, requireInteger = false) => {
    const trimmed = raw.trim();
    if (trimmed.length === 0) return '';
    if (!requireInteger) {
      const isNeg = trimmed.startsWith('-');
      const unsigned = isNeg ? trimmed.slice(1).trim() : trimmed;
      if (isNeg && unsigned.length === 0) {
        return `${label}: Please enter binary digits after the "-" sign.`;
      }
      const check = validateInput(unsigned, base);
      if (!check.valid) return `${label}: ${check.error}`;
      return '';
    }
    const check = validateInput(trimmed, base);
    if (!check.valid) return `${label}: ${check.error}`;
    if (check.hasFraction) {
      return `${label}: Please enter a whole integer.`;
    }
    return '';
  };

  const validateBitwiseLive = (nextA, nextB, nextOp) => {
    const nextIsNot = nextOp === 'not';
    const nextIsShift = nextOp === 'shl' || nextOp === 'shr';
    const errA = validateLiveField(nextA, 'First number', 'binary');
    const errB = nextIsNot
      ? ''
      : validateLiveField(
          nextB,
          nextIsShift ? 'Shift amount' : 'Second number',
          nextIsShift ? 'decimal' : 'binary',
          nextIsShift
        );
    setError(errA || errB);
  };

  const handleSelectOperation = (id) => {
    setOperation(id);
    setError('');
    setOutcome(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = performBitwiseOperation(numA, numB, operation, {
      bitLength: Number(bitLength),
    });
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
    const text = outcome.result;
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

  const renderOpButtons = (ops, ariaLabel) => (
    <div className="op-grid" role="radiogroup" aria-label={ariaLabel}>
      {ops.map((op) => (
        <button
          key={op.id}
          type="button"
          role="radio"
          aria-checked={operation === op.id}
          className={`op-btn ${operation === op.id ? 'is-active' : ''}`}
          onClick={() => handleSelectOperation(op.id)}
        >
          <span className="op-symbol">{op.symbol}</span>
          <span className="op-name">{op.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="converter-stack" id="bitwise">
      <div className="left-panel">
        <section
          className="card converter-card"
          aria-label="Bitwise operations calculator"
        >
          <form onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <span className="field-label">Bitwise Operation</span>
              {renderOpButtons(BITWISE_GROUP, 'Bitwise operation')}
            </div>

            <div className="arith-inputs-row">
              <div className="input-group">
                <label htmlFor="bitwise-num-a" className="field-label">
                  First Binary Number
                </label>
                <input
                  id="bitwise-num-a"
                  type="text"
                  className={`number-input mono ${error ? 'has-error' : ''}`}
                  value={numA}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setNumA(nextVal);
                    validateBitwiseLive(nextVal, numB, operation);
                  }}
                  placeholder="e.g. 1011 or 101.11"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>

              {isNot ? (
                <div className="input-group">
                  <label htmlFor="bitwise-bit-length" className="field-label">
                    Bit Length
                  </label>
                  <div className="select-wrapper">
                    <select
                      id="bitwise-bit-length"
                      className="base-select"
                      value={bitLength}
                      onChange={(e) => {
                        setBitLength(e.target.value);
                        setError('');
                        setOutcome(null);
                      }}
                    >
                      {NOT_BIT_LENGTHS.map((n) => (
                        <option key={n} value={n}>
                          {n} bits
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : isShift ? (
                <div className="input-group">
                  <label htmlFor="bitwise-num-b" className="field-label">
                    Shift Amount (decimal)
                  </label>
                  <input
                    id="bitwise-num-b"
                    type="text"
                    inputMode="numeric"
                    className={`number-input mono ${error ? 'has-error' : ''}`}
                    value={numB}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setNumB(nextVal);
                      validateBitwiseLive(numA, nextVal, operation);
                    }}
                    placeholder="e.g. 2"
                    autoComplete="off"
                    spellCheck="false"
                  />
                </div>
              ) : (
                <div className="input-group">
                  <label htmlFor="bitwise-num-b" className="field-label">
                    Second Binary Number
                  </label>
                  <input
                    id="bitwise-num-b"
                    type="text"
                    className={`number-input mono ${error ? 'has-error' : ''}`}
                    value={numB}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setNumB(nextVal);
                      validateBitwiseLive(numA, nextVal, operation);
                    }}
                    placeholder="e.g. 1100 or 11.01"
                    autoComplete="off"
                    spellCheck="false"
                  />
                </div>
              )}
            </div>

            {error && (
              <p
                className="error-message"
                role="alert"
                style={{ marginBottom: '0.9rem' }}
              >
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

        {!outcome ? (
          <section className="card result-card result-empty" aria-live="polite">
            <div className="empty-state">
              <p className="empty-title">Ready to calculate</p>
              <p className="empty-subtitle">
                Enter binary numbers, choose an operation, and click{' '}
                <strong>Calculate</strong> to see the binary result.
              </p>
            </div>
          </section>
        ) : (
          <section className="card result-card" aria-live="polite">
            <div className="result-header">
              <div className="result-route">
                <span className="base-pill base-pill-target">
                  {outcome.label} · Binary (Base 2)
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
                  {isNot ? (
                    <>
                      ~{outcome.operandA.padStart(outcome.bitLength, '0')}
                      <sub>2</sub> ({outcome.bitLength}-bit) =
                    </>
                  ) : (
                    <>
                      {outcome.operandA}
                      <sub>2</sub> {outcome.operatorSymbol}{' '}
                      {outcome.operandB}
                      <sub>2</sub> =
                    </>
                  )}
                </span>
              </div>
              <div className="result-value-wrap">
                <output className="result-value">{outcome.result}</output>
                <sub className="result-radix">2</sub>
              </div>
            </div>

            <div className="custom-route-summary">
              {isNot ? (
                <>
                  <div className="base-mini-card">
                    <span className="base-mini-label">Decimal Input</span>
                    <code className="base-mini-value">{outcome.decimalA}</code>
                  </div>
                  <div className="base-mini-card">
                    <span className="base-mini-label">Bit Length</span>
                    <code className="base-mini-value">{outcome.bitLength}</code>
                  </div>
                </>
              ) : isShift ? (
                <>
                  <div className="base-mini-card">
                    <span className="base-mini-label">Decimal Input</span>
                    <code className="base-mini-value">{outcome.decimalA}</code>
                  </div>
                  <div className="base-mini-card">
                    <span className="base-mini-label">Shift Amount</span>
                    <code className="base-mini-value">{outcome.operandB}</code>
                  </div>
                </>
              ) : (
                <div className="base-mini-card">
                  <span className="base-mini-label">Decimal Equivalent</span>
                  <code className="base-mini-value">
                    {outcome.decimalA} {outcome.operatorSymbol}{' '}
                    {outcome.decimalB} = {outcome.decimalResult}
                  </code>
                </div>
              )}
              <div className="base-mini-card is-active">
                <span className="base-mini-label">Result (Binary)</span>
                <code className="base-mini-value">{outcome.result}</code>
              </div>
            </div>
          </section>
        )}
      </div>

      <div className="right-panel">
        {!outcome ? (
          <section
            className="card steps-card steps-empty"
            aria-labelledby="bitwise-steps-heading"
          >
            <div className="empty-state">
              <h2 id="bitwise-steps-heading" className="empty-title">
                Step-by-Step Calculation
              </h2>
              <p className="empty-subtitle">
                Calculate a bitwise or binary arithmetic operation on the left
                to view the full working here.
              </p>
            </div>
          </section>
        ) : (
          <section
            className="card steps-card"
            aria-labelledby="bitwise-steps-heading"
          >
            <div className="section-header">
              <div>
                <h2 id="bitwise-steps-heading" className="section-title">
                  {outcome.steps.title}
                </h2>
                <p className="section-subtitle">
                  Method: <strong>{outcome.steps.methodName}</strong>
                </p>
              </div>
              <span className="summary-pill mono">{outcome.steps.summary}</span>
            </div>

            <div className="step-sections">
              {outcome.steps.sections.map((section, idx) => (
                <div className="step-block" key={idx}>
                  <h3 className="step-block-title">{section.title}</h3>
                  <p className="step-block-desc">{section.description}</p>
                  <div className="table-scroll">
                    <table className="division-table">
                      <thead>
                        <tr>
                          {section.headers.map((header) => (
                            <th key={header}>{header}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={cIdx === 0 ? '' : 'mono'}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {section.result && (
                    <div className="step-takeaway">
                      <span className="takeaway-label">
                        {section.resultLabel}
                      </span>
                      <code className="takeaway-value">{section.result}</code>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
