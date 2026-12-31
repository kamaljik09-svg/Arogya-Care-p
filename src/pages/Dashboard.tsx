import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';
import {
  Activity, Award, Bluetooth, Brain, CalendarCheck, Droplet, FileText,
  Flame, HeartPulse, MapPin, PhoneCall, Pill, Shield, Smile, Sparkles, Timer,
} from 'lucide-react';
import { WeekBars, QuickWater } from '../components/dashboard/Insights';
import Tracker, { dateF, day, Rec } from '../components/dashboard/Tracker';
import { Card, Page, Scene } from '../ui';
import { useRecords } from '../data/useRecords';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../hooks/useLanguage';
import EmergencyButton from '../components/gamification/EmergencyButton';
import './dashboard.css';

const groups = [
  {
    titleKey: 'dash.catDaily',
    items: [
      { to: '/water-tracker', labelKey: 'nav.water', desc: 'Daily hydration & 7-day goal', Icon: Droplet },
      { to: '/medications', labelKey: 'nav.medications', desc: 'Dose schedule & alerts', Icon: Pill },
      { to: '/bmi', labelKey: 'nav.bmi', desc: 'BMI, BP, heart rate & temp', Icon: Activity },
      { to: '/workout', labelKey: 'nav.workout', desc: 'Exercise timer & meal ideas', Icon: Timer },
      { to: '/mental-health', labelKey: 'nav.mind', desc: 'Breathing, yoga & journal', Icon: Brain },
      { to: '/menstruation', labelKey: 'nav.cycle', desc: 'Flow, symptoms & estimates', Icon: HeartPulse },
      { to: '/habit-tracker', labelKey: 'nav.habits', desc: 'Streaks & 4-week consistency', Icon: Flame },
    ],
  },
  {
    titleKey: 'dash.catClinical',
    items: [
      { to: '/reports', labelKey: 'nav.reports', desc: 'Upload & understand lab values', Icon: FileText },
      { to: '/nearby', labelKey: 'nav.nearby', desc: 'Find nearby care centers', Icon: MapPin },
      { to: '/blood', labelKey: 'nav.blood', desc: 'Reviewed donor requests', Icon: Droplet },
      { to: '/emergency-contacts', labelKey: 'nav.contacts', desc: 'Quick SOS & family alerts', Icon: PhoneCall },
      { to: '/doctor-booking', labelKey: 'nav.booking', desc: 'Personal visit diary', Icon: CalendarCheck },
    ],
  },
  {
    titleKey: 'dash.catTools',
    items: [
      { to: '/ai-assistant', labelKey: 'nav.assistant', desc: 'Ask everyday health questions', Icon: Sparkles },
      { to: '/ai-mood-companion', labelKey: 'nav.mood', desc: 'Supportive daily check-ins', Icon: Smile },
      { to: '/devices', labelKey: 'nav.devices', desc: 'Bluetooth heart rate sync', Icon: Bluetooth },
      { to: '/achievements', labelKey: 'nav.achievements', desc: 'Badges & milestones', Icon: Award },
      { to: '/privacy', labelKey: 'nav.privacy', desc: 'Export or delete records', Icon: Shield },
    ],
  },
] as const;

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const water = useRecords<Rec>('water');
  const sleep = useRecords<Rec>('sleep');
  const steps = useRecords<Rec>('steps');
  const doses = useRecords<Rec>('doses');

  const today = (list: Rec[]) => list.filter(r => r.date === day());
  const sum = (list: Rec[], k: string) => today(list).reduce((a, r) => a + Number(r[k] || 0), 0);
  // Sources can overlap, so take the largest source total instead of adding them.
  const stepTotal = Math.max(0, ...['manual', 'healthConnect', 'googleHealth'].map(s => sum(steps.items.filter(r => r.source === s), 'count')));

  const stat = (label: string, q: { items: Rec[]; loading: boolean; error: string }, value: string, i: number) => (
    <motion.div
      key={label}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: i * 0.05 }}
      whileHover={{ y: -3 }}
    >
      <Card>
        <p className="text-sm font-medium text-secondary-custom">{label}</p>
        <p className="text-2xl font-bold mt-1">{q.loading ? '…' : q.error ? t('dash.unavailable') : today(q.items).length ? value : t('dash.noEntry')}</p>
      </Card>
    </motion.div>
  );

  const pageTitle = user?.name ? t('dash.welcome').replace('{name}', user.name) : t('nav.dashboard');

  return (
    <MotionConfig reducedMotion="user">
      <Page title={pageTitle}><div className="dash-shell">
        <div className="dash-overview">
          <div className="dash-metrics">
            {stat(t('dash.waterToday'), water, `${sum(water.items, 'ml')} ml`, 0)}
            {stat(t('dash.sleepToday'), sleep, `${+(sum(sleep.items, 'minutes') / 60).toFixed(1)} h`, 1)}
            {stat(t('dash.stepsToday'), steps, String(stepTotal), 2)}
            {stat(t('dash.dosesToday'), doses, String(today(doses.items).length), 3)}
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
          >
            <Card className="dash-heart-card">
              <div className="dash-heart-meta">
                <strong>Your heart, in focus</strong>
                <span className="dash-heart-tag">ANATOMICAL 3D</span>
              </div>
              <Scene kind="heart" />
              <p className="dash-heart-note">Illustrative 3D anatomy visual — not a live medical reading.</p>
            </Card>
          </motion.div>
        </div>

        <div className="dash-emergency"><div><span className="dash-eyebrow">EMERGENCY SUPPORT</span><strong>Need urgent help?</strong><small>Keep emergency support one click away.</small></div><EmergencyButton /></div>

        <div className="dash-groups">
          {groups.map((group, gi) => (
            <motion.section
              key={group.titleKey}
              aria-label={t(group.titleKey)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: gi * 0.05 }}
            >
              <div className="dash-section-heading"><div><span className="dash-eyebrow">YOUR CARE TOOLS</span><h2>{t(group.titleKey)}</h2></div><span className="dash-section-count">{String(group.items.length).padStart(2, '0')} TOOLS</span></div>
              <div className="dash-tool-grid">
                {group.items.map(({ to, labelKey, desc, Icon }) => (
                  <motion.div key={to} whileHover={{ y: -4 }} whileTap={{ scale: 0.985 }}>
                    <Link to={to} className="ui-card dash-tool-card">
                      <span className="dash-tool-icon"><Icon size={21} strokeWidth={1.8} /></span>
                      <span>
                        <span className="dash-tool-title">{t(labelKey)}</span>
                        <span className="dash-tool-desc">{desc}</span><span className="dash-tool-arrow" aria-hidden="true">↗</span>
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          ))}
        </div>

        <section className="dash-insights"><div className="dash-section-heading"><div><span className="dash-eyebrow">DAILY CONSISTENCY</span><h2>Your progress</h2></div><span className="dash-section-count">LAST 7 DAYS</span></div><QuickWater />
        <div className="grid md:grid-cols-3 gap-x-3">
          <WeekBars name="water" field="ml" label={t('nav.water')} unit="ml" goal={2000} />
          <WeekBars name="sleep" field="minutes" label={t('dash.sleepToday')} unit="h" goal={8} scale={60} />
          <WeekBars name="steps" field="count" label={t('dash.stepsToday')} unit="steps" goal={8000} />
        </div>
        </section><section className="dash-records"><div className="dash-section-heading"><div><span className="dash-eyebrow">PERSONAL LOG</span><h2>Recent records</h2></div></div><Tracker
          name="sleep"
          noun="sleep"
          fields={[dateF, { key: 'minutes', label: 'Minutes slept', type: 'number', min: 1, max: 1440 }]}
          show={r => `${r.date}: ${Math.floor(r.minutes / 60)} h ${r.minutes % 60} min`}
          fixed={{ source: 'manual' }}
        />
        <Tracker
          name="steps"
          noun="steps"
          fields={[dateF, { key: 'count', label: 'Steps', type: 'number', min: 0, max: 100000 }]}
          show={r => `${r.date}: ${r.count} steps (${r.source})`}
          fixed={{ source: 'manual' }}
        /></section></div>
      </Page>
    </MotionConfig>
  );
}
