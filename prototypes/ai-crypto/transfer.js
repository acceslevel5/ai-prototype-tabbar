/* საკუთარ ანგარიშზე გადარიცხვა (Figma: BOG-Assistent, Section 5 — 293:98313).
   „გადარიცხვა" ტაბი → ტრანზაქციები (კატეგორიები / შაბლონები / კონტაქტები) → საკუთარ ანგარიშზე →
   საიდან / სად (ანგარიშის ამორჩევა ვალუტის ჩიპებით) → თანხა (ეკრანის კლავიატურა) → შედეგი.
   ტაბ ბარიან ეკრანზე AI ტაბ ბარშია; კლავიატურისას და ტაბ ბარის გარეშე — ღილაკის მარჯვნივ (screens.js: placeAI). */
;(() => {
  const { frame, go, back, tab, CONF, ENTER, scr, money, placeAI, aiWrite, aiFlash, ORB, refreshAI } = window.SCR
  const q = (s, r = document) => r.querySelector(s)
  const qa = (s, r = document) => [...r.querySelectorAll(s)]
  const X = (f) => `assets/x/${f}`
  const FLAG = (c) => `../../bog-ui/assets/flags/${c}.svg`
  const shake = (n) => n.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], { duration: 320 })

  /* ===================== მონაცემები (ფეიკ) ===================== */
  const CUR = [
    { code: 'GEL', sym: '₾', flag: 'ge' },
    { code: 'USD', sym: '$', flag: 'us' },
    { code: 'EUR', sym: '€', flag: 'eu' },
    { code: 'GBP', sym: '£', flag: 'gb' },
  ]
  // bal: [თანხა ან '', აქტიური] — ვალუტების რიგით (₾ $ € £)
  const ACC = [
    { title: 'უნივერსალური ანგარიში', fav: true, amount: 6483.4, card: 'card-solo.png', back: 'card-just-back.png', bal: [['1,489.30', 1], ['1860.00', 1], ['', 0], ['', 0]] },
    { title: 'საკრედიტო ანგარიში', amount: 13758.28, card: 'card-just.png', bal: [['1,489.30', 1], ['1860.00', 1], ['', 0], ['', 0]] },
    { title: 'უნივერსალური ანგარიში', amount: 80, card: 'card-plus.png', bal: [['80.00', 1], ['', 0], ['', 0], ['', 0]] },
    { title: 'უძრავი ქონებისთვის', amount: 21346.92, art: 'dep-apartment.png', deposit: true },
  ]
  const st = { from: null, to: null, cur: { from: 0, to: 0 }, amount: '', side: 'from', purpose: 'პირადი გადარიცხვა', ai: false, guardOff: false }
  // სცენარი 1: Plus ბარათიდან ხვალ ავტომატური შენატანი ჩამოიჭრება, ბარათზე კი 80 ₾-ია
  const PLUS = { i: 2, due: 185, what: 'სესხის შენატანი', topup: 200 }
  // სცენარი 2: საკრედიტო ანგარიშიდან გადარიცხვა = სესხის თანხა, პროცენტით
  const CREDIT = { i: 1, main: 0, rate: 24 }

  /* ===================== ტრანზაქციები (გადარიცხვის ტაბი) ===================== */
  const CATS = [
    ['c-utility.svg', 'გადახდა'], ['c-own.svg', 'საკუთარ ანგარიშზე', 'own'], ['c-other.svg', 'სხვასთან გადარიცხვა'],
    ['c-conv.svg', 'ვალუტის კონვერტაცია'], ['c-topup.svg', 'სხვა ბანკიდან'], ['c-request.svg', 'თანხის მოთხოვნა'],
    ['c-mtransfer.svg', 'ფულადი გზავნილი'], ['c-treasury.svg', 'ბიუჯეტში გადარიცხვა'], ['c-send.svg', 'უცხოურ ბანკში'],
  ]
  const TPL = [
    { img: 'tpl-telmiko.png', name: 'Telmiko LLC', debt: '70.00 ₾', media: true },
    { home: true, name: 'სამგორის ბინა' },
    { img: 'tpl-energo.png', name: 'ენერგოკავშირი' },
    { img: 'tpl-magti.png', name: 'მაგთიკომის ინტერნეტი' },
  ]
  const CONTACTS = [['ნიკა კერესელიძე'], ['Nana Iashvili', 'contact-nana.png'], ['თიკო ნამორაძე'], ['ია რევაზიშვილი'], ['ლალი პატარაია']]
  const head = (t, btn) => `<header class="xf-head"><h2>${t}</h2>${btn ? `<button type="button" class="xf-small">${btn[0]}<img src="${X(btn[1])}" alt=""></button>` : ''}</header>`

  CONF.xfer = { tab: 'payments', orb: 'edge' }
  const xferScr = frame('xfer', {
    root: true, title: 'ტრანზაქციები', tab: 'payments', cls: 'xfer',
    body: `<div class="xf-page">
      <section class="xf-sec">${head('კატეგორიები')}
        <div class="xf-cats">${CATS.map(([i, t, to]) => `<button type="button" class="xf-cat"${to ? ` data-go="${to}" data-act="own-start"` : ''}><span class="xf-cat__ico"><img src="${X(i)}" alt=""></span><span>${t}</span></button>`).join('')}</div>
      </section>
      <section class="xf-sec">${head('შაბლონები', ['ყველა', 'chev-16.svg'])}
        <div class="xf-tpls">${TPL.map((x) => `<button type="button" class="xf-tpl">
            <span class="xf-tpl__ico${x.home ? ' is-home' : x.media ? ' is-media' : ''}">${x.home ? `<img src="${X('home-16.svg')}" alt="">` : `<img src="${X(x.img)}" alt="">`}</span>
            <span class="xf-tpl__name">${x.name}</span>${x.debt ? `<b class="xf-tpl__debt">${x.debt}</b>` : ''}</button>`).join('')}</div>
      </section>
      <section class="xf-sec">${head('კონტაქტები', ['ყველა', 'search-12.svg'])}
        <div class="xf-contacts">${CONTACTS.map(([n, img], i) => `<button type="button" class="xf-contact">
            ${img ? `<img class="xf-contact__img" src="${X(img)}" alt="">` : `<span class="xf-contact__ico"><img src="${X('user-16.svg')}" alt=""></span>`}
            <span class="xf-contact__name${i > 1 ? ' is-dim' : ''}">${n}</span><span class="xf-contact__go${i > 1 ? ' is-dim' : ''}"><img src="${X('contact-xfer.svg')}" alt=""></span></button>`).join('')}</div>
      </section>
    </div>`,
  })
  // ფორმა ყოველ ახალ დაწყებაზე სუფთაა
  xferScr.addEventListener('click', (e) => { if (e.target.closest('[data-act="own-start"]')) reset() }, true)
  // მთავარი გვერდის სწრაფი ღილაკი „საკუთარ ანგარიშზე" → გადარიცხვის ტაბი → ფორმა
  q('[data-screen="home"] .qa__item:nth-child(2)')?.addEventListener('click', () => {
    if (!tab('payments')) return
    reset()
    setTimeout(() => go('own'), 60)
  })

  /* ===================== საკუთარ ანგარიშზე (ფორმა) ===================== */
  const cardArt = (a, small) => a.art
    ? `<img class="xf-art" src="${X(a.art)}" alt="">`
    : `<span class="xf-card${small ? ' is-small' : ''}">${a.back ? `<img class="xf-card__back" src="${X(a.back)}" alt=""><i class="xf-card__shade"></i>` : ''}<img class="xf-card__front" src="${X(a.card)}" alt=""></span>`
  const chooser = (side) => `<button type="button" class="xf-chooser" data-side="${side}">
      <span class="xf-chooser__text"></span><span class="xf-chooser__media"></span><i class="xf-chev"></i></button>`
  const PAD = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']]

  CONF.own = { tab: 'payments', orb: 'edge', parent: 'xfer' }
  const ownScr = frame('own', {
    title: 'საკუთარ ანგარიშზე', tab: 'payments', cls: 'screen--form xf-own',
    body: `<div class="xf-form">
      <section class="xf-block"><h2 class="xf-h">საიდან რიცხავ?</h2>${chooser('from')}<div class="ai-guard xf-guard" data-out="guard" hidden></div></section>
      <button type="button" class="xf-swap" data-act="swap" aria-label="ადგილების გაცვლა"><img src="${X('swap-16.svg')}" alt=""></button>
      <section class="xf-block xf-block--to"><h2 class="xf-h">სად რიცხავ?</h2>${chooser('to')}</section>
      <section class="xf-block xf-details" hidden><h2 class="xf-h">შეიყვანე დეტალები</h2>
        <div class="xf-fields">
          <div class="xf-amount">
            <div class="xf-field" data-act="amount" role="button" tabindex="0">
              <span class="xf-field__text"><span class="xf-field__label">ჩაწერე თანხა</span>
                <span class="xf-field__value"><span data-out="amount"></span><i class="xf-caret"></i><span class="xf-field__sym" data-out="sym">₾</span></span></span>
              <button type="button" class="xf-clear" data-act="clear" aria-label="წაშლა"></button>
              <span class="xf-field__cur"><span class="bog-flag" data-size="16"><img data-out="flag" src="${FLAG('ge')}" alt=""></span><span data-out="code">GEL</span></span>
            </div>
            <p class="xf-help" data-out="help"><img src="${X('info-12.svg')}" alt=""><span>საკომისიო: 0.00 ₾</span></p>
            <p class="xf-help is-error" data-out="err" hidden>ანგარიშზე საკმარისი თანხა არ არის</p>
            <p class="ai-hint xf-ai-hint" data-out="aihint" hidden>${ORB}<span>ხვალინდელ შენატანს დაფარავს, ≈${money(PLUS.topup - (PLUS.due - 80))} ₾ მარაგად დარჩება</span></p>
          </div>
          <label class="xf-field xf-field--text"><span class="xf-field__text"><span class="xf-field__label">დანიშნულება</span>
            <input class="xf-field__input" data-out="purpose" type="text" autocomplete="off" enterkeyhint="done"></span></label>
        </div>
      </section>
    </div>`,
    bar: '<button type="button" class="bog-btn" data-type="primary" data-width="fill" data-act="own-next">შემდეგი</button>',
    extra: `<div class="kb xf-kb" aria-hidden="true"><div class="kb__pad">${PAD.map(([d, l]) => `<button type="button" class="kb__key" data-k="${d}"><b>${d}</b><small>${l}</small></button>`).join('')}
        <span></span><button type="button" class="kb__key" data-k="0"><b>0</b></button><button type="button" class="kb__key kb__key--del" data-k="del" aria-label="წაშლა"></button></div></div>`,
  })
  const out = (k) => q(`[data-out="${k}"]`, ownScr)
  const amountN = () => parseFloat(st.amount) || 0

  function renderChooser(side) {
    const b = q(`.xf-chooser[data-side="${side}"]`, ownScr)
    const a = ACC[st[side]]
    b.classList.toggle('is-empty', !a)
    q('.xf-chooser__text', b).innerHTML = a
      ? `<span class="xf-chooser__label">${a.title}${a.fav ? `<img src="${X('star-12.svg')}" alt="">` : ''}</span><b>${money(a.amount)} ₾</b>`
      : '<span class="xf-chooser__ph">აირჩიე ანგარიში</span>'
    q('.xf-chooser__media', b).innerHTML = a ? cardArt(a, true) : `<img class="xf-card-empty" src="${X('card-empty.svg')}" alt="">`
  }
  function update() {
    renderChooser('from')
    renderChooser('to')
    const both = st.from != null && st.to != null
    const det = q('.xf-details', ownScr)
    const wasHidden = det.hidden
    det.hidden = !both
    if (wasHidden && both) det.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.2, 0, 0, 1)' })
    const c = CUR[st.cur.from]
    const a = amountN()
    const editing = ownScr.classList.contains('kb-open')
    out('amount').textContent = st.amount ? (editing ? Number(st.amount).toLocaleString('en-US') + (st.amount.endsWith('.') ? '.' : '') : Number(st.amount).toLocaleString('en-US')) : ''
    out('sym').textContent = c.sym
    out('code').textContent = c.code
    out('flag').src = FLAG(c.flag)
    const field = q('.xf-field[data-act="amount"]', ownScr)
    field.classList.toggle('has-value', !!st.amount)
    out('help').hidden = !st.amount
    q('span', out('help')).textContent = `საკომისიო: 0.00 ${c.sym}`
    const poor = both && c.code === 'GEL' && a > ACC[st.from].amount
    out('err').hidden = !poor
    field.classList.toggle('is-error', poor)
    // AI: ჩაწერილი თანხის მინიშნება (რჩება, სანამ იუზერი თანხას არ შეცვლის)
    out('aihint').hidden = !(st.ai && st.to === PLUS.i && st.amount)
    field.classList.toggle('is-ai', !!(st.ai && st.amount))
    // AI: საკრედიტო ანგარიშიდან გადარიცხვის გაფრთხილება
    const guard = out('guard')
    const risky = st.from === CREDIT.i && !st.guardOff
    if (risky && guard.hidden) {
      const alt = ACC[st.to === CREDIT.main ? PLUS.i : CREDIT.main]
      guard.innerHTML = `<div class="ai-guard__head">${ORB}<b>ეს სესხის თანხაა — პროცენტი დაგერიცხება</b></div>
        <p>საკრედიტო ანგარიშიდან გადარიცხულ თანხას წლიური ${CREDIT.rate}% ერიცხება. უნივერსალურ ანგარიშზე ${money(alt.amount)} ₾ გაქვს — იქიდან უფასოა.</p>
        <div class="xf-guard__btns"><button type="button" class="bog-btn" data-type="secondary" data-size="small" data-act="ai-use-main">შეცვლა უნივერსალურით</button>
        <button type="button" class="bog-btn" data-type="neutral" data-size="small" data-act="ai-guard-off">მაინც ამით</button></div>`
    }
    guard.hidden = !risky
    const btn = q('[data-act="own-next"]', ownScr)
    btn.textContent = !both ? (st.from != null ? 'გადარიცხვა' : 'შემდეგი') : a > 0 && !editing ? `გადარიცხვა (${money(a)} ${c.sym})` : 'გადარიცხვა'
    requestAnimationFrame(() => placeAI('own'))
  }
  function reset() {
    Object.assign(st, { from: null, to: null, cur: { from: 0, to: 0 }, amount: '', purpose: 'პირადი გადარიცხვა', ai: false, guardOff: false })
    out('purpose').value = st.purpose
    setKb(false, true)
    update()
  }

  // ეკრანის ციფრული კლავიატურა (ღილაკი და AI კლავიატურის ზემოთ რჩება, ტაბ ბარი იმალება)
  const kb = q('.xf-kb', ownScr)
  function setKb(on, silent) {
    if (ownScr.classList.contains('kb-open') === on) return
    ownScr.classList.toggle('kb-open', on)
    ownScr.style.setProperty('--kb-h', kb.offsetHeight + 'px')
    if (silent) return
    update()
    if (on) {
      document.activeElement?.blur?.()
      const body = q('.screen__body', ownScr)
      const f = q('.xf-amount', ownScr)
      requestAnimationFrame(() => body.scrollTo({ top: Math.max(0, f.offsetTop - 136), behavior: 'smooth' }))
    }
    // ღილაკი და ტაბ ბარი გადაადგილდება (CSS transition) — წრე მათი საბოლოო ადგილის მიხედვით
    setTimeout(() => placeAI('own'), 20)
    setTimeout(() => placeAI('own'), 380)
  }
  q('.bank-bar', ownScr).addEventListener('transitionend', (e) => { if (e.propertyName === 'bottom' || e.propertyName === 'width') placeAI('own') })
  kb.addEventListener('pointerdown', (e) => e.preventDefault())
  kb.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k
    if (!k) return
    st.ai = false
    if (k === 'del') st.amount = st.amount.slice(0, -1)
    else if (st.amount.replace('.', '').length < 7) st.amount = (st.amount === '0' ? '' : st.amount) + k
    update()
  })
  out('purpose').addEventListener('focus', () => setKb(false))
  out('purpose').addEventListener('input', (e) => (st.purpose = e.target.value))

  ownScr.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act], .xf-chooser')
    if (!e.target.closest('.kb, [data-act="amount"], [data-act="own-next"]') && ownScr.classList.contains('kb-open')) setKb(false)
    if (!t) return
    if (t.matches('.xf-chooser')) { openPicker(t.dataset.side); return }
    switch (t.dataset.act) {
      case 'amount': setKb(true); break
      case 'clear': e.stopPropagation(); st.amount = ''; st.ai = false; update(); break
      case 'ai-use-main': {
        st.from = st.to === CREDIT.main ? PLUS.i : CREDIT.main
        st.cur.from = 0
        update()
        aiFlash(q('.xf-chooser[data-side="from"]', ownScr))
        refreshAI()
        break
      }
      case 'ai-guard-off': {
        const g = out('guard')
        g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).finished.then(() => { st.guardOff = true; update() })
        break
      }
      case 'swap': {
        ;[st.from, st.to] = [st.to, st.from]
        ;[st.cur.from, st.cur.to] = [st.cur.to, st.cur.from]
        t.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], { duration: 320, easing: 'cubic-bezier(0.2, 0, 0, 1)' })
        qa('.xf-chooser', ownScr).forEach((c) => c.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 260 }))
        update()
        break
      }
      case 'own-next': {
        if (st.from == null) { shake(q('.xf-chooser[data-side="from"]', ownScr)); return }
        if (st.to == null) { shake(q('.xf-chooser[data-side="to"]', ownScr)); return }
        const a = amountN()
        const f = q('.xf-field[data-act="amount"]', ownScr)
        if (!a) { setKb(true); shake(f); return }
        if (f.classList.contains('is-error')) { setKb(false); shake(f); return }
        setKb(false)
        t.dataset.state = 'loading'
        setTimeout(() => { t.removeAttribute('data-state'); renderResult(); go('ownok') }, 1000)
        break
      }
    }
  })
  ENTER.own = () => update()

  /* ===================== საიდან / სად რიცხავ? (ანგარიშის ამორჩევა) ===================== */
  const chips = (i) => `<div class="bog-picker__expand"><div class="bog-picker__chips">${CUR.map((c, k) => `<button type="button" class="bog-currency-chip" data-cur="${k}" aria-pressed="${k === 0}"><span class="bog-flag" data-size="20"><img src="${FLAG(c.flag)}" alt=""></span>${c.sym}</button>`).join('')}</div></div>`
  const pickCard = (a, i) => `<div class="bog-picker xf-pick${a.deposit ? ' is-deposit' : ''}" data-i="${i}">
      <div class="bog-picker__box" role="button" tabindex="0">
        <div class="bog-picker__head"><div class="bog-picker__info">
          <span class="bog-picker__title">${a.title}${a.fav ? `<img class="xf-star" src="${X('star-12.svg')}" alt="">` : ''}</span>
          <div class="bog-amount" data-size="medium"><div class="bog-amount__main"><span class="bog-amount__value">${money(a.amount)}</span><span class="bog-amount__currency">₾</span></div></div>
        </div>${cardArt(a)}</div>
        ${a.bal ? `<div class="bog-amount__balances">${a.bal.map(([n, on], k) => `<span class="bog-amount__balance"${on ? ' data-active' : ''}>${n ? `<span class="bog-amount__num">${n}</span>` : ''}${CUR[k].sym}</span>`).join('')}</div>` : ''}
        ${a.bal ? chips(i) : ''}
      </div></div>`
  CONF.ownpick = { tab: 'payments', orb: 'edge', parent: 'own' }
  const pickScr = frame('ownpick', {
    title: 'საიდან რიცხავ?', cls: 'screen--form xf-picker',
    body: `<div class="xf-picks">
      <section class="xf-block"><h2 class="xf-h">აირჩიე ანგარიში</h2><div class="bog-picker-group xf-group">${ACC.filter((a) => !a.deposit).map((a) => pickCard(a, ACC.indexOf(a))).join('')}</div></section>
      <section class="xf-block"><h2 class="xf-h">ანაბარი</h2><div class="bog-picker-group xf-group">${ACC.filter((a) => a.deposit).map((a) => pickCard(a, ACC.indexOf(a))).join('')}</div></section>
    </div>`,
    bar: '<button type="button" class="bog-btn" data-type="primary" data-width="fill" data-act="pick-ok">არჩევა</button>',
  })
  function openPicker(side) {
    st.side = side
    q('.topbar__title', pickScr).textContent = side === 'from' ? 'საიდან რიცხავ?' : 'სად რიცხავ?'
    const other = st[side === 'from' ? 'to' : 'from']
    qa('.xf-pick', pickScr).forEach((p) => {
      const i = +p.dataset.i
      const on = i === st[side]
      p.toggleAttribute('data-selected', on)
      p.toggleAttribute('data-expanded', on && !!q('.bog-picker__expand', p))
      p.classList.toggle('is-taken', i === other) // იგივე ანგარიშიდან იმავეზე ვერ გადარიცხავ
      qa('.bog-currency-chip', p).forEach((c) => c.setAttribute('aria-pressed', String(+c.dataset.cur === (on ? st.cur[side] : 0))))
    })
    q('.screen__body', pickScr).scrollTop = 0
    go('ownpick')
  }
  // ერთი ჯგუფიდან მონიშვნა მეორე ჯგუფის მონიშვნას ხსნის (ანგარიშები ↔ ანაბარი); დაკავებული ანგარიში — მხოლოდ feedback
  pickScr.addEventListener('click', (e) => {
    const box = e.target.closest('.bog-picker__box')
    const p = box?.closest('.xf-pick')
    if (p?.classList.contains('is-taken')) {
      e.stopImmediatePropagation()
      shake(p)
      BOG.toast?.({ status: 'neutral', title: 'ეს ანგარიში უკვე არჩეულია', text: st.side === 'from' ? '„სად რიცხავ?" ველში' : '„საიდან რიცხავ?" ველში' })
      return
    }
    if (p) qa('.xf-pick', pickScr).forEach((x) => { if (x !== p && x.closest('.xf-group') !== p.closest('.xf-group')) { x.removeAttribute('data-selected'); x.removeAttribute('data-expanded') } })
  }, true)
  pickScr.addEventListener('click', (e) => {
    if (!e.target.closest('[data-act="pick-ok"]')) return
    const sel = q('.xf-pick[data-selected]', pickScr)
    if (!sel) { shake(q('.xf-group', pickScr)); return }
    if (st.side === 'from' && st[st.side] !== +sel.dataset.i) st.guardOff = false
    st[st.side] = +sel.dataset.i
    const chip = q('.bog-currency-chip[aria-pressed="true"]', sel)
    st.cur[st.side] = chip ? +chip.dataset.cur : 0
    update()
    back()
  })

  /* ===================== შედეგი ===================== */
  CONF.ownok = { tab: 'payments', orb: 'edge', parent: 'xfer' }
  const okScr = frame('ownok', {
    close: true, cls: 'screen--form xf-ok',
    body: `<div class="bog-result" data-status="success"><span class="bog-result__icon"></span>
      <div class="bog-result__text"><h2 class="bog-result__title">გადარიცხვა შესრულებულია</h2></div>
      <div class="bog-result__amount"><p class="bog-result__amount-title">საკუთარ ანგარიშზე</p><div class="bog-amount" data-size="large" data-align="center"><div class="bog-amount__main"><span class="bog-amount__value"></span><span class="bog-amount__currency">₾</span></div></div><p class="bog-result__support">საკომისიო: 0.00 ₾</p></div></div>`,
    bar: `<button type="button" class="bog-btn" data-type="primary" data-width="fill" data-act="ok-done">დასრულება</button>
      <button type="button" class="bog-btn" data-type="neutral" data-width="fill" data-act="ok-details">დეტალების ნახვა</button>`,
  })
  function renderResult() {
    const a = amountN()
    const c = CUR[st.cur.from]
    q('.bog-amount__value', okScr).textContent = money(a)
    q('.bog-amount__currency', okScr).textContent = c.sym
    q('.bog-result__support', okScr).textContent = `საკომისიო: 0.00 ${c.sym}`
    // AI: შემდეგი ნაბიჯი — Plus ბარათის შევსება ყოველთვე ავტომატურად (იუზერი თავად ჩართავს)
    q('.ai-nextstep', okScr)?.remove()
    if (st.to === PLUS.i) q('.bog-result', okScr).insertAdjacentHTML('afterend', `<div class="ai-nextstep xf-ns is-waiting"><div class="ai-guard__head">${ORB}<b>ყოველთვე ავტომატურად გადავრიცხო?</b></div>
      <p>${PLUS.what} Plus ბარათიდან ყოველთვე ჩამოიჭრება. ყოველი თვის 1 რიცხვში, ხელფასის შემდეგ, ${money(a)} ₾-ს თავად გადავრიცხავ — ნებისმიერ დროს გათიშავ.</p>
      <div class="ai-nextstep__btns"><button type="button" class="bog-btn" data-type="secondary" data-size="small" data-act="ns-on">ჩართვა</button><button type="button" class="bog-btn" data-type="neutral" data-size="small" data-act="ns-off">არა, მადლობა</button></div></div>`)
    if (c.code !== 'GEL') return
    // ნაშთები ახლდება (ამორჩევაში და ფორმაში)
    ACC[st.from].amount -= a
    ACC[st.to].amount += a
    ;[st.from, st.to].forEach((i) => {
      const acc = ACC[i]
      const p = q(`.xf-pick[data-i="${i}"]`, pickScr)
      q('.bog-amount__value', p).textContent = money(acc.amount)
      if (acc.bal) { acc.bal[0] = [money(Math.max(0, parseFloat(acc.bal[0][0].replace(/,/g, '')) + (i === st.to ? a : -a))), 1]; const n = q('.bog-amount__balance .bog-amount__num', p); if (n) n.textContent = acc.bal[0][0] }
    })
  }
  // შემდეგი ნაბიჯი შედეგის ანიმაციის ბოლოს ამოდის (როგორც ანაბრის წარმატებაზე)
  ENTER.ownok = () => {
    const anims = (BOG.resultIn && BOG.resultIn(okScr)) || []
    const end = anims.reduce((m, x) => Math.max(m, x.effect?.getComputedTiming().endTime || 0), 0)
    const ns = q('.ai-nextstep', okScr)
    if (ns) setTimeout(() => ns.classList.replace('is-waiting', 'is-in'), Math.max(0, end - 250))
  }
  okScr.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act]')
    if (!t) return
    // × და „დასრულება" — ტრანზაქციების გვერდზე (ფორმა სუფთავდება)
    if (t.dataset.act === 'close' || t.dataset.act === 'ok-done') { e.stopPropagation(); reset(); tab('payments') }
    else if (t.dataset.act === 'ns-off') { const box = t.closest('.ai-nextstep'); box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).finished.then(() => box.remove()) }
    else if (t.dataset.act === 'ns-on') q('.ai-nextstep__btns', okScr).outerHTML = `<p class="ai-done"><span class="bog-status-icon" data-status="positive" data-size="x-small"></span>ჩაირთო: ყოველი თვის 1 რიცხვში ${q('.bog-amount__value', okScr).textContent} ₾</p>`
    else if (t.dataset.act === 'ok-details') t.animate([{ transform: 'scale(0.97)' }, { transform: 'none' }], { duration: 200, easing: 'ease-out' })
  })

  /* ===================== BOG AI ამ ეკრანებზე =====================
     სცენარი 1 — Plus ბარათზე 80 ₾-ია, ხვალ 185 ₾ ჩამოიჭრება: „სად რიცხავ?"-ში Plus-ის არჩევისას რჩევის ბაბლი →
       პასუხი ციფრებით → „200 ₾-ის ჩაწერა" (AI წერს ველში, გადარიცხვას იუზერი აჭერს) → წარმატებაზე: „ყოველთვე ავტომატურად?"
     სცენარი 2 — საკრედიტო ანგარიშიდან გადარიცხვა: ფორმაში გაფრთხილება ერთი შეხებით შეცვლით (update()) */
  const SRC = {
    tx: { kind: 'account', name: 'შენი BOG ტრანზაქციები', detail: 'დაგეგმილი ავტომატური გადახდები' },
    credit: { kind: 'help', name: 'BOG-ის დახმარების ცენტრი', detail: 'საკრედიტო ანგარიშის პირობები' },
  }
  const plusLeft = () => ACC[PLUS.i].amount
  const plusNeed = () => Math.max(0, PLUS.due - plusLeft())
  // AI წერს თანხას ველში: პანელი იკეტება, ველი ჩანს, თანხა „იწერება"
  function aiFillAmount(v) {
    setTimeout(() => {
      // საუბრის ბაბლი „გადარიცხვის" ღილაკს არ უნდა ფარავდეს — წრეში იკეცება (საუბარი იქიდან გრძელდება)
      const fold = (n = 0) => { if (ai.dataset.state === 'open' && n < 30) return setTimeout(() => fold(n + 1), 80); if (ai.dataset.state === 'teaser') setState('idle') }
      fold()
      setKb(false)
      st.amount = String(v)
      st.ai = true
      update()
      const field = q('.xf-field[data-act="amount"]', ownScr)
      const body = q('.screen__body', ownScr)
      body.scrollTo({ top: Math.max(0, q('.xf-amount', ownScr).offsetTop - 260), behavior: 'smooth' })
      setTimeout(() => {
        out('amount').textContent = ''
        aiFlash(field)
        aiWrite(out('amount'), Number(v).toLocaleString('en-US'), 80)
        refreshAI()
      }, 380)
    }, 480)
  }
  Object.assign(ANSWERS, {
    'plus-topup': () => ({
      steps: ['ვამოწმებ Plus ბარათის ნაშთს', 'ვეძებ დაგეგმილ გადახდებს'], think: 0.9,
      title: plusNeed() ? `ხვალისთვის ${money(plusNeed())} ₾ აკლია` : 'ხვალინდელი შენატანი დაფარულია',
      card: { type: 'kv', title: 'Plus ბარათი', rows: [['ახლა ბარათზე', `${money(plusLeft())} ₾`], [`ხვალ ჩამოიჭრება · ${PLUS.what}`, `${money(PLUS.due)} ₾`], ['აკლია', `${money(plusNeed())} ₾`]] },
      points: plusNeed()
        ? [['რეკომენდაცია:', `გადარიცხე ${money(PLUS.topup)} ₾ — შენატანი დაიფარება და ≈${money(plusLeft() + PLUS.topup - PLUS.due)} ₾ მარაგად დარჩება.`, 1],
           ['თუ არ შეავსებ:', 'შენატანი ვერ ჩამოიჭრება და ვადაგადაცილება დაგეწყება.', 1]]
        : [['ნაშთი:', 'ბარათზე საკმარისი თანხაა, დამატება არ სჭირდება.', 1]],
      sources: [SRC.tx],
      actions: plusNeed() ? [{ label: `${money(PLUS.topup)} ₾-ის ჩაწერა`, primary: true, run: () => { close(); aiFillAmount(PLUS.topup) }, done: 'ჩავწერე — შეამოწმე და გადარიცხე' }] : [],
      next: [{ id: 'credit-why', text: 'საკრედიტო ანგარიშიდან რატომ არ ჯობს?' }],
    }),
    'credit-why': {
      steps: ['ვკითხულობ საკრედიტო ანგარიშის პირობებს'], think: 0.6,
      title: 'საკრედიტო ანგარიშზე ბანკის თანხაა',
      points: [
        ['პროცენტი:', `აქედან გადარიცხული თანხა სესხად ითვლება — წლიური ${CREDIT.rate}% დაგერიცხება გადარიცხვის დღიდან.`, 1],
        ['უფასო ვარიანტი:', `უნივერსალურ ანგარიშზე ${money(ACC[CREDIT.main].amount)} ₾ გაქვს — საკუთარ ანგარიშებს შორის გადარიცხვა უფასოა.`, 1],
        ['როდის ღირს:', 'მხოლოდ მაშინ, როცა საკუთარი თანხა არ გყოფნის და მოკლე ვადით გჭირდება.', 1],
      ],
      sources: [SRC.credit],
      next: [],
    },
  })
  if (window.AI_ROUTE_EXTRA) AI_ROUTE_EXTRA.unshift(
    [/plus|პლუს|რამდენი გადავრიცხ|შენატან|ჩამოიჭრ/i, 'plus-topup', ['own']],
    [/საკრედიტ|პროცენტ|სესხ/, 'credit-why', ['own']],
  )
  if (window.AI_CTX) Object.assign(AI_CTX, {
    xfer: { prompts: [{ id: 'auto-offer', text: 'რომელი გადარიცხვები გავხადო ავტომატური?' }, { id: 'spend', text: 'რამდენს ვხარჯავ თვეში?' }] },
    own: {
      prompts: () => [
        ...(st.to === PLUS.i && !st.ai ? [{ id: 'plus-topup', text: 'რამდენი გადავრიცხო Plus ბარათზე?' }] : []),
        ...(st.from === CREDIT.i ? [{ id: 'credit-why', text: 'საკრედიტო ანგარიშიდან რატომ არ ჯობს?' }] : []),
        { id: 'spend', text: 'რამდენს ვხარჯავ თვეში?' },
      ],
      // ბაბლი მხოლოდ მაშინ, როცა „სად რიცხავ?"-ში Plus არჩეულია და შესავსებია (ეკრანზე დაბრუნებისას ამოწმებს screens.js)
      get proactive() {
        return st.to === PLUS.i && plusNeed() && !st.amount
          ? { id: 'plus-topup', question: 'რამდენი გადავრიცხო Plus ბარათზე?', lines: [`Plus ბარათზე ${money(plusLeft())} ₾-ია`, `ხვალ ${money(PLUS.due)} ₾ ჩამოიჭრება`], delay: 700 }
          : null
      },
    },
    ownpick: { prompts: [{ id: 'spend', text: 'რამდენს ვხარჯავ თვეში?' }] },
    ownok: { prompts: [{ id: 'auto-offer', text: 'სხვა რა გავხადო ავტომატური?' }] },
  })

  reset()
})()
