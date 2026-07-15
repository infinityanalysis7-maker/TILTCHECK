# Product Requirements Document (PRD)

## Project: TiltCheck — Active Blocker Companion for Traders

---

## 1. Executive Summary & Purpose
**TiltCheck** is a high-performance, privacy-first, web-and-browser-based companion application designed specifically for retail traders (Crypto, Forex, Equities, Futures). It targets the single most expensive leak in retail trading: **tilt**, **emotional revenge trading**, and **failure to respect risk boundaries**. 

Unlike standard trading diaries or analytics applications, TiltCheck focuses entirely on the **pre-session psychological contract** and **real-time intervention**. It combines physical/emotional readiness checks, an interactive trading simulation workspace, simple decision logs, and an **Active Browser Blocker** extension that freezes actual trading platforms (such as TradingView, Binance, or Coinbase) the second a trader violates their self-imposed risk limits.

---

## 2. Core User Personas
*   **The Impulse Scalper:** Tends to overtrade during high-volatility sessions, chasing micro-movements and breaking size limits when angry.
*   **The Revenge Trader:** Loses a structured trade, gets immediate emotional friction, and places double the size to "win it back" immediately—ultimately blowing their account.
*   **The FOMO Entrant:** Enters late into parabolic moves due to fear of missing out, ignoring pre-defined risk/reward ratios.
*   **The Defensive Trader:** Hesitates to take valid setups because of past trauma/drawdowns, needing physical guidance to realign and build rule-compliance metrics.

---

## 3. Product Principles
1.  **Simple & Non-Technical Language:** No complex trading jargon or confusing analytics. Focus on plain, action-oriented instructions ("Ready: Play it safe", "Stress: Frustrated", "Time to pause").
2.  **Absolute Privacy:** Zero cloud signups, zero databases, and zero tracking. All profiles, session states, and trade counts remain 100% in local browser memory (`localStorage`).
3.  **Active Physical Intervention:** Do not just show graphs; physically force a break. Injected blockers stop key and mouse events on terminal sites and require box breathing before unlock.
4.  **No Friction Installation:** Browser extension files must be packageable and downloadable in 1 click as a standard `.ZIP` for easy "Load Unpacked" developer-mode installation.

---

## 4. Feature Requirements

### Feature 4.1: Onboarding & Risk Definition
*   **User Flow:** A multi-step structured onboarding modal guiding the trader to enter:
    *   Name/Nickname (to customize contract bindings).
    *   Primary psychological weakness (FOMO, Revenge, Overconfidence, Fear, Boredom).
    *   Three Sacred Risk Boundaries:
        1.  Max Daily Loss Allowed (USD).
        2.  Max Consecutive Losing Trades before lockout.
        3.  Max Total Trades allowed in a single session.
*   **Blocker Connection Step:** Explains and simulates connecting the local Chrome extension.

### Feature 4.2: Pre-Trade "Morning Readiness" Check-In
*   **User Flow:** Before launching a trading session, the user logs:
    *   Sleep Duration (Hours).
    *   Mental Clarity (1-10 Slider).
    *   Stress Level (1-10 Slider).
    *   Pulse / Heart Rate (BPM).
*   **Dynamic Risk Restriction:** If Sleep is < 7 hours, Stress > 6, or Clarity < 5, the app displays a prominent alert recommending the trader cut their maximum risk/leverage by **50%** for that session.
*   **Action:** Provides a simple toggle button ("Protect my capital today") to instantly slash active risk parameters in half.

### Feature 4.3: The Sacred Risk Plan (Contract Signing)
*   **User Flow:** Generates a personalized text contract binding the trader to their rules.
*   **Lock-in Mechanism:** The trader must physically type their name exactly as entered during onboarding to "sign" and activate the blocker. Once signed, the active session is initialized.

### Feature 4.4: Active Session Dashboard & Trading Simulator
*   **Interactive Simulation Console:** A mockup of a real-time trading simulator so the user can see TiltCheck working without having to immediately risk real money.
    *   Allows entering mock trades (Win/Loss, USD amount).
    *   Tracks current consecutive loss streaks and total session P&L in real-time.
    *   Allows active state checks (frustrated, FOMO, calm) that update advice dynamically.
*   **The Active Blocker Bridge:** 
    *   If any safety threshold is crossed (e.g. cumulative session loss reaches limit, consecutive loss streak hits limit, or trade count is exceeded), the app updates its state to **FROZEN**.
    *   Simulates the tab lockout overlay directly on-screen, providing immediate 4-cycle box-breathing prompts to help the trader cool down.
    *   Sends an asynchronous extension message payload `chrome.runtime.sendMessage` to trigger real-world tab locks.

### Feature 4.5: Easy Chrome Extension Installer
*   **User Flow:** A dedicated cards section explaining the setup:
    *   Includes a prominent **"Download Blocker Folder (.ZIP)"** button.
    *   Clicking the button dynamically compiles the extension files (`manifest.json`, `background.js`) into a single zipped package using JSZip and triggers a web download.
    *   Displays ultra-simple, 3-step numbered instructions with copyable command paths (`chrome://extensions`) to guide installation.

---

## 5. Non-Functional Requirements & Design Choices
*   **Aesthetic Theme:** Dark, premium Slate/Charcoal palette (`#0B0D10` background, `#12161A` card containers) accented with emerald-green (safe/optimal) and high-contrast red/amber alerts.
*   **Typography:** Accessible and clean "Inter" sans-serif pairings, avoiding heavy mono-space typography except for financial states/numbers.
*   **Framework:** React 18+ powered by Vite. Framer Motion (via `motion/react`) used for smooth screen transitions and fade-in states.
*   **State Management:** Standard React state backed by a unified local storage synchronization utility to prevent session resets if the browser is refreshed.
