# Application Context & Architecture

This document describes the design patterns, architectural flow, state orchestration, and browser integration mechanics of **TiltCheck**.

---

## 1. Technical Architecture Overview
TiltCheck is built as a highly responsive, modern React Single-Page Application (SPA) powered by **TypeScript**, **Vite**, and **Tailwind CSS**. It is fully self-contained and functions entirely client-side to guarantee 100% user privacy.

```
                  +-----------------------------------+
                  |        TiltCheck React SPA        |
                  |     (App, Dashboard, Onboarding)  |
                  +-----------------+-----------------+
                                    |
                    Saves Session   |   Triggers Lock
                    & State         |   via Extension Message
                                    v
                  +-----------------+-----------------+
                  |          Browser Storage          |
                  |          (localStorage)           |
                  +-----------------+-----------------+
                                    |
                                    | Content Script/Message
                                    v
                  +-----------------+-----------------+
                  |     TiltCheck Chrome Extension     |
                  |   (manifest.json & background.js) |
                  +-----------------+-----------------+
                                    |
                     Injects Lock   |
                     Overlay to     |
                     Websites       v
                  +-----------------+-----------------+
                  |  TradingView, Binance, Coinbase   |
                  +-----------------------------------+
```

---

## 2. Core Modules & Directory Layout
*   `src/App.tsx`: Orchestrates the global layout, handles user session routing, and manages the loaded user profile from storage.
*   `src/components/Onboarding.tsx`: Custom multi-step onboarding wizard designed to define risk rules, nickname, and trigger presets.
*   `src/components/MorningReadiness.tsx`: A daily cognitive and physiological check-in wizard. Adjusts risk variables dynamically based on a score derived from sleep, heart rate, and clarity.
*   `src/components/RiskContract.tsx`: Displays a simplified digital plan. Prompts the user to type their signature precisely to build accountability.
*   `src/components/Dashboard.tsx`: Session home tracking current stats, consecutive loss streaks, active advice states, and hosting the mock simulator.
*   `src/components/ExtensionSimulator.tsx`: Hosts active status simulators, physical box breathing guides, and compiles the real-world extension `.ZIP` using JSZip.

---

## 3. Dynamic Loss Limit Calculation State Flow
The morning readiness score determines if a trader is operating at full cognitive capacity. The score formula combines inputs linearly:

$$\text{Readiness Score} = (\text{Sleep Score} \times 0.4) + (\text{Mental Clarity} \times 3) + (10 - \text{Stress Level}) \times 3$$

If the resulting score falls below **70%**, TiltCheck triggers a warning block. If the trader applies the restriction:
*   The system copies the original profile limit but scales `maxDailyLoss` down by **50%** for the duration of the active session.
*   `localStorage` updates are immediately synchronized, updating the dashboard display, risk contract, and extension thresholds simultaneously.

---

## 4. The Browser Extension Bridge (Real-world lock mechanism)
To make TiltCheck truly functional on real trading platforms, it bridges to a lightweight developer-mode Chrome extension:

1.  **Connecting to Chrome Tabs:** The React application sends a runtime message using `chrome.runtime.sendMessage` with the payload `{ action: "freeze_terminal", trigger: "Daily loss limit reached" }`.
2.  **Extension Background Worker:** The companion `background.js` uses a listener (`chrome.runtime.onMessageExternal.addListener`) to receive the freeze trigger.
3.  **Active Tab Injection:** The background worker queries open browser tabs matching major trading destinations:
    *   `tradingview.com` (Charts & Analysis)
    *   `binance.com` / `coinbase.com` / `bybit.com` (Crypto exchange portals)
    *   `robinhood.com` (Equities & Options)
4.  **Overlay Injection:** It executes `chrome.scripting.executeScript` to inject a high-contrast modal over the website, blocking scroll events, mouse clicks, and keyboard events so the trader cannot place an order.
5.  **Unfreeze:** Once the cooldown timer is cleared, a clean unfreeze event is fired to remove the overlay.

---

## 5. Dynamic Zip Compilation
To allow a simple 1-click installation experience for non-technical traders:
*   The application bundles **JSZip** locally.
*   Upon clicking "Download Blocker Folder (.ZIP)", JSZip dynamically constructs the two essential files:
    1.  `manifest.json`: Defines extension properties, modern Manifest V3 rules, required host permissions for trading sites, and specifies `background.js` as the background worker.
    2.  `background.js`: Houses the logic to query and inject overlays.
*   The bundle is instantly serialized to a binary blob and triggered as a browser download named `TiltCheck-Blocker.zip`.

---

## 6. Local State Synchronization Strategy
All profile variables, contract states, and session stats are stored using key-value JSON parsing in `localStorage`. This prevents:
*   Accidental data loss during page refreshes or iframe updates.
*   Bypassing the active blocker by simply refreshing the dashboard tab.
