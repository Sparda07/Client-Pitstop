import { SITE, SERVICES, GALLERY, TRUST, FALLBACK_PRODUCTS, taka, tel, wa } from "@/lib/site";
import { listProducts } from "@/modules/products/repository";
import SiteHeader from "@/components/SiteHeader";
import HeroBar from "@/components/HeroBar";
import BookForm from "@/components/BookForm";
import ContactForm from "@/components/ContactForm";
import Shop from "@/components/Shop";
import { CartProvider, CartDrawer } from "@/components/Cart";

export const dynamic = "force-dynamic"; // stock and prices are always live from the database

const ICONS = {
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  wrench: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.8 1.8 0 0 0 2.6 2.6l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
};
const Pic = ({ src, alt }) => (src ? <img src={src} alt={alt} loading="lazy" /> : <div className="ph" />);

export default async function Home() {
  let products;
  try { products = await listProducts(); } catch { products = FALLBACK_PRODUCTS; }
  const bookable = SERVICES.filter((s) => !s.link).map((s) => s.name);

  return (
    <CartProvider initialProducts={products}>
      <div className="bar"><span>{SITE.hours}</span><a href={tel(SITE.phone1)}>{SITE.phone1}</a></div>
      <SiteHeader />
      <main>
        <section className="hero" id="home">
          <div className="hero-text">
            <h1>Motorcycle<br />Service Point</h1>
            <p>Repair, upgrade, accessories and detailing for your bike, all in one place.</p>
            <HeroBar services={bookable} />
            <p className="callrow">
              <a href={tel(SITE.phone1)}>{SITE.phone1}</a><a href={tel(SITE.phone2)}>{SITE.phone2}</a>
              {SITE.locationNote && <span className="bn">{SITE.locationNote}</span>}
            </p>
          </div>
        </section>

        <section className="wrap" id="services">
          <h2>Our services</h2>
          <div className="services">
            {SERVICES.map((s) => (
              <article className="service" key={s.name}>
                <Pic src={s.img} alt={s.name} />
                <h3>{s.name}</h3><p>{s.note}</p>
                <div className="row">
                  <span className="price">{typeof s.price === "number" ? "from " : ""}{taka(s.price)}</span>
                  <a className="add" href={s.link || "#book"}>{s.link ? "View" : "Book"}</a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap alt" id="shop">
          <h2>Featured products</h2>
          <Shop />
        </section>

        <section className="wrap alt" id="why">
          <h2>Why choose us</h2>
          <div className="why">
            {TRUST.map((s) => (
              <div key={s.t}>
                <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[s.icon]}</svg>
                <b>{s.t}</b><span>{s.d}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="wrap" id="about">
          <div className="about">
            <div>
              <h2 className="left">About us</h2>
              <p>PitStop 1216 is a motorcycle service point in Dhaka. We look after your bike from regular servicing to repairs and upgrades, and we stock accessories, riding gear and parts so you can find everything in one place.</p>
              <p>Our mechanics treat every bike with care, explain the work before they start, and keep the pricing clear.</p>
              <ul className="ticks"><li>Bike service &amp; repair</li><li>Modification &amp; upgrade</li><li>Accessories, wash &amp; detailing</li></ul>
              <a className="btn" href="#contact">Talk to us</a>
            </div>
            <img className="about-img" src="/images/about.jpg" alt="Motorcycle engine opened for service" />
          </div>
        </section>

        <section className="wrap" id="gallery">
          <h2>Our work</h2>
          <div className="gallery">
            {GALLERY.map((g) => (
              <figure key={g.text}><Pic src={g.img} alt={g.text} /><figcaption>{g.text}</figcaption></figure>
            ))}
          </div>
        </section>

        <section className="wrap alt" id="book">
          <h2>Book a service</h2>
          <p className="lead">Send your details and we will confirm on WhatsApp.</p>
          <BookForm services={bookable} />
        </section>

        <section className="wrap" id="contact">
          <h2>Contact us</h2>
          <p className="lead">Questions about a repair, a part or a bike? Send us a message.</p>
          <div className="contact">
            <div className="infocards">
              <div><b>Call</b><a href={tel(SITE.phone1)}>{SITE.phone1}</a><a href={tel(SITE.phone2)}>{SITE.phone2}</a></div>
              <div><b>Email</b><a href={"mailto:" + SITE.email}>{SITE.email}</a></div>
              <div><b>Visit</b><span>{SITE.address}</span>{SITE.locationNote && <span className="bn">{SITE.locationNote}</span>}<span>{SITE.hours}</span></div>
              <a className="btn" href={wa("Hello PitStop 1216, I have a question.")} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer>
        <div className="fgrid">
          <div><img src="/logo.png" alt="" className="logo" /><p>{SITE.address}</p>{SITE.locationNote && <p className="bn">{SITE.locationNote}</p>}</div>
          <div><h4>Contact</h4><p>{SITE.hours}</p><p><a href={tel(SITE.phone1)}>{SITE.phone1}</a></p><p><a href={tel(SITE.phone2)}>{SITE.phone2}</a></p><p><a href={"mailto:" + SITE.email}>{SITE.email}</a></p></div>
          <div><h4>Quick links</h4><p><a href="#services">Services</a></p><p><a href="#shop">Products</a></p><p><a href="#about">About us</a></p><p><a href="#book">Book a service</a></p></div>
        </div>
        <p className="copy">© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
      </footer>
      <CartDrawer />
    </CartProvider>
  );
}
