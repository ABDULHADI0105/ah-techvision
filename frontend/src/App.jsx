import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Landing from './components/Landing.jsx';
import ProjectPage from './components/ProjectPage.jsx';
import Admin from './admin/Admin.jsx';
import AuthPage, { AccountPage } from './auth/AuthPage.jsx';

function ScrollToHash(){
  const {hash,pathname}=useLocation();
  useEffect(()=>{
    if(!hash)return;
    const frame=requestAnimationFrame(()=>{
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({behavior:'smooth',block:'start'});
    });
    return()=>cancelAnimationFrame(frame);
  },[hash,pathname]);
  return null;
}

export default function App(){return <><ScrollToHash/><Routes><Route path="/" element={<Landing/>}/><Route path="/work/:slug" element={<ProjectPage/>}/><Route path="/login" element={<AuthPage/>}/><Route path="/register" element={<AuthPage/>}/><Route path="/account" element={<AccountPage/>}/><Route path="/admin/login" element={<Navigate to="/login" replace/>}/><Route path="/admin" element={<Admin/>}/><Route path="*" element={<Landing/>}/></Routes></>;}
