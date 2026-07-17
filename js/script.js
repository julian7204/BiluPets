(function ($) {

  "use strict";


  var initScrollSpy = function() {
    /** Scroll Spy Mejorado y Preciso */
    const links = document.querySelectorAll(".scrollspy-link a");
    const sections = document.querySelectorAll(".scrollspy-section");
    const indicator = document.querySelector(".scrollspy-indicator");

    function getOffsetTop(elem) {
      let offsetTop = 0;
      while (elem) {
        offsetTop += elem.offsetTop;
        elem = elem.offsetParent;
      }
      return offsetTop;
    }

    function scrollspy() {
      const pageYPosition = window.scrollY || window.pageYOffset;
      const headerOffset = 100; // Ajusta este valor si tu header es más alto o más bajo
      let currentSectionId = sections[0].id;
      for (let i = 0; i < sections.length; i++) {
        const sectionTop = getOffsetTop(sections[i]) - headerOffset;
        const sectionBottom = sectionTop + sections[i].offsetHeight;
        if (pageYPosition >= sectionTop && pageYPosition < sectionBottom) {
          currentSectionId = sections[i].id;
          break;
        }
        // Si estamos al final de la página, marca la última sección
        if ((window.innerHeight + pageYPosition) >= document.body.offsetHeight - 2) {
          currentSectionId = sections[sections.length - 1].id;
        }
      }
      links.forEach((link) => {
        if (link.dataset.target === currentSectionId) {
          const linkItem = link.closest('.scrollspy-link');
          indicator.style.left = `${linkItem.offsetLeft}px`;
          indicator.style.width = `${linkItem.offsetWidth}px`;
        }
      });
    }

    window.addEventListener('scroll', scrollspy);
    window.addEventListener('resize', scrollspy);
    window.addEventListener('load', scrollspy);
    scrollspy();
  }


  var initScrollNav = function () {
    var scroll = $(window).scrollTop();

    // Antes leía data-text-color del header, atributo que no existe: el valor
    // era undefined y terminaba añadiendo la clase inexistente "text-undefined".
    if (scroll >= 200) {
      $('.site-header.position-fixed').addClass("bg-white").addClass("text-dark");
    } else {
      $('.site-header.position-fixed').removeClass("bg-white").removeClass("text-dark");
    }
  }



  $(window).scroll(function () {
    initScrollNav();
  });

  $(document).ready(function () {


    // document ready
    $(document).ready(function () {
      initScrollNav();
      initScrollSpy();

      AOS.init({
        duration: 1200,
        once: true,
      })
    }); // document ready

  }); // End of a document

})(jQuery);

function calcularComida() {
  let peso = parseFloat(document.getElementById("peso").value);
  let estado = document.getElementById("estado").value;

  if (isNaN(peso) || peso <= 0) {
      document.getElementById("resultado").innerHTML = "<p>Por favor, ingresa un peso válido.</p>";
      return;
  }

  kcalDia = estado === "Entero" ? Math.round(Math.pow(peso, 0.75) * 126) : Math.round(Math.pow(peso, 0.75) * 70);
  grDia = Math.round(kcalDia / 0.68);
  lbSemanal = Math.round((grDia * 7 * 0.0022) * 100) / 100;
  inversionSemanal = (lbSemanal * 2.75).toFixed(2);

  document.getElementById("resultado").innerHTML = `
      <p><strong>Kcal/Día:</strong> ${kcalDia} kcal</p>
      <p><strong>Gramos/Día:</strong> ${grDia} g</p>
      <p><strong>Libras Semanales:</strong> ${lbSemanal} lb</p>
      <p><strong>Inversión Semanal Estimada:</strong> $${inversionSemanal}</p>
  `;
}

function enviarWhatsApp() {
  if (!kcalDia || !grDia || !lbSemanal || !inversionSemanal) {
      alert("Primero debes calcular la comida.");
      return;
  }

  const nombre = document.getElementById("nombre").value.trim();
  const saludo = nombre ? `¡Hola! Mi nombre es ${nombre}` : "¡Hola!";

  const numero = "593989999282"; // ← Cambia este número por el tuyo en formato internacional sin +
  const mensaje = `${saludo}, vengo desde la página web y me gustaría hacer un pedido 🐶\n\n` +
      `Estos son los resultados que me dio la calculadora para mi perrito:\n` +
      `• Kcal/Día: ${kcalDia} kcal\n` +
      `• Gramos/Día: ${grDia} g\n` +
      `• Libras Semanales: ${lbSemanal} lb\n` +
      `• Inversión Semanal Estimada: $${inversionSemanal}\n\n` +
      `¿Me ayudan con la orden?`;

  const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
  window.open(url, '_blank');
}

/**
 * Corte con texto sobre onda infinita.
 *
 * El texto avanza a lo largo de una onda fija animando el startOffset del
 * textPath. Como lo que se dibuja es una unidad ("frase + separador")
 * repetida, desplazarse exactamente una unidad es idéntico a no haberse
 * movido: por eso el salto de vuelta al inicio es invisible.
 *
 * El ancho real de esa unidad se mide con getComputedTextLength() sobre 2 y 4
 * repeticiones y se toma (len4 - len2) / 2. La resta cancela el recorte de
 * espacios en los bordes que aplica SVG, y deja exactamente dos periodos
 * completos, con su interletraje incluido. Medir una sola unidad da un valor
 * ligeramente distinto al avance real y el bucle daría un salto perceptible.
 */
