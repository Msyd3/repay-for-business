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
  contact:'تواصل معنا'
 },
 en: {
  title:'How does a purchase work?',
  paragraphs:[
   'RePay gives AI agents a secure way to pay on behalf of users. Users add their payment card once, then approve each purchase without re-entering payment details or sharing them with the agent.',
   'Before completing a purchase, the user reviews the products, total amount and selected card, then confirms their approval using the available security verification methods.',
   'Each approval is documented in a clear record of the purchase that the user has authorized the AI agent to complete.'
  ],methodsTitle:'Payment methods',
  methods:[['RePay Vault','Developing secure credential storage with RePay technology and accredited service provider integrations.'],['Single-use cards','In development: purchase-specific cards without sharing original card details.'],['Payment tokens','In development: secure payment tokens in place of actual card details.']],
  contact:'Contact us'
 }
};
let purchaseLang='ar';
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
 find('hero-contact').textContent=t.contact;
}
