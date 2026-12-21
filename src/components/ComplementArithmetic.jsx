import { useState } from 'react';
import {
  COMP_ARITH_BASES,
  COMP_ARITH_METHODS,
  COMP_ARITH_OPERATIONS,
  performComplementOperation,
} from '../engine/complementArithmetic.js';
import { NUMBER_SYSTEMS, validateInput } from '../engine/validator.js';
import NumberSystemSelector from './NumberSystemSelector.jsx';
import { CheckIcon, CopyIcon } from './Icons.jsx';

export default function ComplementArithmetic() {
  const [method, setMethod] = useState('twos');
  const [operation, setOperation] = useState('sub');
  const [baseA, setBaseA] = useState('decimal');
  const [baseB, setBaseB] = useState('decimal');
  const [numA, setNumA] = useState('');
  const [numB, setNumB] = useState('');
  const [error, setError] = useState('');
  const [outcome, setOutcome] = useState(null);
  const [copied, setCopied] = useState(false);

  const systemA = NUMBER_SYSTEMS[baseA];
  const systemB = NUMBER_SYSTEMS[baseB];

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
    if (check.hasFraction) {
      return `${label}: Please enter a whole integer.`;
    }
    return '';
  };

  const validateBothLive = (nextA, nextB, nextBaseA, nextBaseB) => {
    const err =
      validateLiveField(nextA, 'First number', nextBaseA) ||
      validateLiveField(nextB, 'Second number', nextBaseB);
    setError(err);
  };

  const recalculateIfActive = (nextMethod, nextOp) => {
    if (!outcome) return;
    const nextRes = performComplementOperation(
      numA,
      numB,
      baseA,
      baseB,
      nextMethod,
      nextOp
    );
    if (nextRes.valid) setOutcome(nextRes);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = performComplementOperation(
      numA,
      numB,
      baseA,
      baseB,
      method,
      operation
    );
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
    const text = `${outcome.decimalA} ${outcome.operatorSymbol} ${outcome.decimalB} = ${outcome.finalDecimal} (Binary: ${outcome.finalBinary})`;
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
    <div className="converter-stack" id="complement-arithmetic">
      <div className="left-panel">
        <section
          className="card converter-card"
          aria-label="Complement arithmetic calculator"
        >
          <form onSubmit={handleSubmit} noValidate>
            <div className="mode-tabs" role="tablist" aria-label="Complement method">
              {COMP_ARITH_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={method === m.id}
                  className={`mode-tab ${method === m.id ? 'is-active' : ''}`}
                  onClick={() => {
                    setMethod(m.id);
                    recalculateIfActive(m.id, operation);
                  }}
                >
                  {m.name}
                </button>
              ))}
            </div>

            <div className="input-group">
              <span className="field-label">Operation</span>
              <div className="op-grid" role="radiogroup" aria-label="Complement operation">
                {COMP_ARITH_OPERATIONS.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    role="radio"
                    aria-checked={operation === op.id}
                    className={`op-btn ${operation === op.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setOperation(op.id);
                      recalculateIfActive(method, op.id);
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
                <NumberSystemSelector
                  id="comp-arith-base-a"
                  label="First Number Base"
                  value={baseA}
                  systems={COMP_ARITH_BASES}
                  onChange={(val) => {
                    setBaseA(val);
                    setOutcome(null);
                    validateBothLive(numA, numB, val, baseB);
                  }}
                />
                <input
                  id="comp-arith-num-a"
                  type="text"
                  className={`number-input mono ${error ? 'has-error' : ''}`}
                  style={{ marginTop: '0.45rem' }}
                  value={numA}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setNumA(nextVal);
                    validateBothLive(nextVal, numB, baseA, baseB);
                  }}
                  placeholder={`Enter ${systemA.name.toLowerCase()}`}
                  autoComplete="off"
                  spellCheck="false"
                  aria-label={`First Number (${systemA.name})`}
                />
              </div>

              <div className="input-group">
                <NumberSystemSelector
                  id="comp-arith-base-b"
                  label="Second Number Base"
                  value={baseB}
                  systems={COMP_ARITH_BASES}
                  onChange={(val) => {
                    setBaseB(val);
                    setOutcome(null);
                    validateBothLive(numA, numB, baseA, val);
                  }}
                />
                <input
                  id="comp-arith-num-b"
                  type="text"
                  className={`number-input mono ${error ? 'has-error' : ''}`}
                  style={{ marginTop: '0.45rem' }}
                  value={numB}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setNumB(nextVal);
                    validateBothLive(numA, nextVal, baseA, baseB);
                  }}
                  placeholder={`Enter ${systemB.name.toLowerCase()}`}
                  autoComplete="off"
                  spellCheck="false"
                  aria-label={`Second Number (${systemB.name})`}
                />
              </div>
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
                {operation === 'add' ? 'Calculate (A + B)' : 'Calculate (A − B)'}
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
              <p className="empty-title">Ready for Complement Arithmetic</p>
              <p className="empty-subtitle">
                Enter two signed integers, choose <strong>Addition</strong> or{' '}
                <strong>Subtraction</strong> and <strong>1&apos;s</strong> or{' '}
                <strong>2&apos;s Complement</strong>, then click{' '}
                <strong>Calculate</strong>.
              </p>
            </div>
          </section>
        ) : (
          <section className="card result-card" aria-live="polite">
            <div className="result-header">
              <div className="result-route">
                <span className="base-pill base-pill-target">
                  {outcome.methodName}
                </span>
                <span className="base-pill">{outcome.bitLength}-bit</span>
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
                  ({outcome.decimalA}) {outcome.operatorSymbol} ({outcome.decimalB}) =
                </span>
              </div>
              <div className="result-value-wrap">
                <output className="result-value">{outcome.finalDecimal}</output>
                <sub className="result-radix">10</sub>
              </div>
            </div>

            <div className="all-bases-grid">
              <div className="base-mini-card is-active">
                <span className="base-mini-label">Binary Result</span>
                <code className="base-mini-value">{outcome.finalSignedBits}₂</code>
              </div>
              <div className="base-mini-card">
                <span className="base-mini-label">Final Decimal</span>
                <code className="base-mini-value">{outcome.finalDecimal}</code>
              </div>
              <div className="base-mini-card">
                <span className="base-mini-label">Bit Length</span>
                <code className="base-mini-value">{outcome.bitLength} bits</code>
              </div>
              <div className="base-mini-card">
                <span className="base-mini-label">Carry</span>
                <code className="base-mini-value">{outcome.carryBit}</code>
              </div>
              <div className="base-mini-card">
                <span className="base-mini-label">Sign Bit</span>
                <code className="base-mini-value">{outcome.signBit}</code>
              </div>
              <div className="base-mini-card">
                <span className="base-mini-label">Overflow</span>
                <code className="base-mini-value">
                  {outcome.hasOverflow ? '1 (Yes)' : '0 (No)'}
                </code>
              </div>
            </div>
          </section>
        )}
      </div>

      <div className="right-panel">
        {!outcome ? (
          <section
            className="card steps-card steps-empty"
            aria-labelledby="comp-arith-steps-heading"
          >
            <div className="empty-state">
              <h2 id="comp-arith-steps-heading" className="empty-title">
                Step-by-Step Complement Arithmetic
              </h2>
              <p className="empty-subtitle">
                Enter two numbers on the left to inspect signed binary
                representation, complement steps, carry/overflow detection, and
                final decimal result.
              </p>
            </div>
          </section>
        ) : (
          <section
            className="card steps-card"
            aria-labelledby="comp-arith-steps-heading"
          >
            <div className="section-header">
              <div>
                <h2 id="comp-arith-steps-heading" className="section-title">
                  {outcome.steps.title}
                </h2>
                <p className="section-subtitle">
                  Bit Length: <strong>{outcome.bitLength} bits</strong>
                </p>
              </div>
              <span className="summary-pill mono">{outcome.steps.summary}</span>
            </div>

            <div className="step-sections">
              <div className="step-block">
                <h3 className="step-block-title">
                  {outcome.steps.conversion.title}
                </h3>
                <div className="weights-list">
                  <div className="weight-row">
                    <span className="weight-expr mono">First (A)</span>
                    <span className="weight-product mono">
                      {outcome.steps.conversion.exprA}
                    </span>
                  </div>
                  <div className="weight-row">
                    <span className="weight-expr mono">Second (B)</span>
                    <span className="weight-product mono">
                      {outcome.steps.conversion.exprB}
                    </span>
                  </div>
                </div>
              </div>

              <div className="step-block">
                <h3 className="step-block-title">
                  {outcome.steps.complement.title}
                </h3>
                <p className="step-block-desc">
                  {outcome.steps.complement.description}
                </p>
                <div className="step-takeaway">
                  <span className="takeaway-label">Operand B</span>
                  <code className="takeaway-value">
                    {outcome.steps.complement.finalExpr}
                  </code>
                </div>
              </div>

              <div className="step-block">
                <h3 className="step-block-title">
                  {outcome.steps.addition.title}
                </h3>
                <p className="step-block-desc">
                  {outcome.steps.addition.carryLabel}
                </p>
                <div className="step-takeaway">
                  <span className="takeaway-label">Binary Sum</span>
                  <code className="takeaway-value">
                    {outcome.steps.addition.expression}
                  </code>
                </div>
              </div>
            </div>

            <div className="step-takeaway">
              <span className="takeaway-label">Final Decimal Result</span>
              <code className="takeaway-value">{outcome.steps.summary}</code>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
