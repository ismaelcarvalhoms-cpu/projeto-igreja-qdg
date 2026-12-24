// Reconhece o celular e mostra o jeito certo de instalar. Aberto pelo icone, vai direto ao painel.
(function () {
  'use strict';
  var ua = navigator.userAgent, pasta = document.body.dataset.pasta, base = document.body.dataset.base || '', tela = document.querySelector('main');
  var acao = document.getElementById('acao'), passos = document.getElementById('passos'), nota = document.getElementById('nota');
  var iphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var peloIcone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(base + '/sw.js').catch(function () {});
  if (navigator.storage && navigator.storage.persist && peloIcone) navigator.storage.persist().catch(function () {});

  function abrirPainel() { tela.hidden = true; window.__abrirRetornos(); }
  if (peloIcone && !iphone) return abrirPainel();

  function botao(txt, fn, sec) { var b = document.createElement('button'); b.type = 'button'; b.className = 'bt' + (sec ? ' sec' : ''); b.textContent = txt; b.addEventListener('click', fn); acao.append(b); return b; }
  function link(txt, href, sec) { var a = document.createElement('a'); a.className = 'bt' + (sec ? ' sec' : ''); a.textContent = txt; a.href = href; acao.append(a); return a; }
  function lista(ts) { passos.replaceChildren.apply(passos, ts.map(function (t) { var l = document.createElement('li'); l.textContent = t; return l; })); passos.hidden = false; }
  function dizer(t) { nota.textContent = t; nota.hidden = false; }
  // Wi-Fi da mesa: chega so pelo link pessoal, depois do #
  var wifi = null;
  try {
    var w = /[#&]wifi=([\w-]+)/.exec(location.hash);
    if (w) { w = JSON.parse(decodeURIComponent(escape(atob(w[1].replace(/-/g, '+').replace(/_/g, '/'))))); if (typeof w[0] === 'string' && typeof w[1] === 'string' && w[0] && w[0].length <= 32 && w[1].length >= 8 && w[1].length <= 63) wifi = w; }
  } catch (e) {}
  function xml(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function uuid() { return 'xxxxxxxx-xxxx-4xxx-axxx-xxxxxxxxxxxx'.replace(/x/g, function () { return Math.floor(Math.random() * 16).toString(16).toUpperCase(); }); }
  function b64(t) { return btoa(unescape(encodeURIComponent(t))); }
  function pegar(u) { return fetch(base + u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r; }); }
  // Ao abrir, o icone usa a versao mais nova do site; sem internet, usa a copia gravada nele
  // Perfil da Apple: o icone com o aplicativo inteiro dentro e, se veio no link, o Wi-Fi da mesa
  function perfil() {
    return Promise.all([pegar('/painel.js').then(function (r) { return r.text(); }), pegar('/icones/180.png').then(function (r) { return r.arrayBuffer(); })]).then(function (v) {
      if (v[0].indexOf('__RETORNO_APP') < 0) throw 0;
      var html = '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><title>Retornos</title><style>html,body{margin:0;background:#0d0f12}</style></head><body><script>window.__RETORNO_APP=true;window.__RETORNO_MESA=' + JSON.stringify(window.__RETORNO_MESA) + ';window.__RETORNO_SO=' + Number(window.__RETORNO_SO) + ';window.__RETORNO_COMPLETA=' + !!window.__RETORNO_COMPLETA + ';function __local(){if(!window.__retornoUI24){' + v[0] + '\n}}<\/script><script>(function(){var f=0,s=document.createElement("script");function c(){if(!f){f=1;__local()}}s.src=' + JSON.stringify(location.origin + base + '/painel.js?d=') + '+Math.floor(Date.now()/3e5);s.onload=s.onerror=c;setTimeout(c,2500);document.body.appendChild(s)})()<\/script></body></html>';
      var icone = btoa(String.fromCharCode.apply(null, new Uint8Array(v[1]))), id = 'br.imoisesconecta.retornos.' + pasta, nome = xml(document.body.dataset.nome);
      function k(c, x) { return '<key>' + c + '</key>' + x; }
      function str(c, x) { return k(c, '<string>' + x + '</string>'); }
      function parte(tipo, fim, titulo, resto) { return '<dict>' + str('PayloadType', tipo) + k('PayloadVersion', '<integer>1</integer>') + str('PayloadIdentifier', id + fim) + str('PayloadUUID', uuid()) + str('PayloadDisplayName', titulo) + resto + '</dict>'; }
      var itens = parte('com.apple.webClip.managed', '.icone', nome, str('Label', nome) + str('URL', 'data:text/html;charset=utf-8;base64,' + b64(html)) + k('Icon', '<data>' + icone + '</data>') + k('FullScreen', '<true/>') + (Number(window.__RETORNO_SO) ? k('IgnoreManifestScope', '<true/>') : '') + k('IsRemovable', '<true/>') + k('Precomposed', '<true/>'));
      if (wifi) itens += parte('com.apple.wifi.managed', '.wifi', 'Wi-Fi da mesa', str('SSID_STR', xml(wifi[0])) + k('HIDDEN_NETWORK', '<false/>') + k('AutoJoin', '<true/>') + str('EncryptionType', 'WPA') + str('Password', xml(wifi[1])));
      return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">' + parte('Configuration', '', nome, str('PayloadOrganization', 'iMoisés Conecta') + str('PayloadDescription', 'Coloca o aplicativo de retornos na tela de início. ' + (wifi ? 'Também configura o Wi-Fi da mesa.' : 'Não muda nenhuma outra configuração.')) + k('PayloadRemovalDisallowed', '<false/>') + k('PayloadContent', '<array>' + itens + '</array>')) + '</plist>';
    });
  }
  // Guarda o perfil neste celular e o entrega por um endereco normal, com nome e tipo da Apple (ver sw.js)
  function servir(t) {
    if (!('serviceWorker' in navigator) || !window.caches) return Promise.reject();
    var u = base + '/ios/' + document.body.dataset.nome.normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').replace(/ +/g, '-') + '.mobileconfig';
    return navigator.serviceWorker.ready.then(function () {
      return navigator.serviceWorker.controller || new Promise(function (ok) { navigator.serviceWorker.addEventListener('controllerchange', ok); setTimeout(ok, 4000); });
    }).then(function () { return caches.open('perfil-ios'); }).then(function (c) {
      return c.put(u, new Response(t, { headers: { 'Content-Type': 'application/x-apple-aspen-config' } }));
    }).then(function () { return u; });
  }
  function mostrarWifi() {
    if (!wifi) return;
    var c = document.createElement('div'), n = document.createElement('p'), b = document.createElement('button');
    n.textContent = 'Wi-Fi da mesa: ' + wifi[0]; b.type = 'button'; b.className = 'bt sec'; b.textContent = 'Copiar senha do Wi-Fi';
    b.addEventListener('click', function () { navigator.clipboard.writeText(wifi[1]).then(function () { b.textContent = 'Senha copiada'; }, function () { b.textContent = wifi[1]; }); });
    c.id = 'wifi'; c.append(n, b); nota.after(c);
  }

  function copiar() {
    var b = botao('Copiar o link', function () {
      navigator.clipboard.writeText(location.href).then(function () { b.textContent = 'Link copiado'; }, function () { dizer('Copie este link: ' + location.href); });
    }, true);
  }
  tela.hidden = false;

  if (iphone) {
    var safari = /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|GSA|DuckDuckGo|Brave|Instagram|FBA[NV]|WhatsApp/.test(ua);
    if (!safari) {
      dizer('No iPhone, a instalação só funciona pelo Safari. Se o botão não abrir, copie o link e cole no Safari.');
      link('Abrir no Safari', 'x-safari-' + location.href); copiar();
      return;
    }
    // Links data: e blob: nao funcionam bem no Safari para perfil; por isso o endereco normal, servido pelo sw.js
    var baixar = link('Preparando…', '#');
    baixar.setAttribute('aria-disabled', 'true');
    baixar.addEventListener('click', function (e) { if (baixar.hasAttribute('aria-disabled')) e.preventDefault(); });
    perfil().then(function (t) {
      // Folha de compartilhar do iPhone: mantem o nome do arquivo e tambem manda por AirDrop
      var arq = new File([t], document.body.dataset.nome + '.mobileconfig', { type: 'application/x-apple-aspen-config' });
      if (navigator.canShare && navigator.canShare({ files: [arq] })) botao('Enviar por AirDrop ou salvar', function () {
        navigator.share({ files: [arq] }).catch(function () {});
      }, true);
      return servir(t).then(function (u) {
        return fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).then(function (x) { if (x !== t) throw 0; baixar.href = u; });
      }).then(function () { baixar.removeAttribute('aria-disabled'); baixar.textContent = 'Baixar para iPhone'; }, function () {
        baixar.remove(); dizer('Atualize esta página para o botão de baixar aparecer.');
      });
    }).catch(function () { baixar.remove(); passos.hidden = true; dizer('Não consegui carregar o arquivo. Confira a internet e abra a página de novo.'); });
    lista(['Toque em "Baixar para iPhone" e em Permitir.',
      'Abra os Ajustes e toque em "Perfil Baixado", logo abaixo do seu nome.',
      'Toque em Instalar e digite o código do iPhone. O aviso "Não Assinado" é esperado.']);
    dizer((wifi ? 'Na igreja, o iPhone entra sozinho no Wi-Fi da mesa. É só abrir o ícone.' : 'Na igreja, conecte no Wi-Fi da mesa e abra o ícone.') + ' Se não aparecer "Perfil Baixado", abra o app Arquivos, entre em Downloads e toque no arquivo "Retorno".');
    return;
  }

  if (android) {
    var chrome = /Chrome\/(\d+)/.exec(ua), outro = /; wv\)|SamsungBrowser|Firefox|OPR\/|EdgA|DuckDuckGo|Instagram|FBA[NV]|WhatsApp/.test(ua) || !chrome;
    if (outro) {
      dizer('No Android, use o Chrome para instalar.');
      link('Abrir no Chrome', 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end'); copiar();
      return;
    }
    if (Number(chrome[1]) < 147) dizer('O seu Chrome está desatualizado. Atualize na Play Store antes de usar, senão ele pode não conectar à mesa.');
  }

  mostrarWifi();
  var convite = null, instalar = botao('Instalar aplicativo', function () {
    if (convite) { convite.prompt(); convite.userChoice.then(function () { convite = null; }); return; }
    lista(['Toque no menu ⋮ do Chrome.', 'Toque em "Adicionar à tela inicial" ou "Instalar aplicativo".', 'Na igreja, conecte no Wi-Fi da mesa e abra pelo ícone.']);
  });
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); convite = e; });
  window.addEventListener('appinstalled', function () {
    instalar.remove(); passos.hidden = true;
    dizer('Instalado. Na igreja, conecte no Wi-Fi da mesa, abra pelo ícone e toque em Permitir quando o celular perguntar sobre a rede local.');
  });
  botao('Abrir sem instalar', abrirPainel, true);
  if (!android) dizer('Para instalar no celular, abra este link nele.');
})();
