// Kolay IK's weekly shift schedule, redrawn from Can's case-study image and
// translated into English: the 2018 view (Before) and the 2019 redesign (After).
// Both are drawn 980px wide in the app's own pixels (positions measured from the
// reference) and scaled to the card's window in scene.css, so text and edges stay
// sharp at any size. Profile photos become initials, and every name is a
// made-up first name with an initial, so no real person is shown.

type Span = [from: number, to: number, kind: string];

const Chevron = () => <svg className="i" viewBox="0 0 12 12"><path d="M3 4.5 6 7.5l3-3" /></svg>;
const Caret = () => <svg className="i caret" viewBox="0 0 8 8"><path d="M1.5 3h5L4 5.5Z" /></svg>;
const Arrow = ({ left }: { left?: boolean }) => <svg className="i" viewBox="0 0 12 12">{left ? <path d="M10 6H2.5M5.5 3 2.5 6l3 3" /> : <path d="M2 6h7.5M6.5 3l3 3-3 3" />}</svg>;
const Angle = ({ left }: { left?: boolean }) => <svg className="i" viewBox="0 0 12 12"><path d={left ? 'M7.5 2.5 4 6l3.5 3.5' : 'M4.5 2.5 8 6 4.5 9.5'} /></svg>;
const Search = () => <svg className="i" viewBox="0 0 12 12"><circle cx="5.2" cy="5.2" r="3.4" /><path d="m7.8 7.8 2.6 2.6" /></svg>;
const Dots = () => <svg className="i dots" viewBox="0 0 12 4"><circle cx="2" cy="2" r="1.1" /><circle cx="6" cy="2" r="1.1" /><circle cx="10" cy="2" r="1.1" /></svg>;
const Person = () => <svg viewBox="0 0 24 24"><circle cx="12" cy="9.5" r="3.6" /><path d="M5.5 19c1.2-3.3 3.6-5 6.5-5s5.3 1.7 6.5 5" /></svg>;

// Before: the 2018 weekly view. Shifts are coloured blocks with no times on them.
const beforeDays: [string, string, string][] = [
  ['Monday', '20', 'past'], ['Tuesday', '21', 'past'], ['Wednesday', '22', 'today'], ['Thursday', '23', ''],
  ['Friday', '20', 'holiday'], ['Saturday', '24', ''], ['Sunday', '25', ''],
];
const beforePeople: { initials: string; name: string; type: string; hours: string; tone: string; avatar: string; spans: Span[] }[] = [
  { initials: 'AR', name: 'Alex R.', type: 'Part Time', hours: '30', tone: 'amber', avatar: 'slate',
    spans: [[282, 393, 'off'], [504, 569, 'shift'], [569, 579, 'break'], [579, 615, 'shift'], [615, 632, 'off'], [669, 695, 'night'], [695, 703, 'break'], [703, 726, 'night'], [726, 837, 'off']] },
  { initials: 'JM', name: 'Jordan M.', type: 'Part Time', hours: '45', tone: 'red', avatar: 'peach',
    spans: [[171, 236, 'shift'], [236, 245, 'break'], [282, 368, 'shared'], [368, 376, 'break'], [439, 493, 'shift'], [493, 502, 'break'], [569, 615, 'off'], [837, 948, 'off']] },
  { initials: 'ST', name: 'Sam T.', type: 'Full Time', hours: '32', tone: 'green', avatar: 'sky',
    spans: [[171, 226, 'shift'], [226, 236, 'break'], [236, 264, 'shift'], [300, 357, 'shared'], [357, 366, 'break'], [366, 376, 'shift'], [393, 449, 'shift'], [449, 465, 'break'], [465, 487, 'shift'], [504, 615, 'leave'], [615, 652, 'leave'], [652, 671, 'clash'], [671, 680, 'break'], [680, 699, 'night']] },
  { initials: 'RP', name: 'Riley P.', type: 'Full Time', hours: '00', tone: 'none', avatar: 'lilac',
    spans: [[236, 264, 'off'], [393, 438, 'off'], [504, 549, 'off'], [615, 632, 'off'], [681, 690, 'leave'], [837, 948, 'off']] },
  { initials: 'CL', name: 'Casey L.', type: 'Part Time', hours: '10', tone: 'orange', avatar: 'sand',
    spans: [[375, 393, 'off'], [486, 504, 'off'], [597, 615, 'off'], [615, 642, 'shared'], [642, 652, 'break'], [652, 690, 'shared']] },
];

export function Before() {
  return <div className="ui before-ui">
    <div className="bar">
      <span className="seg" style={{ left: 14 }}><span className="seg-off">Daily</span><span className="seg-on">Weekly</span></span>
      <span className="ctl ghost pair" style={{ left: 136, width: 58 }}><Arrow left /><Arrow /></span>
      <span className="ctl ghost" style={{ left: 203, width: 91 }}>Week 51<Chevron /></span>
      <span className="ctl ghost muted" style={{ left: 302, width: 53 }}>Today</span>
      <span className="title" style={{ left: 363 }}>May 2018</span>
      <span className="ctl ghost" style={{ left: 535, width: 119 }}><Search /></span>
      <span className="ctl ghost muted" style={{ left: 662, width: 82 }}>My department</span>
      <span className="ctl" style={{ left: 752, width: 141 }}>Product Development<Chevron /></span>
      <span className="ctl ghost icon" style={{ left: 899, width: 30 }}><span className="stack" /></span>
      <span className="ctl ghost icon" style={{ left: 936, width: 29 }}><Dots /></span>
    </div>
    <div className="grid" style={{ top: 52 }}>
      {[136, 171, 282, 393, 504, 615, 726, 837, 948].map(x => <span key={x} className="vline" style={{ left: x }} />)}
      {beforeDays.map(([day, date, state], i) => <span key={day} className={`day ${state}`} style={{ left: 171 + i * 111 }}>
        <span className="dname">{day}</span><span className="dnum">{date}</span>
      </span>)}
      {beforePeople.map((p, row) => <div key={p.name} className="row" style={{ top: 52 + row * 52 }}>
        <span className={`avatar ${p.avatar}`}>{p.initials}</span>
        <span className="who"><span className="name">{p.name}</span><span className="type">{p.type}</span></span>
        <span className={`hours ${p.tone}`}><b>{p.hours}</b><i>HRS</i></span>
        {p.spans.map(([from, to, kind]) => <span key={from} className={`block ${kind}`} style={{ left: from, width: to - from }} />)}
      </div>)}
      <span className="now" style={{ left: 468 }} />
      <span className="tip" style={{ left: 191, top: 218 }}>Shift: 14:00 – 18:00 (Shared)</span>
    </div>
  </div>;
}

