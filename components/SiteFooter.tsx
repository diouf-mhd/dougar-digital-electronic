"use client";
import { generalLink } from "@/lib/utils";
import Reveal from "./Reveal";
import { WaIcon } from "./ProductCard";
import { useSite } from "./SiteContext";

export default function SiteFooter() {
  const { site } = useSite();
  const year = new Date().getFullYear();
  const c = site.contact;
  return (
    <>
      <section id="contact" className="section">
        <Reveal className="section-head">
          <p className="kicker">Parlons-nous</p>
          <h2>Contactez-nous</h2>
        </Reveal>
        <div className="contact-grid">
          <Reveal className="fill" delay={0}>
            <div className="contact-card">
              <span className="contact-ic">💬</span>
              <p className="ct">WhatsApp</p>
              <p>{c.whatsappDisplay}</p>
              <br />
              <span className="contact-ic">📞</span>
              <p className="ct">Appel</p>
              <p>{c.phoneDisplay}</p>
            </div>
          </Reveal>
          <Reveal className="fill" delay={110}>
            <div className="contact-card">
              <span className="contact-ic">📍</span>
              <p className="ct">Localisation</p>
              <p>{c.location}</p>
            </div>
          </Reveal>
          <Reveal className="fill" delay={220}>
            <div className="contact-card">
              <span className="contact-ic">🕒</span>
              <p className="ct">Disponibilité</p>
              <p>{c.hours}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <div>
            <p>© {year} <b>{site.name}</b> — {site.tagline}</p>
            <p className="credit">
              Par <a href="http://moussadioufportfolio.kesug.com" target="_blank" rel="noopener noreferrer">Moussa Diouf</a>
            </p>
          </div>
        </div>
      </footer>

      <a href={generalLink(site)} target="_blank" rel="noopener noreferrer" className="wa-float" aria-label="Discuter sur WhatsApp">
        <WaIcon />
      </a>
    </>
  );
}
