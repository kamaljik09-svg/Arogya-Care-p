import { day, Rec } from '../components/dashboard/Tracker';
import { Button, Card, Page, Scene } from '../ui';
import { useRecords } from '../data/useRecords';

export default function AchievementsPage() {
  const all = [useRecords<Rec>('water'), useRecords<Rec>('sleep'), useRecords<Rec>('workouts'), useRecords<Rec>('journal'), useRecords<Rec>('vitals'), useRecords<Rec>('doses')];
  const dates = [...new Set(all.flatMap(q => q.items.map(r => r.date as string)))].filter(Boolean).sort();
  let longest = 0, run = 0;
  dates.forEach((d, i) => { run = i && Date.parse(d) - Date.parse(dates[i - 1]) === 864e5 ? run + 1 : 1; longest = Math.max(longest, run); });
  const x = new Date(); let now = 0;
  if (!dates.includes(day(x))) x.setDate(x.getDate() - 1);
  while (dates.includes(day(x))) { now++; x.setDate(x.getDate() - 1); }
  const badges: [string, boolean][] = [['First entry', dates.length >= 1], ['3-day streak', longest >= 3], ['7-day streak', longest >= 7], ['30 active days', dates.length >= 30], ['100 active days', dates.length >= 100]];
  const summary = `AarogyaCare: ${dates.length} active days, longest streak ${longest} days.`;
  const share = () => navigator.share ? navigator.share({ text: summary }).catch(() => {}) : navigator.clipboard.writeText(summary).then(() => window.alert('Copied.'));
  return (
    <Page title="Achievements">
      <Scene kind="heart" />
      <Card className="mb-4"><p>{all.some(q => q.loading) ? 'Loading…' : `Active days: ${dates.length}. Current streak: ${now}. Longest: ${longest}.`}</p><Button className="mt-2" onClick={share}>Share</Button></Card>
      <div className="grid gap-3 sm:grid-cols-3">{badges.map(([n, got]) => <Card key={n}><h2 className="font-semibold">{got ? '🏅' : '🔒'} {n}</h2><p className="text-sm">{got ? 'Earned' : 'Not yet'}</p></Card>)}</div>
    </Page>
  );
}
