import { ToothAvatar, WhatsAppLogo } from "./Icons.jsx";

const SERVICES = [
  { icon: "🩺", title: "Pain Relief", text: "Single-sitting root canal, wisdom tooth removal, gum and TMJ treatment." },
  { icon: "✨", title: "Cosmetic", text: "Invisalign, braces, veneers, teeth whitening and digital smile design." },
  { icon: "🦷", title: "Teeth Replacement", text: "Dental implants, crowns and bridges, dentures, full mouth rehab." },
  { icon: "👶", title: "Preventive & Kids", text: "Cleaning, fluoride, sealants and gentle kids' dental care." },
];

export default function Website({ onOpenChat }) {
  return (
    <div className="site">
      <nav className="site-nav">
        <div className="brand">
          <ToothAvatar size={34} />
          <span>Srishti Dental</span>
        </div>
        <div className="nav-links">
          <a href="#services">Treatments</a>
          <a href="#doctor">Doctor</a>
          <a href="#contact">Contact</a>
          <button className="btn-primary small" onClick={onOpenChat}>Book An Appointment</button>
        </div>
      </nav>

      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">Madhapur, Hyderabad · Since 2015</p>
          <h1>Transforming Your Smile, Transforming Your Life.</h1>
          <p className="lead">
            Experience painless dentistry in a friendly, homely setting. Complete dental care under one roof, from
            routine check-ups to implants and full mouth rehabilitation.
          </p>
          <div className="hero-cta">
            <button className="btn-primary" onClick={onOpenChat}>Chat on WhatsApp</button>
            <a className="btn-ghost" href="#contact">Clinic timings</a>
          </div>
          <div className="stats">
            <div><strong>6,000+</strong><span>smiles transformed</span></div>
            <div><strong>7,400+</strong><span>teeth saved</span></div>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="smile-card">
            <span className="big-emoji">😁</span>
            <p>Creating Beautiful Smiles, One Patient At a Time</p>
          </div>
        </div>
      </section>

      <section id="services" className="section">
        <h2>Our Treatments</h2>
        <div className="cards">
          {SERVICES.map((s) => (
            <div className="card" key={s.title}>
              <div className="card-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="doctor" className="section doctor">
        <h2>Meet Dr. A. Manasa</h2>
        <p>
          Founder and lead dentist. BDS from Meghana Institute of Dental Sciences (2011), AAID Maxicourse implant
          training and the Bioclear concept. <em>"Do what you love, love what you do."</em>
        </p>
      </section>

      <section id="contact" className="section contact">
        <div>
          <h2>Visit Us</h2>
          <p>1st Floor, K.R.B. House, H. No. 1-65/29, Road No. 9, Kakatiya Hills, Madhapur, Hyderabad - 500 081</p>
          <p>📞 73861 02171 · 73861 02124 · 040 484 431 46</p>
        </div>
        <table className="hours">
          <tbody>
            <tr><td>Monday</td><td>Closed</td></tr>
            <tr><td>Tuesday – Saturday</td><td>9:00 AM – 8:00 PM</td></tr>
            <tr><td>Sunday</td><td>11:00 AM – 5:00 PM</td></tr>
          </tbody>
        </table>
      </section>

      <footer className="site-footer">© 2026 Srishti Dental Clinic · Demo website for the WhatsApp agent simulation</footer>

      <button className="wa-fab" onClick={onOpenChat} aria-label="Chat with us on WhatsApp">
        <WhatsAppLogo size={32} />
      </button>
    </div>
  );
}
