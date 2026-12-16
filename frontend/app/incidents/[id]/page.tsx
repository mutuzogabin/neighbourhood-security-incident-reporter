"use client";
import { useEffect,useState,FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { apiFetch } from "../../../lib/api";
import { supabase } from "../../../lib/supabase";
type Incident={id:number;type:string;location:string;incident_time:string;description:string;status:string};
export default function DetailPage(){const params=useParams<{id:string}>();const [item,setItem]=useState<Incident|null>(null);const [error,setError]=useState("");const [role,setRole]=useState("");const [message,setMessage]=useState("");
useEffect(()=>{apiFetch(`/incidents/${params.id}/`).then(setItem).catch(e=>setError(e.message));supabase.auth.getUser().then(({data})=>setRole(data.user?.app_metadata?.role||""))},[params.id]);
async function update(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);try{const updated=await apiFetch(`/incidents/${params.id}/status/`,{method:"PATCH",body:JSON.stringify({status:f.get("status")})});setItem(updated);setMessage("Status updated.")}catch(e){setMessage(e instanceof Error?e.message:"Update failed.")}}
if(error)return <main className="shell section"><div className="notice">{error}</div><Link href="/">← Back</Link></main>;if(!item)return <main className="shell section">Loading incident…</main>;
return <main className="shell section"><p><Link href="/">← All reports</Link></p><article className="panel"><div className="incidenttop"><span className="pill">{item.type}</span><span className={`pill ${item.status}`}>{item.status}</span></div><h1 style={{fontFamily:"Manrope",fontSize:32}}>{item.location}</h1><p className="muted">Event date: {new Date(item.incident_time).toLocaleString()}</p><p>{item.description||"No additional details were provided."}</p>{role==="leader"&&<form className="formgrid" onSubmit={update}><hr style={{border:0,borderTop:"1px solid #e4eae7",width:"100%"}}/><strong>Leader controls</strong><select className="input" name="status" defaultValue={item.status}>{["pending","investigating","resolved","dismissed"].map(s=><option key={s}>{s}</option>)}</select><button className="button">Update status</button></form>}{message&&<div className="notice">{message}</div>}</article></main>}
