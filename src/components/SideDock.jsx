import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  buildDisplacementMapDataUrl,
  detectLiquidGlassEngine,
} from './LiquidGlassNavbar';
import './SideDock.css';

gsap.registerPlugin(ScrollTrigger);

const DOCK_FILTER_ID = 'liquid-glass-dock-refraction';
const DOCK_RIM_GLOW_ID = 'liquid-glass-dock-rim-glow';

const DOCK_ITEMS = [
  {
    id: 'hero',
    label: 'Home',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: 'about',
    label: 'About',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    id: 'experience',
    label: 'Experience',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    ),
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
        <line x1="14" y1="4" x2="10" y2="20" />
      </svg>
    ),
  },
  {
    id: 'certifications',
    label: 'Certifications',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    id: 'contact',
    label: 'Contact',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
];

function LiquidGlassDockRimSvg({ width, height, radius, engine }) {
  const safeW = Math.max(2, width);
  const safeH = Math.max(2, height);
  const safeR = Math.min(radius, safeW / 2, safeH / 2);
  const innerInset = 1.25;
  const innerR = Math.max(0, safeR - innerInset);

  return (
    <div className="liquid-glass-dock__overlay" aria-hidden="true">
      <svg
        className="liquid-glass-dock__rim-svg"
        width={safeW}
        height={safeH}
        viewBox={`0 0 ${safeW} ${safeH}`}
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id="lg-dock-caustic-stroke"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.55" />
            <stop offset="28%" stopColor="#38bdf8" stopOpacity="0.22" />
            <stop offset="52%" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="76%" stopColor="#a78bfa" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient
            id="lg-dock-edge-stroke"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.65" />
            <stop offset="22%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="78%" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.48" />
          </linearGradient>

          <linearGradient
            id="lg-dock-sheen"
            x1="0%"
            y1="0%"
            x2="85%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
            <stop offset="32%" stopColor="#ffffff" stopOpacity="0.03" />
            <stop offset="68%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.04" />
          </linearGradient>

          <filter
            id={DOCK_RIM_GLOW_ID}
            x="-20%"
            y="-10%"
            width="140%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur
              stdDeviation={engine === 'safari' ? '1.2' : '0.9'}
              result="blur"
            />
          </filter>
        </defs>

        {/* Whisper-light specular sheen across the curved surface */}
        <rect
          x="1"
          y="1"
          width={Math.max(1, safeW - 2)}
          height={Math.max(1, safeH - 2)}
          rx={Math.max(0, safeR - 1)}
          ry={Math.max(0, safeR - 1)}
          fill="url(#lg-dock-sheen)"
        />

        {/* Soft chromatic inner caustic bevel */}
        <rect
          x={innerInset}
          y={innerInset}
          width={Math.max(1, safeW - innerInset * 2)}
          height={Math.max(1, safeH - innerInset * 2)}
          rx={innerR}
          ry={innerR}
          fill="none"
          stroke="url(#lg-dock-caustic-stroke)"
          strokeWidth={engine === 'safari' ? '1.6' : '1.5'}
          filter={`url(#${DOCK_RIM_GLOW_ID})`}
        />

        {/* Crisp hairline outer glass edge catchlight */}
        <rect
          x="0.75"
          y="0.75"
          width={Math.max(1, safeW - 1.5)}
          height={Math.max(1, safeH - 1.5)}
          rx={Math.max(0, safeR - 0.5)}
          ry={Math.max(0, safeR - 0.5)}
          fill="none"
          stroke="url(#lg-dock-edge-stroke)"
          strokeWidth="1.1"
        />
      </svg>
    </div>
  );
}

