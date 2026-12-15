// Rótulos de la edición ES. Las fotografías y las medidas del original se conservan.
// Las coordenadas de las líneas se expresan sobre el tamaño natural de cada portada.
(() => {
  'use strict';
  const titles = [
    ['Farmacología,', 'prescripción y', 'antibioticoterapia'],
    ['Accidentes,', 'complicaciones', 'y emergencias'],
    ['Instrumental,', 'colgajos, suturas y', 'hemostáticos']
  ];
  const inks = ['#4e0011','#3c0010','#44000e'];
  const atlas = 'ATLAS VISUAL DE CTBMF';
  const edition = '10 MÓDULOS  |  253 PÁGINAS';
  const pages = '30 TEMAS CLÍNICOS  |  63 PÁGINAS';

  function labels(host, name) {
    // Cada bloque contiene líneas de texto HTML que se escalan con el libro.
    function block(x, y, w, h, ink, angle, lines, skew = 0) {
      const label = document.createElement('span');
      label.style.cssText = 'position:absolute;display:flex;flex-direction:column;justify-content:center;white-space:nowrap;text-align:left;color:#fff9f1;font-family:"Figtree Variable",Arial,sans-serif;transform-origin:0 0;letter-spacing:0;text-transform:none;';
      Object.assign(label.style, {
        left:x+'px',top:y+'px',width:w+'px',height:h+'px',backgroundColor:ink,
        transform:'rotate('+angle+'deg) skewX('+skew+'deg)',
        boxShadow:'0 0 '+Math.min(7,w/44)+'px '+Math.min(5,w/70)+'px '+ink
      });
      for (const [copy, size, weight=750, spacing=0, lh=1.11] of lines) {
        const line = document.createElement('span');
        line.style.cssText = 'display:block;margin:0;padding:0;text-align:left;white-space:nowrap;color:inherit;font-family:inherit;font-style:normal;transform-origin:left center;';
        Object.assign(line.style, {fontSize:size+'px',fontWeight:String(weight),letterSpacing:spacing+'px',lineHeight:String(lh)});
        line.textContent = copy;
        label.append(line);
      }
      host.append(label);
    }
    const vol = (size,spacing) => [['VOLUMEN I',size,850,spacing]];
    const guide = (i,size) => titles[i].map(line=>[line,size,770]);
    if (name === 'atlas-vol1') {
      block(328,286,530,166,'#330009',-1.9,[
        ['CIRUGÍA Y',34,420,2,1.3],['TRAUMATOLOGÍA',52,850,1],['BUCOMAXILOFACIAL',51,850]
      ]);
      block(340,452,272,24,'#340009',-2,[[atlas,16,500,1]]);
      block(336,1023,526,76,'#44000a',-2.8,vol(61,6));
      block(345,1102,310,22,'#44000a',-2.8,[[edition,15,500,1]]);
    } else if (name === 'colecao-completa') {
      block(93,240,293,95,'#36000a',1.1,[['CIRUGÍA Y',19,500,1],['TRAUMATOLOGÍA',30,850],['BUCOMAXILOFACIAL',29,850]]);
      block(94,340,210,19,'#370009',1,[[atlas,12,470,1]]);
      block(102,684,280,45,'#350008',-1,vol(34,3));
      block(101,732,250,19,'#360008',-1.3,[[edition,13,500,1]]);
      [[473,261,740],[833,245,723],[1204,272,743]].forEach(([x,y,foot],i)=>{
        const ink=inks[i];
        block(x,y,266,20,ink,1.2,[[atlas,12,720,.5]]);
        block(x,y+44,276,28,ink,1,[['GUÍA COMPLEMENTARIA 0'+(i+1),13,740,.5]]);
        block(x,y+73,282,122,ink,1,[['Guía visual de',18,450,0,1.4],...guide(i,27)]);
        block(x,foot,247,20,ink,-.6,[[pages,12,730,.5]]);
      });
    } else if (name === 'hero-colecao') {
      block(329,288,278,88,'#49010d',1.5,[['CIRUGÍA Y',17,450,1],['TRAUMATOLOGÍA',27,860,.5],['BUCOMAXILOFACIAL',26,860,.3]]);
      block(330,376,205,17,'#44010e',.6,[[atlas,11,500,1]]);
      block(335,695,263,36,'#51000f',-1,vol(30,3));
      block(336,732,213,15,'#50000f',-1,[[edition,10,650,.5]]);
      [[86,314,730,'#530111'],[655,321,723,'#48010f']].forEach(([x,y,foot,ink],i)=>{
        block(x,y,175,15,ink,.7,[[atlas,9,720,.4]]);
        block(x,y+37,182,96,ink,.5,[['GUÍA COMPLEMENTARIA 0'+(i+1),9,680,.45,2.4],...guide(i,19)]);
        block(x,foot,175,15,ink,-1,[[pages,9,700,.4]]);
      });
      // En la tableta, mostrar la misma página de la Guía 03 en español.
      const tablet = document.createElement('span');
      tablet.style.cssText = 'position:absolute;left:908px;top:323px;width:294px;height:444px;border-radius:5px;transform:perspective(2600px) rotateY(-5deg);background:url("muestras/guia3-3-mini.webp") center/100% 100% no-repeat #fffaf6';
      host.append(tablet);
      block(154,825,217,57,'#47000d',3,[['CIRUGÍA Y',11,480,.7],['TRAUMATOLOGÍA',18,850],['BUCOMAXILOFACIAL',18,850]],-10);
      block(139,882,175,14,'#42000d',3,[[atlas,9,500,.8]],-10);
      block(83,1058,244,29,'#4a000a',2.8,vol(25,3),-10);
      block(75,1089,200,15,'#47000e',2.8,[[edition,9,580,.5]],-10);
      [[408,815,378,1090,-5],[642,813,642,1091,1],[886,814,936,1091,13]].forEach(([x,y,fx,fy,skew],i)=>{
        const ink=['#610215','#570113','#59010f'][i];
        block(x,y,176,16,ink,2,[[atlas,9,700,.46]],skew);
        block(x+(i===2?5:0),y+23,i===2?212:194,78,ink,1.6,[['GUÍA COMPLEMENTARIA 0'+(i+1),9,740,.15,1.95],...guide(i,17)],skew);
        block(fx,fy,204,19,ink,.5,[[pages,10,600,.5]],skew);
      });
    } else {
      const i = ['guia-farmacologia','guia-emergencias','guia-instrumental'].indexOf(name);
      if (i < 0) return;
      const ink=inks[i];
      block(309,243,414,27,ink,-1.9,[[atlas,16,700,1]]);
      block(309,308,560,207,ink,-2,[
        ['GUÍA COMPLEMENTARIA 0'+(i+1),18,740,.8,2.3],['Guía visual de',26,450,0,1.5],
        ...guide(i,i===2?43:44)
      ]);
      block(310,1107,313,25,ink,-2.6,[[pages,15,720,.6]]);
    }
  }
  if (typeof ResizeObserver === 'undefined') return;
  const refs = new Map();
  function update(img) {
    const {host,clip,w,h} = refs.get(img);
    const cover = img.classList.contains('mockup-real__base');
    const bw = img.clientWidth, bh = img.clientHeight;
    if (!bw || !bh) return;
    const scale = (cover ? Math.max : Math.min)(bw/w, bh/h);
    Object.assign(clip.style,{left:(img.offsetLeft+img.clientLeft)+'px',top:(img.offsetTop+img.clientTop)+'px',width:bw+'px',height:bh+'px'});
    host.style.transform = 'translate('+((bw-scale*w)/2)+'px,'+((bh-scale*h)/2)+'px) scale('+scale+')';
    for (const label of host.children) {
      for (const line of label.children) {
        line.style.transform = line.scrollWidth > label.clientWidth ? 'scaleX(' + label.clientWidth/line.scrollWidth + ')' : '';
      }
    }
  }
  const observer = new ResizeObserver(entries => entries.forEach(({target}) => update(target)));
  for (const img of document.querySelectorAll('img[src^="mockups/"]')) {
    const parent=img.parentElement;
    if (getComputedStyle(parent).position === 'static') parent.style.position='relative';
    const clip=document.createElement('span'), host=document.createElement('span');
    clip.setAttribute('aria-hidden','true');
    clip.style.cssText='position:absolute;display:block;pointer-events:none;user-select:none;overflow:hidden;';
    host.style.cssText='display:block;position:absolute;left:0;top:0;transform-origin:0 0;';
    labels(host, img.getAttribute('src').split('/').pop().split('.')[0]);
    clip.append(host);
    img.after(clip);
    refs.set(img,{host,clip,w:Number(img.getAttribute('width')),h:Number(img.getAttribute('height'))});
    update(img);
    observer.observe(img);
  }
  document.fonts.ready.then(()=>refs.forEach((_,img)=>update(img)));
})();
