// Lightbox global for product images using event delegation
(function(){
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;
  const imgEl = document.getElementById('lightboxImg');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const closeBtn = document.getElementById('lightboxClose');
  let images = [];
  let index = 0;

  function open(imagesList, startIdx){
    images = imagesList || [];
    index = Math.max(0, Math.min(startIdx || 0, images.length - 1));
    update();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }
  function close(){
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }
  function update(){
    if (!images.length) return;
    imgEl.src = images[index];
  }
  function next(){ if (!images.length) return; index = (index + 1) % images.length; update(); }
  function prev(){ if (!images.length) return; index = (index - 1 + images.length) % images.length; update(); }

  // Delegated click: any product image in cards
  document.addEventListener('click', (e) => {
    const targetImg = e.target.closest('.card .thumb img');
    if (!targetImg) return;
    const carousel = targetImg.closest('.carousel');
    let list = [];
    if (carousel) {
      list = Array.from(carousel.querySelectorAll('.carousel-track img')).map(i => i.getAttribute('src'));
    } else {
      list = [targetImg.getAttribute('src')];
    }
    const idx = Math.max(0, list.indexOf(targetImg.getAttribute('src')));
    open(list, idx);
  });

  prevBtn?.addEventListener('click', prev);
  nextBtn?.addEventListener('click', next);
  closeBtn?.addEventListener('click', close);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
  window.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });
})();