export default function SideDock() {
  const [activeSection, setActiveSection] = useState('hero');
  const [theme, setTheme] = useState('dark');
  const [engine, setEngine] = useState(null);
  const [metrics, setMetrics] = useState({
    width: 0,
    height: 0,
    radius: 28,
    mapUrl: '',
  });
  const containerRef = useRef(null);
  const lastSizeRef = useRef({ width: 0, height: 0, radius: 0 });

  // Detect SVG liquid glass engine (null falls back to frosted glass CSS)
  useEffect(() => {
    const detected = detectLiquidGlassEngine();
    setEngine(detected);
  }, []);

  // Measure dock dimensions and generate matching SVG SDF displacement map
  useEffect(() => {
    const el = containerRef.current;
    if (!engine || !el) {
      return undefined;
    }

    let rafId = 0;

    const updateMetrics = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.round(rect.width);
      const height = Math.round(rect.height);
      if (width < 2 || height < 2) {
        return;
      }

      const computed = window.getComputedStyle(el);
      const parsedRadius = parseFloat(computed.borderTopLeftRadius) || 28;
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
      resizeObserver.observe(el);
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
  }, [engine]);

  // Initialize theme from storage or class list
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Track local storage theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);

    const updateTheme = () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      setTheme(isLight ? 'light' : 'dark');
    };
    updateTheme();

    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Scroll spy for active section
    const triggers = DOCK_ITEMS.map(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return null;
      return ScrollTrigger.create({
        trigger: el,
        start: 'top 40%',
        end: 'bottom 40%',
        onToggle: (self) => {
          if (self.isActive) setActiveSection(id);
        },
      });
    }).filter(Boolean);

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  const gradRefs = useRef([]);
  const stopRefs = useRef([]);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  // Dynamic 60fps rainbow lava-lamp animation on icon outlines (direct DOM mutation)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const startTime = performance.now();

    const updateGradients = (now) => {
      const t = (now - startTime) * 0.001;
      const isLight = themeRef.current === 'light';
      const sat = isLight ? 88 : 95;

      DOCK_ITEMS.forEach((_, idx) => {
        const grad = gradRefs.current[idx];
        const stops = stopRefs.current[idx];
        if (!grad || !stops) return;

        // Organic revolving angle with gentle lava-lamp wobble (alternate directions)
        const dir = idx % 2 === 0 ? 1 : -1;
        const speed = 42 + (idx % 3) * 14;
        const wobble = Math.sin(t * (0.9 + idx * 0.13) + idx * 1.4) * 38;
        const angle = (t * speed * dir + idx * 60 + wobble) % 360;
        grad.setAttribute('gradientTransform', `rotate(${angle.toFixed(2)} 12 12)`);

        // Cohesive cyber lava-lamp palette: teal/emerald → cyan → electric blue → violet → magenta
        const cyberPalette = [165, 190, 212, 260, 295];
        const stopCount = stops.length;
        for (let s = 0; s < stopCount; s++) {
          const stopEl = stops[s];
          if (!stopEl) continue;

          const frac = s / (stopCount - 1);
          // Smoothly drift between adjacent cool cyber hues like slow-moving molten glass
          const phase = t * (0.75 + idx * 0.08) + s * 1.15 + idx * 1.3;
          const base = cyberPalette[(s + idx) % cyberPalette.length];
          const hue = (base + Math.sin(phase) * 28 + Math.cos(phase * 0.6) * 14 + 360) % 360;
          const stopLight = isLight
            ? 42 + Math.sin(phase * 0.9) * 6
            : 58 + Math.sin(phase * 0.9) * 9;
          stopEl.setAttribute('stop-color', `hsl(${hue.toFixed(1)}, ${sat}%, ${stopLight.toFixed(1)}%)`);

          if (s > 0 && s < stopCount - 1) {
            const drift = Math.sin(t * (1.1 + s * 0.22) + idx * 1.7 + s * 2.1) * 11;
            const pct = Math.max(5, Math.min(95, frac * 100 + drift));
            stopEl.setAttribute('offset', `${pct.toFixed(1)}%`);
          }
        }
      });

      if (!prefersReduced) {
        rafId = requestAnimationFrame(updateGradients);
      }
    };

    updateGradients(startTime);

    return () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const handleDockClick = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const hasFilterDimensions =
    engine === 'chromium' &&
    metrics.width > 0 &&
    metrics.height > 0 &&
    Boolean(metrics.mapUrl);

  return (
    <div
      className={`side-dock ${theme === 'light' ? 'side-dock--light' : ''}`}
      data-dock-glass={engine || 'fallback'}
      role="navigation"
      aria-label="Quick links"
    >
      {/* Offscreen non-zero SVG defs for revolving rainbow lava-lamp icon outlines */}
      <svg
        className="side-dock__icon-defs"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          {DOCK_ITEMS.map(({ id }, idx) => (
            <linearGradient
              key={id}
              ref={(el) => {
                gradRefs.current[idx] = el;
              }}
              id={`dock-icon-lava-${idx}`}
              gradientUnits="userSpaceOnUse"
              x1="0"
              y1="0"
              x2="24"
              y2="24"
            >
              {[0, 25, 50, 75, 100].map((offset, sIdx) => (
                <stop
                  key={offset}
                  ref={(el) => {
                    if (!stopRefs.current[idx]) {
                      stopRefs.current[idx] = [];
                    }
                    stopRefs.current[idx][sIdx] = el;
                  }}
                  offset={`${offset}%`}
                  stopColor={`hsl(${[165, 190, 212, 260, 295][(idx + sIdx) % 5]}, 95%, 60%)`}
                />
              ))}
            </linearGradient>
          ))}
        </defs>
      </svg>

      {hasFilterDimensions && (
        <svg
          className="liquid-glass-dock__defs"
          width="0"
          height="0"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <filter
              id={DOCK_FILTER_ID}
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
                scale="34"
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
                scale="30"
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
                scale="26"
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

              <feBlend in="red" in2="green" mode="screen" result="rg" />
              <feBlend in="rg" in2="blue" mode="screen" result="rgb" />
              <feGaussianBlur in="rgb" stdDeviation="0.25" result="smoothed" />
            </filter>
          </defs>
        </svg>
      )}

      <div ref={containerRef} className="side-dock__container">
        {engine && metrics.width > 0 && metrics.height > 0 && (
          <LiquidGlassDockRimSvg
            width={metrics.width}
            height={metrics.height}
            radius={metrics.radius}
            engine={engine}
          />
        )}
        {DOCK_ITEMS.map(({ id, label, icon }) => {
          const isActive = activeSection === id;
          return (
            <a
              key={id}
              href={`#${id}`}
              className={`side-dock__item ${isActive ? 'side-dock__item--active' : ''}`}
              onClick={(e) => handleDockClick(e, id)}
              aria-label={label}
            >
              {/* Linux Ubuntu style running app indicator dot */}
              <span className={`side-dock__indicator ${isActive ? 'side-dock__indicator--active' : ''}`} />
              <div className="side-dock__icon-wrapper">{icon}</div>
              <span className="side-dock__tooltip">{label}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
