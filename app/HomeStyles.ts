import {breath} from './trazo.mjs'

// Home is also bundled into the offline shell, with no separate CSS output.
// Keep the styles static, local to this screen and independent of the artwork.
export const homeStyles = `
[data-aire-home="v3"] {
  --breath:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-1 -1 7 11'%3E%3Cpath fill='%231d5247' d='${breath}'/%3E%3C/svg%3E");
  --ink:#142f2a;
  --green:#155d50;
  --muted:#456159;
  --line:#dae2da;
  --fog:#eaf0e9;
  --paper:#faf9f5;
  --cover:#0d3931;
  --cream:#f0cf8b;
  --title:"Aire Titulos",-apple-system,system-ui,sans-serif;
  color:var(--ink);
  overflow-wrap:anywhere;
}
.homeB2[data-aire-home] .homeTitleB2 {margin-bottom:4px}
.homeB2[data-aire-home] h1 {
  font:700 2.2rem/1.1 var(--title);
  letter-spacing:-.055em;
}
.homeB2[data-aire-home] h1::after {
  content:"";
  display:inline-block;
  width:.17em;
  height:.17em;
  background:#f48154;
  border-radius:50%;
  margin-inline-start:.06em;
}
[data-aire-home] .homeTitleB2 button {color:var(--green);background:var(--fog);border-radius:50%;width:44px;padding:0}
[data-aire-home] .weekB2 {background:transparent;padding:0;border:0;margin:0 0 16px}
[data-aire-home] .calendarHeadB2 {margin-bottom:4px;flex-wrap:wrap}
[data-aire-home] .calendarHeadB2>div:first-child {display:flex;flex-wrap:wrap;gap:2px 9px;align-items:baseline}
[data-aire-home] .calendarHeadB2 h2 {order:-1;font-size:1.04rem}
[data-aire-home] .calendarHeadB2 small {color:var(--muted)}
[data-aire-home] .calendarActionsB2 {margin-inline-start:auto}
[data-aire-home] .calendarActionsB2 button {min-width:44px;padding-inline:6px;min-height:44px}
[data-aire-home] .weekDaysB2 button {border-radius:20px;min-height:60px;font-variant-numeric:tabular-nums}
[data-aire-home] .weekDaysB2 button.chosen {background:#0b3c35;color:white}
[data-aire-home] .homeDayGridB2>div>.row {flex-wrap:wrap;gap:4px 10px}
[data-aire-home] .homeDayGridB2>div>.row h2 {font:650 1.5rem/1.1 var(--title);letter-spacing:-.015em}
[data-aire-home] .homeDayGridB2 .sub {color:var(--muted)}
[data-aire-home] .studyShortcuts {display:flex;flex-wrap:wrap;padding:6px 0;border-block:1px solid var(--line);margin:12px 0}
[data-aire-home] .studyShortcuts button {flex:1 1 124px;padding:7px 4px;gap:6px;min-height:46px;color:var(--green);font-size:.94rem}
[data-aire-home] .studyShortcuts button+button {box-shadow:inset 1px 0 var(--line);border-radius:0}
[data-aire-home] .emptyDayB2 {
  color:white;
  background:var(--breath) right 8% center / auto 62% no-repeat,var(--cover);
  border:0;
  border-radius:24px;
  padding:24px 18px;
  text-align:left;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  gap:20px;
}
[data-aire-home] .emptyDayB2>svg {display:none}
[data-aire-home] .emptyDayB2 h3 {max-width:62%;margin:0;color:#f6f1e2;font:650 2rem/1.02 var(--title);letter-spacing:-.018em}
/* La portada es una funda de disco: el título, la sesión dibujada y una sola acción.
   Las primeras siete filas comparten el fondo; los controles, avisos y textos siguen siendo los de Appointment. */
[data-aire-home] :is(.sessionCover,.sessionRecord) {container:portada/inline-size}
[data-aire-home] .sessionCover {--on:#f6f1e2;--soft:#cfe0d6;--stroke:var(--cream);--pale:#5f8a7b;--past:#b39a66}
/* Lo estudiado es la misma portada, ya impresa: tinta verde sobre papel. */
[data-aire-home] .sessionRecord {--cover:#e2ebdf;--on:var(--ink);--soft:var(--muted);--stroke:var(--green);--pale:#aec4b8;--past:var(--green)}
[data-aire-home] .score205 .done205 {fill:var(--past)}
[data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2 {
  --inset:clamp(18px,5cqi,30px);
  display:grid;
  grid-template-columns:minmax(0,1fr) auto;
  padding:0;
  gap:0 8px;
  background:transparent;
  border:0;
  border-radius:0;
  overflow:visible;
  isolation:isolate;
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2>* {grid-column:1/-1}
[data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2::before {
  content:"";
  grid-column:1/-1;
  grid-row:1/8;
  border-radius:26px;
  background:var(--cover);
  z-index:-1;
  pointer-events:none;
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .appointmentTopB2 {
  grid-row:1;
  flex-wrap:wrap;
  padding:var(--inset) var(--inset) 0;
  margin:0;
  gap:7px;
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .appointmentTimeB2 {color:var(--soft);font-size:.95rem}
[data-aire-home] :is(.sessionCover,.sessionRecord) .stateB2 {color:var(--ink);background:#f6f1e2;white-space:normal}
[data-aire-home] :is(.sessionCover,.sessionRecord) .syncMark42 {
  grid-row:2;
  margin:8px var(--inset) 0;
  justify-self:start;
  background:#f6f1e2;
  color:var(--ink);
  padding:3px 8px;
  border-radius:8px;
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2>h2 {
  grid-row:3;
  color:var(--on);
  margin:12px var(--inset) 0;
  font:650 clamp(2.15rem,12.1cqi,3.6rem)/.98 var(--title);
  letter-spacing:-.022em;
  text-wrap:balance;
  -webkit-hyphens:auto;
  hyphens:auto;
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2>h2:first-child {margin-top:var(--inset)}
[data-aire-home] :is(.sessionCover,.sessionRecord) h2+small {
  grid-row:4;
  color:var(--soft);
  margin:6px var(--inset) 0;
  font-size:.95rem;
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2>.appointmentMetaB2 {
  grid-row:5;
  display:flex;
  flex-wrap:wrap;
  margin:8px var(--inset) 0;
  color:var(--soft);
  gap:0 .6em;
  font-size:1rem;
  line-height:1.4;
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .appointmentMetaB2 b {color:var(--soft);font-size:1rem;font-weight:600}
[data-aire-home] :is(.sessionCover,.sessionRecord) .score205 {
  grid-row:6;
  width:auto;
  margin:16px var(--inset) 16px;
  color:var(--stroke);
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .direct717 {display:contents}
[data-aire-home] :is(.sessionCover,.sessionRecord) .direct717>.dark,
[data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2>button.dark,
[data-aire-home] :is(.sessionCover,.sessionRecord) .resume725 {
  grid-column:1/-1;
  grid-row:7;
  margin:0 var(--inset) var(--inset);
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .direct717>.dark {grid-column:1;width:auto;margin-right:0}
[data-aire-home] :is(.sessionCover,.sessionRecord) .direct717>.soft {
  grid-column:2;
  grid-row:7;
  margin:0 var(--inset) var(--inset) 0;
  min-height:54px;
  padding-inline:18px;
  border-radius:28px;
  min-width:max-content;
  background:#1b4c42;
  color:#f6f1e2;
  white-space:nowrap;
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .direct717>.flat {
  grid-column:2;
  grid-row:8;
  align-self:center;
  margin:14px 0 0;
  padding-inline:4px;
  min-height:44px;
  color:var(--green);
}
[data-aire-home] :is(.sessionCover,.sessionRecord) .direct717~.todayTitle202 {grid-column:1;grid-row:8;align-self:center;margin:14px 0 0}
[data-aire-home] :is(.sessionCover,.sessionRecord) .resume725 {justify-self:stretch;display:flex;flex-wrap:wrap}
[data-aire-home] .sessionCover .resume725 button {flex:1 1 auto;min-height:54px;margin:0;padding-inline:14px;white-space:nowrap}
[data-aire-home] :is(.sessionCover,.sessionRecord) .resume725 button:not(.dark) {background:#1b4c42;color:#f6f1e2;border:0;border-radius:28px}
[data-aire-home] :is(.sessionCover,.sessionRecord) .direct717>.dark,
[data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2>button.dark,
[data-aire-home] :is(.sessionCover,.sessionRecord) .resume725 .dark,
[data-aire-home] .emptyDayB2 button.dark {
  min-height:54px;
  border:0;
  border-radius:28px;
  padding:12px 20px;
  background:var(--cream);
  color:#0b3831;
  font-size:1.08rem;
  font-weight:700;
}
[data-aire-home] .emptyDayB2 button.dark {width:fit-content}
[data-aire-home] .sessionCover .appointmentActionsB2 {margin-top:10px}
[data-aire-home] .sessionRecord .appointmentActionsB2 {grid-row:7;margin:0 var(--inset) var(--inset)}
[data-aire-home] .sessionRecord .appointmentActionsB2 .soft {min-height:50px;padding-inline:22px;border-radius:26px;background:var(--green);color:#fff}
[data-aire-home] .sessionRecord .stateB2 {background:#fff;color:var(--ink)}
[data-aire-home] :is(.sessionCover,.sessionRecord) :focus-visible,
[data-aire-home] .emptyDayB2 :focus-visible {outline:3px solid #fff;box-shadow:0 0 0 7px #155d50}
@container portada (min-width:600px) {
  [data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2 {
    grid-template-columns:auto auto minmax(46%,1fr);
    grid-template-rows:auto auto auto auto minmax(72px,1fr);
  }
  [data-aire-home] :is(.sessionCover,.sessionRecord) :is(.appointmentTopB2,.syncMark42,.heroAppointmentB2>h2,h2+small,.heroAppointmentB2>.appointmentMetaB2) {grid-column:1/3}
  [data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2>h2 {max-width:9.5em}
  [data-aire-home] :is(.sessionCover,.sessionRecord) .score205 {grid-column:3;grid-row:1/8;align-self:center;margin:var(--inset) var(--inset) var(--inset) 0}
  [data-aire-home] :is(.sessionCover,.sessionRecord) .direct717>.dark {min-width:230px}
  [data-aire-home] :is(.sessionCover,.sessionRecord) .direct717>.flat {grid-column:3;justify-self:end}
  [data-aire-home] :is(.sessionCover,.sessionRecord) .heroAppointmentB2>button.dark,
  [data-aire-home] :is(.sessionCover,.sessionRecord) .resume725 {grid-column:1/3}
}
/* El calendario y la semana comparten línea. Los encabezados siguen para el lector de pantalla,
   sin repetir a la vista lo que ya dicen la barra y la portada. */
.homeB2[data-aire-home] {position:relative}
.homeB2[data-aire-home] .homeTitleB2 {position:absolute;left:0;top:0;margin:0;z-index:1}
.homeB2[data-aire-home] .homeTitleB2 h1,
.homeB2[data-aire-home] .homeDayGridB2>div>.oneTodayV3 {
  position:absolute;
  width:1px;
  height:1px;
  padding:0;
  margin:-1px;
  overflow:hidden;
  white-space:nowrap;
  clip-path:inset(50%);
}
[data-aire-home] .weekB2 .calendarHeadB2 {padding-inline-start:50px;min-height:44px}
[data-aire-home] .calendarHeadB2>div:first-child {flex:1 1 5rem}
[data-aire-home] .calendarHeadB2>div:first-child small {line-height:1.15;letter-spacing:normal}
@media (max-width:720px) {
  [data-aire-home] .calendarActionsB2 {flex-wrap:wrap}
  [data-aire-home] .weekB2 {margin-bottom:12px;box-shadow:none}
}
@container portada (max-width:340px) {
  [data-aire-home] .sessionCover .heroAppointmentB2 {--inset:16px}
  [data-aire-home] .sessionCover .heroAppointmentB2>.appointmentMetaB2 {margin-top:6px;gap:0 .5em;font-size:.86rem}
  [data-aire-home] .sessionCover .appointmentMetaB2 b {font-size:.86rem}
  [data-aire-home] .sessionCover .score205 {margin-block:8px 10px}
  [data-aire-home] .sessionCover .direct717>.soft {padding-inline:11px;font-size:.92rem}
  [data-aire-home] .sessionCover .direct717>.dark {padding-inline:8px;font-size:1rem;gap:6px;white-space:nowrap}
}
@media (forced-colors:active) {
  [data-aire-home] .sessionCover .heroAppointmentB2::before {background:none;border:1px solid CanvasText}
}
`
