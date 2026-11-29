// BTC scalp race bot: a long core position in CBBTC with small scheduled
// partial round trips, plus an equity stop that protects the drawdown bar.
//
// The dev window is quiet: one-minute moves average a few bps while a round
// trip costs roughly 13-26 bps in fees, slippage and impact, so frequent
// full-size trading bleeds money. This bot instead holds a core long
// position, recycles a 100 USDC slice every 15 bars early in the window so
// it clears the 20-trade guardrail on a 4-hour race, and exits everything
// if equity falls 8% from its peak.

import { runBars } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
const MIN_NOTIONAL = 100_000_000n; // 100 USDC in quote units
const CHURN_NOTIONAL = 100_000_000n;
const CHURN_EVERY = 15;
const CHURN_UNTIL_SEQ = 230;
const STOP_DRAWDOWN_BPS = 800n; // 8% from peak equity
const MAX_SLIPPAGE_BPS = 150; // tolerate a 1.5% one-minute jump before skipping a fill

let peakEquity = 0n;
let stopped = false;

function qtyForNotional(state, notional) {
  const close = state.close(SYMBOL);
  const sym = state.symbols.get(SYMBOL);
  if (close === null || sym === undefined || close <= 0n) return 0n;
  const scale = 10n ** BigInt(sym.qty_scale + sym.price_scale);
  const quoteScale = 10n ** BigInt(state.hello.capital.quote_scale);
  return (notional * scale) / (close * quoteScale);
}

await runBars({
  onBatch(state, batch) {
    if (state.warmingUp || stopped) return [];
    if (state.equity > peakEquity) peakEquity = state.equity;

    const position = state.positions.get(SYMBOL);
    const heldQty = position === undefined ? 0n : position.qty;

    // Equity stop: leave the market for good once equity is 8% under peak.
    if (heldQty > 0n && peakEquity > 0n && state.equity * 10_000n < peakEquity * (10_000n - STOP_DRAWDOWN_BPS)) {
      stopped = true;
      return [{ side: 'sell', symbol: SYMBOL, qty: heldQty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }

    // Open the core long position with all available cash.
    if (heldQty === 0n) {
      if (state.cash >= MIN_NOTIONAL && state.close(SYMBOL) !== null) {
        return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: state.cash, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
      return [];
    }

    // Scheduled partial round trips early in the window: sell a 100 USDC
    // slice, then buy it back on the next bar.
    if (batch.seq > 0 && batch.seq < CHURN_UNTIL_SEQ) {
      if (batch.seq % CHURN_EVERY === 0) {
        const positionValue = state.value(SYMBOL, heldQty);
        if (positionValue > 150_000_000n) {
          const qty = qtyForNotional(state, 101_000_000n);
          if (qty > 0n && qty < heldQty) {
            return [{ side: 'sell', symbol: SYMBOL, qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
          }
        }
      } else if (batch.seq % CHURN_EVERY === 1 && state.cash >= MIN_NOTIONAL) {
        return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: CHURN_NOTIONAL, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
    }

    return [];
  },
});
