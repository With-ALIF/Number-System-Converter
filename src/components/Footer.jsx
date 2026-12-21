export default function Footer({ onChangePage }) {
  const year = new Date().getFullYear();

  const navigateTo = (page) => {
    if (onChangePage) {
      onChangePage(page);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="site-footer">
      <div className="container footer-card">
        <div className="footer-top">
          <h2 className="footer-title">Numora</h2>
          <p className="footer-tagline">
            Understand Numbers. Master Mathematics.
          </p>
          <p className="footer-desc">
            A simple platform for number system conversion, arithmetic operations
            and mathematical learning.
          </p>
        </div>

        <div className="footer-links-section">
          <h3 className="footer-links-heading">Quick Links</h3>
          <nav className="footer-links-row" aria-label="Footer quick links">
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => navigateTo('converter')}
            >
              Converter
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => navigateTo('arithmetic')}
            >
              Arithmetic
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => navigateTo('bitwise')}
            >
              Bitwise
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => navigateTo('complements')}
            >
              Complement
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => navigateTo('complement-arithmetic')}
            >
              Complement Arithmetic
            </button>
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© {year} Numora. All rights reserved</p>
          <p className="footer-credit">
            Developed with <span aria-label="love">Alif</span>
        </p>
        </div>
      </div>
    </footer>
  );
}
