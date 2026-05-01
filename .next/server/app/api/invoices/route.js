(()=>{var a={};a.id=766,a.ids=[766],a.modules={261:a=>{"use strict";a.exports=require("next/dist/shared/lib/router/utils/app-paths")},3295:a=>{"use strict";a.exports=require("next/dist/server/app-render/after-task-async-storage.external.js")},3421:(a,b,c)=>{"use strict";Object.defineProperty(b,"I",{enumerable:!0,get:function(){return g}});let d=c(71237),e=c(55088),f=c(17679);async function g(a,b,c,g){if((0,d.isNodeNextResponse)(b)){var h;b.statusCode=c.status,b.statusMessage=c.statusText;let d=["set-cookie","www-authenticate","proxy-authenticate","vary"];null==(h=c.headers)||h.forEach((a,c)=>{if("x-middleware-set-cookie"!==c.toLowerCase())if("set-cookie"===c.toLowerCase())for(let d of(0,f.splitCookiesString)(a))b.appendHeader(c,d);else{let e=void 0!==b.getHeader(c);(d.includes(c.toLowerCase())||!e)&&b.appendHeader(c,a)}});let{originalResponse:i}=b;c.body&&"HEAD"!==a.method?await (0,e.pipeToNodeResponse)(c.body,i,g):i.end()}}},3440:(a,b,c)=>{"use strict";c.d(b,{Jj:()=>d,_m:()=>e,uk:()=>f});let d={invoices:{create:"invoice.create",read:"invoice.read",update:"invoice.update",delete:"invoice.delete",print:"invoice.print",reclaim:"invoice.reclaim"},items:{create:"items.create",read:"items.read",update:"items.update",delete:"items.delete",sync:"items.sync"},categories:{create:"categories.create",read:"categories.read",update:"categories.update",delete:"categories.delete"},cash:{open:"cash.session.open",close:"cash.session.close",create:"cash.transaction.create",read:"cash.transaction.read"},reports:{daily:"reports.daily",periodic:"reports.periodic",state:"reports.state",digital:"reports.digital",duplicates:"reports.duplicates"},scheduler:{read:"scheduler.read",create:"scheduler.create",update:"scheduler.update",delete:"scheduler.delete",execute:"scheduler.execute"},users:{create:"users.create",read:"users.read",update:"users.update",delete:"users.delete",roles:"users.roles.manage"},system:{logs:"system.logs",audit:"system.audit",settings:"system.settings",backup:"system.backup"}};function e(a,b){if(!a?.length)return!1;let c=new Set(a);return(Array.isArray(b)?b:[b]).every(a=>c.has(a))}function f(a,b){if(!a?.length)return!1;let c=new Set(a);return b.some(a=>c.has(a))}},10846:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},19121:a=>{"use strict";a.exports=require("next/dist/server/app-render/action-async-storage.external.js")},29294:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-async-storage.external.js")},44870:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},46940:(a,b,c)=>{"use strict";c.d(b,{CI:()=>m,Jv:()=>l,Y9:()=>k,j2:()=>j});var d=c(7028),e=c(47921),f=c(99306),g=c(23168),h=c(87447),i=c(96798);let{auth:j,handlers:k,signIn:l,signOut:m}=(0,e.Ay)({adapter:(0,g.y)(i.z),session:{strategy:"database",maxAge:28800},secret:h._.AUTH_SECRET,trustHost:"true"===h._.AUTH_TRUST_HOST,pages:{signIn:"/login"},providers:[(0,f.A)({name:"Credentials",credentials:{username:{label:"Username",type:"text"},password:{label:"Password",type:"password"}},async authorize(a){let b="string"==typeof a?.username?a.username.trim():"",c="string"==typeof a?.password?a.password:"";if(!b||!c)return null;let e=await i.z.user.findFirst({where:{OR:[{username:b},{email:b}]},include:{userRoles:{include:{role:{include:{rolePermissions:{include:{permission:!0}}}}}}}});if(!e?.passwordHash||!e.isActive||!await d.Ay.compare(c,e.passwordHash))return null;await i.z.user.update({where:{id:e.id},data:{lastLoginAt:new Date}});let f=e.userRoles.map(({role:a})=>a.name),g=e.userRoles.flatMap(({role:a})=>a.rolePermissions.map(({permission:a})=>a.name));return{id:e.id,name:[e.firstName,e.lastName].filter(Boolean).join(" ").trim()||e.username,email:e.email,username:e.username,isAdmin:e.isAdmin,roles:f,permissions:[...new Set(g)]}}})],callbacks:{async session({session:a,user:b}){if(!a.user)return a;let c=await i.z.user.findUnique({where:{id:b.id},include:{userRoles:{include:{role:{include:{rolePermissions:{include:{permission:!0}}}}}}}});return c&&(a.user.id=c.id,a.user.username=c.username,a.user.isAdmin=c.isAdmin,a.user.roles=c.userRoles.map(({role:a})=>a.name),a.user.permissions=[...new Set(c.userRoles.flatMap(({role:a})=>a.rolePermissions.map(({permission:a})=>a.name)))],a.user.name=[c.firstName,c.lastName].filter(Boolean).join(" ").trim()||c.username,a.user.email=c.email),a}}})},49421:(a,b,c)=>{"use strict";c.r(b),c.d(b,{handler:()=>H,patchFetch:()=>G,routeModule:()=>C,serverHooks:()=>F,workAsyncStorage:()=>D,workUnitAsyncStorage:()=>E});var d={};c.r(d),c.d(d,{POST:()=>B});var e=c(95736),f=c(9117),g=c(4044),h=c(39326),i=c(32324),j=c(261),k=c(54290),l=c(85328),m=c(38928),n=c(46595),o=c(3421),p=c(17679),q=c(41681),r=c(63446),s=c(86439),t=c(51356),u=c(96330),v=c(10641),w=c(46940),x=c(98117),y=c(86752),z=c(3440),A=c(96798);async function B(a){let b=await (0,w.j2)();if(!b?.user)return v.NextResponse.json({success:!1,error:"Authentication required."},{status:401});if(!b.user.isAdmin&&!(0,z._m)(b.user.permissions,z.Jj.invoices.create))return v.NextResponse.json({success:!1,error:"Missing invoice.create permission."},{status:403});let c=await a.json(),d=c.items?.filter(a=>a.quantity>0)??[];if(!d.length)return v.NextResponse.json({success:!1,error:"No items provided."},{status:400});let e=await A.z.item.findMany({where:{id:{in:d.map(a=>a.itemId)}}}),f=d.map(a=>{let b=e.find(b=>b.id===a.itemId);if(!b)return null;let c=Number(a.quantity),d=Number(b.price);return{item:b,quantity:c,unitPrice:d,lineTotal:c*d}}).filter(a=>!!a);if(!f.length)return v.NextResponse.json({success:!1,error:"Selected items were not found."},{status:400});let g=f.reduce((a,b)=>a+b.lineTotal,0),h=f.reduce((a,b)=>{var c;return a+b.lineTotal*("E"===(c=b.item.taxGroup)?.17:.05*("M"===c))},0),i=c.invoiceNumber?.trim()||`INV-${Date.now()}`,j=c.paymentMethod??u.PaymentMethod.CASH,k=await A.z.invoice.create({data:{uniqueInvoiceNumber:i,paymentMethod:j,totalAmount:g,taxAmount:h,customerName:c.customer?.name?.trim()||null,customerAddress:c.customer?.address?.trim()||null,customerTaxId:c.customer?.taxId?.trim()||null,customerPostalCode:c.customer?.postalCode?.trim()||null,customerCity:c.customer?.city?.trim()||null,paymentStatus:j===u.PaymentMethod.CASH?"PAID":"UNPAID",createdById:b.user.id,updatedById:b.user.id,items:{create:f.map(a=>({itemId:a.item.id,itemCode:a.item.itemCode,itemName:a.item.itemName,quantity:a.quantity,unitOfMeasure:a.item.unitOfMeasure,unitPrice:a.unitPrice,taxGroup:a.item.taxGroup,discountPercentage:0,totalAmount:a.lineTotal}))}},include:{items:!0}}),l=await (0,x.Y)();l&&j===u.PaymentMethod.CASH&&await (0,x.x)({sessionId:l.id,transactionType:u.CashTransactionType.SALE,amount:g,description:`Sale ${k.uniqueInvoiceNumber}`,referenceNumber:k.uniqueInvoiceNumber,invoiceId:k.id,performedById:b.user.id});let m=null;if(c.printImmediately&&(b.user.isAdmin||(0,z._m)(b.user.permissions,z.Jj.invoices.print))){let a=await (0,y.ZT)({operation:"print_invoice",endpoint:"StampatiFiskalniRacun",xml:(0,y.II)({invoiceNumber:k.uniqueInvoiceNumber,paymentMethod:k.paymentMethod,customer:{name:k.customerName,address:k.customerAddress,taxId:k.customerTaxId,postalCode:k.customerPostalCode,city:k.customerCity},items:k.items.map(a=>({itemCode:a.itemCode,itemName:a.itemName,quantity:Number(a.quantity),unitOfMeasure:a.unitOfMeasure,unitPrice:Number(a.unitPrice),taxGroup:a.taxGroup,discountPercentage:Number(a.discountPercentage)}))}),triggeredById:b.user.id});m=(0,y.O3)(a.body),await A.z.invoice.update({where:{id:k.id},data:{status:a.success?"PRINTED":"FAILED",fiscalInvoiceNumber:m,fiscalResponse:a,printedAt:a.success?new Date:null,printedById:a.success?b.user.id:null}})}return v.NextResponse.json({success:!0,invoiceId:k.id,invoiceNumber:k.uniqueInvoiceNumber,fiscalInvoiceNumber:m})}let C=new e.AppRouteRouteModule({definition:{kind:f.RouteKind.APP_ROUTE,page:"/api/invoices/route",pathname:"/api/invoices",filename:"route",bundlePath:"app/api/invoices/route"},distDir:".next",relativeProjectDir:"",resolvedPagePath:"/home/khalid/Projects/kpos_next/src/app/api/invoices/route.ts",nextConfigOutput:"",userland:d}),{workAsyncStorage:D,workUnitAsyncStorage:E,serverHooks:F}=C;function G(){return(0,g.patchFetch)({workAsyncStorage:D,workUnitAsyncStorage:E})}async function H(a,b,c){var d;let e="/api/invoices/route";"/index"===e&&(e="/");let g=await C.prepare(a,b,{srcPage:e,multiZoneDraftMode:!1});if(!g)return b.statusCode=400,b.end("Bad Request"),null==c.waitUntil||c.waitUntil.call(c,Promise.resolve()),null;let{buildId:u,params:v,nextConfig:w,isDraftMode:x,prerenderManifest:y,routerServerContext:z,isOnDemandRevalidate:A,revalidateOnlyGenerated:B,resolvedPathname:D}=g,E=(0,j.normalizeAppPath)(e),F=!!(y.dynamicRoutes[E]||y.routes[D]);if(F&&!x){let a=!!y.routes[D],b=y.dynamicRoutes[E];if(b&&!1===b.fallback&&!a)throw new s.NoFallbackError}let G=null;!F||C.isDev||x||(G="/index"===(G=D)?"/":G);let H=!0===C.isDev||!F,I=F&&!H,J=a.method||"GET",K=(0,i.getTracer)(),L=K.getActiveScopeSpan(),M={params:v,prerenderManifest:y,renderOpts:{experimental:{cacheComponents:!!w.experimental.cacheComponents,authInterrupts:!!w.experimental.authInterrupts},supportsDynamicResponse:H,incrementalCache:(0,h.getRequestMeta)(a,"incrementalCache"),cacheLifeProfiles:null==(d=w.experimental)?void 0:d.cacheLife,isRevalidate:I,waitUntil:c.waitUntil,onClose:a=>{b.on("close",a)},onAfterTaskError:void 0,onInstrumentationRequestError:(b,c,d)=>C.onRequestError(a,b,d,z)},sharedContext:{buildId:u}},N=new k.NodeNextRequest(a),O=new k.NodeNextResponse(b),P=l.NextRequestAdapter.fromNodeNextRequest(N,(0,l.signalFromNodeResponse)(b));try{let d=async c=>C.handle(P,M).finally(()=>{if(!c)return;c.setAttributes({"http.status_code":b.statusCode,"next.rsc":!1});let d=K.getRootSpanAttributes();if(!d)return;if(d.get("next.span_type")!==m.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${d.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let e=d.get("next.route");if(e){let a=`${J} ${e}`;c.setAttributes({"next.route":e,"http.route":e,"next.span_name":a}),c.updateName(a)}else c.updateName(`${J} ${a.url}`)}),g=async g=>{var i,j;let k=async({previousCacheEntry:f})=>{try{if(!(0,h.getRequestMeta)(a,"minimalMode")&&A&&B&&!f)return b.statusCode=404,b.setHeader("x-nextjs-cache","REVALIDATED"),b.end("This page could not be found"),null;let e=await d(g);a.fetchMetrics=M.renderOpts.fetchMetrics;let i=M.renderOpts.pendingWaitUntil;i&&c.waitUntil&&(c.waitUntil(i),i=void 0);let j=M.renderOpts.collectedTags;if(!F)return await (0,o.I)(N,O,e,M.renderOpts.pendingWaitUntil),null;{let a=await e.blob(),b=(0,p.toNodeOutgoingHttpHeaders)(e.headers);j&&(b[r.NEXT_CACHE_TAGS_HEADER]=j),!b["content-type"]&&a.type&&(b["content-type"]=a.type);let c=void 0!==M.renderOpts.collectedRevalidate&&!(M.renderOpts.collectedRevalidate>=r.INFINITE_CACHE)&&M.renderOpts.collectedRevalidate,d=void 0===M.renderOpts.collectedExpire||M.renderOpts.collectedExpire>=r.INFINITE_CACHE?void 0:M.renderOpts.collectedExpire;return{value:{kind:t.CachedRouteKind.APP_ROUTE,status:e.status,body:Buffer.from(await a.arrayBuffer()),headers:b},cacheControl:{revalidate:c,expire:d}}}}catch(b){throw(null==f?void 0:f.isStale)&&await C.onRequestError(a,b,{routerKind:"App Router",routePath:e,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:I,isOnDemandRevalidate:A})},z),b}},l=await C.handleResponse({req:a,nextConfig:w,cacheKey:G,routeKind:f.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:y,isRoutePPREnabled:!1,isOnDemandRevalidate:A,revalidateOnlyGenerated:B,responseGenerator:k,waitUntil:c.waitUntil});if(!F)return null;if((null==l||null==(i=l.value)?void 0:i.kind)!==t.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==l||null==(j=l.value)?void 0:j.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});(0,h.getRequestMeta)(a,"minimalMode")||b.setHeader("x-nextjs-cache",A?"REVALIDATED":l.isMiss?"MISS":l.isStale?"STALE":"HIT"),x&&b.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let m=(0,p.fromNodeOutgoingHttpHeaders)(l.value.headers);return(0,h.getRequestMeta)(a,"minimalMode")&&F||m.delete(r.NEXT_CACHE_TAGS_HEADER),!l.cacheControl||b.getHeader("Cache-Control")||m.get("Cache-Control")||m.set("Cache-Control",(0,q.getCacheControlHeader)(l.cacheControl)),await (0,o.I)(N,O,new Response(l.value.body,{headers:m,status:l.value.status||200})),null};L?await g(L):await K.withPropagatedContext(a.headers,()=>K.trace(m.BaseServerSpan.handleRequest,{spanName:`${J} ${a.url}`,kind:i.SpanKind.SERVER,attributes:{"http.method":J,"http.target":a.url}},g))}catch(b){if(b instanceof s.NoFallbackError||await C.onRequestError(a,b,{routerKind:"App Router",routePath:E,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:I,isOnDemandRevalidate:A})}),F)throw b;return await (0,o.I)(N,O,new Response(null,{status:500})),null}}},55511:a=>{"use strict";a.exports=require("crypto")},63033:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-unit-async-storage.external.js")},78335:()=>{},86439:a=>{"use strict";a.exports=require("next/dist/shared/lib/no-fallback-error.external")},86752:(a,b,c)=>{"use strict";c.d(b,{II:()=>j,O3:()=>i,U1:()=>n,WC:()=>l,ZT:()=>o,hQ:()=>m,zh:()=>k});var d=c(87447),e=c(96798);let f={CASH:"Gotovina",CARD:"Kartica",CHECK:"Cek",TRANSFER:"Virman"};function g(){return`${Date.now()}`}function h(a){return a.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;")}function i(a){let b=a.match(/<Naziv>BrojFiskalnogRacuna<\/Naziv>\s*<Vrijednost>(.*?)<\/Vrijednost>/);return b?.[1]??null}function j(a){let b=a.items.map(a=>`<RacunStavka>
<artikal>
<Sifra>${h(a.itemCode)}</Sifra>
<Naziv>${h(a.itemName)}</Naziv>
<JM>${h(a.unitOfMeasure??"kom")}</JM>
<Cijena>${a.unitPrice.toFixed(2)}</Cijena>
<Stopa>${h(a.taxGroup??"E")}</Stopa>
</artikal>
<Kolicina>${a.quantity}</Kolicina>
<Rabat>${(a.discountPercentage??0).toFixed(2)}</Rabat>
</RacunStavka>`).join("\n"),c=a.items.reduce((a,b)=>a+b.quantity*b.unitPrice*(1-(b.discountPercentage??0)/100),0),d=!!a.customer?.name?.trim(),e=f[a.paymentMethod],g=d?`<Datum>0001-01-01T00:00:00</Datum>
<Kupac>
<Naziv>${h(a.customer?.name?.trim()??"Customer")}</Naziv>${a.customer?.taxId?`
<IDbroj>${h(a.customer.taxId)}</IDbroj>`:""}${a.customer?.address?`
<Adresa>${h(a.customer.address)}</Adresa>`:""}${a.customer?.postalCode?`
<PostanskiBroj>${h(a.customer.postalCode)}</PostanskiBroj>`:""}${a.customer?.city?`
<Grad>${h(a.customer.city)}</Grad>`:""}
</Kupac>`:"";return`<?xml version="1.0" encoding="utf-8"?>
<RacunZahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
<BrojZahtjeva>${h(a.invoiceNumber)}</BrojZahtjeva>
<VrstaZahtjeva>0</VrstaZahtjeva>
<NoviObjekat>
${g}
<StavkeRacuna>
${b}
</StavkeRacuna>
<VrstePlacanja>
<VrstaPlacanja>
<Oznaka>${e}</Oznaka>
<Iznos>${c.toFixed(2)}</Iznos>
</VrstaPlacanja>
</VrstePlacanja>
</NoviObjekat>
</RacunZahtjev>`}function k(a,b){if("daily"===a)return`<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${g()}</BrojZahtjeva>
  <VrstaZahtjeva>4</VrstaZahtjeva>
</Zahtjev>`;if("state"===a)return`<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${g()}</BrojZahtjeva>
  <VrstaZahtjeva>3</VrstaZahtjeva>
</Zahtjev>`;if("periodic"===a){let a=new Date(b?.startDate?b.startDate:Date.now()-6048e5),c=new Date(b?.endDate?b.endDate:Date.now()-864e5),d=`${a.getMonth()+1}.${a.getDate()}.${a.getFullYear()} 6:00:00`,e=`${c.getMonth()+1}.${c.getDate()}.${c.getFullYear()} 22:00:00`;return`<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${g()}</BrojZahtjeva>
  <VrstaZahtjeva>5</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>odDatuma</Naziv>
      <Vrijednost>${d}</Vrijednost>
    </Parametar>
    <Parametar>
      <Naziv>doDatuma</Naziv>
      <Vrijednost>${e}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`}return"display"===a?`<Zahtjev>
  <BrojZahtjeva>${g()}</BrojZahtjeva>
  <VrstaZahtjeva>10</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>Linija1</Naziv>
      <Vrijednost>${h(b?.line1??"")}</Vrijednost>
    </Parametar>
    <Parametar>
      <Naziv>Linija2</Naziv>
      <Vrijednost>${h(b?.line2??"")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`:`<Zahtjev>
  <BrojZahtjeva>${g()}</BrojZahtjeva>
  <VrstaZahtjeva>6</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>Text</Naziv>
      <Vrijednost>${h(b?.text??"")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`}function l(a,b){let c=g();return"fiscal_receipt"===a?`<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${c}</BrojZahtjeva>
  <VrstaZahtjeva>3</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>BrojRacuna</Naziv>
      <Vrijednost>${h(b??"")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`:"reclaimed_receipt"===a?`<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${c}</BrojZahtjeva>
  <VrstaZahtjeva>4</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>BrojRacuna</Naziv>
      <Vrijednost>${h(b??"")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`:"daily_report"===a?`<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${c}</BrojZahtjeva>
  <VrstaZahtjeva>8</VrstaZahtjeva>
  <Parametri>
    <Parametar>
      <Naziv>BrojDnevnogIzvjestaja</Naziv>
      <Vrijednost>${h(b??"")}</Vrijednost>
    </Parametar>
  </Parametri>
</Zahtjev>`:"periodic_report"===a?`<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${c}</BrojZahtjeva>
  <VrstaZahtjeva>10</VrstaZahtjeva>
  <Parametri />
</Zahtjev>`:`<?xml version="1.0" encoding="utf-8"?>
<Zahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <BrojZahtjeva>${c}</BrojZahtjeva>
  <VrstaZahtjeva>6</VrstaZahtjeva>
  <Parametri />
</Zahtjev>`}function m(a,b,c){return`<?xml version="1.0" encoding="utf-8"?>
<RacunZahtjev xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema">
<BrojZahtjeva>${g()}</BrojZahtjeva>
<VrstaZahtjeva>${"cash_in"===a?"7":"8"}</VrstaZahtjeva>
<NoviObjekat>
<Oznaka>${f[c]}</Oznaka>
<Iznos>${b.toFixed(2)}</Iznos>
</NoviObjekat>
</RacunZahtjev>`}async function n(){let a=await fetch(`${d._.FISCAL_BRIDGE_BASE_URL}/health`,{headers:{"x-bridge-token":d._.FISCAL_BRIDGE_TOKEN},cache:"no-store"});if(!a.ok)throw Error(`Bridge health request failed with status ${a.status}`);return a.json()}async function o(a){let b=await e.z.fiscalJob.create({data:{operation:a.operation,status:"PENDING",requestPayload:{endpoint:a.endpoint,xml:a.xml},triggeredById:a.triggeredById}});try{let c=await fetch(`${d._.FISCAL_BRIDGE_BASE_URL}/execute`,{method:"POST",headers:{"content-type":"application/json","x-bridge-token":d._.FISCAL_BRIDGE_TOKEN},body:JSON.stringify({operation:a.operation,endpoint:a.endpoint,xml:a.xml,timeoutMs:d._.FISCAL_DEFAULT_TIMEOUT_MS})}),f=await c.json();return await e.z.fiscalJob.update({where:{id:b.id},data:{status:f.success?"SUCCESS":"FAILED",responsePayload:f,errorMessage:f.success?null:f.body}}),f}catch(a){throw await e.z.fiscalJob.update({where:{id:b.id},data:{status:"FAILED",errorMessage:a instanceof Error?a.message:"Unknown bridge error"}}),a}}},87447:(a,b,c)=>{"use strict";c.d(b,{_:()=>e});var d=c(38629);let e=d.Ikc({NODE_ENV:d.k5n(["development","test","production"]).default("development"),PORT:d.YjP().default("3000"),APP_URL:d.YjP().url(),DATABASE_URL:d.YjP().min(1),AUTH_SECRET:d.YjP().min(16),AUTH_TRUST_HOST:d.YjP().optional(),DEFAULT_ADMIN_USERNAME:d.YjP().default("admin"),DEFAULT_ADMIN_EMAIL:d.YjP().email(),DEFAULT_ADMIN_PASSWORD:d.YjP().min(8),FISCAL_BRIDGE_BASE_URL:d.YjP().url(),FISCAL_BRIDGE_TOKEN:d.YjP().min(8),FISCAL_DEFAULT_TIMEOUT_MS:d.auy.number().default(3e4)}).parse({NODE_ENV:"production",PORT:process.env.PORT,APP_URL:process.env.APP_URL,DATABASE_URL:process.env.DATABASE_URL,AUTH_SECRET:process.env.AUTH_SECRET,AUTH_TRUST_HOST:process.env.AUTH_TRUST_HOST,DEFAULT_ADMIN_USERNAME:process.env.DEFAULT_ADMIN_USERNAME,DEFAULT_ADMIN_EMAIL:process.env.DEFAULT_ADMIN_EMAIL,DEFAULT_ADMIN_PASSWORD:process.env.DEFAULT_ADMIN_PASSWORD,FISCAL_BRIDGE_BASE_URL:process.env.FISCAL_BRIDGE_BASE_URL,FISCAL_BRIDGE_TOKEN:process.env.FISCAL_BRIDGE_TOKEN,FISCAL_DEFAULT_TIMEOUT_MS:process.env.FISCAL_DEFAULT_TIMEOUT_MS})},95736:(a,b,c)=>{"use strict";a.exports=c(44870)},96330:a=>{"use strict";a.exports=require("@prisma/client")},96487:()=>{},96798:(a,b,c)=>{"use strict";c.d(b,{z:()=>e});var d=c(96330);let e=globalThis.prisma??new d.PrismaClient({log:["error"]})},98117:(a,b,c)=>{"use strict";c.d(b,{Y:()=>h,x:()=>g});var d=c(96330),e=c(96798);async function f(a){let b=(await e.z.cashTransaction.findMany({where:{sessionId:a},select:{transactionType:!0,amount:!0}})).reduce((a,b)=>{let c=Number(b.amount);return b.transactionType===d.CashTransactionType.SALE&&(a.cashSalesTotal+=c),b.transactionType===d.CashTransactionType.CASH_IN&&(a.cashInTotal+=c),b.transactionType===d.CashTransactionType.CASH_OUT&&(a.cashOutTotal+=c),a},{cashSalesTotal:0,cashInTotal:0,cashOutTotal:0}),c=await e.z.cashSession.findUnique({where:{id:a},select:{openingBalance:!0}});if(!c)return;let f=Number(c.openingBalance)+b.cashSalesTotal+b.cashInTotal-b.cashOutTotal;await e.z.cashSession.update({where:{id:a},data:{cashSalesTotal:b.cashSalesTotal,cashInTotal:b.cashInTotal,cashOutTotal:b.cashOutTotal,expectedBalance:f}})}async function g(a){let b=await e.z.cashTransaction.create({data:{sessionId:a.sessionId,transactionType:a.transactionType,amount:a.amount,description:a.description,referenceNumber:a.referenceNumber,invoiceId:a.invoiceId,notes:a.notes,performedById:a.performedById,fiscalResponse:a.fiscalResponse}});return await f(a.sessionId),b}async function h(){return e.z.cashSession.findFirst({where:{status:"OPEN"},orderBy:{openedAt:"desc"}})}}};var b=require("../../../webpack-runtime.js");b.C(a);var c=b.X(0,[570,130],()=>b(b.s=49421));module.exports=c})();