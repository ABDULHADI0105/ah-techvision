import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Eyebrow, Button } from './common.jsx';

export const projectSlug = project => project.data?.slug || project.title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function Work({projects}) {
  return <section className="section work-section" id="work"><div className="container">
    <div className="section-heading work-heading"><div><Eyebrow>Selected work · 2023—26</Eyebrow><h2>Thoughtful in every<br/><span>little detail.</span></h2></div><a href="#contact" className="work-intro-link">A few recent collaborations <ArrowDownRight size={19}/></a></div>
    <div className="projects-grid">{projects.map((p,i)=><article key={p._id||p.title} className={'project-card project-'+(i+1)}><Link className="project-image" to={'/work/'+projectSlug(p)}><img src={p.image||'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1000&q=85'} alt={p.title+' project preview'}/><div className="project-overlay"><span>{p.data?.category||'Digital experience'}</span><span className="project-open"><ArrowUpRight size={20}/></span></div></Link><div className="project-info"><div><h3><Link to={'/work/'+projectSlug(p)}>{p.title}</Link></h3><p>{p.description}</p><Link className="project-detail-link" to={'/work/'+projectSlug(p)}>View case study <ArrowUpRight size={14}/></Link></div><span className="project-index">0{i+1}</span></div></article>)}</div>
    <div className="work-foot"><span>A small selection of good things made together.</span><Button kind="outline">Have a project in mind?</Button></div>
  </div></section>;
}
