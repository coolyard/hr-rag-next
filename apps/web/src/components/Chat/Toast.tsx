export function showToast(text: string): void {
  const el = document.createElement('div');
  el.textContent = text;
  el.className =
    'fixed bottom-6 right-6 px-5 py-2.5 bg-card-bg border border-border-color rounded-lg text-text-primary text-sm shadow-md z-300 animate-fadeIn';
  el.style.animation = 'toastFadeIn 0.2s ease';
  document.body.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2000);
}
