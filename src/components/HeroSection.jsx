export default function HeroSection({ activePage }) {
  const titleMap = {
    converter: 'Number System Converter',
    arithmetic: 'Number System Arithmetic',
    bitwise: 'Bitwise Operations',
    complements: 'Number System Complements',
    'complement-arithmetic': 'Complement Arithmetic',
  };

  return (
    <section className="hero-section" id="top">
      <div className="container hero-inner">
        <div className="hero-badge">Arbitrary-Precision BigInt Engine</div>
        <h1 className="hero-title">{titleMap[activePage] || titleMap.converter}</h1>
        <p className="hero-subtitle">
          {activePage === 'bitwise' ? (
            <>
              Binary AND, OR, XOR, NOT, and Shifts, plus binary Addition,
              Subtraction, Multiplication, and Division with step-by-step
              working.
            </>
          ) : activePage === 'arithmetic' ? (
            <>
              Perform exact Addition, Subtraction, Multiplication, and Division
              in Binary, Octal, Decimal, and Hexadecimal using{' '}
              <code>BigInt</code> arithmetic.
            </>
          ) : activePage === 'complements' ? (
            <>
              1&apos;s, 2&apos;s, 7&apos;s, 8&apos;s, 9&apos;s, 10&apos;s,
              15&apos;s, and 16&apos;s Complement calculator with live results
              and step-by-step explanations.
            </>
          ) : activePage === 'complement-arithmetic' ? (
            <>
              Add or subtract signed Decimal, Octal, or Hexadecimal integers
              using 1&apos;s or 2&apos;s Complement binary arithmetic with carry
              and sign detection.
            </>
          ) : (
            <>
              Convert between Binary, Octal, Decimal, and Hexadecimal with exact{' '}
              <code>BigInt</code> arithmetic and complete step-by-step
              mathematical derivations.
            </>
          )}
        </p>
      </div>
    </section>
  );
}
