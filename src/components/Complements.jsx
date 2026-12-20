import { useState } from 'react';
import { COMPLEMENT_TYPES, computeComplement } from '../engine/complements.js';
import { NUMBER_SYSTEMS, NUMBER_SYSTEM_LIST } from '../engine/validator.js';
import NumberSystemSelector from './NumberSystemSelector.jsx';
import { CheckIcon, CopyIcon } from './Icons.jsx';

export default function Complements() {
  const [complementId, setComplementId] = useState('twos');
  const [inputBase, setInputBase] = useState('binary');
  const [inputValue, setInputValue] = useState('');
  const [copied, setCopied] = useState(false);

  const selectedConfig =
    COMPLEMENT_TYPES.find((c) => c.id === complementId) || COMPLEMENT_TYPES[0];
  const sourceSystem = NUMBER_SYSTEMS[inputBase];

  const trimmed = inputValue.trim();
  const outcome =
    trimmed.length > 0
      ? computeComplement(inputValue, complementId, inputBase)
      : null;

  const handleCopy = async () => {
    if (!outcome || !outcome.valid) return;
    try {
      await navigator.clipboard.writeText(outcome.result);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = outcome.result;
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
    <div className="converter-stack" id="complements">
      <div className="left-panel">
        <section
          className="card converter-card"
          aria-label="Number system complements calculator"
        >
          <div className="input-group">
            <span className="field-label">Complement Type</span>
            <div className="comp-grid" role="radiogroup" aria-label="Complement type">
              {COMPLEMENT_TYPES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={complementId === item.id}
                  className={`comp-btn ${complementId === item.id ? 'is-active' : ''}`}
                  onClick={() => setComplementId(item.id)}
                >
                  <span className="comp-btn-title">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="input-group">
            <NumberSystemSelector
              id="comp-input-base"
              label="Input Number Base"
              value={inputBase}
              systems={NUMBER_SYSTEM_LIST}
              onChange={(val) => setInputBase(val)}
            />
          </div>

          <div className="input-group">
            <div className="label-row">
              <label htmlFor="comp-input" className="field-label">
                Enter {sourceSystem.name} Number (Base {sourceSystem.radix})
              </label>
            </div>
            <div className="comp-input-row">
              <input
                id="comp-input"
                type="text"
                className={`number-input mono ${outcome && !outcome.valid ? 'has-error' : ''}`}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={`Enter ${sourceSystem.name.toLowerCase()} number (supports - and .)`}
                autoComplete="off"
                spellCheck="false"
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setInputValue('')}
              >
                Clear
              </button>
            </div>
            {outcome && !outcome.valid && (
              <p className="error-message" role="alert">
                {outcome.error}
              </p>
            )}
          </div>
        </section>

        {!outcome || !outcome.valid ? (
          <section className="card result-card result-empty" aria-live="polite">
            <div className="empty-state">
              <p className="empty-title">Automatic Complement Calculator</p>
              <p className="empty-subtitle">
                Enter a {sourceSystem.name} number above to automatically compute
                its <strong>{selectedConfig.name}</strong>.
              </p>
            </div>
          </section>
        ) : (
          <section className="card result-card" aria-live="polite">
            <div className="result-header">
              <div className="result-route">
                <span className="base-pill base-pill-target">
                  {outcome.config.name} · Base {outcome.system.radix}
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
                  {outcome.config.name} of {outcome.input}
                  <sub>{outcome.sourceSystem.radix}</sub> =
                </span>
              </div>
              <div className="result-value-wrap">
                <output className="result-value">{outcome.result}</output>
                <sub className="result-radix">{outcome.system.radix}</sub>
              </div>
              {outcome.steps.conversionStep && (
                <p className="truncation-note">
                  Converted to {outcome.system.name}:{' '}
                  <code>
                    {outcome.convertedTargetInput}
                    <sub>{outcome.system.radix}</sub>
                  </code>
                </p>
              )}
              {outcome.overflowCarry && (
                <p className="truncation-note">
                  Overflow carry (1) discarded for {outcome.digitCount}-digit width.
                </p>
              )}
            </div>
          </section>
        )}
      </div>

      <div className="right-panel">
        {!outcome || !outcome.valid ? (
          <section
            className="card steps-card steps-empty"
            aria-labelledby="comp-steps-heading"
          >
            <div className="empty-state">
              <h2 id="comp-steps-heading" className="empty-title">
                Step-by-Step Complement Explanation
              </h2>
              <p className="empty-subtitle">
                Enter a valid number on the left to view the step-by-step
                derivation here.
              </p>
            </div>
          </section>
        ) : (
          <section
            className="card steps-card"
            aria-labelledby="comp-steps-heading"
          >
            <div className="section-header">
              <div>
                <h2 id="comp-steps-heading" className="section-title">
                  {outcome.steps.title}
                </h2>
                <p className="section-subtitle">{outcome.steps.intro}</p>
              </div>
            </div>

            <div className="step-sections">
              {outcome.steps.conversionStep && (
                <div className="step-block">
                  <h3 className="step-block-title">
                    {outcome.steps.conversionStep.title}
                  </h3>
                  <div className="step-takeaway">
                    <span className="takeaway-label">Converted Value</span>
                    <code className="takeaway-value">
                      {outcome.steps.conversionStep.expression}
                    </code>
                  </div>
                </div>
              )}

              <div className="step-block">
                <h3 className="step-block-title">
                  {outcome.steps.addOneStep
                    ? `Invert / Subtract Each Digit (${outcome.diminishedResult})`
                    : 'Digit-by-Digit Transformation'}
                </h3>
                <div className="mapping-grid">
                  {outcome.steps.digitSteps.map((step) => (
                    <div
                      className="mapping-chip"
                      key={step.key}
                      title={step.explanation}
                    >
                      <code className="mapping-from">{step.original}</code>
                      <span className="mapping-arrow">↓</span>
                      <code className="mapping-to">{step.complementDigit}</code>
                    </div>
                  ))}
                </div>
                <ul className="comp-step-notes">
                  {outcome.steps.digitSteps.map((step) => (
                    <li key={step.key}>{step.explanation}</li>
                  ))}
                </ul>
              </div>

              {outcome.steps.addOneStep && (
                <div className="step-block">
                  <h3 className="step-block-title">
                    {outcome.steps.addOneStep.title}
                  </h3>
                  <p className="step-block-desc">
                    {outcome.steps.addOneStep.explanation}
                  </p>
                  <div className="step-takeaway">
                    <span className="takeaway-label">Sum</span>
                    <code className="takeaway-value">
                      {outcome.steps.addOneStep.expression}
                    </code>
                  </div>
                </div>
              )}
            </div>

            <div className="step-takeaway">
              <span className="takeaway-label">Summary</span>
              <code className="takeaway-value">{outcome.steps.summary}</code>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
