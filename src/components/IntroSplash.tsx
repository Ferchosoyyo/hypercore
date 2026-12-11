import React, { useEffect, useState } from 'react';
import { assetUrl } from '../assetUrl';

interface IntroSplashProps {
  onFinish: () => void;
}

/**
 * Lightweight pure-SVG & CSS recreation of "Animacion de intro.mp4":
 * 0.0s–1.2s: Center Y-spoke grows and draws upper isometric arch (white arch + grey spokes)
 * 1.2s–2.3s: Complete hexagonal hypercube wireframe forms
 * 2.3s–3.4s: Grey spokes dissolve & vertex gaps open into segmented 3-face white 3D Hypercore cube
 * 3.4s–4.9s: Cube morphs into geometric HYPER (top) + unfolding vertical bars into CORE (bottom)
 * 5.0s–5.6s: Smooth fade-out into the game
 */
export const IntroSplash: React.FC<IntroSplashProps> = ({ onFinish }) => {
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const holdMs = prefersReduced ? 1300 : 5100;
    const endMs = prefersReduced ? 1650 : 5550;

    const t1 = window.setTimeout(() => setFadingOut(true), holdMs);
    const t2 = window.setTimeout(() => onFinish(), endMs);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <div
      className={`intro-splash-overlay ${fadingOut ? 'is-fading' : ''}`}
      role="dialog"
      aria-label="Animación de introducción Hypercore"
    >
      <div className="intro-stage">
        {/* Phase 1–3: Isometric Hypercube Wireframe -> Segmented 3D Cube */}
        <svg
          className="intro-cube-svg"
          viewBox="0 0 200 200"
          width="210"
          height="210"
          aria-hidden="true"
        >
          {/* Back internal grey spokes (visible 0.2s–2.5s, fade out at 2.5s) */}
          <g className="intro-back-spokes" stroke="#787878" strokeWidth="10" strokeLinecap="round">
            <line x1="100" y1="100" x2="100" y2="38" />
            <line x1="100" y1="100" x2="44" y2="132" />
            <line x1="100" y1="100" x2="156" y2="132" />
            <line x1="100" y1="100" x2="100" y2="164" />
          </g>

          {/* Upper white isometric arch & inner Y (draws 0.3s–1.4s) */}
          <g
            className="intro-upper-arch"
            fill="none"
            stroke="#ffffff"
            strokeWidth="10.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M 44 128 L 44 68 L 100 36 L 156 68 L 156 128" />
            <path d="M 44 68 L 100 100 L 156 68" />
          </g>

          {/* Lower white hexagon completion & front vertical edge (draws 1.3s–2.3s) */}
          <g
            className="intro-lower-hex"
            fill="none"
            stroke="#ffffff"
            strokeWidth="10.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M 44 132 L 100 164 L 156 132" />
            <line x1="100" y1="100" x2="100" y2="164" />
          </g>

          {/* Crisp black vertex separators that open at 2.35s to create the segmented 3D Hypercore Cube */}
          <g className="intro-vertex-cuts" fill="#0b0b0b">
            <circle cx="100" cy="36" r="6.5" />
            <circle cx="44" cy="68" r="6.5" />
            <circle cx="156" cy="68" r="6.5" />
            <circle cx="44" cy="132" r="6.5" />
            <circle cx="156" cy="132" r="6.5" />
            <circle cx="100" cy="164" r="6.5" />
            <circle cx="100" cy="100" r="7" />
          </g>
        </svg>

        {/* Phase 4: Two-beat geometric HYPER / C||| -> CORE reveal */}
        <div className="intro-wordmark-wrap" aria-hidden="true">
          <img src={assetUrl('/logo.png')} alt="" className="intro-logo-top" />
          {/* Transitional vertical bars "C | | |" before CORE unfolds */}
          <div className="intro-core-bars">
            <span className="bar-c" />
            <span className="bar-v" />
            <span className="bar-v" />
            <span className="bar-v" />
          </div>
          <img src={assetUrl('/logo.png')} alt="HYPERCORE" className="intro-logo-bottom" />
        </div>
      </div>

      <button
        type="button"
        className="btn btn-ghost btn-sm intro-skip-btn"
        onClick={() => {
          setFadingOut(true);
          onFinish();
        }}
      >
        Saltar intro ▸
      </button>
    </div>
  );
};
