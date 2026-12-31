import { Link } from 'react-router-dom';
import { Card, Page, Scene } from '../ui';
import Tracker, { dateF } from '../components/dashboard/Tracker';
import './part3.css';

export default function AIDoctorBookingPage() {
  return (
    <Page title="Doctor booking">
      <Link to="/dashboard" className="p3-back">Back to dashboard</Link>
      <Scene kind="hospital" />
      <Card className="mb-4">
        <h2 className="font-semibold mb-2">Online booking is not available</h2>
        <p className="mb-4">We do not have verified doctors yet, so book by phone and keep a note of it below.</p>
        <p className="mb-4"><Link className="underline" to="/nearby">Find hospitals and clinics near you</Link></p>
        <div className="flex flex-wrap gap-3"><a className="p3-call" href="tel:112">Emergency 112</a><a className="p3-call" href="tel:108">Ambulance 108</a></div>
      </Card>
      <Tracker name="appointments" noun="appointment" fields={[{ key: 'doctor', label: 'Doctor or clinic' }, dateF, { key: 'time', label: 'Time', type: 'time' }]} show={r => `${r.date} ${r.time}: ${r.doctor}`} />
    </Page>
  );
}
