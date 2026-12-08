import { ArrowUpRight, Check } from 'lucide-react';
import { Eyebrow } from './common.jsx';

const plans = [
  {title:'Essential',price:'$300',duration:'2 months',description:'A clean, polished website to help your business launch with confidence.',features:['Custom responsive website','Core pages and contact form','On-page SEO setup','Launch support'],featured:false},
  {title:'Signature',price:'$500',duration:'4 months',description:'A distinctive multi-page experience built around your brand and goals.',features:['Bespoke design and development','Expanded page structure','Content and SEO refinement','Ongoing project support'],featured:true},
  {title:'Commerce',price:'$800',duration:'6 months',description:'A considered online store with the essentials to start selling online.',features:['E-commerce storefront','Product and checkout setup','Payment integration','Store launch support'],featured:false}
];

export function Pricing({packages=[]}) {
  const extras = packages.filter(item => !plans.some(plan => plan.title.toLowerCase() === item.title?.toLowerCase()));
  const visiblePlans = [...plans,...extras.map(item => ({...item,duration:item.data?.duration||'Project timeline'}))];
  return <section className="section pricing-section" id="pricing"><div className="container"><div className="section-heading"><div><Eyebrow>Clear project plans</Eyebrow><h2>Choose your<br/><span>next step.</span></h2></div><p>Simple starting packages with a clear timeline. We’ll confirm the exact scope together before work begins.</p></div><div className="pricing-grid">{visiblePlans.map((p,i)=><article className={'price-card '+(p.featured||p.data?.featured?'price-featured':'')} key={p._id||p.title}><div className="price-top"><div><span className="price-label">0{i+1} / {p.title}</span><h3>{p.title}</h3></div>{(p.featured||p.data?.featured)&&<span className="popular-badge">MOST POPULAR</span>}</div><p className="price-desc">{p.description}</p><div className="price-amount"><span>{p.price||'Custom'}</span><small>for {p.duration||p.data?.duration||'your project'}</small></div><div className="price-rule"/><ul>{(p.features||p.data?.features||[]).map(f=><li key={f}><Check size={16}/>{f}</li>)}</ul><a className={'button button-'+(p.featured||p.data?.featured?'lime':'outline')} href="#contact">Choose {p.title}<ArrowUpRight size={16}/></a></article>)}</div><p className="pricing-note">Need a different scope? <a href="#contact">Let’s make a plan together <ArrowUpRight size={13}/></a></p></div></section>;
}
