export default function Header({ activePage, onChangePage }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#top"
          className="brand"
          aria-label="Numora Home"
          onClick={(e) => {
            e.preventDefault();
            onChangePage('converter');
          }}
        >
          <img
            src="./favicon.svg"
            alt=""
            className="brand-icon"
            width={34}
            height={34}
            aria-hidden="true"
          />
          <span className="brand-text">
            <span className="brand-name">Numora</span>
            <span className="brand-tag">Number System Suite</span>
          </span>
        </a>

        <nav className="page-tabs" aria-label="Page navigation">
          <button
            type="button"
            className={`page-tab ${activePage === 'converter' ? 'is-active' : ''}`}
            onClick={() => onChangePage('converter')}
          >
            Converter
          </button>
          <button
            type="button"
            className={`page-tab ${activePage === 'arithmetic' ? 'is-active' : ''}`}
            onClick={() => onChangePage('arithmetic')}
          >
            Arithmetic
          </button>
          <button
            type="button"
            className={`page-tab ${activePage === 'bitwise' ? 'is-active' : ''}`}
            onClick={() => onChangePage('bitwise')}
          >
            Bitwise
          </button>
          <button
            type="button"
            className={`page-tab ${activePage === 'complements' ? 'is-active' : ''}`}
            onClick={() => onChangePage('complements')}
          >
            Complements
          </button>
          <button
            type="button"
            className={`page-tab ${activePage === 'complement-arithmetic' ? 'is-active' : ''}`}
            onClick={() => onChangePage('complement-arithmetic')}
          >
            Comp. Arithmetic
          </button>
        </nav>
      </div>
    </header>
  );
}
