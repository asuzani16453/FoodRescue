
import { Link } from 'react-router-dom';

function Home() {
  return (
    <section className="hero">
      <div className="hero-content">
        <p className="eyebrow">SAVE FOOD. SAVE MONEY.</p>

        <h1>Good food deserves a second chance.</h1>

        <p>
          Discover delicious surplus food from local
          businesses at affordable prices.
          Together, we can reduce food waste.
        </p>

        <Link to="/explore" className="primary-button">
          Explore food
        </Link>
      </div>
    </section>
  );
}

export default Home;