// After: the 2019 redesign. Each shift card shows its start and end time;
// drafts have a dashed outline, published shifts are solid, night shifts navy.
const afterDays: [string, string][] = [
  ['Monday', '16'], ['Tuesday', '17'], ['Wednesday', '18'], ['Thursday', '19'], ['Friday', '20'], ['Saturday', '21'], ['Sunday', '22'],
];
type Card = [day: number, time: string, kind: 'draft' | 'live' | 'night'];
const afterPeople: { name: string; type: string; hours: string; tone: string; cards: Card[] }[] = [
  { name: 'Deniz A.', type: 'Full Time', hours: '37.5', tone: 'orange', cards: [[0, '09:00 - 18:00', 'draft'], [1, '09:00 - 18:00', 'live'], [2, '09:00 - 18:00', 'live'], [3, '09:00 - 18:00', 'draft'], [4, '09:00 - 18:00', 'draft']] },
  { name: 'Ece K.', type: 'Part Time', hours: '32', tone: 'red', cards: [[0, '09:00 - 18:00', 'draft'], [1, '09:00 - 18:00', 'live'], [2, '09:00 - 18:00', 'live'], [3, '09:00 - 18:00', 'draft']] },
  { name: 'Mert Y.', type: 'Part Time', hours: '28', tone: 'orange', cards: [[0, '12:00 - 20:00', 'draft'], [1, '12:00 - 20:00', 'live'], [2, '12:00 - 20:00', 'live'], [3, '12:00 - 20:00', 'draft']] },
  { name: 'Selin D.', type: 'Part Time', hours: '07', tone: 'orange', cards: [[0, '20:00 - 04:00', 'night'], [1, '20:00 - 04:00', 'night']] },
  { name: 'Emre T.', type: 'Part Time', hours: '24', tone: 'orange', cards: [[0, '06:00 - 13:00', 'draft'], [1, '06:00 - 13:00', 'live'], [2, '06:00 - 13:00', 'live'], [3, '06:00 - 13:00', 'draft']] },
  { name: 'Elif S.', type: 'Part Time', hours: '00', tone: 'none', cards: [] },
  { name: 'Arda K.', type: 'Part Time', hours: '00', tone: 'none', cards: [] },
];
const afterTotals = ['35.5 hrs', '28.5 hrs', '28.5 hrs', '28.5 hrs', '7.5 hrs', '0 hrs', '0 hrs'];
const DAY = 116, FIRST = 173, ROW = 44.6;

export function After() {
  return <div className="ui after-ui">
    <div className="bar">
      <span className="ctl drop" style={{ left: 14, width: 109 }}>Weekly<Caret /></span>
      <span className="ctl ghost pair" style={{ left: 132, width: 56 }}><Angle left /><Angle /></span>
      <span className="ctl drop" style={{ left: 197, width: 102 }}>Week 38<Caret /></span>
      <span className="ctl ghost strong" style={{ left: 316, width: 72 }}>This week</span>
      <span className="title" style={{ left: 397 }}>September 2019</span>
      <span className="ctl field" style={{ left: 647, width: 126 }}><Search /></span>
      <span className="ctl drop" style={{ left: 789, width: 129 }}>Customer Service<Caret /></span>
      <span className="ctl drop icon" style={{ left: 933, width: 29 }}><Dots /></span>
    </div>
    <div className="grid" style={{ top: 48 }}>
      {[139, FIRST, ...afterDays.map((_, i) => FIRST + (i + 1) * DAY)].map(x => <span key={x} className="vline" style={{ left: x }} />)}
      {afterDays.map(([day, date], i) => <span key={day} className="day" style={{ left: FIRST + i * DAY }}>
        <span className="dname">{day}</span><span className="dnum">{date}</span>
      </span>)}
      {afterPeople.map((p, row) => <div key={p.name} className="row" style={{ top: 58 + row * ROW }}>
        <span className="avatar person"><Person /></span>
        <span className="who"><span className="name">{p.name}</span><span className="type">{p.type}</span></span>
        <span className={`hours ${p.tone}`}><b>{p.hours}</b><i>HRS</i></span>
        {p.cards.map(([day, time, kind]) => <span key={day} className={`card ${kind}`} style={{ left: FIRST + day * DAY }}>{time}</span>)}
      </div>)}
      <div className="row total" style={{ top: 58 + afterPeople.length * ROW }}>
        <span className="who"><span className="name">Daily total working hours</span></span>
        <span className="hours none"><b>128.5</b><i>HRS</i></span>
        {afterTotals.map((t, i) => <span key={i} className="sum" style={{ left: FIRST + i * DAY }}>{t}</span>)}
      </div>
    </div>
  </div>;
}
