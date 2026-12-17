(() => {
  'use strict';

  const O = window.Odonto;
  if (!O) return;

  const {
    $, $$, root, store, pageType,
    escapeHtml, normalizeText,
    assetUrl, homeUrl, specialtiesUrl, specialtyUrl,
    t, pick, getLangCode, onLanguageChange,
    specialtyBySlug, productById, productsBySpecialty, featuredReleases,
    buildProductCta, bookmarkButton,
    trackEvent, showToast
  } = O;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  // Ajusta links de navegação estáticos no HTML para funcionar tanto na Vercel quanto em preview .html/file://
  const syncStaticNavLinks = () => {
    $$('[data-nav="home"]').forEach(a => { a.href = homeUrl(); });
    $$('[data-nav="specialties"]').forEach(a => { a.href = specialtiesUrl(); });
    $$('[data-nav="suggest"]').forEach(a => { a.href = homeUrl('#proximos'); });
  };

  // =========================================================================
  // PÁGINA 1: HOME (/)
  // =========================================================================
  const initHomePage = () => {
    let activeSlide = 0;
    let carouselTimer = 0;
    let carouselPauseUntil = 0;
    let carouselHover = false;
    let carouselFocus = false;
    let carouselVisible = true;
    const AUTOPLAY_MS = 6500;

    let activeProfileId = profiles[0]?.id || 'graduacao';

    // --- Especialidades na Home (4 cards linkando para /especialidades/:slug) ---
    const renderHomeSpecialties = () => {
      const container = $('#home-specialties-tiles');
      if (!container) return;
      const homeOrder = ['endodontia', 'bucomaxilofacial', 'protese', 'odontopediatria'];
      container.innerHTML = homeOrder.map(slug => {
        const spec = specialtyBySlug(slug);
        if (!spec) return '';
        return `
          <a class="tile ${escapeHtml(spec.theme)}" href="${escapeHtml(specialtyUrl(spec.slug))}">
            <img src="${escapeHtml(assetUrl(spec.artImage))}" alt="" loading="lazy">
            <span>${escapeHtml(pick(spec.shortName || spec.name))}</span>
          </a>`;
      }).join('');
    };

    // --- Carrossel de Últimos Lançamentos (Autoplay + Progresso + Controles Manuais Desktop/Mobile) ---
    const updateCarouselUI = () => {
      const list = featuredReleases();
      const total = list.length;
      const counter = $('#carousel-counter');
      if (counter && total) {
        counter.textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
      $$('#releases-dots .release-dot').forEach((dot, idx) => {
        const isCurrent = idx === activeSlide;
        dot.setAttribute('aria-current', isCurrent ? 'true' : 'false');
        // Reinicia a barra de progresso animada no dot ativo
        if (isCurrent) {
          dot.classList.remove('is-progressing');
          void dot.offsetWidth;
          if (!motion.matches && total > 1) dot.classList.add('is-progressing');
        } else {
          dot.classList.remove('is-progressing');
        }
      });
    };

    const pauseCarousel = (ms = 10000) => {
      carouselPauseUntil = Math.max(carouselPauseUntil, Date.now() + ms);
    };

    const goToSlide = (index, smooth = true) => {
      const track = $('#releases-track');
      const total = featuredReleases().length;
      if (!track || !total) return;
      activeSlide = ((index % total) + total) % total;
      track.scrollTo({
        left: activeSlide * track.clientWidth,
        behavior: smooth && !motion.matches ? 'smooth' : 'auto'
      });
      updateCarouselUI();
    };

    const startCarouselAutoplay = () => {
      clearInterval(carouselTimer);
      if (motion.matches || featuredReleases().length < 2) return;
      carouselTimer = setInterval(() => {
        const panel = $('#panel');
        if (
          motion.matches ||
          (panel && panel.open) ||
          document.hidden ||
          carouselHover ||
          carouselFocus ||
          !carouselVisible ||
          root.classList.contains('opening') ||
          Date.now() < carouselPauseUntil
        ) return;
        goToSlide(activeSlide + 1, true);
      }, AUTOPLAY_MS);
    };

    const renderReleases = () => {
      const track = $('#releases-track');
      const dots = $('#releases-dots');
      if (!track || !dots) return;
      const list = featuredReleases();
      if (activeSlide >= list.length) activeSlide = 0;

      track.innerHTML = list.map((product, index) => {
        const spec = specialtyBySlug(product.specialtyId);
        const loadingAttr = index === 0 ? 'eager' : 'lazy';
        const highlights = (product.highlights || []).map(item =>
          `<li><svg><use href="#check"/></svg><span>${escapeHtml(pick(item))}</span></li>`
        ).join('');

        const spreads = (product.spreadsByLang && product.spreadsByLang[getLangCode()]) || (Array.isArray(product.spreads) ? product.spreads : []);
        const spread1 = spreads[0] ? assetUrl(spreads[0]) : '';
        const spread2 = spreads[1] ? assetUrl(spreads[1]) : '';
        const coverSrc = assetUrl(product.coverImage);
        const is3d = product.coverStyle === '3d';

        const visual = `
          <div class="release-stage ${is3d ? 'is-3d' : 'is-2d'}">
            ${spread2 ? `<img class="stage-spread spread-back" src="${escapeHtml(spread2)}" alt="" loading="${loadingAttr}">` : ''}
            ${spread1 ? `<img class="stage-spread spread-mid" src="${escapeHtml(spread1)}" alt="" loading="${loadingAttr}">` : ''}
            <figure class="stage-cover ${is3d ? 'cover-3d' : 'cover-2d'}">
              <img src="${escapeHtml(coverSrc)}" alt="${escapeHtml(pick(product.name))}" loading="${loadingAttr}">
            </figure>
          </div>`;

        const primaryCta = buildProductCta(product, 'carrossel', 'knowOffer', 'primary');
        const areaLink = spec
          ? `<a class="secondary with-icon" href="${escapeHtml(specialtyUrl(spec.slug))}"><span>${escapeHtml(t('seeAllInArea'))}</span><svg><use href="#external"/></svg></a>`
          : '';

        return `
          <article class="release-slide theme-${escapeHtml(product.theme)}" data-slide-index="${index}">
            <div class="slide-inner">
              <div class="slide-copy">
                <div class="slide-meta">
                  <span class="slide-badge">${escapeHtml(pick(product.releaseBadge))}</span>
                  <span class="slide-lang">${escapeHtml(pick(product.volumeLabel))}</span>
                  <span class="slide-lang">${escapeHtml((product.languagesAvailable || ['PT-BR']).join(' · '))}</span>
                  ${spec ? `<span class="slide-area">${escapeHtml(pick(spec.name))}</span>` : ''}
                </div>
                <h3 class="slide-title">${escapeHtml(pick(product.name))}</h3>
                <p class="slide-pitch">${escapeHtml(pick(product.pitch))}</p>
                <ul class="slide-highlights">${highlights}</ul>
                <div class="slide-actions">
                  ${primaryCta}
                  ${areaLink}
                </div>
              </div>
              <div class="slide-visual">${visual}</div>
            </div>
          </article>`;
      }).join('');

      dots.innerHTML = list.map((product, index) => `
        <button type="button" class="release-dot" data-slide="${index}" aria-current="${index === activeSlide ? 'true' : 'false'}"
          aria-label="${escapeHtml(`${t('goToSlide')} ${index + 1}: ${pick(product.name)}`)}"></button>`).join('');

      requestAnimationFrame(() => goToSlide(activeSlide, false));
      startCarouselAutoplay();
    };

    // --- Seletor Rápido por Perfil (substitui Trilhas) ---
    const renderProfileSelector = () => {
      const tabsEl = $('#profile-tabs');
      const panelEl = $('#profile-panel');
      if (!tabsEl || !panelEl) return;

      const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0];
      if (!activeProfile) return;
      activeProfileId = activeProfile.id;

      tabsEl.innerHTML = profiles.map(profile => {
        const selected = profile.id === activeProfileId;
        return `
          <button type="button" class="profile-tab tone-${escapeHtml(profile.theme)}" role="tab"
            id="tab-${escapeHtml(profile.id)}"
            aria-selected="${selected}"
            aria-controls="profile-panel"
            data-profile="${escapeHtml(profile.id)}">
            <span class="profile-tab-icon"><svg><use href="#${escapeHtml(profile.icon)}"/></svg></span>
            <span>${escapeHtml(pick(profile.label))}</span>
          </button>`;
      }).join('');

      const cardsHtml = activeProfile.recommendations.map(rec => {
        const product = productById(rec.productId);
        if (!product) return '';
        const spec = specialtyBySlug(product.specialtyId);
        const isUpcoming = product.status === 'upcoming';
        const cta = buildProductCta(product, `perfil_${activeProfile.id}`, 'knowOffer', 'primary');

        return `
          <article class="profile-card ${isUpcoming ? 'is-upcoming' : ''}">
            <div class="profile-card-visual theme-${escapeHtml(product.theme)}">
              <div class="profile-card-badges">
                <span class="pill-volume">${escapeHtml(pick(product.volumeLabel))}</span>
                ${isUpcoming ? `<span class="pill-soon">${escapeHtml(t('comingSoon'))}</span>` : ''}
              </div>
              <img class="profile-cover ${product.coverStyle === '3d' ? 'is-3d' : 'is-2d'}"
                src="${escapeHtml(assetUrl(product.coverImage))}" alt="${escapeHtml(pick(product.name))}" loading="eager" decoding="async">
            </div>
            <div class="profile-card-body">
              ${spec ? `<a class="profile-card-area" href="${escapeHtml(specialtyUrl(spec.slug))}">${escapeHtml(pick(spec.name))}</a>` : ''}
              <h3>${escapeHtml(pick(product.name))}</h3>
              <p class="profile-card-reason">${escapeHtml(pick(rec.reason))}</p>
              <div class="profile-card-actions">
                ${cta}
                ${bookmarkButton(product)}
              </div>
            </div>
          </article>`;
      }).join('');

      panelEl.setAttribute('aria-labelledby', `tab-${activeProfile.id}`);
      panelEl.innerHTML = `
        <div class="profile-summary">
          <p class="profile-summary-label">${escapeHtml(t('profileRecommendedLabel'))}</p>
          <p class="profile-summary-headline">${escapeHtml(pick(activeProfile.headline))}</p>
        </div>
        <div class="profile-grid">${cardsHtml}</div>`;
    };

    // --- Próximos lançamentos + chips de sugestão + FAQ ---
    const renderUpcomingAndFaq = () => {
      const upGrid = $('#upcoming-grid');
      if (upGrid) {
        upGrid.innerHTML = upcoming.map(item => `
          <article class="upcoming-card theme-${escapeHtml(item.theme)}">
            <div class="upcoming-top">
              <span class="upcoming-icon"><svg><use href="#${escapeHtml(item.icon)}"/></svg></span>
              <span class="status-pill">${escapeHtml(t('inProduction'))}</span>
            </div>
            <h3>${escapeHtml(pick(item.name))}</h3>
            <p>${escapeHtml(pick(item.focus))}</p>
          </article>`).join('');
      }

      const chipsBox = $('#suggest-chips');
      const topicInput = $('#suggest-topic');
      if (chipsBox) {
        const currentVal = normalizeText(topicInput?.value.trim() || '');
        chipsBox.innerHTML = suggestionChips.map(tuple => {
          const label = pick(tuple);
          const pressed = currentVal && normalizeText(label) === currentVal;
          return `<button type="button" class="chip" data-chip="${escapeHtml(label)}" aria-pressed="${pressed}">${escapeHtml(label)}</button>`;
        }).join('');
      }

      const faqBox = $('#faq-list');
      if (faqBox) {
        const openStates = $$('#faq-list details').map(d => d.open);
        faqBox.innerHTML = faqItems.map((item, idx) => `
          <details class="faq-item"${openStates[idx] ? ' open' : ''}>
            <summary><span>${escapeHtml(pick(item.q))}</span><svg><use href="#down"/></svg></summary>
            <p>${escapeHtml(pick(item.a))}</p>
          </details>`).join('');
      }
    };

    // --- Formulário de Sugestões / Lista de Espera ---
    const bindSuggestionForm = () => {
      const form = $('#suggest-form');
      const topicInput = $('#suggest-topic');
      const emailInput = $('#suggest-email');
      const feedbackEl = $('#suggest-feedback');
      if (!form || !topicInput || !emailInput || !feedbackEl) return;

      // Pré-preenche se veio de outra página clicando em "Avise-me no lançamento"
      const urlTopic = new URLSearchParams(location.search).get('topic');
      if (urlTopic && !topicInput.value) {
        topicInput.value = urlTopic.trim().slice(0,160);
      }

      const permission = $('#suggest-permission');
      const consent = $('#suggest-consent');
      const submit = $('button[type="submit"]', form);
      const label = $('span', submit);
      let requestId = null;
      let lastFeedback = null;
      const showFeedback = (key, error = false) => {
        lastFeedback = { key, error };
        feedbackEl.className = 'suggest-feedback ' + (error ? 'is-error' : 'is-success');
        feedbackEl.textContent = t(key);
        feedbackEl.hidden = false;
      };

      // Agrupa a mesma escolha nos três idiomas sem copiar o texto livre para o Pixel.
      const knownTopics = [
        ...products.map(p => [p.id, p.name]),
        ...specialties.map(s => [s.id, s.name]),
        ...upcoming.map(s => [s.id, s.name]),
        ['combo', copy.comboTitle], ['buco-vol-3', suggestionChips[0]],
        ['anestesiologia', suggestionChips.at(-1)]
      ];
      const interestCode = value => knownTopics.find(([,names]) =>
        names.some(name => normalizeText(name) === normalizeText(value)))?.[0] || null;

      // Preferência do aviso de Prótese BR. O tema e o consentimento permanecem únicos.
      const pref=document.createElement('label');
      pref.className='field alert-plan';
      const prefLabel=document.createElement('span');
      const choice=document.createElement('select');
      for(const value of ['','basico','completo'])choice.add(new Option('',value));
      const initialPlan=new URLSearchParams(location.search).get('plan');
      if(interestCode(topicInput.value.trim())==='protese-vol-1'&&['basico','completo'].includes(initialPlan))choice.value=initialPlan;
      pref.append(prefLabel,choice);
      permission.before(pref);
      const translatePlan=()=>{
        const words=({
          pt:['Plano de Prótese em português (opcional)','Sem preferência','Plano básico','Coleção completa'],
          es:['Plan de Prótesis en portugués (opcional)','Sin preferencia','Plan básico','Colección completa'],
          en:['Prosthodontics plan in Portuguese (optional)','No preference','Basic plan','Complete collection']
        })[getLangCode()];
        prefLabel.textContent=words[0];
        Array.from(choice.options).forEach((o,i)=>o.textContent=words[i+1]);
      };
      translatePlan();
      onLanguageChange(translatePlan);
      const syncFields = () => {
        const val = normalizeText(topicInput.value.trim());
        $$('#suggest-chips .chip').forEach(chip => {
          chip.setAttribute('aria-pressed', String(Boolean(val) && normalizeText(chip.dataset.chip) === val));
        });
        const prosthesis=interestCode(topicInput.value.trim())==='protese-vol-1';
        if(!prosthesis)choice.value='';
        pref.hidden=!prosthesis||!emailInput.value.trim();
        permission.hidden = !emailInput.value.trim();
        if (permission.hidden) consent.checked = false;
      };
      const edited = () => {
        requestId = null;
        feedbackEl.hidden = true;
        lastFeedback = null;
        syncFields();
      };
      topicInput.addEventListener('input', edited);
      emailInput.addEventListener('input', edited);
      choice.addEventListener('change', edited);
      consent.addEventListener('change', edited);
      onLanguageChange(() => {
        if (lastFeedback) showFeedback(lastFeedback.key, lastFeedback.error);
        if (submit.disabled) label.textContent = t('suggestSending');
      });
      syncFields();

      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;
        const topic = topicInput.value.trim();
        const email = emailInput.value.trim();
        syncFields();
        if (!topic || topic.length > 160) {
          showFeedback('suggestErrorEmpty', true);
          topicInput.focus();
          return;
        }
        if (email && (!emailInput.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
          showFeedback('suggestErrorEmail', true);
          emailInput.focus();
          return;
        }
        if (email && !consent.checked) {
          showFeedback('suggestConsentRequired', true);
          consent.focus();
          return;
        }
        submit.disabled = true;
        label.textContent = t('suggestSending');
        feedbackEl.hidden = true;
        lastFeedback = null;
        form.setAttribute('aria-busy', 'true');
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
          requestId ||= crypto.randomUUID();
          const submittedId = requestId;
          const campaign = O.getAttribution();
          const attribution = {};
          if(email&&consent.checked&&interestCode(topic)==='protese-vol-1'&&choice.value)attribution.plan=choice.value;
          for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','src','sck','xcod']) {
            const value = campaign[key];
            if (typeof value === 'string' && !value.includes('@')) attribution[key] = value.slice(0,240);
          }
          const response = await fetch(siteConfig.suggestionEndpoint, {
            method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal,
            headers: { 'Content-Type':'application/json', Accept:'application/json' },
            body: JSON.stringify({
              requestId, topic, interestCode:interestCode(topic), email, consent:!!email && consent.checked,
              website:$('#suggest-website').value, language:getLangCode(), attribution,
              country:store.get('odonto.geo.country', sessionStorage)
            })
          });
          if (response.status === 429) { showFeedback('suggestLimited', true); return; }
          if (!response.ok || (await response.json()).ok !== true) throw new Error('save');
          if (submittedId === requestId) {
            form.reset();
            requestId = null;
            syncFields();
            showFeedback(email ? 'suggestAlertSuccess' : 'suggestSuccess');
          }
          if (email) trackEvent('Lead', { content_name:'specialty_alert' });
        } catch {
          showFeedback('suggestErrorRemote', true);
        } finally {
          clearTimeout(timer);
          submit.disabled = false;
          label.textContent = t('suggestSubmit');
          form.removeAttribute('aria-busy');
        }
      });
    };

    // --- Abertura animada multi-páginas ---
    const initIntro = () => {
      const intro = $('#intro');
      const wave = $('#wave');
      const page = $('#page');
      if (!intro || !wave || !page) return;

      const typed = $('#typed');
      const measure = $('#measure');
      const waveStatic = assetUrl('/assets/art/aceno-inicio.webp');
      const waveAnimated = assetUrl('/assets/art/aceno.webp');

      let run = 0;
      let timers = [];
      let waveBlobUrl = '';

      const clearTimers = () => {
        timers.forEach(clearTimeout);
        timers = [];
        clearTimeout(window.introFailSafe);
      };

      const finishIntro = () => {
        run++;
        clearTimers();
        root.classList.remove('opening', 'playing', 'rising');
        wave.src = waveStatic;
      };

      const playIntro = (replay = false) => {
        run++;
        const current = run;
        clearTimers();
        if (motion.matches && !replay) return finishIntro();

        store.set('odonto.seen', '1', sessionStorage);
        store.remove('odonto.fromSubpage', sessionStorage);

        const greeting = t('greeting');
        if (measure) measure.textContent = greeting;
        if (typed) typed.textContent = '';

        root.classList.remove('playing', 'rising');
        root.classList.add('opening');
        wave.src = waveStatic;

        const reveal = () => {
          if (current !== run) return;
          root.classList.add('playing');
          const chars = [...greeting];
          const step = Math.round(780 / Math.max(chars.length, 1));
          chars.forEach((_, idx) => {
            timers.push(setTimeout(() => {
              if (current === run && typed) typed.textContent = chars.slice(0, idx + 1).join('');
            }, 90 + idx * step));
          });
          timers.push(setTimeout(() => {
            if (current === run) root.classList.add('rising');
          }, 1900));
          timers.push(setTimeout(() => {
            if (current === run) finishIntro();
          }, 2680));
        };

        const startAnimated = src => {
          if (current !== run) return;
          wave.onload = () => { wave.onload = null; reveal(); };
          wave.onerror = () => { wave.onerror = null; reveal(); };
          wave.src = src;
        };

        if (location.protocol === 'file:') {
          startAnimated(waveAnimated + (replay ? '?r=' + current : ''));
        } else {
          window.waveDownload ??= fetch(waveAnimated).then(r => r.ok ? r.blob() : null).catch(() => null);
          Promise.race([window.waveDownload, new Promise(resolve => setTimeout(() => resolve(null), 900))])
            .then(blob => {
              if (current !== run) return;
              if (blob) {
                if (waveBlobUrl) URL.revokeObjectURL(waveBlobUrl);
                waveBlobUrl = URL.createObjectURL(blob);
                startAnimated(waveBlobUrl);
              } else {
                startAnimated(waveAnimated + (replay ? '?r=' + current : ''));
              }
            });
        }
      };

      intro.addEventListener('click', finishIntro);
      if (root.classList.contains('opening')) playIntro(false);

      document.addEventListener('click', event => {
        const replayBtn = event.target.closest('[data-action="replay"]');
        if (replayBtn) {
          O.closePanel();
          playIntro(true);
        }
      });
    };

    // --- Listeners da Home ---
    const track = $('#releases-track');
    const releasesSection = $('#lancamentos');
    if (track && releasesSection) {
      let scrollRaf = 0;
      track.addEventListener('pointerdown', () => pauseCarousel(12000), { passive: true });
      track.addEventListener('touchstart', () => pauseCarousel(12000), { passive: true });
      track.addEventListener('scroll', () => {
        cancelAnimationFrame(scrollRaf);
        scrollRaf = requestAnimationFrame(() => {
          if (!track.clientWidth) return;
          const idx = Math.round(track.scrollLeft / track.clientWidth);
          const total = featuredReleases().length;
          if (idx !== activeSlide && idx >= 0 && idx < total) {
            activeSlide = idx;
            updateCarouselUI();
          }
        });
      }, { passive: true });

      releasesSection.addEventListener('mouseenter', () => { carouselHover = true; });
      releasesSection.addEventListener('mouseleave', () => { carouselHover = false; });
      releasesSection.addEventListener('focusin', () => { carouselFocus = true; });
      releasesSection.addEventListener('focusout', event => {
        if (!releasesSection.contains(event.relatedTarget)) carouselFocus = false;
      });
      releasesSection.addEventListener('keydown', event => {
        if ($('#panel')?.open) return;
        if (event.key === 'ArrowRight') { event.preventDefault(); pauseCarousel(10000); goToSlide(activeSlide + 1, true); }
        else if (event.key === 'ArrowLeft') { event.preventDefault(); pauseCarousel(10000); goToSlide(activeSlide - 1, true); }
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
          carouselVisible = entries[0]?.isIntersecting ?? true;
        }, { threshold: 0.25 }).observe(releasesSection);
      }
      window.addEventListener('resize', () => goToSlide(activeSlide, false), { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) clearInterval(carouselTimer);
        else startCarouselAutoplay();
      });
    }

    document.addEventListener('click', event => {
      const arrow = event.target.closest('[data-carousel]');
      if (arrow) {
        pauseCarousel(10000);
        goToSlide(activeSlide + (arrow.dataset.carousel === 'next' ? 1 : -1), true);
        return;
      }
      const dot = event.target.closest('[data-slide]');
      if (dot) {
        pauseCarousel(10000);
        goToSlide(Number(dot.dataset.slide), true);
        return;
      }
      const profileTab = event.target.closest('[data-profile]');
      if (profileTab) {
        activeProfileId = profileTab.dataset.profile;
        renderProfileSelector();
        return;
      }
      const chip = event.target.closest('[data-chip]');
      if (chip) {
        const input = $('#suggest-topic');
        if (input) {
          input.value = chip.dataset.chip;
          input.dispatchEvent(new Event('input'));
          input.focus();
        }
      }
    });

    const renderHome = () => {
      syncStaticNavLinks();
      renderHomeSpecialties();
      renderReleases();
      renderProfileSelector();
      renderUpcomingAndFaq();
    };

    bindSuggestionForm();
    renderHome();
    initIntro();
    onLanguageChange(renderHome);
  };

  // =========================================================================
  // PÁGINA 2: TODAS AS ESPECIALIDADES (/especialidades)
  // =========================================================================
  const initSpecialtiesPage = () => {
    let activeFilter = 'all';
    let searchTerm = '';

    const renderCatalog = () => {
      syncStaticNavLinks();
      document.title = `${t('catalogPageTitle')} — OdontoLibrary`;

      const query = normalizeText(searchTerm.trim());
      const matchesSection = $('#catalog-search-matches');
      const matchesGrid = $('#matching-products-grid');
      const activeBand = $('#active-specialties-band');
      const activeGrid = $('#specialties-catalog-grid');
      const upcomingBand = $('#upcoming-specialties-band');
      const upcomingGrid = $('#specialties-upcoming-grid');

      // Resultados de volumes individuais quando há texto buscado
      if (matchesSection && matchesGrid) {
        if (query) {
          const matchedProducts = products.filter(product => {
            const spec = specialtyBySlug(product.specialtyId);
            const hay = normalizeText([
              pick(product.name), pick(product.subtitle), pick(product.volumeLabel),
              product.terms, spec ? pick(spec.name) : '', spec ? spec.terms : ''
            ].join(' '));
            return hay.includes(query);
          });
          matchesSection.hidden = matchedProducts.length === 0;
          matchesGrid.innerHTML = matchedProducts.map(product => {
            const spec = specialtyBySlug(product.specialtyId);
            const isUpcoming = product.status === 'upcoming';
            const cta = buildProductCta(product, 'busca_especialidades', 'knowOffer', 'primary');
            return `
              <article class="profile-card ${isUpcoming ? 'is-upcoming' : ''}">
                <div class="profile-card-visual theme-${escapeHtml(product.theme)}">
                  <div class="profile-card-badges">
                    <span class="pill-volume">${escapeHtml(pick(product.volumeLabel))}</span>
                    ${isUpcoming ? `<span class="pill-soon">${escapeHtml(t('comingSoon'))}</span>` : ''}
                  </div>
                  <img class="profile-cover ${product.coverStyle === '3d' ? 'is-3d' : 'is-2d'}"
                    src="${escapeHtml(assetUrl(product.coverImage))}" alt="${escapeHtml(pick(product.name))}" loading="lazy">
                </div>
                <div class="profile-card-body">
                  ${spec ? `<a class="profile-card-area" href="${escapeHtml(specialtyUrl(spec.slug))}">${escapeHtml(pick(spec.name))}</a>` : ''}
                  <h3>${escapeHtml(pick(product.name))}</h3>
                  <p class="profile-card-reason">${escapeHtml(pick(product.subtitle))}</p>
                  <div class="profile-card-actions">
                    ${cta}
                    ${bookmarkButton(product)}
                  </div>
                </div>
              </article>`;
          }).join('');
        } else {
          matchesSection.hidden = true;
        }
      }

      // Especialidades disponíveis
      if (activeBand && activeGrid) {
        const showActive = activeFilter === 'all' || activeFilter === 'available';
        const filteredSpecs = specialties.filter(spec => {
          if (!query) return true;
          const areaProducts = productsBySpecialty(spec.id);
          const hay = normalizeText([
            pick(spec.name), pick(spec.tagline), pick(spec.description), spec.terms,
            ...areaProducts.map(p => `${pick(p.name)} ${p.terms}`)
          ].join(' '));
          return hay.includes(query);
        });

        activeBand.hidden = !showActive;
        if (!filteredSpecs.length) {
          activeGrid.innerHTML = `<div class="empty-catalog"><p>${escapeHtml(t('noMatches'))}</p></div>`;
        } else {
          activeGrid.innerHTML = filteredSpecs.map(spec => {
            const areaProducts = productsBySpecialty(spec.id);
            const coverFan = areaProducts.slice(0, 3).map((p, idx) => `
              <img class="fan-cover fan-pos-${idx} ${p.coverStyle === '3d' ? 'is-3d' : 'is-2d'}"
                src="${escapeHtml(assetUrl(p.coverImage))}" alt="" loading="lazy">`).join('');

            const volumePills = areaProducts.map(p => `
              <li class="area-vol-chip ${p.status === 'upcoming' ? 'is-soon' : ''}">
                <strong>${escapeHtml(pick(p.volumeLabel))}</strong>
                <span>${escapeHtml(pick(p.stageLabel))}</span>
                ${p.status === 'upcoming' ? `<em>${escapeHtml(t('comingSoon'))}</em>` : ''}
              </li>`).join('');

            const statPills = (spec.stats || []).map(st => `<span>${escapeHtml(pick(st))}</span>`).join('');

            return `
              <article class="specialty-directory-card">
                <a class="specialty-card-banner theme-${escapeHtml(spec.theme)}" href="${escapeHtml(specialtyUrl(spec.slug))}">
                  <div class="specialty-banner-visual">
                    <img class="specialty-banner-art" src="${escapeHtml(assetUrl(spec.artImage))}" alt="" loading="lazy">
                    <div class="specialty-cover-fan count-${Math.min(areaProducts.length, 3)}">${coverFan}</div>
                  </div>
                </a>
                <div class="specialty-card-body">
                  <h2><a href="${escapeHtml(specialtyUrl(spec.slug))}">${escapeHtml(pick(spec.name))}</a></h2>
                  <p class="specialty-card-tagline">${escapeHtml(pick(spec.tagline))}</p>
                  <div class="specialty-stats-row">${statPills}</div>
                  <ul class="area-volumes-list">${volumePills}</ul>
                  <div class="specialty-card-footer">
                    <a class="primary with-icon" href="${escapeHtml(specialtyUrl(spec.slug))}">
                      <span>${escapeHtml(t('seeSpecialtyMaterials'))}</span><svg><use href="#arrow"/></svg>
                    </a>
                  </div>
                </div>
              </article>`;
          }).join('');
        }
      }

      // Próximas especialidades (em produção)
      if (upcomingBand && upcomingGrid) {
        const showUpcoming = activeFilter === 'all' || activeFilter === 'upcoming';
        const filteredUp = upcoming.filter(item => {
          if (!query) return true;
          return normalizeText(`${pick(item.name)} ${pick(item.focus)}`).includes(query);
        });
        upcomingBand.hidden = !showUpcoming || !filteredUp.length;
        upcomingGrid.innerHTML = filteredUp.map(item => `
          <article class="upcoming-card theme-${escapeHtml(item.theme)}">
            <div class="upcoming-top">
              <span class="upcoming-icon"><svg><use href="#${escapeHtml(item.icon)}"/></svg></span>
              <span class="status-pill">${escapeHtml(t('inProduction'))}</span>
            </div>
            <h3>${escapeHtml(pick(item.name))}</h3>
            <p>${escapeHtml(pick(item.focus))}</p>
          </article>`).join('');
      }
    };

    const searchInput = $('#catalog-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchTerm = searchInput.value;
        renderCatalog();
      });
    }

    document.addEventListener('click', event => {
      const pill = event.target.closest('[data-filter]');
      if (!pill) return;
      activeFilter = pill.dataset.filter;
      $$('#catalog-filters [data-filter]').forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.dataset.filter === activeFilter));
      });
      renderCatalog();
    });

    renderCatalog();
    onLanguageChange(renderCatalog);
  };

  // =========================================================================
  // PÁGINA 3: PÁGINA ELABORADA DA ESPECIALIDADE (/especialidades/:slug)
  // =========================================================================
  const initSpecialtyDetailPage = () => {
    const resolveCurrentSlug = () => {
      const pageSlug = document.body.dataset.specialty;
      if (pageSlug) return pageSlug;
      const fromQuery = new URLSearchParams(location.search).get('area');
      if (fromQuery) return fromQuery.trim().toLowerCase();
      const match = location.pathname.match(/\/especialidades\/([^/?#]+)/i);
      if (match && match[1]) return decodeURIComponent(match[1]).toLowerCase();
      return '';
    };

    const renderSpecialtyPage = () => {
      syncStaticNavLinks();
      const mount = $('#specialty-view');
      if (!mount) return;

      const slug = resolveCurrentSlug();
      const spec = specialtyBySlug(slug);

      if (!spec) {
        document.title = `${t('specialtyNotFoundTitle')} — OdontoLibrary`;
        mount.innerHTML = `
          <section class="subpage-hero">
            <div class="band-inner">
              <h1 class="subpage-title">${escapeHtml(t('specialtyNotFoundTitle'))}</h1>
              <p class="band-lead">${escapeHtml(t('specialtyNotFoundLead'))}</p>
              <div class="offer-actions" style="margin-top:24px">
                <a class="primary with-icon" href="${escapeHtml(specialtiesUrl())}"><span>${escapeHtml(t('explore'))}</span><svg><use href="#arrow"/></svg></a>
              </div>
            </div>
          </section>`;
        return;
      }

      const areaProducts = productsBySpecialty(spec.id);
      const specName = pick(spec.name);
      document.title = `${specName} — OdontoLibrary`;

      // Mapa de progressão para séries com 2+ volumes (ex.: Bucomaxilofacial Vol. 1 -> 2 -> 3)
      const progressionHtml = areaProducts.length > 1 ? `
        <section class="band band-soft progression-band" aria-labelledby="progression-title">
          <div class="band-inner">
            <div class="progression-head">
              <p class="band-eyebrow">${escapeHtml(t('progressionTitle'))}</p>
              <h2 id="progression-title">${escapeHtml(specName)}</h2>
              <p class="band-lead">${escapeHtml(t('progressionLead'))}</p>
            </div>
            <div class="progression-rail">
              ${areaProducts.map((p, idx) => `
                <a class="progression-step ${p.status === 'upcoming' ? 'is-soon' : ''}" href="#volume-${escapeHtml(p.id)}">
                  <div class="progression-step-top">
                    <span class="step-index">0${idx + 1}</span>
                    <span class="step-badge ${p.status === 'upcoming' ? 'is-soon' : ''}">${escapeHtml(pick(p.releaseBadge))}</span>
                  </div>
                  <strong>${escapeHtml(pick(p.volumeLabel))}</strong>
                  <p>${escapeHtml(pick(p.stageLabel))}</p>
                  <span class="step-jump">${escapeHtml(t('knowOffer'))} <svg><use href="#down"/></svg></span>
                </a>`).join('')}
            </div>
          </div>
        </section>` : '';

      // Vitrines elaboradas de cada infoproduto (SEM leitor de amostras redundante)
      const showcasesHtml = areaProducts.map(product => {
        const isUpcoming = product.status === 'upcoming';
        const is3d = product.coverStyle === '3d';
        const spreads = (product.spreadsByLang && product.spreadsByLang[getLangCode()]) || (Array.isArray(product.spreads) ? product.spreads : []);
        const spread1 = spreads[0] ? assetUrl(spreads[0]) : '';
        const spread2 = spreads[1] ? assetUrl(spreads[1]) : '';
        const specsHtml = (product.specs || []).map(sp => `<span class="spec-pill">${escapeHtml(pick(sp))}</span>`).join('');
        const highlightsHtml = (product.highlights || []).map(item =>
          `<li><svg><use href="#check"/></svg><span>${escapeHtml(pick(item))}</span></li>`
        ).join('');
        const cta = buildProductCta(product, `especialidade_${spec.slug}`, 'knowFullOffer', 'primary');

        return `
          <article id="volume-${escapeHtml(product.id)}" class="showcase-card ${isUpcoming ? 'is-upcoming' : ''}">
            <div class="showcase-stage theme-${escapeHtml(product.theme)}">
              <div class="showcase-stage-top">
                <span class="slide-badge">${escapeHtml(pick(product.volumeLabel))}</span>
                <span class="slide-lang ${isUpcoming ? 'is-soon-pill' : ''}">${escapeHtml(pick(product.releaseBadge))}</span>
              </div>
              <div class="showcase-composition ${is3d ? 'is-3d' : 'is-2d'}">
                ${spread2 ? `<img class="showcase-spread spread-2" src="${escapeHtml(spread2)}" alt="" loading="lazy">` : ''}
                ${spread1 ? `<img class="showcase-spread spread-1" src="${escapeHtml(spread1)}" alt="" loading="lazy">` : ''}
                <figure class="showcase-cover ${is3d ? 'cover-3d' : 'cover-2d'}">
                  <img src="${escapeHtml(assetUrl(product.coverImage))}" alt="${escapeHtml(pick(product.name))}" loading="lazy">
                </figure>
              </div>
              <div class="showcase-stage-foot">
                <span>${escapeHtml(t('languagesLabel'))}:</span>
                <strong>${escapeHtml((product.languagesAvailable || ['PT-BR']).join(' · '))}</strong>
              </div>
            </div>

            <div class="showcase-body">
              <div class="showcase-head">
                <div>
                  <p class="showcase-stage-tag">${escapeHtml(pick(product.stageLabel))}</p>
                  <h2>${escapeHtml(pick(product.name))}</h2>
                  <p class="showcase-subtitle">${escapeHtml(pick(product.subtitle))}</p>
                </div>
                ${bookmarkButton(product)}
              </div>

              <p class="showcase-pitch">${escapeHtml(pick(product.pitch))}</p>

              <div class="showcase-specs">${specsHtml}</div>

              <div class="showcase-ideal">
                <span class="showcase-mini-label">${escapeHtml(t('idealForLabel'))}</span>
                <p>${escapeHtml(pick(product.idealFor))}</p>
              </div>

              <div class="showcase-inside">
                <span class="showcase-mini-label">${escapeHtml(t('insideLabel'))}</span>
                <ul class="showcase-highlights">${highlightsHtml}</ul>
              </div>

              ${product.comparisonNote ? `<p class="showcase-note">${escapeHtml(pick(product.comparisonNote))}</p>` : ''}

              <div class="showcase-actions">
                ${cta}
              </div>
            </div>
          </article>`;
      }).join('');

      // Outras especialidades para navegação contínua
      const othersHtml = specialties
        .filter(other => other.id !== spec.id)
        .map(other => `
            <a class="other-spec-card theme-${escapeHtml(other.theme)}" href="${escapeHtml(specialtyUrl(other.slug))}">
              <img src="${escapeHtml(assetUrl(other.artImage))}" alt="" loading="lazy">
              <div>
                <h3>${escapeHtml(pick(other.name))}</h3>
                <p>${escapeHtml(pick(other.tagline))}</p>
              </div>
              <svg><use href="#arrow"/></svg>
            </a>`).join('');

      mount.innerHTML = `
        <section class="specialty-hero theme-${escapeHtml(spec.theme)}">
          <div class="band-inner specialty-hero-grid">
            <div class="specialty-hero-copy">
              <nav class="breadcrumb" aria-label="Breadcrumb">
                <a href="${escapeHtml(homeUrl())}">${escapeHtml(t('breadcrumbHome'))}</a>
                <span aria-hidden="true">/</span>
                <a href="${escapeHtml(specialtiesUrl())}">${escapeHtml(t('breadcrumbSpecialties'))}</a>
                <span aria-hidden="true">/</span>
                <span aria-current="page">${escapeHtml(specName)}</span>
              </nav>
              <h1 class="subpage-title">${escapeHtml(specName)}</h1>
              <p class="specialty-hero-tagline">${escapeHtml(pick(spec.tagline))}</p>
              <p class="band-lead">${escapeHtml(pick(spec.description))}</p>
              <div class="specialty-hero-stats">
                ${(spec.stats || []).map(st => `<span>${escapeHtml(pick(st))}</span>`).join('')}
              </div>
            </div>
            <div class="specialty-hero-art">
              <img src="${escapeHtml(assetUrl(spec.artImage))}" alt="">
            </div>
          </div>
        </section>

        ${progressionHtml}

        <section class="band band-white" aria-label="${escapeHtml(specName)}">
          <div class="band-inner showcase-stack">
            ${showcasesHtml}
          </div>
        </section>

        <section class="band band-soft">
          <div class="band-inner">
            <div class="sub-section-head">
              <div>
                <h2 class="sub-section-title">${escapeHtml(t('otherSpecialtiesTitle'))}</h2>
                <p class="band-lead">${escapeHtml(t('otherSpecialtiesLead'))}</p>
              </div>
              <a class="secondary with-icon" href="${escapeHtml(specialtiesUrl())}"><span>${escapeHtml(t('all'))}</span><svg><use href="#external"/></svg></a>
            </div>
            <div class="other-specs-grid">${othersHtml}</div>
          </div>
        </section>`;
    };

    renderSpecialtyPage();
    onLanguageChange(renderSpecialtyPage);
  };

  // Boot por tipo de página
  if (pageType === 'home') initHomePage();
  else if (pageType === 'specialties') initSpecialtiesPage();
  else if (pageType === 'specialty') initSpecialtyDetailPage();
})();
