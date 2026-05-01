exports.id=930,exports.ids=[930],exports.modules={5099:(a,b,c)=>{"use strict";c.d(b,{Af:()=>C,Ar:()=>z,FK:()=>y,K7:()=>r,LD:()=>t,Qu:()=>B,bi:()=>w,n7:()=>x,oG:()=>u,pA:()=>A,qY:()=>v,wE:()=>s,zZ:()=>q});var d=c(75879);c(68633);var e=c(7028),f=c(96330),g=c(16780),h=c(96798),i=c(3440),j=c(45552),k=c(98117),l=c(86752);function m(a,b){return String(a.get(b)??"").trim()}function n(a,b){return m(a,b)||null}function o(a,b,c=0){let d=Number(a.get(b));return Number.isFinite(d)?d:c}function p(){(0,g.revalidatePath)("/dashboard"),(0,g.revalidatePath)("/inventory"),(0,g.revalidatePath)("/invoices"),(0,g.revalidatePath)("/cash-register"),(0,g.revalidatePath)("/scheduler"),(0,g.revalidatePath)("/reports"),(0,g.revalidatePath)("/users")}async function q(a){await (0,j.P)(i.Jj.categories.create);let b=m(a,"name");if(!b)return;let c=await h.z.category.count();await h.z.category.create({data:{categoryNumber:c+1,name:b,description:n(a,"description"),color:m(a,"color")||"#1f8a70",icon:m(a,"icon")||"package",sortOrder:c+1,isActive:"on"===a.get("isActive")}}),p()}async function r(a){await (0,j.P)(i.Jj.categories.delete);let b=m(a,"categoryId");b&&(await h.z.category.delete({where:{id:b}}),p())}async function s(a){await (0,j.P)(i.Jj.items.create);let b=m(a,"itemName");if(!b)return;let c=m(a,"itemCode")||`SKU-${Date.now()}`;await h.z.item.create({data:{itemCode:c,itemName:b,price:o(a,"price"),unitOfMeasure:m(a,"unitOfMeasure")||"kom",taxGroup:m(a,"taxGroup")||"E",plu:m(a,"plu")?o(a,"plu"):null,stockQuantity:o(a,"stockQuantity",0),status:m(a,"status")||"ADDED",photoUrl:n(a,"photoUrl"),categoryId:n(a,"categoryId")}}),p()}async function t(a){await (0,j.P)(i.Jj.items.delete);let b=m(a,"itemId");b&&(await h.z.item.delete({where:{id:b}}),p())}async function u(a){let b=await (0,j.P)(i.Jj.cash.open);if(await (0,k.Y)())return;let c=o(a,"openingBalance"),d=`SES-${new Date().toISOString().replaceAll(/[-:TZ.]/g,"").slice(0,14)}`,e=await h.z.cashSession.create({data:{sessionNumber:d,openingBalance:c,expectedBalance:c,status:f.CashSessionStatus.OPEN,notes:n(a,"notes"),openedById:b.user.id}});await (0,k.x)({sessionId:e.id,transactionType:f.CashTransactionType.OPENING,amount:c,description:"Opening balance",performedById:b.user.id}),p()}async function v(a){let b=await (0,j.P)(i.Jj.cash.close),c=m(a,"sessionId"),d=o(a,"closingBalance");if(!c)return;let e=await h.z.cashSession.findUnique({where:{id:c}});if(!e)return;let g=d-Number(e.expectedBalance??0);await h.z.cashSession.update({where:{id:c},data:{status:f.CashSessionStatus.CLOSED,closedAt:new Date,closedById:b.user.id,closingBalance:d,difference:g,notes:n(a,"notes")??e.notes}}),await (0,k.x)({sessionId:c,transactionType:f.CashTransactionType.CLOSING,amount:d,description:"Closing balance",performedById:b.user.id}),p()}async function w(a){let b=await (0,j.P)(i.Jj.cash.create),c=await (0,k.Y)();if(!c)return;let d=m(a,"movement"),e=o(a,"amount"),g=m(a,"paymentMethod")||"CASH",h=m(a,"description")||("cash_in"===d?"Cash in":"Cash out"),n=(0,l.hQ)("cash_in"===d?"cash_in":"cash_out",e,g),q=await (0,l.ZT)({operation:d,endpoint:"cash_in"===d?"UnosNovca":"PovratNovca",xml:n,triggeredById:b.user.id});await (0,k.x)({sessionId:c.id,transactionType:"cash_in"===d?f.CashTransactionType.CASH_IN:f.CashTransactionType.CASH_OUT,amount:e,description:h,performedById:b.user.id,notes:q.success?"Fiscal printer acknowledged movement.":q.body,fiscalResponse:q}),p()}async function x(a){await (0,j.P)(i.Jj.scheduler.create);let b=m(a,"name");if(!b)return;let c=m(a,"scheduleDays").split(",").map(a=>a.trim()).filter(Boolean),d=m(a,"monthlyDates").split(",").map(a=>Number(a.trim())).filter(a=>Number.isFinite(a)&&a>0);await h.z.scheduledTask.create({data:{name:b,scheduleType:m(a,"scheduleType")||"DAILY",reportType:m(a,"reportType")||"DAILY",scheduleTime:m(a,"scheduleTime")||"09:00",scheduleDays:c,scheduledDate:m(a,"scheduledDate")?new Date(m(a,"scheduledDate")):null,monthlyDates:d,params:{startDate:n(a,"startDate"),endDate:n(a,"endDate")},enabled:"on"===a.get("enabled")}}),p()}async function y(a){await (0,j.P)(i.Jj.scheduler.update);let b=m(a,"taskId");if(!b)return;let c=await h.z.scheduledTask.findUnique({where:{id:b}});c&&(await h.z.scheduledTask.update({where:{id:b},data:{enabled:!c.enabled}}),p())}async function z(a){await (0,j.P)(i.Jj.scheduler.delete);let b=m(a,"taskId");b&&(await h.z.scheduledTask.delete({where:{id:b}}),p())}async function A(a){let b=await (0,j.P)(i.Jj.invoices.print),c=m(a,"invoiceId");if(!c)return;let d=await h.z.invoice.findUnique({where:{id:c},include:{items:!0}});if(!d||"PRINTED"===d.status)return;let e=await (0,l.ZT)({operation:"print_invoice",endpoint:"StampatiFiskalniRacun",xml:(0,l.II)({invoiceNumber:d.uniqueInvoiceNumber,paymentMethod:d.paymentMethod,customer:{name:d.customerName,address:d.customerAddress,taxId:d.customerTaxId,postalCode:d.customerPostalCode,city:d.customerCity},items:d.items.map(a=>({itemCode:a.itemCode,itemName:a.itemName,quantity:Number(a.quantity),unitOfMeasure:a.unitOfMeasure,unitPrice:Number(a.unitPrice),taxGroup:a.taxGroup,discountPercentage:Number(a.discountPercentage)}))}),triggeredById:b.user.id});await h.z.invoice.update({where:{id:d.id},data:{status:e.success?"PRINTED":"FAILED",fiscalInvoiceNumber:e.success?(0,l.O3)(e.body):d.fiscalInvoiceNumber,fiscalResponse:e,printedAt:e.success?new Date:d.printedAt,printedById:e.success?b.user.id:d.printedById,updatedById:b.user.id}}),p()}async function B(a){let b=await (0,j.O)(),c=m(a,"action"),d="",e="",g=i.Jj.reports.state;switch(c){case"daily-report":g=i.Jj.reports.daily,d="StampatiDnevniIzvjestaj",e=(0,l.zh)("daily");break;case"periodic-report":g=i.Jj.reports.periodic,d="StampatiPeriodicniIzvjestaj",e=(0,l.zh)("periodic",{startDate:m(a,"startDate"),endDate:m(a,"endDate")});break;case"state-report":g=i.Jj.reports.state,d="StampatiPresjekStanja",e=(0,l.zh)("state");break;case"non-fiscal":g=i.Jj.reports.state,d="StampatiNefiskalniDokument",e=(0,l.zh)("non_fiscal",{text:m(a,"text")});break;case"display-text":g=i.Jj.reports.state,d="UpisiNaDisplej",e=(0,l.zh)("display",{line1:m(a,"line1"),line2:m(a,"line2")});break;case"duplicate-fiscal":g=i.Jj.reports.duplicates,d="StampatiDuplikatFiskalnogRacuna",e=(0,l.WC)("fiscal_receipt",m(a,"documentNumber"));break;case"duplicate-reclaimed":g=i.Jj.reports.duplicates,d="StampatiDuplikatReklamiranogRacuna",e=(0,l.WC)("reclaimed_receipt",m(a,"documentNumber"));break;case"duplicate-x":g=i.Jj.reports.duplicates,d="StampatiDuplikatPresjekaStanja",e=(0,l.WC)("x_report");break;case"duplicate-daily":g=i.Jj.reports.duplicates,d="StampatiDuplikatDnevnogIzvjestaja",e=(0,l.WC)("daily_report",m(a,"documentNumber"));break;case"duplicate-periodic":g=i.Jj.reports.duplicates,d="StampatiDuplikatPeriodicnogIzvjestaja",e=(0,l.WC)("periodic_report");break;case"basic-info":g=i.Jj.reports.digital,d="oi",e='<?xml version="1.0" encoding="utf-8"?>';break;default:return}if(!b.user.isAdmin&&!(0,i._m)(b.user.permissions,g))return;let n=await (0,l.ZT)({operation:c,endpoint:d,xml:e,triggeredById:b.user.id});if("daily-report"===c&&n.success){let a=await (0,k.Y)();a&&await h.z.cashSession.update({where:{id:a.id},data:{status:f.CashSessionStatus.CLOSED,closedAt:new Date,closedById:b.user.id,closingBalance:a.expectedBalance,difference:0,notes:"Closed automatically after successful daily report."}})}p()}async function C(a){await (0,j.P)(i.Jj.users.create);let b=m(a,"username"),c=m(a,"email"),d=m(a,"password");if(!b||!c||!d)return;let f=await e.Ay.hash(d,12),g=await h.z.user.create({data:{username:b,email:c,passwordHash:f,firstName:n(a,"firstName"),lastName:n(a,"lastName"),isAdmin:"on"===a.get("isAdmin"),isActive:!0}}),k=n(a,"roleId");k&&await h.z.userRole.create({data:{userId:g.id,roleId:k}}),p()}(0,c(51669).D)([q,r,s,t,u,v,w,x,y,z,A,B,C]),(0,d.A)(q,"404fb926f284910600feaddcbadcef8e62357bf9d3",null),(0,d.A)(r,"4050809fcc27ae2e8468cf0f4972a0fd261b32f7a2",null),(0,d.A)(s,"40a439cb43a276ccc00efce66cacf5f9af1641f772",null),(0,d.A)(t,"40a4abbb85d05ae7909da898be7f9930aa33a6cc70",null),(0,d.A)(u,"40e9f88ac6461d4fb34691950f19aa42d6e0297a5a",null),(0,d.A)(v,"4060157b2274cb6edfdd87692dd47a008024c00a00",null),(0,d.A)(w,"40a099f5217d8fac3b099113457505c76d6c96a9d6",null),(0,d.A)(x,"401c5a016a7d71bf7e8f44b1e12dc0542e4d9020fc",null),(0,d.A)(y,"40890248766382c5d31026a1be07f269a57f6dbaf0",null),(0,d.A)(z,"40a594a2f2957ede2443b078fe595ddc400935dea8",null),(0,d.A)(A,"40c60c11de2fdf1c4917a02a734c732ef2dd18e03e",null),(0,d.A)(B,"404c024dfc5ca6c40de3cbd41fe96858b35f0201bf",null),(0,d.A)(C,"40748b94b4adab4c75cee75526fd1dc9b1204dc483",null)},25873:(a,b,c)=>{"use strict";c.r(b),c.d(b,{"00ca12065e55f723ce50d6a3513de7b98e3edf696d":()=>d.x,"401c5a016a7d71bf7e8f44b1e12dc0542e4d9020fc":()=>e.n7,"404c024dfc5ca6c40de3cbd41fe96858b35f0201bf":()=>e.Qu,"404fb926f284910600feaddcbadcef8e62357bf9d3":()=>e.zZ,"4050809fcc27ae2e8468cf0f4972a0fd261b32f7a2":()=>e.K7,"4060157b2274cb6edfdd87692dd47a008024c00a00":()=>e.qY,"40748b94b4adab4c75cee75526fd1dc9b1204dc483":()=>e.Af,"40890248766382c5d31026a1be07f269a57f6dbaf0":()=>e.FK,"40a099f5217d8fac3b099113457505c76d6c96a9d6":()=>e.bi,"40a439cb43a276ccc00efce66cacf5f9af1641f772":()=>e.wE,"40a4abbb85d05ae7909da898be7f9930aa33a6cc70":()=>e.LD,"40a594a2f2957ede2443b078fe595ddc400935dea8":()=>e.Ar,"40c60c11de2fdf1c4917a02a734c732ef2dd18e03e":()=>e.pA,"40e9f88ac6461d4fb34691950f19aa42d6e0297a5a":()=>e.oG});var d=c(7297),e=c(5099)},67480:(a,b,c)=>{"use strict";c.d(b,{BT:()=>i,Wu:()=>j,ZB:()=>h,Zp:()=>f,aR:()=>g});var d=c(75338);c(74515);var e=c(70673);function f({className:a,...b}){return(0,d.jsx)("div",{className:(0,e.cn)("rounded-[1.5rem] border border-[var(--panel-border)] bg-[var(--panel)] shadow-[0_14px_40px_-28px_rgba(15,23,42,0.35)]",a),...b})}function g({className:a,...b}){return(0,d.jsx)("div",{className:(0,e.cn)("flex flex-col gap-1.5 p-6",a),...b})}function h({className:a,...b}){return(0,d.jsx)("h3",{className:(0,e.cn)("text-lg font-semibold tracking-tight",a),...b})}function i({className:a,...b}){return(0,d.jsx)("p",{className:(0,e.cn)("text-sm text-[var(--muted-foreground)]",a),...b})}function j({className:a,...b}){return(0,d.jsx)("div",{className:(0,e.cn)("px-6 pb-6",a),...b})}},78335:()=>{},86752:(a,b,c)=>{"use strict";c.d(b,{II:()=>j,O3:()=>i,U1:()=>n,WC:()=>l,ZT:()=>o,hQ:()=>m,zh:()=>k});var d=c(87447),e=c(96798);let f={CASH:"Gotovina",CARD:"Kartica",CHECK:"Cek",TRANSFER:"Virman"};function g(){return`${Date.now()}`}function h(a){return a.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;")}function i(a){let b=a.match(/<Naziv>BrojFiskalnogRacuna<\/Naziv>\s*<Vrijednost>(.*?)<\/Vrijednost>/);return b?.[1]??null}function j(a){let b=a.items.map(a=>`<RacunStavka>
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
</RacunZahtjev>`}async function n(){let a=await fetch(`${d._.FISCAL_BRIDGE_BASE_URL}/health`,{headers:{"x-bridge-token":d._.FISCAL_BRIDGE_TOKEN},cache:"no-store"});if(!a.ok)throw Error(`Bridge health request failed with status ${a.status}`);return a.json()}async function o(a){let b=await e.z.fiscalJob.create({data:{operation:a.operation,status:"PENDING",requestPayload:{endpoint:a.endpoint,xml:a.xml},triggeredById:a.triggeredById}});try{let c=await fetch(`${d._.FISCAL_BRIDGE_BASE_URL}/execute`,{method:"POST",headers:{"content-type":"application/json","x-bridge-token":d._.FISCAL_BRIDGE_TOKEN},body:JSON.stringify({operation:a.operation,endpoint:a.endpoint,xml:a.xml,timeoutMs:d._.FISCAL_DEFAULT_TIMEOUT_MS})}),f=await c.json();return await e.z.fiscalJob.update({where:{id:b.id},data:{status:f.success?"SUCCESS":"FAILED",responsePayload:f,errorMessage:f.success?null:f.body}}),f}catch(a){throw await e.z.fiscalJob.update({where:{id:b.id},data:{status:"FAILED",errorMessage:a instanceof Error?a.message:"Unknown bridge error"}}),a}}},96487:()=>{},98117:(a,b,c)=>{"use strict";c.d(b,{Y:()=>h,x:()=>g});var d=c(96330),e=c(96798);async function f(a){let b=(await e.z.cashTransaction.findMany({where:{sessionId:a},select:{transactionType:!0,amount:!0}})).reduce((a,b)=>{let c=Number(b.amount);return b.transactionType===d.CashTransactionType.SALE&&(a.cashSalesTotal+=c),b.transactionType===d.CashTransactionType.CASH_IN&&(a.cashInTotal+=c),b.transactionType===d.CashTransactionType.CASH_OUT&&(a.cashOutTotal+=c),a},{cashSalesTotal:0,cashInTotal:0,cashOutTotal:0}),c=await e.z.cashSession.findUnique({where:{id:a},select:{openingBalance:!0}});if(!c)return;let f=Number(c.openingBalance)+b.cashSalesTotal+b.cashInTotal-b.cashOutTotal;await e.z.cashSession.update({where:{id:a},data:{cashSalesTotal:b.cashSalesTotal,cashInTotal:b.cashInTotal,cashOutTotal:b.cashOutTotal,expectedBalance:f}})}async function g(a){let b=await e.z.cashTransaction.create({data:{sessionId:a.sessionId,transactionType:a.transactionType,amount:a.amount,description:a.description,referenceNumber:a.referenceNumber,invoiceId:a.invoiceId,notes:a.notes,performedById:a.performedById,fiscalResponse:a.fiscalResponse}});return await f(a.sessionId),b}async function h(){return e.z.cashSession.findFirst({where:{status:"OPEN"},orderBy:{openedAt:"desc"}})}}};