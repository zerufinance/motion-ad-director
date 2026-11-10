// The 1440 x 900 viewport of /markets/zeth: fixed sidebar and top bar, the page column
// scrolled by `scroll` css px. A pure function of its props.
import React from 'react';
import {staticFile} from 'remotion';
import {PAGE_CSS} from './css';
import {UI_FONT_CSS, useUiAssets} from './fonts';
import {COL, PAGE_H, VIEW, Y} from './layout';
import type {PageState} from './data';
import {Sidebar, TopBar} from './Shell';
import {Hero} from './Hero';
import {SupplyCard} from './Supply';
import {Boards} from './Boards';
import {BackIcon, DocIcon, ExternalIcon, InfoIcon, TelegramLogo} from './icons';

let css: string | null = null;
const pageCss = () => (css ??= PAGE_CSS.split('HERO_URL').join(staticFile('ui/hero.webp')) + UI_FONT_CSS());

/** The scrolling document, 1440 wide and PAGE_H tall (no shell). */
export const RacePage: React.FC<{s: PageState}> = ({s}) => {
  const hero = staticFile('ui/hero.webp');
  return (
    <div className="zx" style={{width: VIEW.w, height: PAGE_H}}>
      <span className="crumb" style={{left: COL.x, top: Y.crumb}}>
        <BackIcon />
        Markets
      </span>
      <Hero t={s.t} rank={s.rank} rankOf={s.rankOf} heroUrl={hero} />
      <div className="hlinks" style={{left: COL.x, top: Y.hlinks, width: COL.w}}>
        <span className="lk">
          <InfoIcon />
          How it works
        </span>
        <i />
        <span className="lk">
          <DocIcon />
          Read the docs
          <ExternalIcon className="ext" />
        </span>
        <span className="zr-tg">
          <TelegramLogo />
          Turn on Telegram alerts
        </span>
      </div>
      <SupplyCard s={s} />
      <Boards s={s} />
    </div>
  );
};

export const RaceViewport: React.FC<{s: PageState; scroll: number}> = ({s, scroll}) => {
  useUiAssets();
  return (
    <div className="zv" style={{position: 'relative', width: VIEW.w, height: VIEW.h, overflow: 'hidden', background: '#0f1013'}}>
      <style>{pageCss()}</style>
      <div style={{position: 'absolute', left: 0, top: -scroll, width: VIEW.w, height: PAGE_H}}>
        <RacePage s={s} />
      </div>
      <TopBar />
      <Sidebar t={s.t} />
    </div>
  );
};
