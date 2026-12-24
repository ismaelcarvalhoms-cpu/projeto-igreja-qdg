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
  function comWifi(t) {
    if (!wifi) return t;
    var id = 'br.imoisesconecta.retornos.' + pasta + '.wifi';
    var uuid = 'xxxxxxxx-xxxx-4xxx-axxx-xxxxxxxxxxxx'.replace(/x/g, function () { return Math.floor(Math.random() * 16).toString(16).toUpperCase(); });
    var bloco = '<dict><key>PayloadType</key><string>com.apple.wifi.managed</string><key>PayloadVersion</key><integer>1</integer><key>PayloadIdentifier</key><string>' + id + '</string><key>PayloadUUID</key><string>' + uuid + '</string><key>PayloadDisplayName</key><string>Wi-Fi da mesa</string><key>SSID_STR</key><string>' + xml(wifi[0]) + '</string><key>HIDDEN_NETWORK</key><false/><key>AutoJoin</key><true/><key>EncryptionType</key><string>WPA</string><key>Password</key><string>' + xml(wifi[1]) + '</string></dict>';
    return t.replace('</dict></array></dict></plist>', function () { return '</dict>' + bloco + '</array></dict></plist>'; })
      .replace('Não muda nenhuma outra configuração.', 'Também configura o Wi-Fi da mesa.');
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
    // O Safari ignora o nome de arquivos montados na pagina, entao o perfil vai com o tipo da Apple no proprio link
    var baixar = link('Preparando…', '#');
    baixar.setAttribute('aria-disabled', 'true');
    baixar.addEventListener('click', function (e) { if (baixar.hasAttribute('aria-disabled')) e.preventDefault(); });
    fetch(base + '/ios/' + pasta + '.txt').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      if (t.indexOf('<plist') < 0) throw 0;
      t = comWifi(t);
      baixar.href = URL.createObjectURL(new Blob([t], { type: 'application/octet-stream' })); baixar.download = document.body.dataset.nome + '.mobileconfig';
      // Reserva: folha de compartilhar do iPhone, que mantem o nome do arquivo
      var arq = new File([t], document.body.dataset.nome + '.mobileconfig', { type: 'application/x-apple-aspen-config' });
      if (navigator.canShare && navigator.canShare({ files: [arq] })) botao('Não abriu? Salvar em Arquivos', function () {
        navigator.share({ files: [arq] }).catch(function () {});
        dizer('Escolha "Salvar em Arquivos". Depois abra o app Arquivos e toque no arquivo salvo.');
      }, true);
      baixar.removeAttribute('aria-disabled'); baixar.textContent = 'Baixar para iPhone';
    }).catch(function () { baixar.remove(); passos.hidden = true; dizer('Não consegui carregar o arquivo. Confira a internet e abra a página de novo.'); });
    lista(['Toque em "Baixar para iPhone" e em Transferir ou Baixar. Se não baixar, use o botão cinza e escolha Salvar em Arquivos.',
      'Abra o app Arquivos (pasta azul), entre em Downloads e toque no arquivo "Retorno". Vai aparecer "Perfil Baixado". Toque em Fechar.',
      'Abra os Ajustes do iPhone, no topo, e toque em "Perfil Baixado", logo abaixo do seu nome.',
      'Toque em Instalar, digite o código do iPhone e confirme. O aviso "Não Assinado" é esperado: o perfil só cria o ícone' + (wifi ? ' e configura o Wi-Fi da mesa.' : '.'),
      wifi ? 'Na igreja, o iPhone entra sozinho no Wi-Fi da mesa. É só abrir pelo ícone.' : 'Na igreja, conecte no Wi-Fi da mesa e abra pelo ícone.']);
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