function initOndaTexto() {
  const svg = document.querySelector('.onda-svg');
  const textPath = svg && svg.querySelector('textPath');
  const path = document.getElementById('ondaPath');
  if (!svg || !textPath || !path) return;

  const FRASE = 'alimento natural, amor total';
  const SEPARADOR = '  🐾  ';
  const unidad = FRASE + SEPARADOR;
  const VELOCIDAD = 45; // píxeles por segundo

  // Medición oculta: mismo tamaño y familia que el texto visible.
  const medir = (repeticiones) => {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    t.setAttribute('x', '0');
    t.setAttribute('y', '-9999');
    t.setAttribute('class', 'onda-texto');
    t.style.visibility = 'hidden';
    t.textContent = unidad.repeat(repeticiones);
    svg.appendChild(t);
    let len = 0;
    try { len = t.getComputedTextLength(); } catch (e) { len = 0; }
    svg.removeChild(t);
    return len;
  };

  /**
   * Dibuja la onda a la medida del contenedor.
   *
   * El viewBox se iguala al tamaño real en píxeles, así el SVG no escala nada
   * y la letra se ve del tamaño que dice el CSS. Con un viewBox fijo (1200) el
   * celular encogía todo a un tercio y el texto quedaba diminuto.
   *
   * La onda se extiende más allá de ambos bordes para que el bucle nunca
   * llegue a mostrar los extremos del trazo.
   */
  const dibujaOnda = () => {
    const w = Math.round(svg.clientWidth) || 390;
    const h = Math.round(svg.clientHeight) || 120;
    const cy = h / 2;

    // Menos ondulaciones en pantallas angostas: si no, se ven apretadas.
    const ciclos = w < 576 ? 1 : (w < 992 ? 1.5 : 2);
    const fuente = parseFloat(getComputedStyle(svg.querySelector('.onda-texto')).fontSize) || 16;

    // Amplitud limitada por la altura disponible: el glifo sobresale del
    // trazo cerca de una vez el tamaño de fuente, y sin este margen se
    // cortaría contra el borde del contenedor.
    const alturaOnda = Math.min(h * 0.45, 70);
    const amp = Math.max(0, Math.min(alturaOnda / 2, h / 2 - fuente));
    const ctrl = amp * (4 / 3); // un bézier simétrico solo llega a 0.75·A en su punto medio

    const medios = Math.max(1, Math.round(ciclos * 2));
    const anchoMedio = w / medios;
    const desborde = Math.max(200, w * 0.5);
    const pasosIzq = Math.ceil(desborde / anchoMedio);
    const total = medios + pasosIzq * 2;
    const x0 = -pasosIzq * anchoMedio;
    const signo = pasosIzq % 2 === 0 ? -1 : 1;

    let d = 'M ' + x0.toFixed(0) + ',' + cy;
    for (let i = 0; i < total; i++) {
      const xa = x0 + i * anchoMedio;
      const xb = x0 + (i + 1) * anchoMedio;
      const pico = cy + (i % 2 === 0 ? signo * ctrl : -signo * ctrl);
      d += ' C ' + (xa + anchoMedio / 3).toFixed(0) + ',' + pico.toFixed(0) +
           ' ' + (xb - anchoMedio / 3).toFixed(0) + ',' + pico.toFixed(0) +
           ' ' + xb.toFixed(0) + ',' + cy;
    }
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    path.setAttribute('d', d);
    return { w: w, h: h };
  };

  const arranca = () => {
    dibujaOnda();

    const periodo = (medir(4) - medir(2)) / 2;
    if (!isFinite(periodo) || periodo <= 0) return;

    const rellena = () => {
      let largoTrazo = 0;
      try { largoTrazo = path.getTotalLength(); } catch (e) { largoTrazo = 2400; }
      const repes = Math.min(200, Math.ceil(largoTrazo / periodo) + 3);
      textPath.textContent = unidad.repeat(repes);
    };
    rellena();

    // Redibuja al rotar o cambiar el tamaño de la ventana.
    let temporizador;
    window.addEventListener('resize', function () {
      clearTimeout(temporizador);
      temporizador = setTimeout(function () { dibujaOnda(); rellena(); }, 150);
    });

    // Respeta a quien pidió menos animación en su sistema.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let offset = 0;
    let anterior = null;
    const paso = (t) => {
      if (anterior === null) anterior = t;
      const dt = Math.min((t - anterior) / 1000, 1 / 30); // un tirón no debe saltar
      anterior = t;
      offset -= VELOCIDAD * dt;
      offset -= Math.floor(offset / periodo) * periodo; // envuelve en [0, periodo)
      textPath.setAttribute('startOffset', offset + 'px');
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };

  // Las fuentes cambian el ancho medido: esperar a que carguen evita medir
  // con la tipografía de reemplazo y que el bucle quede descuadrado.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(arranca);
  } else {
    arranca();
  }
}

initOndaTexto();

var swiper = new Swiper(".carrusel-testimonios", {
  effect: "coverflow",
  grabCursor: true,
  centeredSlides: true,
  slidesPerView: "auto",
  loop: true,
  speed: 600,
  coverflowEffect: {
    rotate: 12,
    stretch: 0,
    depth: 240,
    modifier: 1,
    slideShadows: false,
  },
  keyboard: {
    enabled: true,
  },
  pagination: {
    el: ".carrusel-testimonios .swiper-pagination",
    clickable: true,
  },
  navigation: {
    nextEl: ".carrusel-testimonios .swiper-button-next",
    prevEl: ".carrusel-testimonios .swiper-button-prev",
  },
});
// ... existing code ...