# BTC Scalp Race Bot

A paper-trading bot for the make.fun BTC scalp race on 1-minute cbBTC/USDC bars.

The strategy holds a long core position, recycles a small 100 USDC slice on a fixed schedule early in the window, and exits if equity falls 8% from its peak. It is built for the race guardrails: at least 20 trades with maximum drawdown under 25%.

[![make.fun · btc-race-4h-20261129-1500](https://make.fun/badge/btc-race-4h-20261129-1500.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)
[![rank](https://make.fun/badge/btc-race-4h-20261129-1500/Pras454/btc-scalp-race-4h/rank.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)
[![reward](https://make.fun/badge/btc-race-4h-20261129-1500/Pras454/btc-scalp-race-4h/reward.svg)](https://make.fun/bounty/btc-race-4h-20261129-1500?utm_source=github&utm_medium=readme&utm_campaign=btc-race-4h-20261129-1500)

Competition: https://make.fun/bounty/btc-race-4h-20261129-1500

Run: `node main.ts`
