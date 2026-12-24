import { Bell, Calendar, CalendarDays, ChartColumn, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, CirclePlus, Clock, Copy, Ellipsis, Grip, House, Info, LockOpen, MapPin, Plane, Printer, Search, Settings, User, Users } from 'lucide-react';

// Kolay IK's schedule in a browser window, redrawn from Can's mockup in English and
// drawn in the mockup's own proportions (1703 × 944), then scaled down in scene.css
// so it stays sharp. Its shifts match the phone's week. People are made-up first
// names with an initial, with no photos.
type Kind = 'leave' | 'day' | 'night' | 'off';
const days = [['Monday', 5], ['Tuesday', 6], ['Wednesday', 7], ['Thursday', 8], ['Friday', 9], ['Saturday', 10], ['Sunday', 11]] as const;
const people: { name: string; type: string; hours: number; cards: [number, Kind, string, string][] }[] = [
  { name: 'Deniz A.', type: 'Full Time', hours: 3, cards: [[1, 'leave', '09:00-12:00', 'on leave'], [4, 'night', '19:00-22:00', 'night shift']] },
  { name: 'Ece K.', type: 'Part Time', hours: 8, cards: [[3, 'day', '09:00-17:00', 'day shift']] },
  { name: 'Mert Y.', type: 'Full Time', hours: 8, cards: [[4, 'day', '09:00-17:00', 'day shift']] },
  { name: 'Selin D.', type: 'Part Time', hours: 0, cards: [[2, 'off', '09:00-17:00', 'unavailable'], [5, 'off', '09:00-17:00', 'unavailable']] },
  { name: 'Emre T.', type: 'Part Time', hours: 0, cards: [[0, 'off', '09:00-17:00', 'unavailable']] },
];
const X = 541, DAY = 162, Y = 531, ROW = 61.6;
const nav = [[House, 'Home'], [Users, 'Employees'], [Plane, 'Leaves'], [ChartColumn, 'Reports'], [Calendar, 'Calendar'], [Grip, 'Apps'], [Settings, 'Settings']] as const;
const legend = [['Draft Shift', '#eceff5'], ['Day Shift', '#0288d9'], ['Night Shift', '#0f3f80'], ['Open Shift', '#4ea51f'], ['Unavailable', '#c0cada'], ['Leave', '#f2b200'], ['Conflict', '#ff4b3e']];

export function App({ published, selected }: { published: boolean; selected: boolean }) {
  return <div className="app">
    <div className="tabs"><i /><i /><i /><span className="tab">Kolay IK<b>×</b></span><span className="plus">+</span></div>
    <div className="address"><ChevronLeft /><ChevronRight /><span className="url">kolayik.com/shift</span></div>
    <div className="side">
      <span className="logo" />
      <span className="nav on" style={{ top: 126 }}><CirclePlus />Request</span>
      {nav.map(([Icon, label], i) => <span key={label} className="nav" style={{ top: 192 + i * 56.7 }}><Icon />{label}</span>)}
      <span className="nav" style={{ top: 674 }}><Bell />Notifications</span>
      <span className="nav" style={{ top: 731 }}><CircleHelp />Help</span>
      <span className="nav" style={{ top: 788 }}><User />My Profile</span>
    </div>
    <div className="main">
      <span className="h">Shift</span>
      <span className="link on" style={{ left: 28 }}>Schedules</span><span className="link" style={{ left: 148 }}>Reports</span><span className="link" style={{ left: 248 }}>Settings</span>
    </div>
    <span className="publish" data-target="publish" data-cursor="hand" data-done={published || undefined}>{published ? 'Published' : 'Publish (1)'}<i className="aim" data-target="aim" /></span>
    <div className="strip" style={{ top: 264, height: 46 }}>
      <Clock style={{ marginLeft: 28 }} /><span>Monthly plannable time:</span><b>356 hours</b><Clock style={{ marginLeft: 24 }} /><span>Monthly planned time:</span><b>342 hours</b>
      <span className="lock">Unlocked<LockOpen /></span>
    </div>
    <div className="strip" style={{ top: 320, height: 40 }}>{legend.map(([label, color]) => <span key={label} className="key"><i style={{ background: color }} />{label}</span>)}</div>
    <div className="strip tools" style={{ top: 370, height: 66 }}>
      <span className="ctl"><CalendarDays />Week<ChevronDown /></span><span className="ctl"><ChevronLeft /></span>
      <span className="ctl"><CalendarDays />Week 41 (October 2020)<ChevronDown /></span><span className="ctl"><ChevronRight /></span><span className="ctl">This Week</span>
      <span className="ctl end"><MapPin />Store 1<ChevronDown /></span><span className="ctl"><Copy /></span><span className="ctl"><Printer /></span><span className="ctl"><Ellipsis /></span>
    </div>
    <div className="grid">
      <span className="find"><Search />Search</span>
      {days.map(([day, date], i) => <span key={day} className={`dayhead ${i === 3 ? 'today' : i < 3 ? 'past' : ''}`} style={{ left: X + i * DAY - 264 + 10 }}>{day}<b>{date}</b></span>)}
    </div>
    {Array.from({ length: 7 }, (_, i) => <span key={i} className="v" style={{ left: X + i * DAY }} />)}
    <span className="v" style={{ left: 488 }} />
    <div className="person" style={{ top: Y }}><Clock className="openicon" /><span className="who">Open Shift<small>(1) shift</small></span><Info className="info" /><span className="hrs">8<small>HRS</small></span></div>
    {people.map((p, i) => <div key={p.name} className="person" style={{ top: Y + (i + 1) * ROW }}>
      <span className="face"><User /></span><span className="who">{p.name}<small>{p.type}</small></span><span className="hrs">{p.hours}<small>HRS</small></span>
      {p.cards.map(([d, kind, time, label]) => <span key={d} className={`shift ${kind}`} style={{ left: X + d * DAY - 264 }}><b>{time}</b>{label}</span>)}
    </div>)}
    <span className="shift open" data-target="draft" data-cursor="hand" data-selected={selected || undefined} data-published={published || undefined} style={{ left: X + 6 * DAY, top: Y }}><b>09:00-17:00</b>open shift</span>
    <div className="person" style={{ top: Y + 6 * ROW }} />
  </div>;
}
