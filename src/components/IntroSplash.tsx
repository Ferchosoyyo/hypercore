import React, { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../assetUrl';

interface IntroSplashProps {
  onFinish: () => void;
}

interface MorphBarSpec {
  /** Cube edge start center & angle (radians from vertical, in [-pi/2, pi/2]) */
  sx: number;
  sy: number;
  sAngle: number;
  /** Source letter crop in logo.png (649 x 356) */
  lx0: number;
  lx1: number;
  ly0: number;
  ly1: number;
  /** Target stem thickness in 960x544 virtual space */
  tThick: number;
  /** Stagger delay in seconds after morph phase starts */
  delay: number;
}

const VW = 960;
const VH = 544;
const CX = 480;
const CY = 272;

// Exact 0.5x placement of logo.png (649 x 356) centered in 960 x 544
const LOGO_SRC_W = 649;
const LOGO_SRC_H = 356;
const LOGO_SCALE = 0.5;
const LOGO_W = LOGO_SRC_W * LOGO_SCALE; // 324.5
const LOGO_H = LOGO_SRC_H * LOGO_SCALE; // 178
const LOGO_X = CX - LOGO_W / 2; // 317.75
const LOGO_Y = CY - LOGO_H / 2; // 183

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = 0.5;

// Separated cube radius (matches frame #105 in reference video)
const R_INIT = 114;
const R_SEP = 125;
const STROKE_W = 13.5;

// 9 cube edges mapped 1-to-1 to the 9 letters of H-Y-P-E-R / C-O-R-E
const vTop = { x: CX, y: CY - R_SEP };
const vTR = { x: CX + R_SEP * COS30, y: CY - R_SEP * SIN30 };
const vBR = { x: CX + R_SEP * COS30, y: CY + R_SEP * SIN30 };
const vBot = { x: CX, y: CY + R_SEP };
const vBL = { x: CX - R_SEP * COS30, y: CY + R_SEP * SIN30 };
const vTL = { x: CX - R_SEP * COS30, y: CY - R_SEP * SIN30 };
const vCtr = { x: CX, y: CY };

const mid = (a: { x: number; y: number }, b: { x: number; y: number }) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});

const MORPH_BARS: MorphBarSpec[] = [
  // Top row: H Y P E R (rows 0..168 — exact transparent midline in logo.png)
  { ...toStart(mid(vTL, vBL), 0), lx0: 0, lx1: 124, ly0: 0, ly1: 168, tThick: 14, delay: 0.0 },
  { ...toStart(mid(vTL, vTop), Math.PI / 3), lx0: 144, lx1: 285, ly0: 0, ly1: 168, tThick: 13, delay: 0.045 },
  { ...toStart(mid(vCtr, vTop), 0), lx0: 302, lx1: 409, ly0: 0, ly1: 168, tThick: 13, delay: 0.09 },
  { ...toStart(mid(vTop, vTR), -Math.PI / 3), lx0: 428, lx1: 523, ly0: 0, ly1: 168, tThick: 13, delay: 0.135 },
  { ...toStart(mid(vTR, vBR), 0), lx0: 541, lx1: 649, ly0: 0, ly1: 168, tThick: 13, delay: 0.18 },
  // Bottom row: C O R E (rows 168..356)
  { ...toStart(mid(vBL, vBot), -Math.PI / 3), lx0: 0, lx1: 160, ly0: 168, ly1: 356, tThick: 14, delay: 0.25 },
  { ...toStart(mid(vCtr, vBL), Math.PI / 3), lx0: 182, lx1: 365, ly0: 168, ly1: 356, tThick: 14, delay: 0.295 },
  { ...toStart(mid(vCtr, vBR), -Math.PI / 3), lx0: 386, lx1: 515, ly0: 168, ly1: 356, tThick: 14, delay: 0.34 },
  { ...toStart(mid(vBot, vBR), Math.PI / 3), lx0: 536, lx1: 649, ly0: 168, ly1: 356, tThick: 14, delay: 0.385 },
];

function toStart(p: { x: number; y: number }, sAngle: number) {
  return { sx: p.x, sy: p.y, sAngle };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Returns points along `pts` up to fractional distance `progress` (0..1) of its total length */
function getPartialPolylinePoints(
  pts: Array<{ x: number; y: number }>,
  progress: number
): Array<{ x: number; y: number }> {
  const p = clamp01(progress);
  if (p <= 0 || pts.length < 2) return [];

  let total = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segLens.push(len);
    total += len;
  }

  let rem = total * p;
  const out: Array<{ x: number; y: number }> = [pts[0]];
  for (let i = 0; i < segLens.length; i++) {
    const len = segLens[i];
    if (rem >= len - 0.01) {
      out.push(pts[i + 1]);
      rem -= len;
    } else if (rem > 0) {
      const f = rem / len;
      out.push({ x: lerp(pts[i].x, pts[i + 1].x, f), y: lerp(pts[i].y, pts[i + 1].y, f) });
      break;
    } else {
      break;
    }
  }
  return out;
}

