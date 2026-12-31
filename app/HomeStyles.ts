// Home is also bundled into the offline shell, with no separate CSS output.
// Keep the styles static and local to this screen; field, phrase and play button are shared and live in globals.css.
export const homeStyles = `
[data-aire-home="v3"] {color:var(--ink);overflow-wrap:anywhere;position:relative}
[data-aire-home] .homeTitleB2 {position:absolute;top:0;right:0;margin:0;z-index:1}
[data-aire-home] .homeTitleB2 h1,
[data-aire-home] .homeDayGridB2>div>.oneTodayV3 {
  position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;white-space:nowrap;clip-path:inset(50%);
}
[data-aire-home] .homeTitleB2 button {width:44px;padding:0;border-radius:50%;background:transparent;color:var(--ink)}

/* La fecha es el título de la pantalla; el calendario y las flechas, a su derecha. */
[data-aire-home] .weekB2 {background:transparent;padding:0;border:0;margin:0 0 18px;box-shadow:none}
[data-aire-home] .calendarHeadB2 {margin:0 0 10px;padding-inline-end:44px;min-height:48px;align-items:flex-start;gap:6px;flex-wrap:nowrap}
[data-aire-home] .calendarHeadB2>div:first-child {flex:1;min-width:0}
[data-aire-home] .calendarHeadB2 h2 {margin:0;font-size:clamp(1.65rem,7vw,2.3rem);line-height:1.08;letter-spacing:-.035em}
[data-aire-home] .calendarHeadB2 h2::first-letter {text-transform:uppercase}
[data-aire-home] .calendarHeadB2 small {display:block;margin-top:3px;color:var(--muted);font-size:1rem;font-weight:450;letter-spacing:0}
[data-aire-home] .calendarActionsB2 {flex:none;gap:0;margin-inline-start:auto}
[data-aire-home] .calendarActionsB2 button {width:44px;min-height:44px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--ink)}
[data-aire-home] .calendarActionsB2 button.flat {width:auto;padding-inline:8px;color:var(--green)}
[data-aire-home] .weekDaysB2 button {border:0;border-radius:20px;min-height:66px;background:transparent;font-variant-numeric:tabular-nums}
[data-aire-home] .weekDaysB2 button small {font-size:.84rem;font-weight:450;letter-spacing:0;color:var(--muted)}
[data-aire-home] .weekDaysB2 button b {font-size:1.16rem;font-weight:640}
[data-aire-home] .weekDaysB2 button.todayB2 {box-shadow:inset 0 0 0 1.5px var(--track)}
[data-aire-home] .weekDaysB2 button.chosen {background:var(--ink);color:white}
[data-aire-home] .weekDaysB2 button.chosen small {color:#d3e2d8}

[data-aire-home] .homeDayGridB2>div>.row {flex-wrap:wrap;gap:4px 10px;align-items:baseline;margin:0 2px 10px}
[data-aire-home] .homeDayGridB2>div>.row h2 {margin:0;font-size:1.12rem;letter-spacing:-.015em}
[data-aire-home] .homeDayGridB2 .sub {color:var(--muted)}
[data-aire-home] .heroAppointmentB2 {padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
[data-aire-home] .coverMore {display:flex;gap:4px;margin:8px 0 0}
[data-aire-home] .coverMore button {flex:1;justify-content:center;min-height:48px;margin:0;gap:2px;color:var(--green);font-size:1rem}
[data-aire-home] .todayTitle202 {margin:22px 2px 4px;font-size:1.12rem}
[data-aire-home] .studyShortcuts {display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:22px 0;padding:0;border:0}
[data-aire-home] .studyShortcuts button {justify-content:flex-start;gap:10px;min-height:60px;margin:0;padding:10px 16px;border-radius:20px;background:var(--fog);color:var(--ink);font-size:1rem;text-align:left}
[data-aire-home] .studyShortcuts svg {flex:none;color:var(--green)}
@media (max-width:350px) {
  [data-aire-home] .studyShortcuts button {padding-inline:12px;gap:8px;font-size:.94rem}
  [data-aire-home] .weekDaysB2 button {min-height:60px}
}
`
