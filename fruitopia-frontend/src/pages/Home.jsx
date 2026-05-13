import { Link } from "react-router-dom";
import "./Home.css";

const Home = () => {
  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-text">
          <p className="hero-tagline">Fresh from the garden</p>
          <h1 className="hero-title">
            Nature&apos;s Best <br />
            <span className="hero-accent">Fruits &amp; Juices</span>
          </h1>
          <p className="hero-sub">
            Premium quality fruits and cold-pressed juices delivered straight to your doorstep.
            No preservatives. No compromise.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="btn-primary">Shop Now</Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        {[
          { title: "100% Natural", desc: "No preservatives or artificial flavours" },
          { title: "Locally Sourced", desc: "Supporting Kenyan farmers" },
          { title: "M-Pesa Payment", desc: "Pay easily with M-Pesa STK push" },
          
        ].map((f) => (
          <div key={f.title} className="feature-item">
            <h4>{f.title}</h4>
            <p>{f.desc}</p>
          </div>
        ))}
      </section>

    </div>
  );
};

export default Home;
