import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from '@docusaurus/router';
import './styles.css';

const FILTER_ID = 'liquid-glass-nav-refraction';
const RIM_GLOW_ID = 'liquid-glass-nav-rim-glow';

/**
 * Detect whether the current browser is Chromium-based or Safari (WebKit).
 * Returns 'chromium', 'safari', or null for all other browsers (e.g., Firefox).
 */
export function detectLiquidGlassEngine() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return null;
  }

  const ua = navigator.userAgent || '';
  const vendor = navigator.vendor || '';
  const brands = navigator.userAgentData?.brands || [];

  // Explicitly exclude Firefox across desktop, Android, and iOS.
  if (/Firefox|FxiOS/i.test(ua)) {
    return null;
  }

  // Chromium browsers (Chrome, Edge, Brave, Opera, Vivaldi, Arc, Samsung Internet, etc.)
  const hasChromiumBrand = brands.some((b) =>
    /Chromium|Google Chrome|Microsoft Edge|Opera|Brave/i.test(b.brand)
  );
  const isChromium =
    hasChromiumBrand ||
    Boolean(window.chrome) ||
    /\b(Chrome|Chromium|Edg|OPR|Vivaldi|SamsungBrowser|Brave)\//i.test(ua);

  if (isChromium && !/CriOS/i.test(ua)) {
    return 'chromium';
  }

  // Safari / WebKit (macOS & iOS Safari, plus iOS Chromium/Edge shells which run WebKit)
  const isWebKit = /AppleWebKit/i.test(ua);
  const isSafari =
    isWebKit &&
    (/Apple/i.test(vendor) || /Safari/i.test(ua)) &&
    !/Chrome|Chromium|Edg|OPR|Android|Firefox|FxiOS/i.test(ua);

  if (isSafari || (isWebKit && /CriOS|EdgiOS/i.test(ua))) {
    return 'safari';
  }

  return null;
}

/**
 * Generate a pixel-accurate rounded-pill SDF displacement map as a PNG data URL
 * for SVG <feImage> + <feDisplacementMap>.
 *
 * The center of the pill is neutral (R=128, G=128) so content behind the bar
 * stays crisp, while the curved bevel rim smoothly bends rays inward like a
 * thick convex glass lens.
 */
