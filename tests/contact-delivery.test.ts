import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NextRequest} from 'next/server';
import {POST} from '../app/api/contact/route';
import {whatsappUrl} from '../lib/contact';
import {hindi} from '../data/translations/site';
test('Formspree submission forwards validated fields and reports only acceptance',async()=>{
 const originalFetch=global.fetch;const originalId=process.env.FORMSPREE_FORM_ID;const originalWebhook=process.env.CONTACT_WEBHOOK_URL;
 const request=(extra: Record<string, string> = {})=>new NextRequest('http://localhost/api/contact',{method:'POST',headers:{origin:'http://localhost','Content-Type':'application/json'},body:JSON.stringify({name:'Test Visitor',phone:'+91 78781 49322',email:'visitor@example.com',service:'general',preferredDate:'2027-01-20',preferredTime:'10:30',address:'Pushkar',website:'',...extra})});
 try{
 process.env.FORMSPREE_FORM_ID='testform';delete process.env.CONTACT_WEBHOOK_URL;
 let captured:Record<string,string>|undefined;
 let deliveries=0;
 global.fetch=async(url,options)=>{deliveries++;assert.equal(String(url),'https://formspree.io/f/testform');captured=JSON.parse(String(options?.body));return Response.json({ok:true});};
 const accepted=await Promise.all([POST(request()),POST(request())]);
 assert.deepEqual(accepted.map(response=>response.status),[200,200]);
 assert.equal((await POST(request())).status,200);
 assert.equal(deliveries,1);
 assert.equal(captured?.service,'General consultation');
 assert.equal(captured?.email,'visitor@example.com');
 assert.equal(captured?.phone,'+917878149322');
 assert.equal(captured?.preferredDate,'2027-01-20');
 assert.equal(captured?.preferredTime,'10:30');
 assert.equal(captured?.address,'Pushkar');
 assert.equal(captured?.message,undefined);
 assert.equal((await POST(request({website:'bot'}))).status,400);
 assert.equal((await POST(request({phone:'7878149322'}))).status,400);
 assert.equal((await POST(request({preferredDate:'2027-02-31'}))).status,400);
 assert.equal((await POST(request({preferredTime:'25:30'}))).status,400);
 assert.equal(deliveries,1);
 global.fetch=async()=>Response.json({ok:false},{status:200});assert.equal((await POST(request({message:'Different request'}))).status,502);
 global.fetch=async()=>Response.json({error:'quota'},{status:429});assert.equal((await POST(request({message:'Different request'}))).status,502);
 global.fetch=async()=>new Response(null,{status:204});assert.equal((await POST(request({message:'Different request'}))).status,502);
 delete process.env.FORMSPREE_FORM_ID;assert.equal((await POST(request())).status,503);
 }finally{global.fetch=originalFetch;if(originalId===undefined)delete process.env.FORMSPREE_FORM_ID;else process.env.FORMSPREE_FORM_ID=originalId;if(originalWebhook===undefined)delete process.env.CONTACT_WEBHOOK_URL;else process.env.CONTACT_WEBHOOK_URL=originalWebhook;}
});
test('Hindi WhatsApp message preserves service and visitor message',()=>{const url=whatsappUrl('917878149322','गणेश पूजा','घर पर आयोजन','hi')!;const message=new URL(url).searchParams.get('text')!;assert.match(message,/नमस्ते गुरुजी/);assert.match(message,/गणेश पूजा/);assert.match(message,/घर पर आयोजन/);assert.equal(hindi['Home'],'मुख्य पृष्ठ');});
