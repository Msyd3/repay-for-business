'use strict';
const experienceCopy={
 ar:{
  label:'تجربة ري باي',contact:'تواصل معنا',
  paragraphs:[
   'معيار جديد لأمان مدفوعات الذكاء الاصطناعي 🔒. يستخدم الكثيرون الذكاء الاصطناعي للبحث عن المنتجات 🔎 ومقارنة الخيارات واتخاذ قرارات الشراء 🛍️. مع ري باي، نأخذ هذه التجربة خطوة أبعد، من البحث والتصفح إلى إتمام الشراء 🛒 عبر أنظمة الدفع الحالية لدى المتاجر 🏪',
   'تمنح ري باي وكلاء الذكاء الاصطناعي وسيلة آمنة للدفع نيابةً عن المستخدمين. يضيف المستخدم بطاقته البنكية مرة واحدة 💳، ثم يوافق على كل عملية شراء دون الحاجة إلى إعادة إدخال بيانات الدفع أو مشاركتها مع الوكيل',
   'قبل إتمام عملية الشراء، يراجع المستخدم تفاصيل المنتجات والمبلغ الإجمالي والبطاقة المختارة 🧾، ثم يؤكد موافقته باستخدام وسائل التحقق الأمني المتاحة 🔐. تُوثّق كل موافقة في سجل واضح يحدد تفاصيل عملية الشراء التي فوّض المستخدم وكيل الذكاء الاصطناعي بتنفيذها',
   'تجمع تقنيات الدفع التي نطوّرها في ري باي بين خزنة رقمية مشفّرة وآمنة 🗝️، وبطاقات مخصصة للاستخدام مرة واحدة 💳، ورموز دفع آمنة (Tokens) 🛡️ بالتكامل مع مزودي خدمات معتمدين، لحماية معلوماتك المالية'
  ]
 },
 en:{
  label:'The RePay experience',contact:'Contact us',
  paragraphs:[
   'A new standard for AI payment security 🔒. Many people use AI to discover products 🔎, compare options and decide what to buy 🛍️. With RePay, we take that experience a step further, from browsing to completing purchases 🛒 through merchants’ existing payment systems 🏪',
   'RePay gives AI agents a secure way to pay on behalf of users. Users add their payment card once 💳, then approve each purchase without re-entering payment details or sharing them with the agent',
   'Before completing a purchase, the user reviews the products, total amount and selected card 🧾, then confirms their approval using the available security verification methods 🔐. Each approval is documented in a clear record of the purchase the user has authorized the AI agent to complete',
   'The payment technology we are building at RePay combines a secure, encrypted digital vault 🗝️, single-use cards 💳 and secure payment tokens 🛡️, with accredited service provider integrations to protect your financial information'
  ]
 }
};
let unbindExperienceReading;
function renderExperienceAndContact(english){
 const t=experienceCopy[english?'en':'ar'];
 const section=document.getElementById('repay-experience');
 if(unbindExperienceReading)unbindExperienceReading();
 section.setAttribute('aria-label',t.label);
 const fragment=document.createDocumentFragment();
 t.paragraphs.forEach(text=>{
  const p=document.createElement('p');
  text.split(' ').forEach((word,index)=>{
   if(index)p.append(' ');
   const b=document.createElement('b');b.textContent=word;p.append(b);
  });
  fragment.append(p);
 });
 section.replaceChildren(fragment);
 unbindExperienceReading=followReading(section);
 document.getElementById('hero-contact').textContent=t.contact;
}
