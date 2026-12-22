'use strict';
(() => {
  const cabinet = document.getElementById('cabinet-dialog');
  const demo = document.body.hasAttribute('data-sandbox');
  const dialog = document.createElement('dialog');
  dialog.id = 'nf-confirm';
  dialog.translate = false;
  dialog.setAttribute('aria-labelledby', 'nf-question');
  dialog.setAttribute('aria-describedby', 'nf-detail');
  dialog.innerHTML = '<div class="nf-symbol"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/></svg></div>'+
    '<strong id="nf-question"></strong><p id="nf-detail"></p><div class="nf-choices"><button id="nf-decline" type="button" autofocus></button><button id="nf-accept" type="button" disabled></button></div>';
  document.body.append(dialog);
  const yes = document.getElementById('nf-accept'), no = document.getElementById('nf-decline');
  let resolvePrompt, timer, touch;
  const text = (zh,en,ja,es,ko) => ({'zh-CN':zh,ja,'es-MX':es,ko}[window.NanoI18n?.lang] || en);
  function finish(accepted) {
    if (!resolvePrompt) return;
    const resolve = resolvePrompt;
    resolvePrompt = null;
    clearTimeout(timer);
    touch = null;
    yes.disabled = true;
    if (dialog.open) dialog.close();
    resolve(accepted);
  }
  function ask({vip,exit=false}) {
    if (resolvePrompt || !cabinet.open || document.hidden || document.querySelector('dialog[open]:not(#cabinet-dialog)')) return Promise.resolve(false);
    const game = document.getElementById('cabinet-title').textContent;
    const price = demo ? text('本机试玩，不扣币。','Local preview. No charge.','体験版は無料です。','Prueba local gratuita.','무료 체험입니다.')
      : vip ? text('VIP 畅玩，本局不扣币。','VIP play. No coin needed.','VIP は無料です。','VIP sin costo.','VIP 무료 플레이.')
      : text('确认后消耗 1 枚能量。','Starting costs 1 coin.','開始すると 1 コイン消費します。','Se usará 1 moneda.','시작하면 코인 1개를 사용합니다.');
    document.getElementById('nf-question').textContent = exit
      ? text('退出当前游戏？','Leave this game?','ゲームを終了しますか？','¿Salir del juego?','게임을 나갈까요?')
      : text('开始这一局？','Start this round?','開始しますか？','¿Empezar partida?','시작할까요?');
    document.getElementById('nf-detail').textContent = game+' · '+(exit
      ? text('退出将结束本局，无法继续。','Leaving ends the current round.','現在のプレイは終了します。','Se perderá esta partida.','현재 게임이 종료됩니다.')
      : price+'\n'+text('局内滑动不会切换游戏。','Swipes stay in the game.','スワイプはゲーム操作専用です。','Desliza para jugar.','스와이프는 게임만 조작합니다.'));
    no.textContent = exit ? text('留在游戏','Stay','戻る','Seguir','계속') : text('取消','Cancel','キャンセル','Cancelar','취소');
    yes.textContent = exit ? text('确认退出','Leave game','終了する','Salir','나가기')
      : demo || vip ? text('确认开始','Start game','開始する','Empezar','시작') : text('花 1 币开局','Start · 1 coin','開始 · 1枚','Jugar · 1','시작 · 1코인');
    yes.disabled = true;
    dialog.showModal();
    // A second tap from the previous screen must never accept this prompt.
    timer = setTimeout(() => { yes.disabled = false; }, 420);
    return new Promise(resolve => { resolvePrompt = resolve; });
  }
  yes.addEventListener('pointerdown', e => {
    touch = {id:e.pointerId, x:e.clientX, y:e.clientY, ok:e.isPrimary && !e.button && !yes.disabled};
  });
  function checkTravel(e) {
    if (touch && (e.pointerId !== touch.id || Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>10)) touch.ok = false;
  }
  dialog.addEventListener('pointermove', checkTravel);
  dialog.addEventListener('pointerup', checkTravel);
  dialog.addEventListener('pointercancel', () => { touch = null; });
  yes.addEventListener('click', e => {
    if (yes.disabled || (e.detail !== 0 && !touch?.ok)) return;
    finish(true);
  });
  no.addEventListener('click', () => finish(false));
  dialog.addEventListener('cancel', e => { e.preventDefault(); finish(false); });
  dialog.addEventListener('close', () => { if (!dialog.open) finish(false); });
  cabinet.addEventListener('close', () => finish(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish(false); });
  window.NanoRoundPrompt = Object.freeze({ask, get pending(){return !!resolvePrompt;}});
})();
