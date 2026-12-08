import { ArrowUpRight } from 'lucide-react';
import { useSite, sectionHref } from './common.jsx';
export function Topbar(){let {content,loading,error}=useSite();const announcement=!loading&&!error&&typeof content?.announcement==='string'&&content.announcement.trim()?content.announcement:'Now booking projects for 2026.';return <div className="topbar"><span><i className="status-dot"/> {announcement}</span><a href={sectionHref('contact')}>Let’s build something <ArrowUpRight size={13}/></a></div>}
