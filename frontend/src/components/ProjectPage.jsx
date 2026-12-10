import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useSite, Eyebrow, Button } from './common.jsx';
import { Topbar } from './Topbar.jsx';
import { Navbar } from './Navbar.jsx';
import { Footer } from './Footer.jsx';
import { projectSlug } from './Work.jsx';
import { PageMeta } from './PageMeta.jsx';

const genericStudy=project=>({focus:project.data?.category||'Digital experience',keywords:`${project.title} website design, ${project.data?.category||'digital experience'}, responsive web development`,intro:project.description,challenge:`Create a clear, distinctive online experience for ${project.title} that supports its audience and business goals.`,approach:'We developed a considered visual direction, organized the key information into an intuitive page structure, and designed the experience to adapt smoothly across screen sizes.',services:['Digital strategy','Visual design','Content structure','Responsive development']});

function LoadingCase(){return <><Topbar/><Navbar/><main className="case-not-found"><div className="container"><Eyebrow>Selected work</Eyebrow><h1>Loading project…</h1></div></main></>;}

export default function ProjectPage() {
  const {slug}=useParams();
  const {projects,content,loading}=useSite();
  const project=projects.find(item=>projectSlug(item)===slug);
  if(!project&&loading)return <LoadingCase/>;
  if(!project)return <><PageMeta title="Project not found | AH TECHVISION" description="Explore selected website design and development projects by AH TECHVISION."/><Topbar/><Navbar/><main className="case-not-found"><div className="container"><Eyebrow>Selected work</Eyebrow><h1>Project not found.</h1><p>This project may have moved. Browse the portfolio to find another case study.</p><Link className="button button-lime" to="/#work"><ArrowLeft size={16}/> Back to selected work</Link></div></main><Footer content={content}/></>;
  const category=project.data?.category||'Digital experience';
  const defaults=genericStudy(project);
  const details={...defaults,...Object.fromEntries(['focus','intro','challenge','approach'].map(key=>[key,project.data?.[key]||defaults[key]])),services:project.data?.services?.length?project.data.services:defaults.services};
  const title=`${project.title} ${category} case study | AH TECHVISION`;
  const description=`${details.intro} See the ${category.toLowerCase()} approach, services and responsive website work by AH TECHVISION.`;
  const schema={'@context':'https://schema.org','@graph':[{'@type':'CreativeWork',name:`${project.title} ${category} case study`,description,image:project.image,url:window.location.href,keywords:details.keywords,creator:{'@type':'Organization',name:'AH TECHVISION'}},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:window.location.origin},{'@type':'ListItem',position:2,name:'Selected work',item:window.location.origin+'/#work'},{'@type':'ListItem',position:3,name:project.title,item:window.location.href}]}]};
  return <><PageMeta title={title} description={description} image={project.image} keywords={details.keywords} structuredData={schema}/><Topbar/><Navbar/><main className="case-page">
    <section className="case-hero"><div className="container"><nav className="case-breadcrumbs" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li><li><Link to="/#work">Selected work</Link></li><li aria-current="page">{project.title}</li></ol></nav><Link className="case-back" to="/#work"><ArrowLeft size={16}/> All selected work</Link><div className="case-title"><Eyebrow>{category} · Case study</Eyebrow><h1>{project.title}<span>.</span></h1><p>{project.description}</p><div className="case-service-tags">{details.focus.split('·').map(tag=><span key={tag}>{tag.trim()}</span>)}</div></div><figure className="case-cover"><img src={project.image||'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1800&q=88'} alt={`${project.title} ${category} website project by AH TECHVISION`}/><figcaption className="case-cover-label">AH TECHVISION · SELECTED WORK</figcaption></figure></div></section>
    <section className="case-content section"><div className="container"><div className="case-content-grid"><aside><span className="case-kicker">THE PROJECT</span><h2>Digital work,<br/><em>with intent.</em></h2><p>{details.focus}</p></aside><div className="case-story"><span className="case-kicker">PROJECT OVERVIEW</span><h2>{details.intro}</h2><p>{project.description} This case study looks at the goals, design decisions and service areas behind the experience.</p></div></div><div className="case-study-panels"><article className="case-study-panel"><span className="case-kicker">01 · THE CHALLENGE</span><h3>Start with what matters.</h3><p>{details.challenge}</p></article><article className="case-study-panel"><span className="case-kicker">02 · OUR APPROACH</span><h3>Make every detail work.</h3><p>{details.approach}</p></article></div><div className="case-deliverables"><div><span className="case-kicker">SERVICES</span><h3>A focused set of skills.</h3></div><ul>{details.services.map(service=><li key={service}><Check size={17}/>{service}</li>)}</ul></div></div></section>
    <section className="case-cta"><div className="container"><Eyebrow>Have something in mind?</Eyebrow><h2>Let’s make your next<br/><em>good thing.</em></h2><p>Tell us what you’re building. We’ll help you find the right design and development plan.</p><Button>Start a project</Button><Link className="case-next-link" to="/#work">Explore more selected work <ArrowUpRight size={16}/></Link></div></section>
  </main><Footer content={content}/></>;
}
