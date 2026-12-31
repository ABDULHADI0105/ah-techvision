import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const allowedOrigins = new Set([
  process.env.CLIENT_URL,
  process.env.SEO_SITE_URL,
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
  'https://ahtechvision.vercel.app'
].filter(Boolean).map(origin => origin.replace(/\/$/, '')));
app.use(cors({ origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)) }));
app.use(express.json({ limit: '20mb' }));
const itemSchema = new mongoose.Schema({ type: { type: String, required: true, index: true }, title: String, description: String, image: String, price: String, adminPricePkr: { type: Number, min: 0 }, featured: Boolean, status: String, data: mongoose.Schema.Types.Mixed }, { timestamps: true });
const Item = mongoose.model('Item', itemSchema);
const inquirySchema = new mongoose.Schema({ name: { type: String, required: true }, email: { type: String, required: true }, company: String, phone: String, website: String, service: String, budget: String, message: { type: String, required: true }, status: { type: String, default: 'New' } }, { timestamps: true });
const Inquiry = mongoose.model('Inquiry', inquirySchema);
const contentSchema = new mongoose.Schema({ key: { type: String, unique: true }, value: mongoose.Schema.Types.Mixed }, { timestamps: true });
const Content = mongoose.model('Content', contentSchema);
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });
const User = mongoose.model('User', userSchema);
const tokenSecret = process.env.JWT_SECRET;
let databaseConnection;
async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured.');
  if (!databaseConnection) {
    databaseConnection = mongoose.connect(process.env.MONGODB_URI).then(seed).catch(error => {
      databaseConnection = undefined;
      throw error;
    });
  }
  await databaseConnection;
}
async function requireDatabase(_req,res,next){try{await connectDatabase();next();}catch(error){console.error('MongoDB connection failed:',error.message);res.status(503).json({error:'MongoDB is unavailable. Check the Vercel MONGODB_URI and Atlas Network Access settings.'});}}
const inquiryRecipient = process.env.EMAIL_TO || process.env.INQUIRY_TO_EMAIL || 'primewebconnect1@gmail.com';
const mailTransport = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS.replace(/\s/g, '') }
    })
  : null;
