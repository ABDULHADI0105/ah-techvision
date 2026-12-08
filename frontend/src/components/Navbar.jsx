import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { sectionHref } from './common.jsx';

const links=[['Studio','studio'],['Expertise','services'],['Selected work','work'],['Process','process'],['Investment','pricing']];
export function Navbar(){let [open,setOpen]=useState(false);return <header className="nav-wrap"><nav className="navbar container"><a className="brand" href={sectionHref('home')}><span className="brand-symbol">ah<span>.</span></span><span className="brand-copy">TECHVISION<small>Digital studio</small></span></a><div className={'nav-links '+(open?'nav-open':'')} onClick={()=>setOpen(false)}>{links.map(([label,id])=><a href={sectionHref(id)} key={id}>{label}</a>)}<a className="nav-mobile-cta" href={sectionHref('contact')}>Let’s talk <ArrowUpRight size={14}/></a></div><a href="/login" className="nav-login">Sign in</a><a href={sectionHref('contact')} className="nav-cta">Start a project <ArrowUpRight size={15}/></a><button className="menu-toggle" aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button></nav></header>}
