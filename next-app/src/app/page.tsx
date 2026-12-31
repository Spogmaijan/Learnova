const features = [
  {
    title: "Ask questions",
    description: "Share academic doubts and get help from your learning community."
  },
  {
    title: "Learn together",
    description: "Connect with students and teachers who understand your subjects."
  },
  {
    title: "Share knowledge",
    description: "Help others by sharing clear answers and useful explanations."
  }
];

export default function HomePage() {
  return (
    <main>
      <header className="navbar">
        <a className="brand" href="/" aria-label="Learnova home">
          <span className="brand-mark" aria-hidden="true">L</span>
          Learnova
        </a>
        <nav aria-label="Main navigation" className="nav-actions">
          <a href="/login" className="login-link">Log in</a>
          <a href="/register" className="signup-link">Get started</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">LEARN • CONNECT • GROW</p>
          <h1>Learning becomes easier <span>together.</span></h1>
          <p className="hero-description">
            A supportive space where students can ask questions, share knowledge,
            and learn with teachers and fellow students.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="/register">Start learning</a>
            <a className="secondary-button" href="/login">I already have an account</a>
          </div>
        </div>
        <div className="hero-art" role="img" aria-label="Purple and lavender abstract learning illustration">
          <div className="art-book">✦</div>
          <div className="art-note">Knowledge grows when it is shared.</div>
        </div>
      </section>

      <section className="features" aria-labelledby="features-title">
        <p className="eyebrow">A BETTER WAY TO LEARN</p>
        <h2 id="features-title">Learning made simpler</h2>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <span className="feature-dot" aria-hidden="true" />
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
