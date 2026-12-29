'use strict';
const purchaseCopy = {
 ar: {
  title:'كيف تتم عملية الشراء؟',
  paragraphs:[
   'تمنح ري باي وكلاء الذكاء الاصطناعي وسيلة آمنة للدفع نيابةً عن المستخدمين. يضيف المستخدم بطاقته البنكية مرة واحدة، ثم يوافق على كل عملية شراء دون الحاجة إلى إعادة إدخال بيانات الدفع أو مشاركتها مع الوكيل.',
   'قبل إتمام عملية الشراء، يراجع المستخدم تفاصيل المنتجات والمبلغ الإجمالي والبطاقة المختارة، ثم يؤكد موافقته باستخدام وسائل التحقق الأمني المتاحة.',
   'تُوثّق كل موافقة في سجل واضح يحدد تفاصيل عملية الشراء التي فوّض المستخدم وكيل الذكاء الاصطناعي بتنفيذها.'
  ],methodsTitle:'طرق الدفع',
  methods:[['خزنة ري باي','نعمل على تطوير حفظ بيانات الدفع بأمان بتقنيات ري باي وبالتكامل مع مزودي خدمات معتمدين.'],['بطاقات لمرة واحدة','بطاقات مخصصة لكل عملية شراء دون مشاركة بيانات البطاقة الأصلية، قيد التطوير.'],['رموز الدفع (Tokens)','رموز دفع آمنة بدلاً من بيانات البطاقة الفعلية، قيد التطوير.']],
  contact:['تواصل معنا','الاسم','البريد الإلكتروني','رقم الجوال','الرسالة','إرسال بالبريد','تُفتح رسالتك في تطبيق البريد قبل إرسالها','إغلاق','أكمل إرسال الرسالة من تطبيق بريدك الإلكتروني','تواصل من موقع ري باي','أدخل رقم جوال صحيحًا']
 },
 en: {
  title:'How does a purchase work?',
  paragraphs:[
   'RePay gives AI agents a secure way to pay on behalf of users. Users add their payment card once, then approve each purchase without re-entering payment details or sharing them with the agent.',
   'Before completing a purchase, the user reviews the products, total amount and selected card, then confirms their approval using the available security verification methods.',
   'Each approval is documented in a clear record of the purchase that the user has authorized the AI agent to complete.'
  ],methodsTitle:'Payment methods',
  methods:[['RePay Vault','Developing secure credential storage with RePay technology and accredited service provider integrations.'],['Single-use cards','In development: purchase-specific cards without sharing original card details.'],['Payment tokens','In development: secure payment tokens in place of actual card details.']],
  contact:['Contact us','Name','Email','Phone number','Message','Send by email','Your message opens in your email app before sending','Close','Complete sending in your email app','Contact from RePay website','Enter a valid phone number']
 }
};
let purchaseLang='ar';
let contactBound=false;
let unbindPurchaseReading;
function renderPurchaseAndContact(english){
 purchaseLang=english?'en':'ar';const t=purchaseCopy[purchaseLang],find=id=>document.getElementById(id);
 find('purchase-title').textContent=t.title;
 if(unbindPurchaseReading)unbindPurchaseReading();
 document.querySelectorAll('.purchase-copy p').forEach((el,index)=>{
  const fragment=document.createDocumentFragment();
  t.paragraphs[index].split(' ').forEach((word,j)=>{
   if(j)fragment.append(' ');
   const b=document.createElement('b');b.textContent=word;fragment.append(b);
  });
  el.replaceChildren(fragment);
 });
 unbindPurchaseReading=followReading(document.querySelector('.purchase-copy'));
 find('methods-title').textContent=t.methodsTitle;
 document.querySelectorAll('.payment-methods article').forEach((el,index)=>{el.querySelector('h4').textContent=t.methods[index][0];el.querySelector('p').textContent=t.methods[index][1]});
 ['hero-contact','contact-name-label','contact-email-label','contact-phone-label','contact-message-label','contact-submit','contact-status'].forEach((id,j)=>find(id).textContent=t.contact[j]);
 find('contact-title').textContent=t.contact[0];find('contact-close').setAttribute('aria-label',t.contact[7]);
 find('contact-modal').dir=english?'ltr':'rtl';
 if (!contactBound){bindContact();contactBound=true;}
}
function bindContact(){
 const modal=document.getElementById('contact-modal'),form=document.getElementById('contact-form'),phone=form.elements.phone;
 let previousOverflow='';let trigger;
 function open(event){event.preventDefault();trigger=event.currentTarget;previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';document.getElementById('contact-status').textContent=purchaseCopy[purchaseLang].contact[6];modal.showModal();}
 document.getElementById('hero-contact').addEventListener('click',open);
 document.getElementById('contact-close').addEventListener('click',()=>modal.close());
 modal.addEventListener('click',event=>{if(event.target===modal)modal.close()});
 modal.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;form.reset();phone.setCustomValidity('');trigger?.focus()});
 phone.addEventListener('input',()=>{phone.value=phone.value.replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x660)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-0x6f0));phone.setCustomValidity('')});
 form.addEventListener('submit',event=>{
  event.preventDefault();const t=purchaseCopy[purchaseLang].contact;
  const number=phone.value.trim();if(!/^[+0-9 ()-]+$/.test(number)||number.replace(/\D/g,'').length<7||number.replace(/\D/g,'').length>15){phone.setCustomValidity(t[10]);phone.reportValidity();return;}
  const body=[`${t[1]}: ${form.elements.name.value.trim()}`,`${t[2]}: ${form.elements.email.value.trim()}`,`${t[3]}: ${number}`,'',form.elements.message.value.trim()].join('\n');
  // The public site is static. No lead data is stored or sent automatically.
  // The visitor reviews and sends the prepared message in their email application.
  window.location.href='mailto:hi@repay.sa?subject='+encodeURIComponent(t[9])+'&body='+encodeURIComponent(body);
  document.getElementById('contact-status').textContent=t[8];
 });
}
