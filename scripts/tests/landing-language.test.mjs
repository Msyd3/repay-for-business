import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { initialLanguage, rememberLanguage, applyDocumentLanguage } from '../../artifacts/repay-business/src/landing-language.ts';

const storage = new Map();
function environment(languages, language='en-US', denied=false) {
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{languages,language}});
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){
    if(denied)throw Error('storage blocked');
    return {getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
  }});
}
test('initial language follows first device preference, Arabic or English otherwise',()=>{
  storage.clear();
  for(const [languages,language,expected] of [
    [['ar-SA','en-US'],'en-US','ar'],
    [['en-US','ar-SA'],'ar-SA','en'],
    [['fr-FR'],'ar-SA','en'],
    [[], 'ar-EG','ar'],
    [[], '', 'en']
  ]){environment(languages,language);assert.equal(initialLanguage(),expected)}
});
test('explicit preference wins on reload and storage denial is graceful',()=>{
  storage.clear();environment(['ar-SA']);rememberLanguage('en');assert.equal(initialLanguage(),'en');
  environment(['en-US']);rememberLanguage('ar');assert.equal(initialLanguage(),'ar');
  storage.clear();environment(['ar-SA'],'ar-SA',true);assert.equal(initialLanguage(),'ar');assert.doesNotThrow(()=>rememberLanguage('en'));
  environment(['en-US'],'en-US',true);assert.equal(initialLanguage(),'en');
});
test('document language and direction are always synchronized',()=>{
  Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{}}});
  applyDocumentLanguage('ar');assert.deepEqual(document.documentElement,{lang:'ar',dir:'rtl'});
  applyDocumentLanguage('en');assert.deepEqual(document.documentElement,{lang:'en',dir:'ltr'});
});
test('primary CTAs point at wallet; footer links use approved documents and contact in both languages',async()=>{
  const app=await readFile(new URL('../../artifacts/repay-business/src/App.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(app,/https:\/\/wa\.me\//);
  assert.equal((app.match(/href=\{WALLET_URL\}/g)||[]).length,2);
  assert.match(app,/WALLET_URL = 'https:\/\/wallet\.repay\.sa\/'/);
  assert.match(app,/PRIVACY_URL = 'https:\/\/wallet\.repay\.sa\/legal\/privacy\.pdf'/);
  assert.match(app,/TERMS_URL = 'https:\/\/wallet\.repay\.sa\/legal\/terms\.pdf'/);
  assert.match(app,/CONTACT_URL = 'mailto:hi@repay\.sa'/);
  assert.match(app,/href=\{PRIVACY_URL\}[^>]+rel="noopener noreferrer"/);
  assert.match(app,/href=\{TERMS_URL\}[^>]+rel="noopener noreferrer"/);
  assert.match(app,/href=\{CONTACT_URL\}[^>]+>\{t\.talk\}/);
  assert.match(app,/termsConditions: 'الشروط والأحكام'/);
  assert.match(app,/termsConditions: 'Terms & Conditions'/);
  assert.match(app,/useState<Lang>\(initialLanguage\)/);
  assert.match(app,/applyDocumentLanguage\(lang\)/);
  assert.match(app,/rememberLanguage\(next\); setLangState\(next\)/);
});

test('legacy privacy PDF source is the exact approved current public policy',async()=>{
  const {createHash}=await import('node:crypto');
  const policy=await readFile(new URL('../../attached_assets/سياسة_الخصوصية_ري_باي_المالية_1788215944892.pdf',import.meta.url));
  assert.equal(createHash('sha256').update(policy).digest('hex'),'2e1890b02db10caa78ad9304bde295d653c6a8089e2e711f7bfcb0a0df880a1a');
  assert.equal(policy.subarray(0,5).toString(),'%PDF-');
});
