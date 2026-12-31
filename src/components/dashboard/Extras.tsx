import { useEffect, useState } from 'react';
import { Button, Card } from '../../ui';

/** Step-by-step timer used for workouts, yoga and breathing. */
export function Routines({ title, list }: { title: string; list: Record<string, [string, number][]> }) {
  const [run, setRun] = useState<{ name: string; i: number; left: number } | null>(null);
  useEffect(() => {
    if (!run) return;
    const id = setTimeout(() => {
      const steps = list[run.name];
      if (run.left > 1) setRun({ ...run, left: run.left - 1 });
      else if (run.i + 1 < steps.length) setRun({ ...run, i: run.i + 1, left: steps[run.i + 1][1] });
      else setRun(null);
    }, 1000);
    return () => clearTimeout(id);
  }, [run, list]);
  return (
    <Card className="mb-4">
      <h2 className="font-semibold mb-2">{title}</h2>
      {run ? <div role="timer"><p className="text-xl font-semibold">{list[run.name][run.i][0]}</p><p className="text-4xl my-2">{run.left}s</p><p className="text-sm mb-2">Step {run.i + 1} of {list[run.name].length}. Stop if you feel pain or dizzy.</p><Button variant="quiet" onClick={() => setRun(null)}>Stop</Button></div>
        : <div className="flex flex-wrap gap-2">{Object.keys(list).map(n => <Button key={n} onClick={() => setRun({ name: n, i: 0, left: list[n][0][1] })}>{n}</Button>)}</div>}
    </Card>
  );
}
