function RepeatedDivisionView({ section }) {
  return (
    <div className="step-section-body">
      <div className="table-scroll">
        <table className="division-table">
          <thead>
            <tr>
              <th>Division</th>
              <th>Quotient</th>
              <th>Remainder</th>
              <th>Digit</th>
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row, idx) => (
              <tr key={idx}>
                <td className="mono">
                  {row.dividend} ÷ {row.divisor}
                </td>
                <td className="mono">{row.quotient}</td>
                <td className="mono">{row.remainder}</td>
                <td>
                  <span className="remainder-badge">{row.digit}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="step-takeaway">
        <span className="takeaway-label">Read remainders bottom-to-top ↑</span>
        <code className="takeaway-value">
          {section.result}
          <sub>{section.radix}</sub>
        </code>
      </div>
    </div>
  );
}

function RepeatedMultiplicationView({ section }) {
  return (
    <div className="step-section-body">
      <div className="table-scroll">
        <table className="division-table">
          <thead>
            <tr>
              <th>Multiplication</th>
              <th>Product</th>
              <th>Integer Carry</th>
              <th>Remaining Fraction</th>
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row, idx) => (
              <tr key={idx}>
                <td className="mono">
                  {row.fractionBefore} × {row.multiplier}
                </td>
                <td className="mono">{row.product}</td>
                <td>
                  <span className="remainder-badge">{row.digit}</span>
                </td>
                <td className="mono">{row.fractionAfter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="step-takeaway">
        <span className="takeaway-label">
          Read integer carries top-to-bottom ↓
          {section.isTruncated ? ' (truncated at 16 digits)' : ''}
        </span>
        <code className="takeaway-value">
          {section.result}
          <sub>{section.radix}</sub>
        </code>
      </div>
    </div>
  );
}

function PositionalWeightsView({ section }) {
  return (
    <div className="step-section-body">
      <div className="weights-list">
        {section.terms.map((term, idx) => (
          <div className="weight-row" key={idx}>
            <span className="weight-expr mono">
              <strong className="weight-digit">{term.digit}</strong>
              {term.digit !== term.digitValue ? (
                <span className="weight-note"> ({term.digitValue})</span>
              ) : null}{' '}
              × {term.base}
              <sup>{term.power}</sup>
            </span>
            <span className="weight-equals mono">
              = {term.digitValue} × {term.weight}
            </span>
            <span className="weight-product mono">= {term.product}</span>
          </div>
        ))}
      </div>

      <div className="step-takeaway">
        <span className="takeaway-label">Sum of all positional terms</span>
        <code className="takeaway-value">
          {section.terms.length <= 12
            ? `${section.terms.map((t) => t.product).join(' + ')} = ${section.result}₁₀`
            : `${section.result}₁₀`}
        </code>
      </div>
    </div>
  );
}

function BinaryGroupingView({ section }) {
  const hasFrac = section.fractionGroups && section.fractionGroups.length > 0;
  return (
    <div className="step-section-body">
      <div className="mapping-grid">
        {section.groups.map((group, idx) => (
          <div className="mapping-chip" key={`int-${idx}`}>
            <code className="mapping-from">{group.bits}</code>
            <span className="mapping-arrow">↓</span>
            <code className="mapping-to">{group.digit}</code>
            {group.digit !== group.decValue && (
              <span className="mapping-sub">({group.decValue}₁₀)</span>
            )}
          </div>
        ))}
        {hasFrac && (
          <div className="radix-dot-chip" aria-hidden="true">
            .
          </div>
        )}
        {hasFrac &&
          section.fractionGroups.map((group, idx) => (
            <div className="mapping-chip" key={`frac-${idx}`}>
              <code className="mapping-from">{group.bits}</code>
              <span className="mapping-arrow">↓</span>
              <code className="mapping-to">{group.digit}</code>
              {group.digit !== group.decValue && (
                <span className="mapping-sub">({group.decValue}₁₀)</span>
              )}
            </div>
          ))}
      </div>

      <div className="step-takeaway">
        <span className="takeaway-label">Combined result</span>
        <code className="takeaway-value">{section.result}</code>
      </div>
    </div>
  );
}

function ToBinaryMappingView({ section }) {
  const hasFrac =
    section.fractionMappings && section.fractionMappings.length > 0;
  return (
    <div className="step-section-body">
      <div className="mapping-grid">
        {section.mappings.map((item, idx) => (
          <div className="mapping-chip" key={`int-${idx}`}>
            <code className="mapping-from">{item.digit}</code>
            <span className="mapping-arrow">↓</span>
            <code className="mapping-to">{item.bits}</code>
          </div>
        ))}
        {hasFrac && (
          <div className="radix-dot-chip" aria-hidden="true">
            .
          </div>
        )}
        {hasFrac &&
          section.fractionMappings.map((item, idx) => (
            <div className="mapping-chip" key={`frac-${idx}`}>
              <code className="mapping-from">{item.digit}</code>
              <span className="mapping-arrow">↓</span>
              <code className="mapping-to">{item.bits}</code>
            </div>
          ))}
      </div>

      <div className="step-takeaway">
        <span className="takeaway-label">Combined binary result</span>
        <code className="takeaway-value">{section.result}₂</code>
      </div>
    </div>
  );
}

export default function StepExplanation({ steps }) {
  if (!steps) {
    return (
      <section className="card steps-card steps-empty" id="steps" aria-labelledby="steps-heading">
        <div className="empty-state">
          <h2 id="steps-heading" className="empty-title">
            Mathematical Step-by-Step Explanation
          </h2>
          <p className="empty-subtitle">
            Convert any number on the left to inspect the complete derivation here.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="card steps-card" id="steps" aria-labelledby="steps-heading">
      <div className="section-header">
        <div>
          <h2 id="steps-heading" className="section-title">
            Mathematical Step-by-Step Explanation
          </h2>
          <p className="section-subtitle">
            Method: <strong>{steps.methodName}</strong>
          </p>
        </div>
        <span className="summary-pill mono">{steps.summary}</span>
      </div>

      {steps.sections.length === 0 ? (
        <p className="identity-note">{steps.summary}</p>
      ) : (
        <div className="step-sections">
          {steps.sections.map((section, index) => (
            <div className="step-block" key={index}>
              <h3 className="step-block-title">{section.title}</h3>
              <p className="step-block-desc">{section.description}</p>

              {section.type === 'repeated-division' && (
                <RepeatedDivisionView section={section} />
              )}
              {section.type === 'repeated-multiplication' && (
                <RepeatedMultiplicationView section={section} />
              )}
              {section.type === 'positional-weights' && (
                <PositionalWeightsView section={section} />
              )}
              {section.type === 'binary-grouping' && (
                <BinaryGroupingView section={section} />
              )}
              {section.type === 'to-binary-mapping' && (
                <ToBinaryMappingView section={section} />
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
