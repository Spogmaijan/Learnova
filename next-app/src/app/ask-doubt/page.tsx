"use client";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
type Subject = { subject_id: number; subject_name: string };
export default function AskDoubtPage() {
  const [subjects,setSubjects]=useState<Subject[]>([]);
  const [subjectId,setSubjectId]=useState("");
  const [newSubject,setNewSubject]=useState("");
  const [title,setTitle]=useState("");
  const [description,setDescription]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const [allowed,setAllowed]=useState<boolean|null>(null);
  async function loadSubjects(selected="") {
    const response=await fetch("/api/subjects",{cache:"no-store"});
    const data=await response.json();
    if(!response.ok) throw new Error(data.message||"Could not load subjects.");
    setSubjects(data);
    if(selected) setSubjectId(String(selected));
  }
  useEffect(()=>{ (async()=>{try{const r=await fetch("/api/auth/me");const d=await r.json();if(!r.ok||d.user?.role!=="student"){location.href=d.user?"/dashboard":"/login";return;}setAllowed(true);await loadSubjects();}catch(e){setMessage(e instanceof Error?e.message:"Unable to load page.");}})(); },[]);
  async function addSubject(){
    if(!newSubject.trim()){setMessage("Enter a subject name first.");return;}
    setBusy(true);setMessage("");
    try{const r=await fetch("/api/subjects",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({subject_name:newSubject.trim()})});const d=await r.json();if(!r.ok)throw new Error(d.message||"Could not add subject.");await loadSubjects(d.subject.subject_id);setNewSubject("");setMessage("Subject is ready to use.");}
    catch(e){setMessage(e instanceof Error?e.message:"Could not add subject.");}finally{setBusy(false);}
  }
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();setBusy(true);setMessage("");
    try{const r=await fetch("/api/doubts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title,description,subject_id:Number(subjectId)})});const d=await r.json();if(!r.ok)throw new Error(d.message||"Could not post question.");location.href="/questions";}
    catch(e){setMessage(e instanceof Error?e.message:"Could not post question.");}finally{setBusy(false);}
  }
  if(allowed!==true)return <main className="content-page"><p>{message||"Loading..."}</p></main>;
  return <main className="dashboard-page"><header className="navbar"><Link className="brand" href="/dashboard">Learnova.</Link><nav className="nav-actions"><Link href="/questions">Explore Questions</Link><Link href="/dashboard">Dashboard</Link></nav></header><section className="content-page narrow"><p className="eyebrow">SHARE WITH THE COMMUNITY</p><h1>Ask Your Doubt</h1><p className="page-lead">Explain what you are learning about. Students and teachers in your subject community can help.</p><form className="content-card" onSubmit={submit}><label htmlFor="qtitle">Question title</label><input id="qtitle" value={title} onChange={e=>setTitle(e.target.value)} maxLength={180} required placeholder="Write a clear title"/><label htmlFor="qsubject">Subject</label><select id="qsubject" value={subjectId} onChange={e=>setSubjectId(e.target.value)} required><option value="">Choose a subject</option>{subjects.map(s=><option key={s.subject_id} value={s.subject_id}>{s.subject_name}</option>)}</select><div className="add-subject"><p>Can't find your subject? Add it here.</p><div className="inline-fields"><input aria-label="New subject name" value={newSubject} onChange={e=>setNewSubject(e.target.value)} maxLength={100} placeholder="New subject name"/><button type="button" className="soft-button" disabled={busy} onClick={addSubject}>Add subject</button></div></div><label htmlFor="qdescription">Describe your question</label><textarea id="qdescription" value={description} onChange={e=>setDescription(e.target.value)} required rows={7} placeholder="Explain your doubt in detail..."/><button className="solid-button" disabled={busy}>{busy?"Please wait...":"Post my question"}</button>{message&&<p className="form-message" role="status">{message}</p>}</form></section></main>;
}
