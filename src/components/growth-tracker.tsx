"use client";
import { useEffect } from "react";
import { ATTRIBUTION_KEY, SESSION_KEY, UUID, captureAttribution, decorateMixlabLink, type Attribution } from "../lib/growth-attribution";

const endpoint = process.env.NEXT_PUBLIC_MIXLAB_GROWTH_ENDPOINT || "https://mixlab.co.kr/api/growth/events";
let context:Attribution|null=null;
export function trackWebsite(name:string) {
 if(process.env.NEXT_PUBLIC_GROWTH_TRACKING_ENABLED!=="true")return;
 if(!context||navigator.doNotTrack==="1")return;
 try {if(localStorage.getItem("mixlab_growth_opt_out")==="1")return;}catch{}
 const section=location.hash.slice(1);
 const pageKind=["business","about","contact"].includes(section)?section:"landing";
 // No cookies, account data, messages, form values, or full URLs cross domains.
 void fetch(endpoint,{method:"POST",credentials:"omit",headers:{"content-type":"application/json"},keepalive:true,
  body:JSON.stringify({id:crypto.randomUUID(),name,surface:"website",...context,pageKind})
 }).catch(()=>{});
}
export default function GrowthTracker(){
 useEffect(()=>{
  if(process.env.NEXT_PUBLIC_GROWTH_TRACKING_ENABLED!=="true")return;
  if(navigator.doNotTrack==="1")return;
  try{
   if(localStorage.getItem("mixlab_growth_opt_out")==="1")return;
   const previous=JSON.parse(localStorage.getItem(ATTRIBUTION_KEY)||"null");
   context=captureAttribution(new URL(location.href),previous,new Date(),document.referrer);
   const session=sessionStorage.getItem(SESSION_KEY);
   if(session&&UUID.test(session))context.sessionId=session;else sessionStorage.setItem(SESSION_KEY,context.sessionId);
   localStorage.setItem(ATTRIBUTION_KEY,JSON.stringify(context));
  }catch{context=captureAttribution(new URL(location.href),null);}
  const sessionKey=`ml_growth_page:${location.pathname}:${context.sessionId}`;
  try{if(!sessionStorage.getItem(sessionKey)){trackWebsite("page_view");sessionStorage.setItem(sessionKey,"1");}}catch{trackWebsite("page_view");}
  function click(event:MouseEvent){
   const target=event.target instanceof Element?event.target.closest("a"):null;
   if(!(target instanceof HTMLAnchorElement)||!context)return;
   const decorated=decorateMixlabLink(target.href,context,location.origin);
   if(decorated!==target.href){target.href=decorated;trackWebsite("mixlab_clicked");}
   else if(["/api/downloads/mixlab","/api/downloads/enterprise"].includes(new URL(target.href).pathname))trackWebsite("brochure_requested");
  }
  document.addEventListener("click",click,true);
  return ()=>document.removeEventListener("click",click,true);
 },[]);
 return null;
}
