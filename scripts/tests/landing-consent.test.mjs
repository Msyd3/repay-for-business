import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
const scripts = ['repay-control.js', 'control-consent.js'].map(name => fs.readFileSync(new URL('../../artifacts/repay-business/public/' + name, import.meta.url), 'utf8'));

function page({ lang = 'en', storage = new Map(), blockedStorage = false, gpc = false, dnt = '0' } = {}) {
  const requests = [], observers = [];
  const browserStorage = {
    getItem(key) { if (blockedStorage) throw Error('blocked'); return storage.get(key) ?? null; },
    setItem(key, value) { if (blockedStorage) throw Error('blocked'); storage.set(key, String(value)); },
    removeItem(key) { if (blockedStorage) throw Error('blocked'); storage.delete(key); },
  };
  function element(tagName) {
    return { tagName, children: [], attributes: {}, textContent: '',
      append(...nodes) { this.children.push(...nodes); for (const node of nodes) node.parent = this; },
      appendChild(node) { this.append(node); },
      setAttribute(k, v) { this.attributes[k] = v; },
      remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this); },
    };
  }
  const body = element('body'), head = element('head');
  const sdkScript = {dataset: { project:'business', endpoint:'https://analytics.example.invalid', gaId:'G-TEST123456' }};
  const documentElement = { lang, dir: lang === 'ar' ? 'rtl' : 'ltr' };
  const document = {body, head, documentElement, referrer:'', currentScript:sdkScript, addEventListener(){}, querySelector(selector) { return selector === 'script[data-project]' ? sdkScript : null; }, createElement:element};
  const navigator = {userAgent:'test', globalPrivacyControl:gpc, doNotTrack:dnt};
  const location = new URL('https://repay.example.invalid/');
  const crypto = {randomUUID: () => 'test-uuid'};
  const window = {
    document, navigator, location, crypto, localStorage:browserStorage,
    addEventListener(){},
    fetch(...args) { requests.push(args); return Promise.resolve({status:200}); },
  };
  const context = vm.createContext({window, document, navigator, location, localStorage:browserStorage, crypto, URL, URLSearchParams,
    Date, Set, WeakSet, Promise, Headers, Request,
    setInterval: () => 1, clearInterval(){}, history:{pushState(){},replaceState(){}},
    performance:{getEntriesByType:()=>[], now:()=>0},
    MutationObserver: class { constructor(fn){this.fn=fn;this.active=false;observers.push(this);} observe(){this.active=true;} disconnect(){this.active=false;} },
  });
  for (const script of scripts) vm.runInContext(script, context);
  return { requests, head, storage, window, document,
    banner: () => body.children.find(x=>x.className === 'rc-consent'),
    language(next){ documentElement.lang=next; for(const observer of observers) if(observer.active)observer.fn(); },
    runBanner(){vm.runInContext(scripts[1], context);},
  };
}
function buttons(p) { return p.banner().children[1].children; }
function assertNoMeasurement(p) {
  assert.equal(p.window.RePayControl.enabled(), false);
  assert.equal(p.requests.length, 0);
  assert.equal(p.head.children.length, 0);
}
test('first visit presents one small non-hero region with two equal-choice buttons and starts no analytics', () => {
  const p=page({lang:'ar'});
  assertNoMeasurement(p);
  assert.equal(p.banner().tagName, 'div');
  assert.equal(p.banner().dir,'rtl');
  assert.deepEqual(buttons(p).map(b=>b.textContent), ['قبول','رفض']);
  p.runBanner();
  assert.equal(p.document.body.children.length, 1);
  p.language('en');
  assert.equal(p.banner().dir, 'ltr');
  assert.deepEqual(buttons(p).map(b=>b.textContent), ['Accept','Reject']);
});
test('reject does not send analytics, persists and suppresses the banner on refresh', () => {
  let p=page();
  buttons(p)[1].onclick();
  assertNoMeasurement(p);
  assert.equal(p.banner(), undefined);
  assert.equal(p.storage.get('rc:business:declined'), 'yes');
  assert.equal(p.storage.has('rc:business:consent'), false);
  p=page({storage:p.storage});
  assertNoMeasurement(p);
  assert.equal(p.banner(), undefined);
});
test('accept is the only route that starts measurement, and survives reload', () => {
  let p=page();
  assertNoMeasurement(p);
  buttons(p)[0].onclick();
  assert.equal(p.banner(), undefined);
  assert.equal(p.window.RePayControl.enabled(), true);
  assert.equal(p.requests.length, 1);
  assert.equal(p.head.children.length, 1);
  assert.equal(p.storage.get('rc:business:consent'),'yes');
  p=page({storage:p.storage});
  assert.equal(p.window.RePayControl.enabled(),true);
  assert.equal(p.banner(),undefined);
});
test('reopening preferences stops measurement, and rejecting cannot leave consent active', () => {
  let p=page();
  buttons(p)[0].onclick();
  p.window.RePayControl.openPreferences();
  assert.equal(p.window.RePayControl.enabled(),false);
  const prior=p.requests.length;
  buttons(p)[1].onclick();
  p.window.RePayControl.track('click',{target:'demo'});
  p.window.RePayControl.flush();
  assert.equal(p.requests.length,prior);
  assert.equal(p.storage.get('rc:business:declined'),'yes');
  assert.equal(p.storage.has('rc:business:consent'),false);
  p=page({storage:p.storage});
  assertNoMeasurement(p);
});
test('conflicting old choices fail closed before any analytics request', () => {
  const p=page({storage:new Map([['rc:business:consent','yes'],['rc:business:declined','yes']])});
  assertNoMeasurement(p);
  assert.equal(p.banner(),undefined);
  assert.equal(p.storage.has('rc:business:consent'),false);
});
test('privacy signals suppress tracking even if previous consent existed', () => {
  for(const signal of [{gpc:true},{dnt:'1'}]){
    const p=page({...signal,storage:new Map([['rc:business:consent','yes']])});
    assertNoMeasurement(p);
    assert.equal(p.banner(),undefined);
    assert.equal(p.window.RePayControl.grantConsent(),false);
  }
});
test('storage denied does not throw: rejection remains effective during page visit', () => {
  const p=page({blockedStorage:true});
  buttons(p)[1].onclick();
  assertNoMeasurement(p);
  assert.equal(p.banner(),undefined);
});
test('entry point references versioned assets; CSS uses a compact flex box and responsive action row', () => {
  const html=fs.readFileSync(new URL('../../artifacts/repay-business/src/analytics.ts', import.meta.url),'utf8');
  const app=fs.readFileSync(new URL('../../artifacts/repay-business/src/App.tsx', import.meta.url),'utf8');
  assert.doesNotMatch(app, /<CookieNotice|COOKIE_NOTICE_KEY/);
  const css=fs.readFileSync(new URL('../../artifacts/repay-business/public/control-consent.css', import.meta.url),'utf8');
  assert.match(html,/control-consent\.css\?v=choices-v2/);
  assert.match(html,/repay-control\.js\?v=choices-v2/);
  assert.match(html,/control-consent\.js\?v=choices-v2/);
  assert.match(css,/\.rc-consent\s*\{[^}]*display: flex/);
  assert.match(css,/\.rc-consent button\s*\{[^}]*min-height: 44px/);
  assert.match(css,/@media \(max-width: 640px\)/);
  assert.doesNotMatch(css,/height:\s*(?:95svh|760px)/);
});
