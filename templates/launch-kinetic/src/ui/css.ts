// The race page's CSS, ported from zaps-demo (components/zeth/zeth.css, zeth-race.css,
// race/race.css, the coss button and the shell's Tailwind classes). Values are copied;
// only the font stacks point at this project's faces and every rule is scoped under .zv.
// Rules for parts the film never shows (vote, FAQ, dialogs, phone) are left out.

export const SANS = "'Mona VF', 'Mona Sans', ui-sans-serif, system-ui, sans-serif";
export const SERIF = "'Zodiak', Georgia, serif";
export const MONO = "'Monaspace Neon', ui-monospace, monospace";

export const PAGE_CSS = `
.zv{--chrome:#0e1116;--bg:#0f1013;--surface:#13171e;--raised:#191e27;--border:#2c3545;--text:#eef0f4;--muted:#9aa3b2;
--primary:#6961ff;--primary-end:#352eff;--zap:#f4ff1e;--profit:#7cf0ad;--grad:linear-gradient(135deg,#6961ff,#352eff);
--zr-card:#14181f;--zr-line:rgba(255,255,255,.08);--zr-input:rgba(255,255,255,.12);--zr-fg:#eef0f4;--zr-mfg:#8b93a1;--zr-p:#6961ff;
--sans:${SANS};--display:${SERIF};--zr-sans:${SANS};--zr-serif:${SERIF};--zr-mono:${MONO};
font-family:var(--sans);color:var(--text);-webkit-font-smoothing:antialiased;font-size:15px;line-height:normal;text-align:left}
.zv *,.zv *::before,.zv *::after{box-sizing:border-box;margin:0}
.zv svg{display:block}

/* ── shell ─────────────────────────────────────────────── */
.zv .sb{position:absolute;left:0;top:0;bottom:0;width:236px;z-index:40;background:rgba(14,17,22,.85);backdrop-filter:blur(24px);border-right:1px solid rgba(44,53,69,.4);overflow:hidden}
.zv .sb-in{display:flex;flex-direction:column;height:100%;padding:4px 8px 16px;width:236px}
.zv .sb-logo{margin-bottom:24px;display:flex;height:56px;align-items:center;gap:8px;padding:0 4px}
.zv .sb-mark{position:relative;display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;color:var(--zap)}
.zv .sb-mark svg{width:20px;height:20px;filter:drop-shadow(0 0 9px rgba(244,255,30,.55))}
.zv .sb-word{font-size:18px;font-weight:600;text-transform:uppercase;letter-spacing:.08em;color:var(--text)}
.zv .sb-tog{margin-left:auto;display:flex;width:32px;height:32px;align-items:center;justify-content:center;color:var(--muted)}
.zv .sb-tog svg{width:16px;height:16px}
.zv .sb-nav{position:relative;display:flex;flex-direction:column;gap:4px}
.zv .sb-gl{position:relative;display:flex;height:32px;align-items:flex-end;padding:0 12px 8px;font-weight:500;font-size:13px;line-height:1;color:var(--muted)}
.zv .sb-row{position:relative;display:flex;height:36px;align-items:center;gap:12px;border-radius:8px;padding:0 12px;font-size:14px;line-height:20px;color:var(--muted)}
.zv .sb-row.on{font-weight:500;color:var(--text)}
.zv .sb-row.on::before{content:"";position:absolute;inset:0;border-radius:8px;border:1px solid rgba(238,240,244,.08);background:rgba(238,240,244,.06);box-shadow:inset 0 1px 0 rgba(238,240,244,.07)}
.zv .sb-row .ic{position:relative;display:flex;width:18px;height:18px;flex:none;align-items:center;justify-content:center}
.zv .sb-row .ic svg{width:18px;height:18px}
.zv .sb-row .lb{position:relative;white-space:nowrap}
.zv .sb-live{position:relative;margin-left:auto;display:inline-flex;align-items:center;gap:4px;color:var(--profit);padding-right:2px;font-weight:600;font-size:12px;line-height:1}
.zv .sb-live svg{width:14px;height:14px}
.zv .sb-foot{margin-top:auto;display:flex;flex-direction:column;gap:4px;border-top:1px solid rgba(44,53,69,.4);padding-top:12px}
.zv .sb-frow{position:relative;display:flex;width:100%;align-items:center;gap:12px;border-radius:8px;padding:0 12px;font-size:13px;color:var(--muted);height:36px}
.zv .sb-frow svg{width:18px;height:18px;flex:none}
.zv .sb-frow.bug{height:auto;min-height:36px;align-items:flex-start;padding-top:8px;padding-bottom:8px;color:var(--text);line-height:1.375}
.zv .sb-frow.bug svg{margin-top:1px;color:var(--muted)}
.zv .sb-frow .ln{display:block;color:var(--muted)}
.zv .sb-zap{white-space:nowrap;font-weight:600;color:var(--zap)}
.zv .sb-zap svg{display:inline-block;height:.86em;width:auto;vertical-align:-.055em;margin-right:.04em}
.zv .sb-dot{display:flex;width:18px;height:18px;flex:none;align-items:center;justify-content:center}
.zv .sb-dot i{width:6px;height:6px;border-radius:50%;background:var(--profit)}
.zv .sb-ver{margin-left:auto;padding-right:4px;font-size:11px;font-weight:500;font-variant-numeric:tabular-nums;color:rgba(154,163,178,.7)}

.zv .tb{position:absolute;left:236px;right:0;top:0;height:64px;z-index:30;display:flex;align-items:center;gap:12px;padding:0 32px;background:rgba(14,17,22,.85);backdrop-filter:blur(24px);border-bottom:1px solid rgba(44,53,69,.4)}
.zv .tb-left{display:flex;min-width:0;flex:1;align-items:center;gap:20px}
.zv .tb-search{display:flex;align-items:center;gap:10px;width:420px;height:36px;padding:0 6px 0 12px;border-radius:10px;border:1px solid rgba(238,240,244,.08);background:rgba(238,240,244,.04);box-shadow:inset 0 1px 0 rgba(238,240,244,.05);color:var(--muted);font-size:14px}
.zv .tb-search svg{width:16px;height:16px;flex:none}
.zv .tb-search .lbl{flex:1;white-space:nowrap}
.zv .tb-kbd{display:inline-flex;height:20px;min-width:20px;align-items:center;justify-content:center;padding:0 4px;border-radius:4px;background:rgba(238,240,244,.08);font-size:12px;color:var(--muted);font-weight:500}
.zv .tb-how{display:inline-flex;align-items:center;gap:6px;font-size:14px;color:var(--muted);white-space:nowrap}
.zv .tb-how svg{width:15px;height:15px}
.zv .tb-right{display:flex;flex:none;align-items:center;gap:8px}
.zv .tb-rh{display:inline-flex;height:32px;align-items:center;gap:8px;border-radius:999px;border:1px solid rgba(0,200,5,.35);background:rgba(0,200,5,.08);padding:4px 4px 4px 10px;font-size:12px;font-weight:500;color:var(--text);white-space:nowrap}
.zv .tb-rh .x{display:inline-flex;width:20px;height:20px;align-items:center;justify-content:center;color:var(--muted)}
.zv .tb-rh .x svg{width:12px;height:12px}
.zv .tb-bal{display:inline-flex;height:36px;align-items:center;gap:4px;padding:0 10px;border-radius:10px;border:1px solid rgba(238,240,244,.08);background:rgba(238,240,244,.06);box-shadow:inset 0 1px 0 rgba(238,240,244,.07);font:600 14px/1 var(--display);color:var(--zap);font-variant-numeric:tabular-nums;letter-spacing:-.01em}
.zv .tb-bal svg{height:14px;width:auto}
.zv .tb-chip{display:inline-flex;width:36px;height:36px;align-items:center;justify-content:center;border-radius:999px;color:var(--muted);font-size:11px;font-weight:600;border:1px solid rgba(238,240,244,.08);background:rgba(238,240,244,.04)}
.zv .tb-bell{position:relative;display:inline-flex;width:36px;height:36px;align-items:center;justify-content:center;color:var(--muted)}
.zv .tb-bell svg{width:18px;height:18px}
.zv .tb-bell b{position:absolute;right:3px;top:4px;display:inline-flex;height:14px;min-width:14px;align-items:center;justify-content:center;border-radius:999px;background:var(--primary);padding:0 3px;font-size:9px;line-height:1;font-weight:500;color:#fff;box-shadow:0 0 0 2px var(--bg)}
.zv .tb-av{display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;border-radius:999px;border:1px solid rgba(238,240,244,.1);background:#1b2030;font:500 14px/1 var(--display);color:#c3c6d0}

/* ── page (zeth.css + zeth-race.css) ───────────────────── */
.zv .zx{position:absolute;inset:0}
.zv .crumb{position:absolute;display:inline-flex;align-items:center;gap:10px;height:20px;font-size:13.5px;color:var(--muted)}
.zv .crumb svg{width:15px;height:15px}
.zv .hero{position:absolute;isolation:isolate;display:grid;grid-template-columns:minmax(0,1fr) 340px;grid-template-rows:370px auto;gap:40px;align-items:center;padding:4px 0 26px}
.zv .hbg{position:absolute;z-index:-1;top:-74px;left:-32px;right:-32px;height:602px;pointer-events:none;background:url(HERO_URL) no-repeat;background-size:auto 753px;background-position:right 261px top -151px;
-webkit-mask:linear-gradient(90deg,transparent 0,#000 260px,#000 calc(100% - 380px),transparent calc(100% - 262px)),linear-gradient(180deg,transparent 0,#000 70px,#000 calc(100% - 60px),transparent 100%);-webkit-mask-composite:source-in;
mask:linear-gradient(90deg,transparent 0,#000 260px,#000 calc(100% - 380px),transparent calc(100% - 262px)) intersect,linear-gradient(180deg,transparent 0,#000 70px,#000 calc(100% - 60px),transparent 100%)}
.zv .hl{position:relative;display:flex;flex-direction:column;align-items:flex-start;max-width:560px}
.zv .tline{display:flex;align-items:center;gap:20px}
.zv .tcol{display:flex;flex-direction:column;align-items:flex-start;min-width:0}
.zv .ttile{flex:none;width:96px;height:96px;border-radius:26px;border:1px solid color-mix(in srgb,var(--primary) 45%,var(--border));background:#0b0c14 url(HERO_URL) no-repeat;background-size:auto 190px;background-position:-233px -62px}
.zv .pill{display:inline-flex;align-items:center;gap:7px;height:26px;padding:0 11px;border-radius:999px;border:1px solid color-mix(in srgb,var(--primary) 55%,transparent);background:rgb(105 97 255 / .14);color:#cfcdff;font-size:12.5px;font-weight:500}
.zv .pill i{width:6px;height:6px;border-radius:50%;background:var(--profit)}
.zv h1{font:600 56px/1.02 var(--display);letter-spacing:-.02em;margin-top:12px;color:var(--zr-fg);text-wrap:balance;padding-bottom:.1em}
.zv .desc{font-size:15px;line-height:1.6;color:color-mix(in srgb,var(--text) 76%,transparent);max-width:440px;margin-top:16px;text-wrap:pretty}
.zv .hpts{margin-top:16px;display:flex;flex-wrap:wrap;align-items:center;row-gap:6px;font-size:15px;line-height:1.5;color:color-mix(in srgb,var(--text) 66%,transparent)}
.zv .hpts span{padding:0 16px;border-left:1px solid var(--border)}
.zv .hpts span:first-child{padding-left:0;border-left:0}
.zv .hpts b{color:var(--text);font-weight:600}
.zv .meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px 18px;margin-top:20px;font-size:13px;color:color-mix(in srgb,var(--text) 86%,transparent)}
.zv .meta span{display:inline-flex;align-items:center;gap:7px}
.zv .meta .ethc{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;background:#fff1}
.zv .meta .ethc svg{width:13px;height:13px}
.zv .panel{position:relative;z-index:2;display:flex;flex-direction:column}

.zv .zr-hrow{grid-column:1/-1;width:100%;display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:40px;margin:32px 0 0;position:relative;z-index:2}
.zv .zr-hrow .zr-ph{padding:8px 0 8px 40px;border-left:1px solid rgba(255,255,255,.12)}
.zv .zr-hrow .zr-ph::before{inset:-16px -24px -16px 0}
.zv .zr-tok{display:flex;align-items:center;gap:16px;padding:14px 20px 14px 14px;max-width:420px;border:1px solid rgba(105,97,255,.55);border-radius:18px;background:linear-gradient(135deg,rgba(105,97,255,.22),rgba(14,17,22,.85) 70%)}
.zv .zr-tok .img{width:76px;height:76px;border-radius:16px;border:1px solid rgba(255,255,255,.18);flex:none;background:#0b0c14 url(HERO_URL) no-repeat;background-size:auto 260px;background-position:-80px -150px}
.zv .zr-tok .tx{display:grid;gap:4px;min-width:0}
.zv .zr-tok .k{font:500 11px/14px var(--zr-mono);letter-spacing:.14em;text-transform:uppercase;color:#c7c3ff}
.zv .zr-tok b{font:600 32px/1 var(--display);color:var(--zr-fg)}
.zv .zr-tok .by{font-size:13.5px;line-height:20px;color:var(--zr-mfg)}
.zv .zr-ph{position:relative;min-width:0;z-index:0}
.zv .zr-ph::before{content:"";position:absolute;z-index:-1;pointer-events:none;background:radial-gradient(60% 90% at 50% 55%,rgba(9,10,16,.62),rgba(9,10,16,0) 100%)}
.zv .zr-ph ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
.zv .zr-ph li{position:relative;display:grid;grid-template-rows:20px 40px auto;justify-items:center;row-gap:8px;text-align:center}
.zv .zr-ph li::before{content:"";position:absolute;top:47px;left:calc(-50% + 32px);right:calc(50% + 32px);height:2px;border-radius:1px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.22) 0 4px,transparent 4px 8px)}
.zv .zr-ph li:first-child::before{display:none}
.zv .zr-ph li.done::before,.zv .zr-ph li.now::before{background:var(--zr-p)}
.zv .zr-ph .ic{grid-row:2;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,255,255,.22);color:rgba(238,240,244,.7);background:rgba(14,17,22,.7)}
.zv .zr-ph .ic svg{width:18px;height:18px}
.zv .zr-ph li.done .ic{color:#c4c0ff;border-color:rgba(105,97,255,.55);background:rgba(105,97,255,.18)}
.zv .zr-ph li.now .ic{color:#fff;border-color:transparent;background:linear-gradient(180deg,#7d76ff,#5a52f0)}
.zv .zr-ph .t{grid-row:3;display:grid;gap:4px;margin-top:4px}
.zv .zr-ph .t .pn{font:500 11px/14px var(--zr-mono);letter-spacing:.04em;color:var(--zr-mfg);white-space:nowrap}
.zv .zr-ph .t b{font:600 15px/20px var(--sans);color:rgba(238,240,244,.78)}
.zv .zr-ph .t span{font:500 13px/16px var(--sans);color:rgba(238,240,244,.55)}
.zv .zr-ph li.done .t b,.zv .zr-ph li.now .t b{color:#fff}
.zv .zr-ph li.now .t span{color:#c4c0ff}
.zv .zr-ph .here{grid-row:1;align-self:end;padding:0 8px;height:20px;display:inline-flex;align-items:center;border-radius:10px;background:var(--zr-p);color:#fff;font:600 11px/1 var(--sans);white-space:nowrap}
.zv .btn-o{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;border-radius:10px;border:1px solid var(--border);background:color-mix(in srgb,var(--border) 32%,var(--bg));color:var(--text);font-weight:500;font-size:14px;box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
.zv .zr-next{display:flex;height:28px;padding:0 9px;margin:16px auto 0;width:max-content}

.zv .hlinks{position:absolute;display:flex;align-items:center;gap:16px;font-size:13.5px;font-weight:500;height:32px}
.zv .hlinks .lk{display:inline-flex;align-items:center;gap:8px;color:#cfcdff}
.zv .hlinks svg{width:16px;height:16px}
.zv .hlinks .lk svg.ext{width:12px;height:12px;opacity:.7}
.zv .hlinks i{width:1px;height:14px;background:var(--border)}
.zv .zr-tg{margin-left:auto;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:32px;padding:0 11px;border-radius:10px;border:1px solid #229ed9;background:#229ed9;color:#fff;font-size:14px;font-weight:500;box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}
.zv .zr-tg svg{width:16px;height:16px;opacity:.8}

/* ── race cards (race/race.css) ────────────────────────── */
.zv .zr{font-family:var(--zr-sans);color:var(--zr-fg);font-size:14px;line-height:20px;text-align:left}
.zv .zr-card{display:flex;flex-direction:column;background:var(--zr-card);border:1px solid var(--zr-line);border-radius:16px;min-width:0}
.zv .zr-hd{display:grid;gap:6px;padding:24px 24px 0}
.zv .zr-hd-row{grid-template-columns:1fr auto;align-items:start}
.zv .zr-title{font-weight:600;font-size:18px;line-height:24px;letter-spacing:-.01em}
.zv .zr-desc{color:var(--zr-mfg)}
.zv .zr-ct{display:grid;gap:12px;padding:20px 24px 24px}
.zv .zr-cap{font-size:12px;font-weight:500;color:var(--zr-mfg)}
.zv .zr-eb{font:500 12px/16px var(--zr-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--zr-mfg)}
.zv .zr-sep{display:flex;align-items:center;gap:12px;color:var(--zr-mfg);font-size:12px}
.zv .zr-sep::before,.zv .zr-sep::after{content:"";flex:1;border-top:1px solid var(--zr-line)}
.zv .zr-badge{display:inline-flex;align-items:center;gap:4px;height:22px;padding:0 7px;border-radius:6px;font-size:12px;font-weight:500;white-space:nowrap;width:max-content}
.zv .zr-badge.ok{background:rgba(74,222,128,.12);color:#86efac}
.zv .zr-badge.info{background:rgba(105,97,255,.16);color:#c4c1ff}
.zv .zr-av{width:28px;height:28px;border-radius:50%;flex:none;display:inline-flex;align-items:center;justify-content:center;font:600 11px/1 var(--zr-sans);color:#fff}
.zv .zr-z{display:inline-flex;width:14px;height:14px;color:#f4ff1e;flex:none}
.zv .zr-z svg{width:100%;height:100%;fill:currentColor}

.zv .zr-rk{display:flex;align-items:center;gap:14px}
.zv .zr-rk > b{font:600 60px/1 var(--zr-serif);color:#fff;letter-spacing:-.01em;font-variant-numeric:tabular-nums}
.zv .zr-rk > .zr-rkof{align-self:flex-end;margin:0 0 8px -8px;font:500 13px/1 var(--zr-sans);color:var(--zr-mfg);white-space:nowrap}
.zv .zr-roll{position:relative;flex:1;min-width:0;height:84px;perspective:300px;-webkit-mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(transparent,#000 22%,#000 78%,transparent)}
.zv .zr-roll > div{position:absolute;left:0;right:0;top:50%;height:28px;margin-top:-14px;display:flex;align-items:center;justify-content:center;gap:4px;border-radius:14px;border:1px solid var(--zr-line);background:rgba(255,255,255,.03);font:600 11.5px/1 var(--zr-sans);white-space:nowrap;color:var(--zr-fg);overflow:hidden}
.zv .zr-roll > div .zr-z{width:11px;height:11px}
.zv .zr-roll > div.up{transform:translateY(-27px) rotateX(38deg) scale(.94);filter:blur(.4px);opacity:.85}
.zv .zr-roll > div.dn{transform:translateY(27px) rotateX(-38deg) scale(.94);filter:blur(.4px);opacity:.85}
.zv .zr-roll > div.me{color:#4ade80;border-color:rgba(74,222,128,.4);background:rgba(74,222,128,.1)}
.zv .zr-cta{display:grid;gap:10px;justify-items:center}
.zv .zr-steps{list-style:none;margin:0 0 16px;padding:0;display:grid;gap:8px}
.zv .zr-steps li{display:flex;align-items:center;gap:8px;font-size:13.5px;line-height:20px}
.zv .zr-steps li.done{color:var(--zr-mfg)}
.zv .zr-steps .ic{width:20px;height:20px;flex:none;display:inline-flex;align-items:center;justify-content:center;color:#86efac}
.zv .zr-steps .ic svg{width:16px;height:16px}
.zv .zr-steps .ic.tg{color:#229ed9}
.zv .zr-lnk{text-decoration:underline;text-decoration-color:rgba(139,147,161,.4);text-underline-offset:3px;color:inherit;font:inherit}
.zv .zr-steps .zr-lnk{margin-left:auto}
.zv .btn-p{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;width:100%;height:40px;padding:0 15px;border-radius:10px;border:1px solid #6961ff;background:linear-gradient(135deg,#6961ff,#352eff);color:#fff;font-size:16px;font-weight:500;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 1px 2px rgba(105,97,255,.24)}

/* the supply card */
.zv .zr-pool{position:absolute;display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}
.zv .zr-pool .gl{position:relative;display:flex;flex-direction:column;justify-content:flex-start;gap:16px;min-width:0;padding:32px;border-right:1px solid var(--zr-line);overflow:hidden}
.zv .zr-sup-main{display:flex;flex-direction:column;flex:none}
.zv .zr-sup-main .k{font:500 11px/16px var(--zr-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--zr-mfg)}
.zv .zr-sup-n{margin-top:16px;height:52px;display:flex;align-items:center}
.zv .zr-sup-n b{font:600 52px/1 var(--display);letter-spacing:-.02em;color:var(--zr-fg);font-variant-numeric:tabular-nums;white-space:nowrap}
.zv .zr-sup-of{margin-top:8px;font:500 18px/24px var(--display);color:var(--zr-mfg)}
.zv .zr-sup-of b{color:var(--zr-fg);font-weight:500}
.zv .zr-sup-meta{display:flex;flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px 16px;margin-top:16px}
.zv .zr-sup-chip{font:500 12px/1 var(--zr-mono);color:#fdba74;padding:6px 8px;border-radius:999px;border:1px solid rgba(251,146,60,.35);background:rgba(251,146,60,.1);font-variant-numeric:tabular-nums;white-space:nowrap}
.zv .zr-sup-rate{display:inline-flex;align-items:center;gap:8px;font:500 12px/16px var(--zr-mono);color:var(--zr-mfg)}
.zv .zr-sup-rate i{width:6px;height:6px;border-radius:50%;background:#ff7a1a;box-shadow:0 0 8px #ff7a1a}
.zv .zr-leak{position:relative;flex:none}
.zv .zr-leak canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.zv .zr-pool .gl > p{flex:none;align-self:center;max-width:360px;text-align:center;font-size:12px;line-height:16px;color:var(--zr-mfg);text-wrap:pretty}
.zv .zr-pool .rt{min-width:0;display:flex;flex-direction:column}

/* your day */
.zv .zr-day{display:grid;align-content:start;gap:16px;padding:24px;min-width:0;flex:1}
.zv .zr-dayhd{display:flex;justify-content:space-between;align-items:center}
.zv .zr-today{display:flex;align-items:baseline;gap:8px}
.zv .zr-today b{font:400 36px/1 var(--zr-serif);color:var(--zr-fg);font-variant-numeric:tabular-nums}
.zv .zr-today span{color:var(--zr-mfg);font-size:14px}
.zv .zr-sub{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13.5px;color:var(--zr-mfg)}
.zv .zr-sub .zt{color:#86efac}
.zv .zr-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.zv .zr-stats.four{grid-template-columns:repeat(4,minmax(0,1fr))}
.zv .zr-stats.four > div{padding:10px}
.zv .zr-stats.four span{font-size:12px;line-height:16px}
.zv .zr-split{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13.5px;color:var(--zr-fg)}
.zv .zr-split span{display:inline-flex;align-items:center;gap:6px}
.zv .zr-split i{width:8px;height:8px;border-radius:2px;background:var(--zr-p)}
.zv .zr-split i.pre{background:var(--zap)}
.zv .zr-stats > div{border:1px solid var(--zr-line);border-radius:10px;padding:10px 12px;display:grid;gap:2px;min-width:0}
.zv .zr-stats span{font-size:12.5px;color:var(--zr-mfg)}
.zv .zr-stats b{font:600 20px/1.2 var(--zr-serif);font-variant-numeric:tabular-nums;white-space:nowrap}
.zv .zr-stats b.up{color:#4ade80}
.zv .zr-bars{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;align-items:end;height:92px;padding-top:22px;position:relative}
.zv .zr-bars > div{position:relative;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;min-width:0}
.zv .zr-bars i{display:block;width:100%;flex:none;border-radius:5px 5px 2px 2px;background:rgba(105,97,255,.38)}
.zv .zr-bars > div.today i{background:var(--zr-p)}
.zv .zr-bars > div.pre i{background:var(--zap)}
.zv .zr-bars > div.empty i{background:rgba(255,255,255,.06);height:2px!important}
.zv .zr-bars span{font-size:11px;line-height:13px;color:var(--zr-mfg);white-space:nowrap}
.zv .zr-bars > div.today span{color:var(--zr-fg);font-weight:600}
.zv .zr-bars > div.pre span,.zv .zr-bars > div.empty span{color:rgba(139,147,161,.75)}
.zv .zr-bars em{position:absolute;top:-20px;font:600 11px/1 var(--zr-sans);font-style:normal;color:#c7c3ff;white-space:nowrap}
.zv .zr-bars span.h{visibility:hidden}
.zv .zr-bars > div.start::before{content:"";position:absolute;left:-2px;top:-4px;bottom:19px;border-left:1px dashed rgba(255,255,255,.22)}
.zv .zr-key{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:8px;font-size:12px;line-height:16px;color:var(--zr-mfg)}
.zv .zr-key span{display:inline-flex;align-items:center;gap:6px}
.zv .zr-key i{width:8px;height:8px;border-radius:2px;background:var(--zr-p)}
.zv .zr-key i.pre{background:var(--zap)}

/* boards */
.zv .zr-boards{position:absolute;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:stretch}
.zv .zr-side{display:flex;flex-direction:column;gap:24px;min-width:0}
.zv .zr-board{position:relative;overflow:hidden}
.zv .zr-tblw{position:relative;margin-top:16px;flex:1}
.zv .zr-th{display:flex;align-items:center;height:41px;margin-top:12px;border-bottom:1px solid var(--zr-line);font-size:14px;font-weight:500;color:var(--zr-mfg)}
.zv .zr-cell{padding:0 10px;white-space:nowrap;font-size:14px}
.zv .zr-cell.rk{padding-left:24px;width:72px;flex:none;color:var(--zr-mfg);font-variant-numeric:tabular-nums}
.zv .zr-cell.who{flex:1;min-width:0}
.zv .zr-cell.num{text-align:right;font-variant-numeric:tabular-nums;flex:none}
.zv .zr-cell.last{padding-right:24px}
.zv .zr-body{position:absolute;left:0;right:0;overflow:hidden}
.zv .zr-line{position:absolute;left:0;right:0;height:1px;background:var(--zr-line)}
.zv .zr-trow{position:absolute;left:0;right:0;height:44px;display:flex;align-items:center}
.zv .zr-trow.me{background:rgba(105,97,255,.08)}
.zv .zr-rkn{position:absolute;left:0;width:72px;padding-left:24px;height:44px;display:flex;align-items:center;font-size:14px;color:var(--zr-mfg);font-variant-numeric:tabular-nums}
.zv .zr-who{display:inline-flex;align-items:center;gap:8px;max-width:300px;overflow:hidden}
.zv .zr-who .zr-av{width:22px;height:22px;font-size:10px}
.zv .zr-who .nm{overflow:hidden;text-overflow:ellipsis;font-weight:400}
.zv .clans .zr-who .zr-av{border-radius:7px}
.zv .zr-clan{display:inline-flex;align-items:center;gap:5px;min-width:0;font-size:12.5px;color:var(--zr-mfg)}
.zv .zr-clan .zr-av{width:16px;height:16px;font-size:8px;border-radius:5px}
.zv .zr-clan span{overflow:hidden;text-overflow:ellipsis;max-width:90px;white-space:nowrap}

/* recent activity */
.zv .zr-tr{position:absolute;left:24px;right:24px;overflow:hidden}
.zv .zr-tr > div{position:absolute;left:0;right:0;height:63px;display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid transparent}
.zv .zr-tr .sd{font-size:11.5px;font-weight:600;padding:3px 0;border-radius:6px;flex:none;width:48px;text-align:center;line-height:20px}
.zv .zr-tr .sd.buy{color:#4ade80;background:rgba(74,222,128,.1)}
.zv .zr-tr .sd.lend{color:#93c5fd;background:rgba(147,197,253,.1)}
.zv .zr-tr .sd.plain{color:var(--zr-mfg);background:rgba(255,255,255,.06)}
.zv .zr-tr .sd.join{color:#c4c1ff;background:rgba(105,97,255,.16)}
.zv .zr-tr .w{display:grid;gap:2px;min-width:0}
.zv .zr-tr .w b{font-weight:600;font-size:14px}
.zv .zr-tr .w > span{font-size:12.5px;color:var(--zr-mfg);display:flex;align-items:center}
.zv .zr-tr .w .lg{width:14px;height:14px;border-radius:50%;margin-right:4px;object-fit:cover;flex:none}
.zv .zr-tr .st{margin-left:auto;font-size:12.5px;font-weight:500;padding:3px 8px;border-radius:6px;white-space:nowrap;flex:none}
.zv .zr-tr .st.counted{color:#4ade80;background:rgba(74,222,128,.1)}
.zv .zr-tr .st.pending{color:#fbbf24;background:rgba(251,191,36,.1)}
.zv .zr-tr .st.not{color:var(--zr-mfg);background:rgba(255,255,255,.05)}
`;
