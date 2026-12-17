// ======= TAGS DO SITE (Google Ads, GA4, Meta) — edite só aqui =======
// Vale para a página inicial e para a anamnese. Campo vazio = desligado.
var TAGS = {
  // Google Ads (conta Felipe Personal 625-679-2735)
  googleAds: 'AW-18605103724',
  // Rótulos de conversão (Google Ads > Metas > Conversões > a conversão > Configurar tag).
  // Formato: 'AW-18605103724/AbCdEfGhIjk'
  conversaoWhatsapp: 'AW-18605103724/UO9JCJWz084dEOy0zadF',   // clique em qualquer botão de WhatsApp
  conversaoAnamnese: 'AW-18605103724/-s1NCIDJzM4dEOy0zadF',   // envio da anamnese
  // Google Analytics 4 (Analytics > Administrador > Fluxos de dados > ID da métrica). Ex.: 'G-ABC123XYZ9'
  ga4: '',
  // Pixel do Meta (Gerenciador de Eventos). Ex.: '1234567890123456'
  metaPixel: '',
  // Valor de 1 cliente, usado nas conversões
  valor: 80.0
};

(function () {
  var primeiro = TAGS.googleAds || TAGS.ga4;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  if (primeiro) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + primeiro;
    document.head.appendChild(s);
    gtag('js', new Date());
    if (TAGS.googleAds) gtag('config', TAGS.googleAds);
    if (TAGS.ga4) gtag('config', TAGS.ga4);
  }

  if (TAGS.metaPixel) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', TAGS.metaPixel);
    fbq('track', 'PageView');
  }

  // Registra o lead em todas as ferramentas e depois segue (abre o WhatsApp).
  // tipo: 'whatsapp' ou 'anamnese'. Segue mesmo se as tags estiverem bloqueadas.
  window.registrarLead = function (tipo, detalhe, seguir) {
    var foi = false;
    function ir() { if (!foi) { foi = true; seguir(); } }
    var rotulo = tipo === 'anamnese' ? TAGS.conversaoAnamnese : TAGS.conversaoWhatsapp;
    try {
      if (rotulo) gtag('event', 'conversion', { send_to: rotulo, value: TAGS.valor, currency: 'BRL', event_callback: ir });
      if (tipo === 'anamnese') gtag('event', 'anamnese_enviada', { value: TAGS.valor, currency: 'BRL' });
      else gtag('event', 'generate_lead', { method: 'whatsapp', botao: detalhe || '', value: TAGS.valor, currency: 'BRL' });
      if (window.fbq) fbq('track', tipo === 'anamnese' ? 'Lead' : 'Contact', { value: TAGS.valor, currency: 'BRL' });
    } catch (e) {}
    setTimeout(ir, rotulo ? 800 : 0);
  };
})();
