// Monta a mensagem e o link de cada musico. A senha do Wi-Fi fica neste celular e vai so depois do # do link,
// parte que o navegador nao envia ao servidor.
(function () {
  var rede = document.getElementById('rede'), senha = document.getElementById('senha'), ver = document.getElementById('ver');
  try { var g = JSON.parse(localStorage.getItem('retornos_wifi') || '{}'); rede.value = g.rede || ''; senha.value = g.senha || ''; } catch (e) {}
  var salvo = document.createElement('p'); salvo.setAttribute('role', 'status'); salvo.style.cssText = 'color:#7ee08a;font-weight:600'; ver.after(salvo);
  function situacao() {
    var ok = false;
    try { var s = JSON.parse(localStorage.getItem('retornos_wifi') || '{}'); ok = !!s.rede && !!s.senha && s.rede === rede.value && s.senha === senha.value; } catch (e) {}
    salvo.textContent = ok ? 'Salvo neste celular ✓' : ''; salvo.hidden = !ok;
  }
  function guardar() { try { localStorage.setItem('retornos_wifi', JSON.stringify({ rede: rede.value, senha: senha.value })); } catch (e) {} situacao(); }
  situacao();
  rede.addEventListener('input', guardar); senha.addEventListener('input', guardar);
  ver.addEventListener('click', function () {
    var abrir = senha.type === 'password'; senha.type = abrir ? 'text' : 'password'; ver.textContent = abrir ? 'Esconder senha' : 'Mostrar senha';
  });
  function avisar(b, t) { var a = b.dataset.t || (b.dataset.t = b.textContent); b.textContent = t; setTimeout(function () { b.textContent = a; }, 2000); }
  document.querySelectorAll('li[data-pasta]').forEach(function (li) {
    var bs = li.querySelectorAll('.bt');
    if (bs.length < 2) return;
    bs[0].removeAttribute('target'); bs[0].href = '#'; bs[0].setAttribute('role', 'button');
    function link() {
      var u = new URL('../' + li.dataset.pasta + '/', location.href).href;
      if (!rede.value.trim() || !senha.value) return u;
      return u + '#wifi=' + btoa(unescape(encodeURIComponent(JSON.stringify([rede.value.trim(), senha.value])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    function pronto(b) {
      if (rede.value.trim() && senha.value) return true;
      avisar(b, 'Falta o Wi-Fi'); (rede.value.trim() ? senha : rede).focus(); return false;
    }
    function copiar(b, t) { navigator.clipboard.writeText(t).then(function () { avisar(b, 'Copiado'); }, function () { avisar(b, 'Não copiou'); }); }
    bs[0].addEventListener('click', function (e) {
      e.preventDefault();
      if (!pronto(bs[0])) return;
      var t = 'Paz! Este é o aplicativo do retorno de ' + li.dataset.nome + ' na mesa de som. Com ele você ajusta o seu próprio retorno pelo celular.\n\nAbra no Safari (iPhone) ou no Chrome (Android) e siga os passos da tela:\n' + link() + '\n\nEste link tem a senha do Wi-Fi da mesa, então não repasse.';
      if (navigator.share) navigator.share({ text: t }).catch(function (e) { if (e.name !== 'AbortError') copiar(bs[0], t); });
      else copiar(bs[0], t);
    });
    bs[1].addEventListener('click', function () { if (pronto(bs[1])) copiar(bs[1], link()); });
  });
})();
