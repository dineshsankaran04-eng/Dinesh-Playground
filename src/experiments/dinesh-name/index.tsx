import { useEffect, useRef, type CSSProperties } from 'react';
import { mountName } from './name3d';
import './styles.css';

const LETTERS: { ch: string; r: string }[] = [
  { ch: 'D', r: '-4deg' },
  { ch: 'I', r: '3deg' },
  { ch: 'N', r: '-2deg' },
  { ch: 'E', r: '4deg' },
  { ch: 'S', r: '-3deg' },
  { ch: 'H', r: '5deg' },
];

/**
 * DINESH, name animation — six letters, each growing into a small WebGL room on hover, focus or tap.
 * The markup matches the standalone page; the engine (name3d.js) mounts into it and cleans up on unmount.
 */
export default function DineshName() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return mountName(root);
  }, []);

  return (
    <div className="name-demo" ref={rootRef}>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..900&display=swap"
        precedence="default"
      />
      <div className="name-block">
        <div className="name" role="group" aria-label="Play with the letters of Dinesh">
          {LETTERS.map(({ ch, r }, i) => (
            <span className="lw" key={ch}>
              <button
                type="button"
                className={`l k${i}`}
                style={{ '--r': r } as CSSProperties}
                aria-label={ch}
              >
                {ch}
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
