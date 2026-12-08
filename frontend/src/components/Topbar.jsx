import { ArrowUpRight } from 'lucide-react';
import { useSite, sectionHref } from './common.jsx';
export function Topbar(){let {content}=useSite();return <div className="topbar"><span><i className="status-dot"/> {content.announcement||'Now booking projects for 2026.'}</span><a href={sectionHref('contact')}>Let’s build something <ArrowUpRight size={13}/></a></div>}
