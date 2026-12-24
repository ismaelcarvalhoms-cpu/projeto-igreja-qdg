// Monta a mensagem e o link de cada musico
document.querySelectorAll('li[data-pasta]').forEach(function (li) {
  var zap = li.querySelector('a[target]'), copiar = li.querySelector('button');
  if (!zap) return;
  var url = new URL('../' + li.dataset.pasta + '/', location.href).href;
  var texto = 'Paz! Este é o aplicativo do retorno de ' + li.dataset.nome + ' na mesa de som. Com ele você ajusta o seu próprio retorno pelo celular.\n\nAbra no Safari (iPhone) ou no Chrome (Android) e siga os passos da tela:\n' + url + '\n\nInstala uma vez só. Na igreja, é só conectar no Wi-Fi da mesa e abrir o ícone.';
  zap.href = 'https://wa.me/?text=' + encodeURIComponent(texto);
  copiar.addEventListener('click', function () {
    navigator.clipboard.writeText(url).then(function () {
      copiar.textContent = 'Copiado';
      setTimeout(function () { copiar.textContent = 'Copiar link'; }, 1800);
    }, function () { window.prompt('Copie o link:', url); });
  });
});
