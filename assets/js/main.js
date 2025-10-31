// assets/js/main.js
(function () {
  'use strict';

  const destinosContainer = document.getElementById('destinosContainer');
  const regionFilter = document.getElementById('regionFilter');
  const countrySearch = document.getElementById('countrySearch');
  const promoSlides = document.getElementById('promoSlides');
  const yearSpan = document.getElementById('year');
  const toTop = document.getElementById('toTop');

  const modalDetalles = document.getElementById('modalDetalles');
  const modalCotizar = document.getElementById('modalCotizar');
  const detalleImg = document.getElementById('detalleImg');
  const detalleTitulo = document.getElementById('detalleTitulo');
  const detalleDescripcion = document.getElementById('detalleDescripcion');
  const detallePDF = document.getElementById('detallePDF');
  const detalleCotizar = document.getElementById('detalleCotizar');
  const cotizarDestinoLbl = document.getElementById('cotizarDestinoLbl');
  const qDestino = document.getElementById('qDestino');

  let DATA = null;
  let swiper = null;

  // -------------------------
  // 🧭 CARGAR DATOS
  // -------------------------
  async function cargarDatos() {
    try {
      const res = await fetch('assets/data/destinations.json');
      if (!res.ok) throw new Error('No se pudo cargar JSON');
      const json = await res.json();
      DATA = json;
      console.log('✅ Datos cargados correctamente');
    } catch (err) {
      console.error('⚠️ Error cargando destinos:', err);
      DATA = { destinos: [], promos: [] };
    }
  }

  // -------------------------
  // 🗺️ RENDER DESTINOS
  // -------------------------
  function renderDestinos() {
    destinosContainer.innerHTML = '';
    const regionSeleccionada = regionFilter.value;
    const searchTerm = countrySearch.value.toLowerCase();

    let destinosFiltrados = DATA.destinos;

    if (regionSeleccionada !== 'all') {
      destinosFiltrados = destinosFiltrados.filter(d => d.region === regionSeleccionada);
    }

    if (searchTerm) {
      destinosFiltrados = destinosFiltrados.filter(d =>
        d.country.toLowerCase().includes(searchTerm) ||
        d.items.some(i => i.city.toLowerCase().includes(searchTerm))
      );
    }

    destinosFiltrados.forEach(region => {
      const bloque = document.createElement('div');
      bloque.className = 'region-block';
      bloque.innerHTML = `
        <h3 class="region-title">${region.flag} ${region.country}</h3>
        <div class="cards-grid">
          ${region.items.map(i => `
            <div class="card">
              <img src="${i.img}" alt="${i.city}" class="card-img">
              <div class="card-body">
                <h4>${i.city}</h4>
                <p>${i.desc}</p>
                <div class="row">
                  <button class="btn btn-outline ver-detalle" data-country="${region.country}" data-city="${i.city}" data-desc="${i.desc}" data-img="${i.img}" data-pdf="${i.pdf}">
                    <i class="fa-regular fa-eye"></i> Ver más detalles
                  </button>
                  <button class="btn btn-primary cotizar" data-destino="${i.city}, ${region.country}">
                    <i class="fa-solid fa-bolt"></i> Cotizar
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      destinosContainer.appendChild(bloque);
    });

    if (!destinosFiltrados.length) {
      destinosContainer.innerHTML = `<p class="muted" style="text-align:center">No se encontraron destinos.</p>`;
    }

    // Eventos de botones dentro de los destinos
    document.querySelectorAll('.ver-detalle').forEach(btn => {
      btn.addEventListener('click', e => abrirModalDetalle(e.target.closest('.ver-detalle').dataset));
    });
    document.querySelectorAll('.cotizar').forEach(btn => {
      btn.addEventListener('click', e => abrirModalCotizar(e.target.dataset.destino));
    });
  }

  // -------------------------
  // 🎟️ RENDER PROMOCIONES
  // -------------------------
  function renderPromos() {
    if (!promoSlides) return;
    promoSlides.innerHTML = '';

    DATA.promos.forEach(p => {
      const slide = document.createElement('div');
      slide.className = 'swiper-slide';
      slide.innerHTML = `
        <div class="promo-card">
          <img src="${p.img}" alt="${p.title}">
          <div class="promo-info">
            <h3>${p.title}</h3>
            <p>${p.text}</p>
            <strong>${p.price}</strong>
            <div class="row">
              <a href="${p.linkPDF}" class="btn btn-outline" target="_blank"><i class="fa-regular fa-file-pdf"></i> Ver PDF</a>
              <button class="btn btn-primary cotizar" data-destino="${p.destino}"><i class="fa-solid fa-bolt"></i> Cotizar</button>
            </div>
          </div>
        </div>`;
      promoSlides.appendChild(slide);
    });

    if (swiper) swiper.destroy(true, true);
    swiper = new Swiper('.swiper', {
      loop: true,
      autoplay: { delay: 3500 },
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
    });

    document.querySelectorAll('.promo-card .cotizar').forEach(btn => {
      btn.addEventListener('click', e => abrirModalCotizar(e.target.dataset.destino));
    });
  }

  // -------------------------
  // 🔍 FILTROS Y BUSCADOR
  // -------------------------
  function cargarFiltros() {
    const regiones = [...new Set(DATA.destinos.map(d => d.region))];
    regiones.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      regionFilter.appendChild(opt);
    });
    regionFilter.addEventListener('change', renderDestinos);
    countrySearch.addEventListener('input', renderDestinos);
  }

  // -------------------------
  // 🪟 MODALES
  // -------------------------
  function abrirModalDetalle(data) {
    detalleImg.src = data.img;
    detalleTitulo.textContent = `${data.city}, ${data.country}`;
    detalleDescripcion.textContent = data.desc;
    detallePDF.href = data.pdf;
    modalDetalles.setAttribute('aria-hidden', 'false');
  }

  function abrirModalCotizar(destino) {
    qDestino.value = destino;
    cotizarDestinoLbl.textContent = destino;
    modalCotizar.setAttribute('aria-hidden', 'false');
  }

  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', e => {
      document.getElementById(btn.dataset.close).setAttribute('aria-hidden', 'true');
    });
  });

  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      modalDetalles.setAttribute('aria-hidden', 'true');
      modalCotizar.setAttribute('aria-hidden', 'true');
    }
  });

  // -------------------------
  // 📬 FORMULARIOS
  // -------------------------
  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('contactFeedback').textContent = '✅ Mensaje enviado correctamente.';
    e.target.reset();
  });

  document.getElementById('quoteForm').addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('quoteFeedback').textContent = '✅ Cotización enviada con éxito.';
    e.target.reset();
  });

  // -------------------------
  // ⬆️ BOTÓN SUBIR
  // -------------------------
  window.addEventListener('scroll', () => {
    toTop.style.display = window.scrollY > 300 ? 'block' : 'none';
  });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // -------------------------
  // 🕓 AÑO AUTOMÁTICO
  // -------------------------
  yearSpan.textContent = new Date().getFullYear();

  // -------------------------
  // 🚀 INICIALIZACIÓN
  // -------------------------
  async function init() {
    await cargarDatos();
    if (DATA.destinos.length) {
      cargarFiltros();
      renderDestinos();
      renderPromos();
    } else {
      destinosContainer.innerHTML = '<p class="muted">No se pudieron cargar los destinos.</p>';
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
