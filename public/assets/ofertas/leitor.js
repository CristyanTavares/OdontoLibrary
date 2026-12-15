(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const amostras = [...document.querySelectorAll('.sample')];
  const atlas = amostras.filter(a => a.dataset.book === 'atlas');
  const leitor = $('leitor');
  const folhas = leitor.querySelector('.book-spread');
  const estreito = matchMedia('(max-width: 640px)');
  const passo = () => estreito.matches ? 1 : 2;
  const zoom = $('zoom');
  const rolagem = zoom.querySelector('.rolagem');
  let inicio = 0;
  let grupo = [];
  let atual = 0;

  function mostrar(lugar) {
    const n = passo();
    inicio = Math.max(0, Math.min(lugar, atlas.length - n));
    inicio -= inicio % n;
    const paginas = atlas.slice(inicio, inicio + n);
    folhas.replaceChildren(...paginas.map(link => {
      const a = document.createElement('a');
      a.className = 'book-page';
      a.href = link.href;
      const img = new Image();
      img.alt = link.getAttribute('aria-label');
      img.src = link.href;
      img.onerror = () => {
        img.onerror = null;
        img.src = link.querySelector('img').src;
      };
      a.append(img);
      a.addEventListener('click', e => ampliar(e,link));
      return a;
    }));
    $('abrir').hidden = true;
    $('fechar').hidden = folhas.hidden = false;
    $('anterior').disabled = inicio === 0;
    $('proxima').disabled = inicio + n >= atlas.length;
    $('contador').textContent = (n === 2 ? `${inicio + 1}–${inicio + 2}` : inicio + 1) + ' / ' + atlas.length;
    $('legenda').textContent = 'PDF · PÁG. ' + paginas.map(p => p.dataset.page).join(' E ');
  }

  function virar(direcao) {
    const destino = inicio + direcao * passo();
    if (folhas.hidden || destino < 0 || destino >= atlas.length) return;
    const ativo = document.activeElement;
    mostrar(destino);
    if (ativo.disabled || !ativo.isConnected) {
      const controle = $('proxima').disabled ? $('anterior') : $('proxima');
      controle.focus({preventScroll:true});
    }
  }
  $('abrir').onclick = () => {
    mostrar(0);
    $('proxima').focus({preventScroll:true});
  };
  $('fechar').onclick = () => {
    $('fechar').hidden = folhas.hidden = true;
    $('abrir').hidden = false;
    $('anterior').disabled = $('proxima').disabled = true;
    $('contador').textContent = 'ATLAS';
    $('legenda').textContent = 'TOQUE PARA FOLHEAR';
    $('abrir').focus({preventScroll:true});
  };
  $('anterior').onclick = () => virar(-1);
  $('proxima').onclick = () => virar(1);
  estreito.addEventListener('change', () => { if (!folhas.hidden) mostrar(inicio); });
  leitor.hidden = false;

  // Os links continuam abrindo as imagens mesmo sem JavaScript ou suporte a dialog.
  function ampliar(evento, link) {
    if (!zoom.showModal || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    grupo = amostras.filter(a => a.dataset.book === link.dataset.book);
    exibir(grupo.indexOf(link));
    zoom.showModal();
    document.body.classList.add('modal-open');
  }

  function escala(grande) {
    $('ampliar').setAttribute('aria-pressed', String(grande));
    $('ampliar').setAttribute('aria-label', grande ? 'Reduzir imagem' : 'Ampliar imagem');
    rolagem.scrollTo(0, 0);
  }
  function exibir(indice) {
    if (indice < 0 || indice >= grupo.length) return;
    atual = indice;
    const link = grupo[atual];
    const titulo = link.querySelector('span').textContent;
    $('titulo-amostra').textContent = titulo + ' · Pág. ' + link.dataset.page;
    $('imagem').alt = titulo;
    $('imagem').onerror = () => {
      $('imagem').onerror = null;
      $('imagem').src = link.querySelector('img').src;
    };
    $('imagem').src = link.href;
    $('posicao').textContent = `${atual + 1} / ${grupo.length}`;
    $('voltar').disabled = atual === 0;
    $('avancar').disabled = atual === grupo.length - 1;
    escala(false);
  }

  amostras.forEach(a => a.addEventListener('click', e => ampliar(e, a)));
  const destaque = document.querySelector('[data-preview]');
  destaque.addEventListener('click', e => ampliar(e, atlas.find(a => a.href === destaque.href)));
  $('sair').onclick = () => zoom.close();
  zoom.addEventListener('close', () => {
    escala(false);
    document.body.classList.remove('modal-open');
  });
  zoom.addEventListener('click', e => { if (e.target === zoom) zoom.close(); });
  $('voltar').onclick = () => exibir(atual-1);
  $('avancar').onclick = () => exibir(atual+1);
  const grande = () => $('ampliar').getAttribute('aria-pressed') === 'true';
  $('ampliar').onclick = e => {
    const img = $('imagem');
    const r = img.getBoundingClientRect();
    const largura = Math.min(r.width, r.height * img.naturalWidth / img.naturalHeight);
    const altura = largura * img.naturalHeight / img.naturalWidth;
    const x = e.detail ? (e.clientX - r.left - (r.width - largura)/2) / largura : .5;
    const y = e.detail ? (e.clientY - r.top - (r.height - altura)/2) / altura : .5;
    escala(!grande());
    if (grande()) rolagem.scrollTo(x * img.clientWidth - rolagem.clientWidth/2, y * img.clientHeight - rolagem.clientHeight/2);
  };

  function navegacao(elemento, mudar) {
    elemento.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      mudar(e.key === 'ArrowRight' ? 1 : -1);
    });
    let toque;
    elemento.addEventListener('touchstart', e => {
      toque = e.touches.length === 1 && !grande() ? e.touches[0] : null;
    }, {passive:true});
    elemento.addEventListener('touchend', e => {
      if (!toque) return;
      const dx = e.changedTouches[0].clientX - toque.clientX;
      const dy = e.changedTouches[0].clientY - toque.clientY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) mudar(dx < 0 ? 1 : -1);
      toque = null;
    }, {passive:true});
  }
  navegacao(leitor, virar);
  navegacao(zoom, delta => exibir(atual + delta));
})();
