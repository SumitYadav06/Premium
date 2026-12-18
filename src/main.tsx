import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initAds, showInterstitialAd } from './ads';

// Unity Ads (APK only — on the website initAds() is a silent no-op).
// Never blocks boot: init runs in the background.
// App open ad (user, 2026-12-18): Unity ka App Open format nahi hai,
// isliye app khulte hi ek baar wahi bada interstitial ad dikhao —
// splash/boot khatm hone ke baad, sirf ek baar per cold start.
// Ad load na ho / no-fill ho to kuch nahi hota, app normal khulta hai
// (showInterstitialAd kabhi throw nahi karta).
let appOpenAdShown = false;
void (async () => {
  const ok = await initAds();
  if (!ok || appOpenAdShown) return;
  appOpenAdShown = true;
  // Boot splash fade (400ms) khatm hone ka time do, phir ad dikhao.
  await new Promise((resolve) => window.setTimeout(resolve, 1200));
  await showInterstitialAd();
})();

// Boot success signal for the inline watchdog in index.html:
// the JS bundle has loaded and is executing, so dismiss the boot
// splash and reset the watchdog's retry counter. Without this, a
// stale cached page pointing at a dead bundle would hang forever
// on the native loading screen.
(window as any).__AJ_BOOTED = true;
try {
  sessionStorage.removeItem('aj_boot_tries');
  const boot = document.getElementById('aj-boot');
  if (boot) {
    boot.style.opacity = '0';
    window.setTimeout(() => boot.remove(), 400);
  }
} catch {
  // storage/DOM unavailable — the boot watchdog handles it instead
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
