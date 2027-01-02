"use client";
import { useEffect,useState } from "react";
type Notification={notification_id:number;doubt_id:number;message:string;is_read:number;created_at:string};
export default function NotificationPanel(){
 const [items,setItems]=useState<Notification[]>([]),[error,setError]=useState("");
 useEffect(()=>{fetch("/api/notifications").then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.message||"Unable to load notifications.");setItems(d);}).catch(e=>setError(e.message));},[]);
 async function markRead(item:Notification){try{const r=await fetch(`/api/notifications/${item.notification_id}/read`,{method:"PUT"});if(!r.ok)throw new Error("Could not update notification.");setItems(old=>old.map(n=>n.notification_id===item.notification_id?{...n,is_read:1}:n));}catch(e){setError(e instanceof Error?e.message:"Update failed.");}}
 return <section className="notification-panel"><div className="results-line"><h2>Notifications</h2><span>{items.filter(n=>!n.is_read).length} unread</span></div>{error&&<p className="form-message">{error}</p>}{items.length===0?<p className="muted">You have no notifications yet.</p>:items.map(n=><article className={`notification-item ${n.is_read?"read":""}`} key={n.notification_id}><p>{n.message}</p><small>{new Date(n.created_at).toLocaleString()}</small><div className="action-row"><a className="soft-button" href="/questions">View questions</a>{!n.is_read&&<button className="soft-button" onClick={()=>markRead(n)}>Mark as read</button>}</div></article>)}</section>;
}
