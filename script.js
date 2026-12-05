const WHATSAPP_NUMERO = '51963694971';

/* ===== Pantalla de carga (con tiempo máximo: nunca se queda pegada) ===== */
const loader = document.getElementById('loader');
function ocultarLoader() {
  document.documentElement.classList.add('is-loaded'); // inicia las animaciones del inicio
  if (!loader || loader.dataset.oculto) return;
  loader.dataset.oculto = '1';
  loader.style.opacity = '0';
  setTimeout(() => { loader.style.display = 'none'; }, 500);
}
window.addEventListener('load', ocultarLoader);
setTimeout(ocultarLoader, 3000);

/* ===== Encabezado al hacer scroll ===== */
const header = document.getElementById('header');
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 50));

/* ===== Animaciones al entrar en pantalla ===== */
const elementosAnimados = document.querySelectorAll(
  '.section-title, .trust-item, .about-image, .about-content, .reason-card, ' +
  '.service-card, .process-card, .faq-item, .cta-banner > *, ' +
  '.contact-info, .contact-form, .footer-box'
);

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observadorDeEntrada = new IntersectionObserver((entradas, observador) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('is-visible');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.12 });

  elementosAnimados.forEach((elemento) => {
    elemento.classList.add('reveal');
    observadorDeEntrada.observe(elemento);
  });
}

/* ===== Menú móvil ===== */
const menu = document.getElementById('menu');
const menuToggle = document.getElementById('menuToggle');

function setMenu(abierto) {
  menu.classList.toggle('active', abierto);
  menuToggle.setAttribute('aria-expanded', String(abierto));
}

menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('active')));
menu.querySelectorAll('a').forEach((enlace) => enlace.addEventListener('click', () => setMenu(false)));

/* ===== Foto del abogado: si no existe img/abogado.jpg se muestra el recuadro EVL ===== */
document.querySelectorAll('.about-image img').forEach((img) => {
  const sinFoto = () => img.closest('.about-image').classList.add('no-photo');
  img.addEventListener('error', sinFoto);
  if (img.complete && img.naturalWidth === 0) sinFoto();
});

/* ===== Formulario: arma el mensaje y abre WhatsApp (no necesita servidor) ===== */
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (contactForm.elements.sitio_web.value) return; // campo trampa anti-spam
    const valor = (nombre) => contactForm.elements[nombre].value.trim();

    const lineas = ['Hola, EVL Abogados. Deseo realizar una consulta legal.', '', 'Nombre: ' + valor('nombre')];
    if (valor('correo')) lineas.push('Correo: ' + valor('correo'));
    if (valor('telefono')) lineas.push('Teléfono: ' + valor('telefono'));
    lineas.push('Consulta: ' + valor('mensaje'));

    const url = 'https://wa.me/' + WHATSAPP_NUMERO + '?text=' + encodeURIComponent(lineas.join('\n'));
    formStatus.textContent = 'Se abrirá WhatsApp con su mensaje. Revíselo y presione Enviar para completar el contacto.';
    window.open(url, '_blank', 'noopener');
    contactForm.reset();
  });
}

/* ===== Asistente virtual (respuestas automáticas por palabra clave) ===== */
const chatbotToggle = document.getElementById('chatbotToggle');
const chatbotWindow = document.getElementById('chatbotWindow');
const chatArea = document.getElementById('chatArea');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('mensajeUsuario');