export function buildDisplacementMapDataUrl(width, height, borderRadius) {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const r = Math.min(Math.max(0, borderRadius), w / 2, h / 2);

  // Cap canvas resolution for fast generation on ultra-wide displays
  const scaleFactor = w > 1600 ? 1600 / w : 1;
  const cw = Math.max(1, Math.round(w * scaleFactor));
  const ch = Math.max(1, Math.round(h * scaleFactor));
  const cr = r * scaleFactor;

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return '';
  }

  const imageData = ctx.createImageData(cw, ch);
  const data = imageData.data;

  const halfW = cw / 2;
  const halfH = ch / 2;
  const boxHalfW = halfW - cr;
  const boxHalfH = halfH - cr;
  const bevel = Math.max(6, Math.min(22 * scaleFactor, Math.min(cw, ch) * 0.36));

  for (let y = 0; y < ch; y++) {
    const py = y + 0.5 - halfH;
    const ay = Math.abs(py);
    const qy = ay - boxHalfH;

    for (let x = 0; x < cw; x++) {
      const px = x + 0.5 - halfW;
      const ax = Math.abs(px);
      const qx = ax - boxHalfW;

      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outsideDist = Math.hypot(ox, oy);
      const insideDist = Math.min(Math.max(qx, qy), 0);
      const sdf = outsideDist + insideDist - cr;
      const depth = -sdf;

      const idx = (y * cw + x) * 4;

      if (depth >= bevel) {
        // Neutral flat interior — zero distortion
        data[idx] = 128;
        data[idx + 1] = 128;
        data[idx + 2] = 128;
        data[idx + 3] = 255;
        continue;
      }

      // Compute outward unit normal along the rounded pill SDF
      let nx = 0;
      let ny = 0;
      if (ox > 0 && oy > 0 && outsideDist > 1e-6) {
        nx = (Math.sign(px) * ox) / outsideDist;
        ny = (Math.sign(py) * oy) / outsideDist;
      } else if (qx > qy) {
        nx = Math.sign(px);
      } else {
        ny = Math.sign(py);
      }

      // Normalized bevel factor: 0 at inner edge of bevel, 1 at outer border
      const t = Math.max(0, Math.min(1, 1 - depth / bevel));
      const strength = Math.pow(t, 2.2);

      // Inward sample direction creates authentic liquid-glass rim magnification
      // while avoiding out-of-bounds edge clamping artifacts
      const dx = -nx * strength;
      const dy = -ny * strength;

      data[idx] = Math.round(128 + dx * 127);
      data[idx + 1] = Math.round(128 + dy * 127);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * Edge-only SVG refraction rim (no background fill or white tint wash).
 */
function LiquidGlassRimSvg({
  width,
  height,
  radius,
  engine,
  idPrefix = 'lg-nav',
  rimGlowId = RIM_GLOW_ID,
}) {
  const safeW = Math.max(2, width);
  const safeH = Math.max(2, height);
  const safeR = Math.min(radius, safeW / 2, safeH / 2);
  const innerInset = 1.25;
  const innerR = Math.max(0, safeR - innerInset);
  const causticId = `${idPrefix}-caustic-stroke`;
  const edgeId = `${idPrefix}-edge-stroke`;

  return (
    <div className="liquid-glass-nav__overlay" aria-hidden="true">
      <svg
        className="liquid-glass-nav__rim-svg"
        width={safeW}
        height={safeH}
        viewBox={`0 0 ${safeW} ${safeH}`}
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Subtle chromatic Fresnel refraction stroke along the edge */}
          <linearGradient
            id={causticId}
            x1="0%"
            y1="100%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" className="lg-stop-caustic-cyan" stopColor="#38bdf8" />
            <stop offset="35%" className="lg-stop-caustic-mid" stopColor="#ffffff" />
            <stop offset="65%" className="lg-stop-caustic-violet" stopColor="#a78bfa" />
            <stop offset="100%" className="lg-stop-caustic-aqua" stopColor="#22d3ee" />
          </linearGradient>

          {/* Subtle hairline edge catchlight (transparent across the center) */}
          <linearGradient
            id={edgeId}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" className="lg-stop-rim-edge" stopColor="#ffffff" />
            <stop offset="28%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="72%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" className="lg-stop-rim-edge" stopColor="#ffffff" />
          </linearGradient>

          {/* Soft inner bevel glow (runs safely inside inline SVG in both Chromium & Safari) */}
          <filter
            id={rimGlowId}
            x="-5%"
            y="-20%"
            width="110%"
            height="140%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              stdDeviation={engine === 'safari' ? '1.1' : '0.75'}
              result="blur"
            />
          </filter>
        </defs>

        {/* Soft inner caustic refraction ring */}
        <rect
          x={innerInset}
          y={innerInset}
          width={Math.max(1, safeW - innerInset * 2)}
          height={Math.max(1, safeH - innerInset * 2)}
          rx={innerR}
          ry={innerR}
          fill="none"
          stroke={`url(#${causticId})`}
          strokeWidth={engine === 'safari' ? '1.4' : '1.2'}
          filter={`url(#${rimGlowId})`}
        />

        {/* Hairline corner catchlight stroke */}
        <rect
          x="0.75"
          y="0.75"
          width={Math.max(1, safeW - 1.5)}
          height={Math.max(1, safeH - 1.5)}
          rx={Math.max(0, safeR - 0.5)}
          ry={Math.max(0, safeR - 0.5)}
          fill="none"
          stroke={`url(#${edgeId})`}
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}

/**
 * Reusable liquid-glass refraction filter + edge rim portal for pill surfaces.
 */
export function LiquidGlassSurface({
  targetEl,
  engine,
  filterId = FILTER_ID,
  idPrefix = 'lg-nav',
  rimGlowId = `${idPrefix}-rim-glow`,
}) {
  const [metrics, setMetrics] = useState({
    width: 0,
    height: 0,
    radius: 50,
    mapUrl: '',
  });
  const lastSizeRef = useRef({ width: 0, height: 0, radius: 0 });

  useEffect(() => {
    lastSizeRef.current = { width: 0, height: 0, radius: 0 };
    if (!engine || !targetEl) {
      setMetrics({ width: 0, height: 0, radius: 50, mapUrl: '' });
      return undefined;
    }

    let rafId = 0;

    const updateMetrics = () => {
      const rect = targetEl.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width < 2 || height < 2) {
        return;
      }

      const computed = window.getComputedStyle(targetEl);
      const parsedRadius = parseFloat(computed.borderTopLeftRadius) || 50;
      const radius = Math.min(parsedRadius, width / 2, height / 2);

      const prev = lastSizeRef.current;
      if (
        prev.width === width &&
        prev.height === height &&
        Math.abs(prev.radius - radius) < 0.5
      ) {
        return;
      }

      lastSizeRef.current = { width, height, radius };
      const mapUrl =
        engine === 'chromium'
          ? buildDisplacementMapDataUrl(width, height, radius)
          : '';

      setMetrics({ width, height, radius, mapUrl });
    };

    const scheduleUpdate = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      rafId = requestAnimationFrame(updateMetrics);
    };

    scheduleUpdate();

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(targetEl);
    }
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [engine, targetEl]);

  if (!engine || !targetEl) {
    return null;
  }

  const hasFilterDimensions =
    engine === 'chromium' &&
    metrics.width > 0 &&
    metrics.height > 0 &&
    Boolean(metrics.mapUrl);

  return (
    <>
      {hasFilterDimensions && (
        <svg
          className="liquid-glass-nav__defs"
          width="0"
          height="0"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              x="0"
              y="0"
              width={metrics.width}
              height={metrics.height}
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={metrics.mapUrl}
                x="0"
                y="0"
                width={metrics.width}
                height={metrics.height}
                preserveAspectRatio="none"
                result="dispMap"
              />

              {/* Red channel — strongest edge bend */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale="26"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispR"
              />
              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="red"
              />

              {/* Green channel — primary lens bend */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale="23"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispG"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="green"
              />

              {/* Blue channel — gentlest edge bend */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="dispMap"
                scale="20"
                xChannelSelector="R"
                yChannelSelector="G"
                result="dispB"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="blue"
              />

              {/* Recombine dispersed RGB channels cleanly */}
              <feBlend in="red" in2="green" mode="screen" result="rg" />
              <feBlend in="rg" in2="blue" mode="screen" result="rgb" />

              {/* Micro-smoothing to keep displaced curves clean without adding haze */}
              <feGaussianBlur in="rgb" stdDeviation="0.3" result="smoothed" />
            </filter>
          </defs>
        </svg>
      )}

      {metrics.width > 0 &&
        metrics.height > 0 &&
        createPortal(
          <LiquidGlassRimSvg
            width={metrics.width}
            height={metrics.height}
            radius={metrics.radius}
            engine={engine}
            idPrefix={idPrefix}
            rimGlowId={rimGlowId}
          />,
          targetEl
        )}
    </>
  );
}

export default function LiquidGlassNavbar() {
  const location = useLocation();
  const [engine, setEngine] = useState(null);
  const [navbarEl, setNavbarEl] = useState(null);

  // Detect browser engine once on client mount
  useEffect(() => {
    const detected = detectLiquidGlassEngine();
    if (!detected) {
      delete document.documentElement.dataset.liquidGlass;
      setEngine(null);
      return undefined;
    }

    document.documentElement.dataset.liquidGlass = detected;
    setEngine(detected);

    return () => {
      delete document.documentElement.dataset.liquidGlass;
    };
  }, []);

  // Locate the Docusaurus top navbar inner element across route changes
  useEffect(() => {
    if (!engine) {
      setNavbarEl(null);
      return undefined;
    }

    const found = document.querySelector('.navbar__inner');
    setNavbarEl(found || null);
    return undefined;
  }, [engine, location.pathname]);

  if (!engine) {
    return null;
  }

  return (
    <LiquidGlassSurface
      targetEl={navbarEl}
      engine={engine}
      filterId={FILTER_ID}
      idPrefix="lg-nav"
      rimGlowId={RIM_GLOW_ID}
    />
  );
}
