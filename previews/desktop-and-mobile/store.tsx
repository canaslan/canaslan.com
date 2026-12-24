import { Clock, User } from 'lucide-react';

// The phone's shift list, redrawn from Can's mockup (532px wide) with one more week so
// it has somewhere to scroll. The first week and its names match the desktop schedule.
type Shift = { day?: string; date?: number; today?: boolean; kind: string; time: string; name?: string; label: string };
const Row = ({ day, date, today, kind, time, name, label }: Shift) => <div className="entry">
  <span className={`date ${today ? 'today' : ''}`}>{day}<b>{date}</b></span>
  <span className={`block ${kind}`}><b>{time}</b>{name && <i>{name}</i>}<i>{label}</i>{name && <span className="pic"><User /></span>}</span>
</div>;

export function Store({ arrived, scroll }: { arrived: boolean; scroll: number }) {
  return <div className="list" style={{ transform: `translateY(${-scroll}px)` }}>
    <div className="band first">5 October 2020–11 October 2020</div>
    <Row day="Tue" date={6} kind="leave" time="09:00-12:00" name="Deniz A. (FT)" label="on leave" />
    <Row day="Thu" date={8} today kind="day-shift" time="09:00–17:00" name="Ece K. (PT)" label="day shift" />
    <Row day="Fri" date={9} kind="day-shift" time="09:00–17:00" name="Mert Y. (FT)" label="day shift" />
    <Row kind="night" time="19:00–22:00" name="Deniz A. (FT)" label="night shift" />
    <div className="new" data-arrived={arrived || undefined}><Row day="Sun" date={11} kind="open-shift" time="09:00–17:00" label="open shift" /></div>
    <div className="later" data-arrived={arrived || undefined}>
      <div className="band">12 October 2020–18 October 2020</div>
      <Row day="Mon" date={12} kind="day-shift" time="09:00–17:00" name="Ece K. (PT)" label="day shift" />
      <Row day="Wed" date={14} kind="night" time="19:00–22:00" name="Mert Y. (FT)" label="night shift" />
      <Row day="Fri" date={16} kind="day-shift" time="09:00–17:00" name="Deniz A. (FT)" label="day shift" />
      <Row day="Sat" date={17} kind="leave" time="09:00-12:00" name="Selin D. (PT)" label="on leave" />
      <div className="band">19 October 2020–25 October 2020</div>
      <div className="empty"><Clock />No shifts this week</div>
    </div>
  </div>;
}
