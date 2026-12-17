import { useEffect, useState } from 'react';

export function PageLoader() {
  const [leaving, setLeaving] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    let exitTimer;
    let removeTimer;
    let frame;
    const started = performance.now();
    const countUp = now => {
      const next = Math.min(100, Math.floor(((now - started) / 1550) * 100));
      setCount(next);
      if (next < 100) frame = requestAnimationFrame(countUp);
    };
    frame = requestAnimationFrame(countUp);
    const minimumTime = new Promise(resolve => setTimeout(resolve, 1750));
    const fontsReady = document.fonts?.ready || Promise.resolve();
    Promise.all([minimumTime, fontsReady]).then(() => {
      setLeaving(true);
      removeTimer = setTimeout(() => setRemoved(true), 720);
    });
    exitTimer = setTimeout(() => {
      setLeaving(true);
      removeTimer = setTimeout(() => setRemoved(true), 720);
    }, 3200);
    return () => { cancelAnimationFrame(frame); clearTimeout(exitTimer); clearTimeout(removeTimer); };
  }, []);

  if (removed) return null;
  return <div className={`page-loader${leaving ? ' page-loader-leaving' : ''}`} role="status" aria-label="Loading PRIME WEB">
    <div className="loader-content">
      <div className="loader-brand"><span className="loader-mark">P<span>.</span></span><span>PRIME WEB</span></div>
      <div className="loader-center"><span className="loader-kicker">INDEPENDENT DIGITAL STUDIO</span><p>Good work<br/>takes <em>shape.</em></p></div>
      <div className="loader-progress"><span/></div>
      <div className="loader-footer"><span>DESIGN · DEVELOPMENT · DIGITAL</span><span className="loader-counter"><b>{String(count).padStart(3, '0')}</b><i>/ 100</i></span><span>EST. 2020</span></div>
    </div>
  </div>;
}
