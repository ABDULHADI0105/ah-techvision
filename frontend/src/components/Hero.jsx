import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, Asterisk } from 'lucide-react';
import { Eyebrow, Button } from './common.jsx';

const heroImage = 'https://images.unsplash.com/photo-1636647677481-f134fda3f408?auto=format&fit=crop&w=2400&q=88';

export function Hero({content}) {
  const [playVideo,setPlayVideo] = useState(false);
  useEffect(() => {
    const screenQuery = window.matchMedia('(min-width: 721px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const updatePlayback = () => setPlayVideo(screenQuery.matches && motionQuery.matches && !navigator.connection?.saveData);
    updatePlayback();
    screenQuery.addEventListener?.('change',updatePlayback);
    motionQuery.addEventListener?.('change',updatePlayback);
    return () => {
      screenQuery.removeEventListener?.('change',updatePlayback);
      motionQuery.removeEventListener?.('change',updatePlayback);
    };
  },[]);
  return <section className="hero hero-home" id="home">
    <div className="hero-background" aria-hidden="true">
      <img src={heroImage} alt="" fetchPriority="high"/>
      <video className="hero-background-video" autoPlay muted loop playsInline preload={playVideo?'metadata':'none'} poster={heroImage}>
        {playVideo&&<source src="/agency-banner.mp4" type="video/mp4"/>}
      </video>
      <div className="hero-background-wash"/>
    </div>
    <div className="container hero-inner"><div className="hero-copy">
      <Eyebrow>{content.heroEyebrow||'Independent digital studio · Est. 2020'}</Eyebrow>
      <h1>Good ideas,<br/>beautifully <span>built<span className="serif-period">.</span></span></h1>
      <p className="hero-description">{content.heroDescription||'We build thoughtful websites and digital experiences for businesses ready to move forward.'}</p>
      <div className="hero-actions"><Button>Start a conversation</Button><a className="text-link" href="#work"><span className="play-ring"><ArrowDown size={15}/></span> Explore our work</a></div>
      <div className="hero-proof"><div className="proof-avatars"><span>AH</span><span>✳</span><span>✺</span></div><div><strong>Small studio. Big thinking.</strong><small>Considered work, made together.</small></div><div className="proof-separator"/><div><span className="proof-number">4.9</span><span className="stars">★★★★★</span><small>Client experience</small></div></div>
    </div></div>
    <div className="hero-scroll"><span className="hero-scroll-label">SCROLL TO EXPLORE</span><span className="hero-scroll-line"><i/></span></div>
    <span className="hero-corner-mark"><Asterisk size={20}/> AH TECHVISION</span>
  </section>;
}
