// 保留 ACP 的默认取消策略。Pi 1.10 将手动压缩和桌面恢复都标为 manual，
// 只认内置 runRecovery 在确认、选模后发出的换模，识别失败时保持原策略。
import type { ExtensionAPI } from '@earendil-works/pi-coding-agent';
import acp from './node_modules/billion-context-pi-lean/lean/index.ts';

const key = (m?: { provider: string; id: string }) => m && m.provider + '/' + m.id;
export default function (pi: ExtensionAPI) {
  let permit: { session: string; model: string; until: number } | undefined;
  const clear = () => { permit = undefined; };
  pi.on('session_start', clear);
  pi.on('session_shutdown', clear);
  pi.on('agent_start', clear);
  pi.on('model_select', (event, ctx) => {
    clear();
    const model = key(event.model);
    if (!ctx.hasUI || event.source !== 'set' || !model || key(event.previousModel) === model) return;
    const stack = new Error().stack?.replaceAll('\\', '/');
    if (stack && /at (?:async )?runRecovery \([^\n]*\/PiDeck\/builtin-extensions\/pi-deck-request-size-recovery\.ts:\d+:\d+\)/i.test(stack)) {
      permit = { session: ctx.sessionManager.getSessionId(), model, until: Date.now() + 10000 };
    }
  });
  acp({ ...pi, on(type, handler) {
    if (type !== 'session_before_compact') return pi.on(type, handler);
    return pi.on(type, (event, ctx) => {
      const p = permit;
      clear();
      if (p && event.reason === 'manual' && !event.willRetry && !event.customInstructions &&
          !event.signal.aborted && Date.now() <= p.until && ctx.sessionManager.getSessionId() === p.session &&
          key(ctx.model) === p.model) return;
      return handler(event, ctx);
    });
  }} as ExtensionAPI);
}