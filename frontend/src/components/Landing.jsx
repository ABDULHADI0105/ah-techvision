import { useSite } from './common.jsx';
import { PageMeta } from './PageMeta.jsx';
import { Topbar } from './Topbar.jsx';
import { Navbar } from './Navbar.jsx';
import { Hero } from './Hero.jsx';
import { Marquee } from './Marquee.jsx';
import { About } from './About.jsx';
import { Services } from './Services.jsx';
import { Manifesto } from './Manifesto.jsx';
import { Work } from './Work.jsx';
import { Why } from './Why.jsx';
import { Process } from './Process.jsx';
import { Pricing } from './Pricing.jsx';
import { Testimonials } from './Testimonials.jsx';
import { FAQ } from './FAQ.jsx';
import { Contact } from './Contact.jsx';
import { Footer } from './Footer.jsx';
export default function Landing(){let {services,projects,testimonials,packages,faqs,content}=useSite();const siteContent=content??{};const schema={'@context':'https://schema.org','@type':'ProfessionalService',name:'AH TECHVISION',url:window.location.origin,description:'AH TECHVISION creates responsive websites, e-commerce stores, and digital experiences for businesses.',areaServed:'Worldwide',email:siteContent?.email??'hello@ahtechvision.com'};return <><PageMeta title="AH TECHVISION | Web Design, Development & E-commerce" description="AH TECHVISION builds thoughtful, responsive websites, e-commerce stores, and digital experiences for businesses in Pakistan and worldwide." structuredData={schema}/><Topbar/><Navbar/><main><Hero content={siteContent}/><Marquee/><About content={siteContent}/><Services services={services}/><Manifesto/><Work projects={projects}/><Why/><Process/><Pricing packages={packages}/><Testimonials items={testimonials}/><FAQ items={faqs}/><Contact content={siteContent}/></main><Footer content={siteContent}/></>}
