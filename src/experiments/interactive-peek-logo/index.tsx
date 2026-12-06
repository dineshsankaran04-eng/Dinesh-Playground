import { useEffect, useRef } from 'react';
import peekArt from './peek.webp';
import { initPeek } from './peek';
import './styles.css';

/**
 * Interactive Peek Logo — "DK" resting on a tear in the screen; hover, focus or tap and
 * Dinesh peeks through to say hi. Markup and CSS are the original; the choreography lives in peek.ts.
 */
export default function InteractivePeekLogo() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const logo = logoRef.current;
    if (!logo) return;
    const api = initPeek(logo, canvasRef.current ?? undefined);
    return () => api?.destroy();
  }, []);

  return (
    <div className="peek-demo" ref={canvasRef}>
      {/* the speech bubble uses Archivo; React hoists this into <head> once */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,700&display=swap"
        precedence="default"
      />
      <div className="peek-demo__stage">
        <button
          ref={logoRef}
          type="button"
          className="logo peek"
          aria-label="Dinesh says hi"
        >
          <span className="tear" aria-hidden="true">
            <span className="tear-in">
              <img src={peekArt} alt="" width={779} height={216} draggable={false} />
            </span>
          </span>
          <svg className="slit" viewBox="0 0 779 216" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 95 L382 100 L436 106 L382 110 L0 123 Z" />
          </svg>
          <span className="dkw" aria-hidden="true">
            <svg className="dk" viewBox="0 0 72 40" aria-hidden="true">
              <defs>
                <filter id="inkEdge" x="-10%" y="-10%" width="120%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves={1} seed={4} result="n" />
                  <feDisplacementMap in="SourceGraphic" in2="n" scale={0.9} xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>
              <g className="off" transform="translate(1.7 1.4)">
                <DkStrokes />
              </g>
              <g className="ink">
                <DkStrokes />
              </g>
              <circle cx="63.6" cy="25.6" r="2.3" />
            </svg>
          </span>
          <span className="bubble" aria-hidden="true">
            <b>Hi!</b>
          </span>
        </button>
      </div>
    </div>
  );
}

function DkStrokes() {
  return (
    <>
      <path className="p1 dks" pathLength={1} d="M7 5.5 C6.6 15 7.2 25 6.9 32" />
      <path className="p2 dkc" pathLength={1} d="M7.6 6 C22 3.2 29.2 11 28.8 18.8 C28.4 27.2 20.4 32.6 7.4 32" />
      <path className="p3 dks" pathLength={1} d="M37.4 4.8 C37 14 37.6 23 37.2 31.8" />
      <path className="p4 dkc" pathLength={1} d="M52.6 5 C46.6 10.8 42.2 15 37.8 18.2" />
      <path className="p5 dkc" pathLength={1} d="M40.8 15.8 C44.2 22 47.4 28.2 52.4 31.2 C56.6 33.4 62 33 67.6 32.2" />
    </>
  );
}
