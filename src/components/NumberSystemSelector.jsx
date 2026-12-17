import { NUMBER_SYSTEM_LIST } from '../engine/validator.js';

export default function NumberSystemSelector({
  id,
  label,
  value,
  onChange,
  systems = NUMBER_SYSTEM_LIST,
}) {
  return (
    <div className="selector-field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="select-wrapper">
        <select
          id={id}
          className="base-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {systems.map((sys) => (
            <option key={sys.id} value={sys.id}>
              {sys.name} (Base {sys.radix})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
