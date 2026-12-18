import { useState } from 'react';
import { convertNumber } from '../engine/converter.js';
import { generateConversionSteps } from '../engine/steps.js';
import {
  CUSTOM_BASE_LIST,
  NUMBER_SYSTEMS,
  NUMBER_SYSTEM_LIST,
  validateInput,
} from '../engine/validator.js';
import NumberSystemSelector from './NumberSystemSelector.jsx';
import ResultCard from './ResultCard.jsx';
import StepExplanation from './StepExplanation.jsx';
import { SwapIcon } from './Icons.jsx';

export default function Converter({
  inputValue,
  setInputValue,
  sourceBase,
  setSourceBase,
  targetBase,
  setTargetBase,
  conversion,
  setConversion,
  steps,
  setSteps,
}) {
  const [mode, setMode] = useState('standard');
  const [error, setError] = useState('');

  const activeSystems =
    mode === 'custom' ? CUSTOM_BASE_LIST : NUMBER_SYSTEM_LIST;
  const sourceSystem = NUMBER_SYSTEMS[sourceBase];

  const validateLive = (raw, base) => {
    if (raw.trim().length === 0) {
      setError('');
      return;
    }
    const check = validateInput(raw, base);
    setError(check.valid ? '' : check.error);
  };

  const runConversion = (rawInput, fromBase, toBase, activeMode = mode) => {
    const outcome = convertNumber(rawInput, fromBase, toBase);
    if (!outcome.valid) {
      setError(outcome.error);
      setConversion(null);
      setSteps(null);
      return;
    }

    const generatedSteps = generateConversionSteps(outcome, {
      mode: activeMode,
    });
    setError('');
    setConversion(outcome);
    setSteps(generatedSteps);
  };

  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setError('');
    setConversion(null);
    setSteps(null);

    if (nextMode === 'custom') {
      if (sourceBase === 'hexadecimal') setSourceBase('quinary');
      if (targetBase === 'hexadecimal') setTargetBase('ternary');
    } else {
      const standardIds = new Set(NUMBER_SYSTEM_LIST.map((s) => s.id));
      if (!standardIds.has(sourceBase)) setSourceBase('decimal');
      if (!standardIds.has(targetBase)) setTargetBase('binary');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runConversion(inputValue, sourceBase, targetBase, mode);
  };

  const handleClear = () => {
    setInputValue('');
    setError('');
    setConversion(null);
    setSteps(null);
  };

  const handleSwap = () => {
    const nextSource = targetBase;
    const nextTarget = sourceBase;
    setSourceBase(nextSource);
    setTargetBase(nextTarget);
    setError('');

    if (conversion && conversion.valid) {
      const swappedInput = conversion.result;
      setInputValue(swappedInput);
      runConversion(swappedInput, nextSource, nextTarget, mode);
    } else {
      setConversion(null);
      setSteps(null);
    }
  };

  return (
    <div className="converter-stack" id="converter">
      <div className="left-panel">
        <section
          className="card converter-card"
          aria-label="Number system converter"
        >
          <div className="mode-tabs" role="tablist" aria-label="Converter mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'standard'}
              className={`mode-tab ${mode === 'standard' ? 'is-active' : ''}`}
              onClick={() => handleModeChange('standard')}
            >
              Standard (2, 8, 10, 16)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'custom'}
              className={`mode-tab ${mode === 'custom' ? 'is-active' : ''}`}
              onClick={() => handleModeChange('custom')}
            >
              Custom Base (2–10, 32, 36)
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <div className="label-row">
                <label htmlFor="number-input" className="field-label">
                  Enter {sourceSystem.name} Number
                </label>
              </div>
              <input
                id="number-input"
                type="text"
                className={`number-input mono ${error ? 'has-error' : ''}`}
                value={inputValue}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setInputValue(nextVal);
                  validateLive(nextVal, sourceBase);
                }}
                placeholder={sourceSystem.placeholder}
                autoComplete="off"
                spellCheck="false"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'input-error' : undefined}
              />
              {error && (
                <p id="input-error" className="error-message" role="alert">
                  {error}
                </p>
              )}
            </div>

            <div className="selectors-row">
              <NumberSystemSelector
                id="source-base"
                label="From"
                value={sourceBase}
                systems={activeSystems}
                onChange={(val) => {
                  setSourceBase(val);
                  validateLive(inputValue, val);
                }}
              />

              <button
                type="button"
                className="swap-btn"
                onClick={handleSwap}
                aria-label="Swap source and target number systems"
                title="Swap source and target"
              >
                <SwapIcon size={18} />
              </button>

              <NumberSystemSelector
                id="target-base"
                label="To"
                value={targetBase}
                systems={activeSystems}
                onChange={(val) => {
                  setTargetBase(val);
                  setError('');
                }}
              />
            </div>

            <div className="actions-row">
              <button type="submit" className="btn btn-primary">
                Convert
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

        <ResultCard conversion={conversion} mode={mode} />
      </div>

      <div className="right-panel">
        <StepExplanation steps={steps} />
      </div>
    </div>
  );
}
