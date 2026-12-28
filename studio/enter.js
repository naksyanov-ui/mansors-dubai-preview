// Preserve early deep links and keyboard focus. Never hide text in the reading column.
(() => {
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  if (media.matches || !('IntersectionObserver' in window)) return;
  const selector='.journal-card,.guide-body .cta,.related-label,.feed h2,.journal-subscribe,.accounting .situation__intro,.accounting .full-steps li,.accounting .full-section-heading,.accounting .plans,.accounting .resources,.accounting .full-posts article,.accounting .full-faq details,.journal:not(.page-meydan-2) #contact,.accounting #contact,.mf-official';
  const show = el => {
    observer.unobserve(el);
    el.dataset.enter='visible';
    el.addEventListener('animationend',()=>delete el.dataset.enter,{once:true});
  };
  const observer = new IntersectionObserver(entries=>{
    entries.filter(entry=>entry.isIntersecting).forEach(entry=>show(entry.target));
  },{rootMargin:'0px 0px 45px'});
  document.querySelectorAll(selector).forEach(el=>{
    if (el.getBoundingClientRect().top<innerHeight || el.matches(':target') || el.contains(document.querySelector(':target'))) return;
    el.dataset.enter='waiting';
    observer.observe(el);
  });
  document.addEventListener('focusin',e=>{
    const el=e.target.closest('[data-enter="waiting"]');
    if(el) show(el);
  });
  media.addEventListener('change',()=>{
    observer.disconnect();
    document.querySelectorAll('[data-enter]').forEach(el=>delete el.dataset.enter);
  },{once:true});
})();