// Claves sin tildes y en minúscula. Una clave de una sola palabra coincide con palabras que EMPIEZAN con ella
// (así "hora" no se activa con "ahora"). Las primeras coincidencias tienen prioridad.
// CONFIRMAR con el abogado: horario y textos de cada respuesta.
const RESPUESTAS = [
  { claves: ['divorcio', 'familia', 'alimentos', 'tenencia'], texto: 'Para consultas de familia (divorcio, alimentos, tenencia), escríbanos por WhatsApp y le indicamos si podemos atender su caso.' },
  { claves: ['penal', 'denuncia', 'fiscalia'], texto: 'Contamos con defensa penal estratégica y representación jurídica profesional.' },
  { claves: ['herencia', 'sucesion', 'testamento'], texto: 'Asesoramos en sucesiones y herencias como parte de nuestra práctica en Derecho Civil.' },
  { claves: ['laboral', 'despido', 'trabajo'], texto: 'Atendemos despidos arbitrarios, beneficios laborales, indemnizaciones y asesoría empresarial.' },
  { claves: ['constitucional', 'amparo', 'habeas'], texto: 'Atendemos la defensa de derechos fundamentales mediante procesos constitucionales. Agende una consulta para evaluar su caso.' },
  { claves: ['administrativo', 'sancion', 'reclamo'], texto: 'Le asesoramos en procedimientos, recursos y reclamos ante entidades del Estado. Agende una consulta para revisar su situación.' },
  { claves: ['civil'], texto: 'En Derecho Civil atendemos contratos, sucesiones, herencias, propiedad, indemnizaciones y conflictos patrimoniales.' },
  { claves: ['contrato'], texto: 'Elaboramos y revisamos contratos civiles y laborales. Agende una consulta para evaluar su caso.' },
  { claves: ['demanda'], texto: 'Evaluamos su caso y le orientamos sobre la vía legal más adecuada. Agende una consulta para revisar su situación.' },
  { claves: ['honorario', 'precio', 'costo', 'tarifa', 'cuesta', 'cuanto cuesta'], texto: 'Los honorarios dependen de cada caso. Agende una consulta y le indicaremos el costo según su situación.' },
  { claves: ['horario', 'hora', 'atienden'], texto: 'Atendemos de lunes a viernes de 8:00 AM a 6:00 PM.' },
  { claves: ['ubicacion', 'direccion', 'donde'], texto: 'Nos ubicamos en Jr. Pedro Puelles 507 - Huánuco.' }
];

const RESPUESTA_POR_DEFECTO = 'Gracias por comunicarse con EVL Abogados. Para orientarlo mejor, escríbanos por WhatsApp o agende una consulta.';

function mensajeInicial() {
  return '<div class="bot-msg">Hola 👋 Bienvenido a EVL Abogados.<br><br>Soy el asistente virtual del estudio (respuestas automáticas).<br><br>Puede consultar sobre:<br><br>• Derecho Penal<br>• Derecho Civil<br>• Derecho Laboral<br>• Derecho Constitucional<br>• Derecho Administrativo<br>• Herencias<br>• Contratos<br>• Demandas<br>• Horarios<br>• Ubicación<br>• Honorarios</div>';
}

function normalizar(texto) {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

function buscarRespuesta(textoNormalizado) {
  const palabras = textoNormalizado.split(/[^a-z0-9]+/).filter(Boolean);
  const coincide = (clave) => clave.includes(' ')
    ? textoNormalizado.includes(clave)
    : palabras.some((palabra) => palabra.startsWith(clave));
  const encontrada = RESPUESTAS.find((r) => r.claves.some(coincide));
  return encontrada ? encontrada.texto : RESPUESTA_POR_DEFECTO;
}

function agregarMensaje(clase, texto) {
  const div = document.createElement('div');
  div.className = clase;
  div.textContent = texto;
  chatArea.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function abrirChatbot() {
  chatbotWindow.style.display = 'block';
  chatbotToggle.setAttribute('aria-expanded', 'true');
  if (!chatArea.children.length) chatArea.innerHTML = mensajeInicial();
  chatInput.focus();
}

function cerrarChatbot() {
  chatbotWindow.style.display = 'none';
  chatbotToggle.setAttribute('aria-expanded', 'false');
}

chatbotToggle.addEventListener('click', () => {
  if (chatbotWindow.style.display === 'block') cerrarChatbot();
  else abrirChatbot();
});

document.getElementById('chatbotClose').addEventListener('click', cerrarChatbot);

chatForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const mensaje = chatInput.value.trim();
  if (!mensaje) return;
  agregarMensaje('user-msg', mensaje);
  const respuesta = buscarRespuesta(normalizar(mensaje));
  setTimeout(() => agregarMensaje('bot-msg', respuesta), 500);
  chatInput.value = '';
});

/* ===== Tecla Escape: cierra el chat y el menú ===== */
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  cerrarChatbot();
  setMenu(false);
});