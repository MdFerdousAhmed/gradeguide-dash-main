Pomodoro Feature

Location
- Component: `src/components/pomodoro.jsx`
- Rendered inside sidebar footer via `src/components/ui/sidebar.jsx`

Behavior
- Work and Break durations adjustable (minutes).
- Start: begins countdown for current mode (Work by default).
- Pause: pauses countdown.
- Reset: stops and resets to Work duration.
- When timer reaches 0, toggles between Work and Break and resets to the chosen duration.

Manual testing
1. Start dev server:
```bash
npm install
npm run dev
```
2. Open the app (likely at `http://localhost:8081/`).
3. Open the sidebar and locate the Pomodoro clock in the footer.
4. Test Start, Pause, Reset, and duration adjustments.

Possible enhancements
- Persist state in `localStorage` so timer survives page reloads.
- Add sound or desktop notifications when sessions end.
- Add long-break and Pomodoro count tracking.
- Add Playwright/Cypress test that asserts timer presence and basic interactions.

Notes
- This implementation is intentionally simple and dependency-free.
- If you prefer TypeScript or a more feature-rich UI, we can migrate and extend it.
