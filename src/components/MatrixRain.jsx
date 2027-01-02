import { useEffect, useRef } from 'react';
import './MatrixRain.css';

/**
 * Matrix-style digital rain canvas — cybersecurity ambiance.
 * Uses Canvas API for performant rendering.
 */
export default function MatrixRain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animId;
    let columns;
    let drops;
    let viewWidth = 0;
    let viewHeight = 0;

    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>/{}[]|;:=+*&#@!?$%^~';
    const fontSize = 14;

    function getTheme() {
      return document.documentElement.dataset.theme || 'dark';
    }

    function fillBackground() {
      const isLight = getTheme() === 'light';
      ctx.fillStyle = isLight ? '#ffffff' : '#03060a';
      ctx.fillRect(0, 0, viewWidth, viewHeight);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewWidth = canvas.parentElement?.offsetWidth || window.innerWidth;
      viewHeight = canvas.parentElement?.offsetHeight || window.innerHeight;
      canvas.width = Math.floor(viewWidth * dpr);
      canvas.height = Math.floor(viewHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textBaseline = 'top';
      columns = Math.floor(viewWidth / fontSize);
      drops = Array.from({ length: columns }, () =>
        Math.random() * -100
      );
      fillBackground();
    }

    function draw() {
      const isLight = getTheme() === 'light';

      // Trail fade
      if (isLight) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      } else {
        ctx.fillStyle = 'rgba(3, 6, 10, 0.075)';
      }
      ctx.fillRect(0, 0, viewWidth, viewHeight);

      ctx.font = isLight
        ? `600 ${fontSize}px "JetBrains Mono", monospace`
        : `${fontSize}px "JetBrains Mono", monospace`;

      for (let i = 0; i < columns; i++) {
        const char = chars[Math.floor(Math.random() * chars.length)];
        const x = Math.round(i * fontSize);
        const y = Math.round(drops[i] * fontSize);

        // Lead character is brighter with a crisp, tight glow
        const isLead = Math.random() > 0.94;
        if (isLead) {
          if (isLight) {
            ctx.fillStyle = 'rgba(15, 118, 110, 0.95)';
            ctx.shadowBlur = 0;
          } else {
            ctx.fillStyle = 'rgba(0, 255, 190, 0.98)';
            ctx.shadowBlur = 6;
            ctx.shadowColor = 'rgba(0, 255, 190, 0.55)';
          }
        } else {
          if (isLight) {
            const opacity = 0.25 + Math.random() * 0.45;
            ctx.fillStyle = `rgba(15, 118, 110, ${opacity})`;
          } else {
            const opacity = 0.18 + Math.random() * 0.34;
            ctx.fillStyle = `rgba(0, 230, 155, ${opacity})`;
          }
          ctx.shadowBlur = 0;
        }

        ctx.fillText(char, x, y);
        ctx.shadowBlur = 0;

        if (y > viewHeight && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 0.36;
      }

      animId = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);

    // Watch for theme changes to reset background on switch
    const observer = new MutationObserver(() => {
      fillBackground();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="matrix-rain"
      aria-hidden="true"
    />
  );
}
