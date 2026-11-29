"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SLIDES } from "@/data/slides";
import { findPhoto } from "@/lib/photo";
import { shade } from "@/lib/utils";
import DeviceArt from "./DeviceArt";

/**
 * Le haut de page affiche les PHOTOS des produits rangées dans  public/images/<produit>/<couleur>.png
 * (ex : public/images/iphone-17-pro-max/orange-cosmique.png). Les produits de chaque slide sont définis
 * dans data/slides.ts (champ "photos"). Sans photo, ce sont les illustrations qui s'affichent.
 */
export default function Hero({ onPick, images = [] }: { onPick: (cat: string) => void; images?: string[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = SLIDES.length;

  const slides = useMemo(
    () =>
      SLIDES.map((s) => ({
        ...s,
        found: s.photos
          .map((p) => ({ ...p, src: findPhoto(images, p.id, p.color) }))
          .filter((p): p is { id: string; color: string; src: string } => !!p.src),
      })),
    [images]
  );

  const go = useCallback((k: number) => setI(((k % n) + n) % n), [n]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 5500);
    return () => clearInterval(t);
  }, [paused, n]);

  const lightNow = slides[i].found.length > 0;

  return (
    <section
      id="home"
      className={`hero ${lightNow ? "is-light" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
      aria-roledescription="carousel"
    >
      {slides.map((s, k) => {
        const withPhotos = s.found.length > 0;
        const mid = Math.floor((s.found.length - 1) / 2);
        return (
          <div
            key={k}
            className={`slide ${k === i ? "is-active" : ""} ${withPhotos ? "light" : ""}`}
            style={{
              ["--glow" as string]: s.glow,
              background: withPhotos
                ? `radial-gradient(55% 75% at 72% 50%, ${s.glow}38, transparent 72%), linear-gradient(135deg, #f8f9fc, #e4e8f0)`
                : `radial-gradient(60% 70% at 72% 50%, ${s.glow}44, transparent 70%), linear-gradient(135deg, ${s.bg[0]}, ${s.bg[1]})`,
            }}
            aria-hidden={k !== i}
          >
            <div className="slide-inner">
              <div className="slide-text">
                <p className="eyebrow">{s.eyebrow}</p>
                <h1>{s.title}</h1>
                <p className="accent" style={{ color: withPhotos ? shade(s.glow, -0.4) : s.glow }}>{s.accent}</p>
                <p className="lead">{s.text}</p>
                <div className="slide-actions">
                  <a href="#catalogue" className="btn-gold" onClick={() => onPick(s.category)} tabIndex={k === i ? 0 : -1}>
                    {s.cta}
                  </a>
                  <a href="#comment" className="btn-ghost" tabIndex={k === i ? 0 : -1}>Comment commander ?</a>
                </div>
              </div>

              <div className="slide-art" aria-hidden="true">
                {withPhotos ? (
                  <>
                    <span className="art-glow" style={{ background: s.glow, opacity: 0.22 }} />
                    {s.found.map((p, j) => (
                      <div
                        key={`${p.id}-${p.color}-${j}`}
                        className={`art-photo ${j === mid ? "main" : "side"}`}
                        style={{ animationDelay: `${j * 0.5}s, 0s` }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={encodeURI(p.src)} alt="" />
                      </div>
                    ))}
                  </>
                ) : (
                  <>
                    <span className="art-glow" style={{ background: s.glow }} />
                    {s.devices.map((d, j) => (
                      <div key={j} className="art-device" style={{ transform: `scale(${d.scale ?? 1})`, zIndex: d.scale && d.scale > 1 ? 2 : 1 }}>
                        <DeviceArt kind={d.kind} color={d.color} uid={`h${k}-${j}`} />
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}

      <button className="hero-arrow left" onClick={() => go(i - 1)} aria-label="Précédent">‹</button>
      <button className="hero-arrow right" onClick={() => go(i + 1)} aria-label="Suivant">›</button>
      <div className="hero-dots">
        {slides.map((_, k) => (
          <button key={k} className={k === i ? "on" : ""} onClick={() => go(k)} aria-label={`Slide ${k + 1}`} />
        ))}
      </div>
    </section>
  );
}