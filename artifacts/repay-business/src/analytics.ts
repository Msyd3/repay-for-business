const base = import.meta.env.BASE_URL;
const css = document.createElement('link'); css.rel='stylesheet'; css.href=base+'control-consent.css?v=choices-v2'; document.head.appendChild(css);
const sdk = document.createElement('script'); sdk.src=base+'repay-control.js?v=choices-v2'; sdk.dataset.project='business'; sdk.dataset.endpoint='https://repay-control-api.onrender.com'; sdk.dataset.gaId='G-0HYVR4PYX4';
sdk.onload=()=>{const consent=document.createElement('script');consent.src=base+'control-consent.js?v=choices-v2';document.head.appendChild(consent);};
document.head.appendChild(sdk);
export {};