function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function tokenPayload(req) { const token = req.headers.authorization?.replace(/^Bearer\s+/i, ''); if (!token || !tokenSecret) return null; try { return jwt.verify(token, tokenSecret); } catch { return null; } }
function auth(req, res, next) { const payload = tokenPayload(req); if (!payload) return res.status(401).json({ error: 'Authentication required.' }); if (payload.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' }); req.admin = payload; next(); }
async function passwordMatches(input, stored) { return stored?.startsWith('$2') ? bcrypt.compare(input, stored) : input === stored; }
const defaults = {
  services: [
    ['WordPress Development','Flexible, fast and beautifully crafted WordPress websites that put you in control.','01','WordPress'], ['E-commerce Development','Thoughtful Shopify and WooCommerce stores built to turn browsing into buying.','02','E-commerce'], ['Custom React Development','Fast, interactive web applications with the polish your product deserves.','03','React'], ['MERN Stack Development','Scalable full-stack applications, from the first API to the final pixel.','04','MERN'], ['PHP & Laravel','Reliable custom platforms and APIs built for the demands of your business.','05','Laravel'], ['Wix Development','Distinctive Wix websites that make launching and growing feel effortless.','06','Wix'], ['Redesign & Optimization','A thoughtful refresh focused on performance, accessibility and conversion.','07','Redesign'], ['UI/UX & Graphic Design','Clear, confident interfaces and visual systems that feel unmistakably yours.','08','Design'], ['Logo & Branding','A considered brand identity built to be remembered at every touchpoint.','09','Branding']
  ].map(([title,description,number,tag])=>({title,description,data:{number,tag}})),
  projects: [
    {title:'Forma Studio',description:'An editorial home for a new generation of independent design.',image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85',data:{category:'Brand & digital',url:'#'}},
    {title:'Noma Objects',description:'A calmer kind of commerce for considered everyday pieces.',image:'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1000&q=85',data:{category:'E-commerce',url:'#'}},
    {title:'Atelier North',description:'A confident digital identity for an architectural practice.',image:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=85',data:{category:'Website design',url:'#'}},
    {title:'Sunday Ritual',description:'A bright, effortless online store for better daily rituals.',image:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85',data:{category:'Shopify',url:'#'}}
  ],
  testimonials: [{title:'A partner from day one.',description:'PRIME WEB brought clarity to a project we had been circling for months. The finished site feels exactly like us, only sharper.',data:{name:'Sarah M.',role:'Founder, Studio Forma',rating:5}},{title:'Thoughtful, detail by detail.',description:'The team made the process feel easy and delivered an online store that is as considered as the products we make.',data:{name:'Omar R.',role:'Director, Noma Objects',rating:5}},{title:'The right people to build with.',description:'Clear communication, beautiful design, and a fast site. We finally have a digital home we are proud to share.',data:{name:'Maya K.',role:'Owner, Sunday Ritual',rating:5}}],
  packages: [{title:'Essential',price:'$950',description:'A refined foundation for growing businesses.',data:{features:['Up to 5 pages','Custom responsive design','CMS setup','SEO foundations','2 weeks of support'],featured:false}},{title:'Signature',price:'$2,400',description:'A complete digital experience, made around you.',data:{features:['Up to 10 pages','Bespoke UX & visual design','CMS and integrations','On-page SEO','30 days of support'],featured:true}},{title:'Commerce',price:'$3,800',description:'A thoughtful storefront, ready to start selling.',data:{features:['Custom storefront design','Product & checkout setup','Payment integration','Conversion optimization','45 days of support'],featured:false}}],
  faqs: [{title:'How long does a project take?',description:'Most websites take between four and eight weeks. We will share a clear timeline after learning about your goals.',data:{}},{title:'What does a website cost?',description:'Projects start at $950. Final pricing depends on scope, integrations and the level of creative direction required.',data:{}},{title:'Can you update my existing website?',description:'Absolutely. We can improve what you already have or help you plan a complete redesign.',data:{}},{title:'Will I be able to edit my site?',description:'Yes. We build on straightforward content systems and show you how to make common updates before launch.',data:{}}],
  content: {brand:'PRIME WEB',owner:'Abdul Hadi',email:'primewebconnect1@gmail.com',phone:'+92 312 2435996',whatsapp:process.env.WHATSAPP_NUMBER||'923122435996',location:'Working worldwide - Based in Pakistan',instagram:'https://instagram.com',linkedin:'https://linkedin.com',heroEyebrow:'Independent digital studio - Est. 2020',heroTitle:'Digital, made exceptional.',heroDescription:'We build thoughtful websites and digital experiences for businesses ready to move forward.',about:'PRIME WEB is an independent digital studio led by Abdul Hadi. We bring design thinking and dependable development together to create digital work with clarity, care and a little character.',announcement:'Now booking projects for 2026.'}
};
async function seed() { for (const [type, records] of Object.entries({services:defaults.services,projects:defaults.projects,testimonials:defaults.testimonials,packages:defaults.packages,faqs:defaults.faqs})) if (!(await Item.exists({type}))) await Item.insertMany(records.map(record=>({...record,type}))); for(const [key,value] of Object.entries(defaults.content)) await Content.updateOne({key},{$setOnInsert:{key,value}},{upsert:true}); await Content.updateOne({key:'brand'},{$set:{value:'PRIME WEB'}}); await Content.updateOne({key:'email',value:'hello@ahtechvision.com'},{$set:{value:'primewebconnect1@gmail.com'}}); await Content.updateOne({key:'phone',value:'+92 300 1234567'},{$set:{value:'+92 312 2435996'}}); await Content.updateOne({key:'whatsapp',value:'923001234567'},{$set:{value:'923122435996'}}); const about=await Content.findOne({key:'about'}); if(typeof about?.value==='string'&&about.value.includes('AH TECHVISION')){about.value=about.value.replaceAll('AH TECHVISION','PRIME WEB');await about.save();} const oldTestimonials=await Item.find({type:'testimonials',description:/AH TECHVISION/i}); for(const item of oldTestimonials){item.description=item.description.replace(/AH TECHVISION/gi,'PRIME WEB');await item.save();} }
const publicSiteOrigin = req => (process.env.SEO_SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
const sitemapXmlEscape = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
app.get('/robots.txt',(req,res)=>{const origin=publicSiteOrigin(req);res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /login\nDisallow: /register\nDisallow: /account\nSitemap: ${origin}/sitemap.xml\n`);});
app.get('/sitemap.xml',async(req,res)=>{const origin=publicSiteOrigin(req);let projects=[];if(mongoose.connection.readyState===1){try{projects=await Item.find({type:'projects'}).select('title data.slug').lean();}catch{}}const slugs=projects.map(project=>project.data?.slug||project.title?.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')).filter(Boolean);const pages=['','book-a-free-call',...slugs.map(slug=>`work/${slug}`)];const entries=pages.map((page,index)=>`<url><loc>${sitemapXmlEscape(origin+(page?`/${page}`:''))}</loc><changefreq>${index?'monthly':'weekly'}</changefreq><priority>${index?'0.7':'1.0'}</priority></url>`).join('');res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`);});
app.get('/api/health',async(_req,res)=>{try{await connectDatabase();res.json({ok:true,database:'connected'});}catch(error){console.error('Health check MongoDB connection failed:',error.message);res.status(503).json({ok:false,database:'disconnected'});}});
app.get('/api/public',requireDatabase,async(_req,res)=>{ try { const [services,projects,testimonials,packages,faqs,entries]=await Promise.all([...'services projects testimonials packages faqs'.split(' ').map(type=>Item.find({type}).select('-adminPricePkr').sort({createdAt:1}).lean()),Content.find().lean()]); const content=Object.fromEntries(entries.map(e=>[e.key,e.value])); const publishedProjects=projects.filter(p=>p.status!=='draft'&&p.status!=='unpublished'&&p.data?.published!==false).sort((a,b)=>(Number(b.data?.order)||0)-(Number(a.data?.order)||0)).map(p=>{if(!p.data?.fullPageScreenshot)return p;const {fullPageScreenshot,...data}=p.data;return {...p,data};}); res.json({services,projects:publishedProjects,testimonials,packages,faqs,content}); } catch {res.status(500).json({error:'Unable to load website content.'});} });
app.get('/api/public/projects/:id/screenshot',requireDatabase,async(req,res)=>{try{const project=await Item.findOne({_id:req.params.id,type:'projects'}).select('status data').lean();if(!project||project.status==='draft'||project.status==='unpublished'||project.data?.published===false)return res.status(404).json({error:'Screenshot not found.'});if(!project.data?.fullPageScreenshot)return res.status(404).json({error:'No full-page screenshot has been uploaded.'});res.set('Cache-Control','public, max-age=3600, stale-while-revalidate=86400');res.json({image:project.data.fullPageScreenshot});}catch{return res.status(404).json({error:'Screenshot not found.'});}});
app.post('/api/auth/register',requireDatabase,async(req,res)=>{const parsed=z.object({name:z.string().trim().min(2).max(100),email:z.string().trim().email().max(160),password:z.string().min(8).max(72)}).safeParse(req.body);if(!parsed.success)return res.status(400).json({error:parsed.error.issues[0].message});if(!tokenSecret)return res.status(503).json({error:'Authentication is not configured.'});try{const passwordHash=await bcrypt.hash(parsed.data.password,12);const user=await User.create({name:parsed.data.name,email:parsed.data.email.toLowerCase(),passwordHash});const token=jwt.sign({sub:user._id.toString(),role:'user'},tokenSecret,{expiresIn:'8h'});return res.status(201).json({token,user:{id:user._id,name:user.name,email:user.email,role:'user'}});}catch(error){if(error.code===11000)return res.status(409).json({error:'An account with this email already exists.'});return res.status(503).json({error:'Registration is temporarily unavailable.'});}});
app.post('/api/auth/login',async(req,res)=>{const parsed=z.object({identifier:z.string().trim().min(1).max(160),password:z.string().min(1).max(72)}).safeParse(req.body);if(!parsed.success)return res.status(400).json({error:'Enter your email or admin username and password.'});if(!tokenSecret)return res.status(503).json({error:'Authentication is not configured.'});const username=process.env.ADMIN_USERNAME||'Abdul Hadi';if(parsed.data.identifier===username&&process.env.ADMIN_PASSWORD&&await passwordMatches(parsed.data.password,process.env.ADMIN_PASSWORD)){const token=jwt.sign({sub:'admin',username,role:'admin'},tokenSecret,{expiresIn:'8h'});return res.json({token,user:{name:username,role:'admin'}});}try{await connectDatabase();const user=await User.findOne({email:parsed.data.identifier.toLowerCase()});if(!user||!(await bcrypt.compare(parsed.data.password,user.passwordHash)))return res.status(401).json({error:'Email/username or password is incorrect.'});const token=jwt.sign({sub:user._id.toString(),role:'user'},tokenSecret,{expiresIn:'8h'});return res.json({token,user:{id:user._id,name:user.name,email:user.email,role:'user'}});}catch{return res.status(503).json({error:'Sign in is temporarily unavailable.'});}});
app.get('/api/auth/me',async(req,res)=>{const payload=tokenPayload(req);if(!payload)return res.status(401).json({error:'Please sign in again.'});if(payload.role==='admin')return res.json({name:payload.username,role:'admin'});try{await connectDatabase();const user=await User.findById(payload.sub).select('name email').lean();if(!user)return res.status(401).json({error:'Account not found.'});return res.json({id:user._id,name:user.name,email:user.email,role:'user'});}catch{return res.status(401).json({error:'Session is no longer valid.'});}});
app.post('/api/inquiries',requireDatabase, async (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(160),
    company: z.string().max(120).optional(),
    phone: z.string().max(40).optional(),
    website: z.string().max(200).optional(),
    service: z.string().max(120).optional(),
    budget: z.string().max(80).optional(),
    message: z.string().trim().min(10).max(3000)
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const entry = parsed.data;
  let inquiry = null;
  let saved = false;
  let emailSent = false;
  try {
    inquiry = await Inquiry.create(entry);
    saved = true;
  } catch (error) {
    console.error('Inquiry database save failed:', error.message);
  }

  if (mailTransport) {
    try {
      const safe = Object.fromEntries(Object.entries(entry).map(([key, value]) => [key, escapeHtml(value)]));
      const text = [
        'New website inquiry',
        '',
        'Name: ' + entry.name,
        'Email: ' + entry.email,
        'Company: ' + (entry.company || 'Not provided'),
        'Phone: ' + (entry.phone || 'Not provided'),
        'Website: ' + (entry.website || 'Not provided'),
        'Service: ' + (entry.service || 'Not selected'),
        'Budget: ' + (entry.budget || 'Not provided'),
        '',
        'Message:',
        entry.message
      ].join('\n');
      const html = '<h2>New PrimeWebConnect inquiry</h2>' +
        '<p><b>Name:</b> ' + safe.name + '</p>' +
        '<p><b>Email:</b> ' + safe.email + '</p>' +
        '<p><b>Company:</b> ' + (safe.company || 'Not provided') + '</p>' +
        '<p><b>Phone:</b> ' + (safe.phone || 'Not provided') + '</p>' +
        '<p><b>Website:</b> ' + (safe.website || 'Not provided') + '</p>' +
        '<p><b>Service:</b> ' + (safe.service || 'Not selected') + '</p>' +
        '<p><b>Budget:</b> ' + (safe.budget || 'Not provided') + '</p>' +
        '<p><b>Message:</b><br/>' + safe.message.replace(/\r?\n/g, '<br/>') + '</p>';
      await mailTransport.sendMail({
        from: { name: process.env.SMTP_FROM_NAME || 'PRIME WEB SMTP', address: process.env.EMAIL_FROM || process.env.SMTP_FROM || process.env.SMTP_USER },
        to: inquiryRecipient,
        replyTo: entry.email,
        subject: 'New PrimeWebConnect inquiry from ' + entry.name,
        text,
        html
      });
      emailSent = true;
      try { await mailTransport.sendMail({ from: { name: 'PrimeWebConnect', address: process.env.EMAIL_FROM || process.env.SMTP_FROM || process.env.SMTP_USER }, to: entry.email, subject: 'Thank you for contacting PrimeWebConnect', text: 'Hi ' + entry.name + ',\n\nThank you for your enquiry. We have received your message and will reply soon.\n\nPrimeWebConnect\nprimewebconnect1@gmail.com\nWhatsApp: +92 312 2435996' }); } catch(e){ console.error('Confirmation email failed:', e.message); }
    } catch (error) {
      console.error('Inquiry email delivery failed:', error.message);
    }
  } else {
    console.warn('Inquiry saved without email notification: SMTP_HOST, SMTP_USER, and SMTP_PASS are required.');
  }

  if (!saved && !emailSent) return res.status(503).json({ error: 'We could not save or email your inquiry. Please try again shortly.' });
  const message = saved && emailSent
    ? 'Thank you - your inquiry was saved and emailed to our studio.'
    : saved
      ? 'Thank you - your inquiry was saved for the studio.'
      : 'Your inquiry email was sent, but dashboard saving is temporarily unavailable.';
  return res.status(saved ? 201 : 202).json({ message, inquiryId: inquiry?._id, emailSent, saved });
});
app.post('/api/admin/login',async(req,res)=>{if(!process.env.ADMIN_PASSWORD||!tokenSecret)return res.status(503).json({error:'Admin credentials are not configured on the server.'});const parsed=z.object({username:z.string().min(1),password:z.string().min(1)}).safeParse(req.body);if(!parsed.success)return res.status(400).json({error:'Enter your username and password.'});const username=process.env.ADMIN_USERNAME||'Abdul Hadi';const actual=process.env.ADMIN_PASSWORD;const validPassword=actual.startsWith('$2')?await bcrypt.compare(parsed.data.password,actual):parsed.data.password===actual;if(parsed.data.username!==username||!validPassword)return res.status(401).json({error:'Invalid username or password.'});const token=jwt.sign({username,role:'admin'},tokenSecret,{expiresIn:'8h'});res.json({token,username});});
app.get('/api/admin/overview',auth,requireDatabase,async(_req,res)=>{try{const [inquiries,unread,projectRows,services,recent]=await Promise.all([Inquiry.countDocuments(),Inquiry.countDocuments({status:'New'}),Item.find({type:'projects'}).select('status data').lean(),Item.countDocuments({type:'services'}),Inquiry.find().sort({createdAt:-1}).limit(5).lean()]);const drafts=projectRows.filter(p=>p.status==='draft'||p.status==='unpublished'||p.data?.published===false).length;res.json({inquiries,unread,projects:projectRows.length,publishedProjects:projectRows.length-drafts,drafts,services,recent});}catch{res.status(500).json({error:'Could not load dashboard.'});}});
app.get('/api/admin/content',auth,requireDatabase,async(_req,res)=>{try{const rows=await Content.find().lean();res.json(Object.fromEntries(rows.map(row=>[row.key,row.value])));}catch{res.status(500).json({error:'Could not load website content.'});}});
app.get('/api/admin/:type',auth,requireDatabase,async(req,res)=>{if(!['services','projects','testimonials','packages','faqs','inquiries'].includes(req.params.type))return res.status(404).json({error:'Unknown collection.'});try{const rows=req.params.type==='inquiries'?await Inquiry.find().sort({createdAt:-1}).lean():await Item.find({type:req.params.type}).sort({createdAt:1}).lean();res.json(rows);}catch{res.status(500).json({error:'Could not load records.'});}});
app.post('/api/admin/projects/:id/screenshot',auth,requireDatabase,async(req,res)=>{const {url}=req.body||{};let target;try{target=new URL(url);}catch{return res.status(400).json({error:'Enter a valid website URL.'});}if(!['http:','https:'].includes(target.protocol)||['localhost','127.0.0.1','0.0.0.0','::1'].includes(target.hostname))return res.status(400).json({error:'Use a public HTTP or HTTPS website URL.'});try{const {default:playwright}=await import('playwright');const browser=await playwright.chromium.launch({headless:true});try{const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});await page.goto(target.href,{waitUntil:'networkidle',timeout:45000});const thumbnail=await page.screenshot({type:'jpeg',quality:72});const image=await page.screenshot({fullPage:true,type:'jpeg',quality:68});if(image.length>10*1024*1024)return res.status(413).json({error:'This website capture is too large to store in the current database. Upload a compressed screenshot under 10 MB.'});const thumbnailUrl='data:image/jpeg;base64,'+thumbnail.toString('base64');const fullPageUrl='data:image/jpeg;base64,'+image.toString('base64');const project=await Item.findOneAndUpdate({_id:req.params.id,type:'projects'},{$set:{image:thumbnailUrl,'data.fullPageScreenshot':fullPageUrl,'data.url':target.href}},{new:true});if(!project)return res.status(404).json({error:'Project not found.'});return res.json({message:'Full-page screenshot generated.',project:{_id:project._id,image:project.image,data:{url:target.href}}});}finally{await browser.close();}}catch(error){console.error('Screenshot generation failed:',error.message);return res.status(503).json({error:error.code==='ERR_MODULE_NOT_FOUND'?'Screenshot generation requires Playwright and its Chromium browser on the server. Upload a screenshot manually or install Playwright in the deployment.':'Could not capture this website. It may block browser capture or take too long; upload a screenshot manually.'});}});
app.post('/api/admin/:type',auth,requireDatabase,async(req,res)=>{if(!['services','projects','testimonials','packages','faqs'].includes(req.params.type))return res.status(404).json({error:'Unknown collection.'});const {title,description,image,price,adminPricePkr,featured,status,data}=req.body;if(!title?.trim())return res.status(400).json({error:'A title is required.'});if(adminPricePkr!==undefined&&(!Number.isFinite(Number(adminPricePkr))||Number(adminPricePkr)<0))return res.status(400).json({error:'Admin price must be a valid non-negative PKR amount.'});try{const item=await Item.create({type:req.params.type,title:title.trim(),description,image,price,adminPricePkr,featured,status,data});res.status(201).json(item);}catch{res.status(400).json({error:'Could not create this record.'});}});
app.put('/api/admin/:type/:id',auth,requireDatabase,async(req,res)=>{try{if(req.params.type==='inquiries'){const row=await Inquiry.findByIdAndUpdate(req.params.id,{status:req.body.status},{new:true,runValidators:true});return row?res.json(row):res.status(404).json({error:'Inquiry not found.'});}if(!['services','projects','testimonials','packages','faqs'].includes(req.params.type))return res.status(404).json({error:'Unknown collection.'});if(req.body.adminPricePkr!==undefined&&(!Number.isFinite(Number(req.body.adminPricePkr))||Number(req.body.adminPricePkr)<0))return res.status(400).json({error:'Admin price must be a valid non-negative PKR amount.'});const changes={};for(const key of ['title','description','image','price','adminPricePkr','featured','status','data'])if(req.body[key]!==undefined)changes[key]=req.body[key];const row=await Item.findOneAndUpdate({_id:req.params.id,type:req.params.type},changes,{new:true,runValidators:true});return row?res.json(row):res.status(404).json({error:'Record not found.'});}catch{res.status(400).json({error:'Could not update this record.'});}});
app.delete('/api/admin/:type/:id',auth,requireDatabase,async(req,res)=>{if(!['services','projects','testimonials','packages','faqs'].includes(req.params.type))return res.status(404).json({error:'Unknown collection.'});try{const row=await Item.findOneAndDelete({_id:req.params.id,type:req.params.type});res.status(row?200:404).json(row?{message:'Record deleted.'}:{error:'Record not found.'});}catch{res.status(400).json({error:'Could not delete this record.'});}});
app.put('/api/admin/content',auth,requireDatabase,async(req,res)=>{if(!req.body||typeof req.body!=='object'||Array.isArray(req.body))return res.status(400).json({error:'Expected a content object.'});try{await Promise.all(Object.entries(req.body).map(([key,value])=>Content.updateOne({key},{$set:{value}},{upsert:true})));res.json({message:'Website content saved.'});}catch{res.status(500).json({error:'Could not save website content.'});}});
app.use((err,_req,res,_next)=>{console.error(err);res.status(500).json({error:'Something went wrong.'});});
const serverDir=path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.resolve(serverDir,'../frontend/dist')));
app.get('*',(req,res,next)=>{if(req.path.startsWith('/api/'))return next();res.sendFile(path.resolve(serverDir,'../frontend/dist/index.html'),error=>{if(error)next();});});
export default app;

if (!process.env.VERCEL) {
  const port=process.env.PORT||5000;
  if(!process.env.MONGODB_URI)console.warn('MONGODB_URI is not configured.');
  if(!process.env.JWT_SECRET)console.warn('JWT_SECRET is not configured.');
  connectDatabase().then(()=>console.log('MongoDB connected; default content ready.')).catch(error=>console.error('MongoDB connection failed:',error.message));
  app.listen(port,()=>console.log(`PRIME WEB API listening on ${port}`));
}
