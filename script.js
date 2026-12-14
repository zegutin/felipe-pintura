const CONFIG = {
  // Preencha antes de publicar. Use somente números no WhatsApp, com DDI e DDD.
  whatsapp: '',
  phone: '',
  instagram: '',
  region: ''
};

const gallery = [
  { src: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1600&q=90', alt: 'Sala com composição sofisticada e paredes em tons quentes', caption: 'tons que acolhem — referência visual' },
  { src: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=90', alt: 'Ambiente interno amplo com acabamento claro', caption: 'luz sobre a matéria — referência visual' },
  { src: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1600&q=90', alt: 'Detalhe de composição de materiais e cores neutras', caption: 'detalhes em diálogo — referência visual' },
  { src: 'https://images.unsplash.com/photo-1600607688969-a5bfcd646154?auto=format&fit=crop&w=1600&q=90', alt: 'Fachada contemporânea com volumes geométricos', caption: 'fora também importa — referência visual' }
];

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

function setContactContent() {
  const values = { whatsapp: CONFIG.whatsapp, phone: CONFIG.phone, instagram: CONFIG.instagram, region: CONFIG.region };
  $$('[data-contact]').forEach((node) => {
    const value = values[node.dataset.contact];
    if (value) node.textContent = value;
  });

  $$('[data-whatsapp-link]').forEach((link) => {
    if (CONFIG.whatsapp) {
      link.href = `https://wa.me/${CONFIG.whatsapp}`;
      link.target = '_blank';
      link.rel = 'noreferrer';
    }
  });
}

function setupMenu() {
  const toggle = $('.menu-toggle');
  const nav = $('.main-nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  });
  $$('.main-nav a').forEach((link) => link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
  }));
}

function setupHeader() {
  const header = $('[data-header]');
  const update = () => header?.classList.toggle('scrolled', window.scrollY > 20);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function setupReveal() {
  const elements = $$('.reveal');
  if (!('IntersectionObserver' in window)) {
    elements.forEach((element) => element.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        instance.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  elements.forEach((element) => observer.observe(element));
}

function setupLightbox() {
  const lightbox = $('.lightbox');
  const image = $('img', lightbox);
  const caption = $('figcaption', lightbox);
  let activeIndex = 0;

  const render = () => {
    const item = gallery[activeIndex];
    image.src = item.src;
    image.alt = item.alt;
    caption.textContent = item.caption;
  };
  const open = (index) => {
    activeIndex = index;
    render();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.lightbox-close', lightbox).focus();
  };
  const close = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };
  const move = (direction) => {
    activeIndex = (activeIndex + direction + gallery.length) % gallery.length;
    render();
  };

  $$('.gallery-item').forEach((item) => item.addEventListener('click', () => open(Number(item.dataset.galleryIndex))));
  $('.lightbox-close').addEventListener('click', close);
  $('.lightbox-prev').addEventListener('click', () => move(-1));
  $('.lightbox-next').addEventListener('click', () => move(1));
  lightbox.addEventListener('click', (event) => { if (event.target === lightbox) close(); });
  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowLeft') move(-1);
    if (event.key === 'ArrowRight') move(1);
  });
}

function setupForm() {
  const form = $('#quote-form');
  const feedback = $('.form-feedback', form);
  const fields = $$('input, select, textarea', form);
  const clearError = (field) => {
    field.closest('label')?.classList.remove('has-error');
    $('.field-error', field.closest('label'))?.replaceChildren();
  };
  fields.forEach((field) => field.addEventListener('input', () => clearError(field)));
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let valid = true;
    fields.forEach((field) => {
      clearError(field);
      if (!field.value.trim()) {
        valid = false;
        const label = field.closest('label');
        label.classList.add('has-error');
        $('.field-error', label).textContent = 'Preencha este campo.';
      }
    });
    if (!valid) {
      feedback.textContent = 'Confira os campos destacados.';
      return;
    }

    const data = new FormData(form);
    const text = `Olá! Meu nome é ${data.get('name')}. Gostaria de conversar sobre ${data.get('service')}. Telefone: ${data.get('phone')}. Projeto: ${data.get('message')}`;
    if (CONFIG.whatsapp) {
      window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
      feedback.textContent = 'Abrindo o WhatsApp para continuar a conversa.';
    } else {
      feedback.textContent = 'Formulário validado. Configure o WhatsApp em script.js para ativar o envio.';
    }
  });
}

setContactContent();
setupMenu();
setupHeader();
setupReveal();
setupLightbox();
setupForm();
