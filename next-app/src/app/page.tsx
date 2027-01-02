"use client";

export default function HomePage() {
  return (
    <>
      <header className="navbar">
        <a href="/" className="brand" aria-label="Learnova home">
          <svg className="brand-icon" viewBox="0 0 48 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M24 10C17 3 8 4 3 7V34C11 30 18 31 24 38V10Z" fill="#B77AE8" stroke="#6822A5" strokeWidth="2" />
            <path d="M24 10C31 3 40 4 45 7V34C37 30 30 31 24 38V10Z" fill="#E1C3FF" stroke="#6822A5" strokeWidth="2" />
            <path d="M24 10V38" stroke="#6822A5" strokeWidth="2" />
          </svg>
          <span>Learnova</span>
        </a>
        <nav className="nav-links" aria-label="Main navigation">
          <a href="#home" className="active">Home</a>
          <a href="#about">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#community">Community</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="nav-actions">
          <a href="/login" className="login-btn">Login</a>
          <a href="/register" className="signup-btn">Sign Up →</a>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="hero-label">LEARN&nbsp; · &nbsp;ASK&nbsp; · &nbsp;GROW</span>
            <h1>Learning Made<br />Smarter, <span>Together</span></h1>
            <p>Ask questions, get expert answers, and grow your knowledge with Learnova.</p>
            <div className="hero-actions">
              <a href="/register" className="primary-btn">Get Started&nbsp; →</a>
              <a href="#about" className="secondary-btn">Learn More</a>
            </div>
            <div className="hero-note"><span>♟</span> 10K+ learners are already on Learnova</div>
          </div>
          <div className="hero-visual">
            <img src="/images/hero-student.webp" alt="Student learning with a laptop" className="hero-photo" />
            <div className="hero-shade" />
            <div className="question-card">
              <span className="question-mark">?</span>
              <strong>What is<br />machine learning?</strong>
            </div>
            <div className="answer-card">
              <span className="answer-check">✓</span>
              <strong>Machine learning is<br />a branch of AI...</strong>
            </div>
            <div className="graduation-cap">🎓</div>
            <div className="hero-sparkle">✦</div>
          </div>
        </section>

        <section className="features" id="about">
          <div className="section-heading">
            <span className="eyebrow">WHY CHOOSE LEARNOVA</span>
            <h2>Powerful Features for <span>Better Learning</span></h2>
          </div>
          <div className="feature-grid">
            <article className="feature-card">
              <div className="feature-icon">ϟ</div>
              <div className="feature-text"><h3>Get Instant Answers</h3><p>Receive accurate and helpful answers in seconds.</p></div>
            </article>
            <article className="feature-card">
              <div className="feature-icon">♧</div>
              <div className="feature-text"><h3>Learn with Community</h3><p>Connect with learners and experts worldwide.</p></div>
            </article>
            <article className="feature-card">
              <div className="feature-icon">▥</div>
              <div className="feature-text"><h3>Track Your Progress</h3><p>See your improvement with smart insights.</p></div>
            </article>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <span className="eyebrow">HOW IT WORKS</span>
            <h2>Start Learning in <span>3 Steps</span></h2>
          </div>
          <div className="steps-grid">
            <article className="step-card">
              <div className="step-copy"><span className="step-number">1</span><div><h3>Ask a Question</h3><p>Post your question on any topic.</p></div></div>
              <img src="/images/step-ask-question.webp" alt="Laptop ready for asking a question" className="step-image" />
            </article>
            <div className="step-arrow">→</div>
            <article className="step-card">
              <div className="step-copy"><span className="step-number">2</span><div><h3>Connect with Learners</h3><p>Get answers from our helpful community.</p></div></div>
              <img src="/images/step-connect-learners.webp" alt="Learners connecting and sharing answers" className="step-image" />
            </article>
            <div className="step-arrow">→</div>
            <article className="step-card">
              <div className="step-copy"><span className="step-number">3</span><div><h3>Learn &amp; Grow</h3><p>Understand better and expand your knowledge.</p></div></div>
              <img src="/images/step-learn-grow.webp" alt="Graduation cap and study books" className="step-image" />
            </article>
          </div>
        </section>

        <section className="community-section" id="community">
          <div className="community-content">
            <span className="community-label">OUR COMMUNITY</span>
            <h2>Learning Becomes Easier <span>Together</span></h2>
            <p>Join a growing community of curious minds and never stop learning.</p>
            <a href="/register" className="community-btn">Join Now&nbsp; →</a>
          </div>
          <div className="community-visual">
            <img src="/images/community-students.webp" alt="University students learning together" />
          </div>
        </section>

        <section className="faq-section" id="faq">
          <div className="section-heading">
            <span className="eyebrow">GOT QUESTIONS?</span>
            <h2>Frequently Asked <span>Questions</span></h2>
          </div>
          <div className="faq-list">
            <details><summary>What is Learnova?</summary><p>Learnova is a learning community where students can ask academic questions and receive helpful answers.</p></details>
            <details><summary>Can teachers answer questions?</summary><p>Yes. Teachers can participate by providing explanations and guidance to students.</p></details>
            <details><summary>How can I join Learnova?</summary><p>You can create an account using the Get Started or Sign Up button.</p></details>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="/" className="brand footer-brand" aria-label="Learnova home">
          <svg className="brand-icon" viewBox="0 0 48 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M24 10C17 3 8 4 3 7V34C11 30 18 31 24 38V10Z" fill="#B77AE8" stroke="#E1C3FF" strokeWidth="2" />
            <path d="M24 10C31 3 40 4 45 7V34C37 30 30 31 24 38V10Z" fill="#E1C3FF" stroke="#E1C3FF" strokeWidth="2" />
            <path d="M24 10V38" stroke="#6822A5" strokeWidth="2" />
          </svg>
          <span>Learnova</span>
        </a>
        <p>© 2026 Learnova. Learn together. Grow together.</p>
      </footer>
    </>
  );
}