/**
 * High-precision 60fps Canvas recreation of "Animacion de intro.mp4":
 * 1. Grey upright Y grows from center, followed by white inverted Y.
 * 2. White hexagon traces symmetrically from top apex down both sides to bottom apex.
 * 3. Grey spokes retract into outer vertices while the 9 white edges separate into crisp bars.
 * 4. All 9 bars fly & rotate smoothly into the 9 letter stems and unfold into HYPER / CORE.
 */
export const IntroSplash: React.FC<IntroSplashProps> = ({ onFinish }) => {
  const [fadingOut, setFadingOut] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    let rafId = 0;
    let fadeTimer = 0;
    let doneTimer = 0;
    let cancelled = false;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const logoImg = new Image();
    logoImg.decoding = 'async';
    logoImg.src = assetUrl('/logo.png');

    const renderFrame = (tSec: number, imgLoaded: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#0c0c0c';
      ctx.fillRect(0, 0, targetW, targetH);

      // Uniform letterboxed scale from 960x544 virtual stage
      const scale = Math.min(targetW / VW, targetH / VH);
      const offsetX = (targetW - VW * scale) / 2;
      const offsetY = (targetH - VH * scale) / 2;
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      if (prefersReduced) {
        // Gentle static reveal for reduced-motion users
        if (imgLoaded) {
          ctx.globalAlpha = clamp01(tSec / 0.45);
          ctx.drawImage(logoImg, LOGO_X, LOGO_Y, LOGO_W, LOGO_H);
        }
        ctx.restore();
        return;
      }

      // Timeline landmarks (seconds)
      // 0.12 - 0.68: Grey back Y grows outward
      // 0.48 - 1.02: White front inverted-Y grows outward
      // 0.98 - 1.88: White outer hexagon traces down both sides from top apex
      // 1.88 - 2.48: Poised wireframe hold
      // 2.48 - 2.96: Grey Y retracts into corners + 9 white bars expand & separate cleanly
      // 2.96 - 3.16: Brief crisp hold on segmented 9-bar Hypercore cube
      // 3.16 - 4.48: 9 bars fly & rotate to letter centers and unfold into HYPER / CORE
      // 4.48 - 5.20: Crisp hold on final HYPERCORE logo

      const T_SEP_START = 2.48;
      const T_SEP_END = 2.96;
      const T_MORPH_START = 3.16;

      if (tSec < T_MORPH_START) {
        const pSep = easeInOutCubic((tSec - T_SEP_START) / (T_SEP_END - T_SEP_START));
        const rCur = lerp(R_INIT, R_SEP, pSep);

        const pTop = { x: CX, y: CY - rCur };
        const pTR = { x: CX + rCur * COS30, y: CY - rCur * SIN30 };
        const pBR = { x: CX + rCur * COS30, y: CY + rCur * SIN30 };
        const pBot = { x: CX, y: CY + rCur };
        const pBL = { x: CX - rCur * COS30, y: CY + rCur * SIN30 };
        const pTL = { x: CX - rCur * COS30, y: CY - rCur * SIN30 };

        // 1. Grey upright back-Y spokes (grow 0.12..0.68, retract outward 2.48..2.92)
        const pGreyGrow = easeOutCubic((tSec - 0.12) / 0.56);
        const pGreyRetract = easeInOutCubic((tSec - T_SEP_START) / 0.42);
        if (pGreyGrow > 0 && pGreyRetract < 1) {
          ctx.strokeStyle = '#a8a8a8';
          ctx.lineWidth = STROKE_W;
          ctx.lineCap = 'butt';
          ctx.lineJoin = 'round';

          const greyTargets = [pTL, pTR, pBot];
          const innerFrac = pGreyRetract;
          const outerFrac = pGreyGrow;

          if (outerFrac > innerFrac + 0.005) {
            for (const gt of greyTargets) {
              ctx.beginPath();
              ctx.moveTo(lerp(CX, gt.x, innerFrac), lerp(CY, gt.y, innerFrac));
              ctx.lineTo(lerp(CX, gt.x, outerFrac), lerp(CY, gt.y, outerFrac));
              ctx.stroke();
            }
            if (innerFrac < 0.04) {
              ctx.fillStyle = '#a8a8a8';
              ctx.beginPath();
              ctx.arc(CX, CY, (STROKE_W / 2) * (1 - innerFrac / 0.04), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // 2. White front inverted-Y + outer hexagon (before separation vs during separation)
        if (tSec <= T_SEP_START) {
          const pWhiteY = easeInOutCubic((tSec - 0.48) / 0.54);
          if (pWhiteY > 0) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = STROKE_W;
            ctx.lineCap = 'butt';
            ctx.lineJoin = 'miter';

            for (const wt of [pTop, pBL, pBR]) {
              ctx.beginPath();
              ctx.moveTo(CX, CY);
              ctx.lineTo(lerp(CX, wt.x, pWhiteY), lerp(CY, wt.y, pWhiteY));
              ctx.stroke();
            }
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(CX, CY, STROKE_W / 2, 0, Math.PI * 2);
            ctx.fill();
          }

          // Bilateral outer hexagon trace from top apex down left & right sides simultaneously
          const pHex = easeInOutCubic((tSec - 0.98) / 0.9);
          if (pHex > 0) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = STROKE_W;
            ctx.lineCap = 'butt';
            ctx.lineJoin = 'miter';
            ctx.miterLimit = 5;

            if (pHex >= 0.998) {
              ctx.beginPath();
              ctx.moveTo(pTop.x, pTop.y);
              ctx.lineTo(pTR.x, pTR.y);
              ctx.lineTo(pBR.x, pBR.y);
              ctx.lineTo(pBot.x, pBot.y);
              ctx.lineTo(pBL.x, pBL.y);
              ctx.lineTo(pTL.x, pTL.y);
              ctx.closePath();
              ctx.stroke();
            } else {
              const leftPts = getPartialPolylinePoints([pTop, pTL, pBL, pBot], pHex);
              const rightPts = getPartialPolylinePoints([pTop, pTR, pBR, pBot], pHex);
              if (leftPts.length >= 2 && rightPts.length >= 2) {
                const combined = [...leftPts.slice().reverse(), ...rightPts.slice(1)];
                ctx.beginPath();
                ctx.moveTo(combined[0].x, combined[0].y);
                for (let i = 1; i < combined.length; i++) {
                  ctx.lineTo(combined[i].x, combined[i].y);
                }
                ctx.stroke();
              }
            }
          }
        } else {
          // Separation phase (2.48s -> 3.16s): 9 white edges trim smoothly at vertices into 9 crisp rectangular bars
          const trim = 16.5 * pSep; // at pSep=1, bar length = 125 - 33 = 92
          const barLen = Math.max(10, rCur - trim * 2);

          const edges: Array<[{ x: number; y: number }, { x: number; y: number }, number]> = [
            [pTL, pBL, 0],
            [pTL, pTop, Math.PI / 3],
            [{ x: CX, y: CY }, pTop, 0],
            [pTop, pTR, -Math.PI / 3],
            [pTR, pBR, 0],
            [pBL, pBot, -Math.PI / 3],
            [{ x: CX, y: CY }, pBL, Math.PI / 3],
            [{ x: CX, y: CY }, pBR, -Math.PI / 3],
            [pBot, pBR, Math.PI / 3],
          ];

          ctx.fillStyle = '#ffffff';
          for (const [a, b, ang] of edges) {
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(ang);
            ctx.fillRect(-STROKE_W / 2, -barLen / 2, STROKE_W, barLen);
            ctx.restore();
          }

          // Smooth mitered-joint dissolve during separation onset (pSep 0 -> 0.32) so corners open with zero jump
          if (pSep < 0.32) {
            const wireAlpha = 1 - easeOutCubic(pSep / 0.32);
            ctx.save();
            ctx.globalAlpha = wireAlpha;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = STROKE_W;
            ctx.lineCap = 'butt';
            ctx.lineJoin = 'miter';
            ctx.miterLimit = 5;

            ctx.beginPath();
            ctx.moveTo(pTop.x, pTop.y);
            ctx.lineTo(pTR.x, pTR.y);
            ctx.lineTo(pBR.x, pBR.y);
            ctx.lineTo(pBot.x, pBot.y);
            ctx.lineTo(pBL.x, pBL.y);
            ctx.lineTo(pTL.x, pTL.y);
            ctx.closePath();
            ctx.stroke();

            for (const wt of [pTop, pBL, pBR]) {
              ctx.beginPath();
              ctx.moveTo(CX, CY);
              ctx.lineTo(wt.x, wt.y);
              ctx.stroke();
            }
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(CX, CY, STROKE_W / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      } else {
        // Phase 4: 9 Bars fly & rotate to letter centers and unfold into HYPER / CORE
        const elapsed = tSec - T_MORPH_START;
        const startBarLen = R_SEP - 33; // 92
        const FLIGHT_DUR = 0.54;
        const UNFOLD_DUR = 0.30;

        for (const bar of MORPH_BARS) {
          const dstX = LOGO_X + bar.lx0 * LOGO_SCALE;
          const dstY = LOGO_Y + bar.ly0 * LOGO_SCALE;
          const dstW = (bar.lx1 - bar.lx0) * LOGO_SCALE;
          const dstH = (bar.ly1 - bar.ly0) * LOGO_SCALE;
          const dstCx = dstX + dstW / 2;
          const dstCy = dstY + dstH / 2;

          const pFlight = easeInOutCubic((elapsed - bar.delay) / FLIGHT_DUR);
          const unfoldStart = bar.delay + FLIGHT_DUR * 0.82;
          const pUnfold = easeOutCubic((elapsed - unfoldStart) / UNFOLD_DUR);

          // 1. Unfolding letter from logo.png (expands symmetrically from dstCx)
          if (pUnfold > 0 && imgLoaded) {
            const clipW = lerp(bar.tThick, dstW + 4, pUnfold);
            const scaleX = lerp(0.54, 1.0, pUnfold);

            ctx.save();
            ctx.beginPath();
            ctx.rect(dstCx - clipW / 2, dstY - 2, clipW, dstH + 4);
            ctx.clip();

            ctx.translate(dstCx, dstCy);
            ctx.scale(scaleX, 1);
            ctx.translate(-dstCx, -dstCy);

            ctx.drawImage(
              logoImg,
              bar.lx0,
              bar.ly0,
              bar.lx1 - bar.lx0,
              bar.ly1 - bar.ly0,
              dstX,
              dstY,
              dstW,
              dstH
            );
            ctx.restore();
          }

          // 2. Flying / morphing stem bar (fades seamlessly into letter once pUnfold > 0.3)
          const barFade = 1 - clamp01((pUnfold - 0.28) / 0.58);
          if (barFade > 0.005) {
            const curX = lerp(bar.sx, dstCx, pFlight);
            const curY = lerp(bar.sy, dstCy, pFlight);
            const curAngle = lerp(bar.sAngle, 0, pFlight);
            const curLen = lerp(startBarLen, dstH * 0.98, pFlight);
            const curThick = lerp(STROKE_W, bar.tThick, pFlight) * lerp(1, 0.72, pUnfold);

            ctx.save();
            ctx.globalAlpha = barFade;
            ctx.fillStyle = '#ffffff';
            ctx.translate(curX, curY);
            ctx.rotate(curAngle);
            ctx.fillRect(-curThick / 2, -curLen / 2, curThick, curLen);
            ctx.restore();
          }
        }
      }

      ctx.restore();
    };

    const startLoop = (imgLoaded: boolean) => {
      if (cancelled) return;
      const startTime = performance.now();
      const holdMs = prefersReduced ? 1200 : 5150;
      const endMs = prefersReduced ? 1580 : 5580;

      const tick = (now: number) => {
        if (cancelled) return;
        const tSec = (now - startTime) / 1000;
        renderFrame(tSec, imgLoaded);
        if (now - startTime < endMs + 100) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      rafId = window.requestAnimationFrame(tick);
      fadeTimer = window.setTimeout(() => {
        if (!cancelled) setFadingOut(true);
      }, holdMs);
      doneTimer = window.setTimeout(() => {
        if (!cancelled && !finishedRef.current) {
          finishedRef.current = true;
          onFinish();
        }
      }, endMs);
    };

    // Wait briefly for logo.png decode so morph never pops in uncached
    const decodePromise =
      typeof logoImg.decode === 'function'
        ? logoImg.decode().then(() => true).catch(() => logoImg.complete && logoImg.naturalWidth > 0)
        : new Promise<boolean>((resolve) => {
            logoImg.onload = () => resolve(true);
            logoImg.onerror = () => resolve(false);
          });

    const fallbackTimeout = new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), 600));

    Promise.race([decodePromise, fallbackTimeout]).then((loaded) => {
      startLoop(Boolean(loaded || (logoImg.complete && logoImg.naturalWidth > 0)));
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (fadeTimer) window.clearTimeout(fadeTimer);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`intro-splash-overlay ${fadingOut ? 'is-fading' : ''}`}
      role="dialog"
      aria-label="Animación de introducción Hypercore"
    >
      <canvas ref={canvasRef} className="intro-splash-canvas" aria-hidden="true" />

      <button
        type="button"
        className="btn btn-ghost btn-sm intro-skip-btn"
        onClick={() => {
          if (!finishedRef.current) {
            finishedRef.current = true;
            setFadingOut(true);
            onFinish();
          }
        }}
      >
        Saltar intro ▸
      </button>
    </div>
  );
};
