import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import {
  ArrowLeft, BarChart3, Check, ChevronLeft, ChevronRight,
  Clock, Percent, UserCheck, UserX, Users,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import styles from '../CSS/Attendance.module.css';

/* ---------- dummy data (replace with API data) ---------- */

const MONTH = 'Jan';
const MIN_ATTENDANCE = 75;
const FROM_EMAIL = 'abcschool@gmail.com';

// one value per day, 1..30
const trend = [
  20, 38, 45, 43, 38, 33, 29, 27, 26, 26, 27, 28, 30, 42, 58,
  72, 84, 90, 91, 91, 90, 84, 74, 62, 53, 50, 52, 64, 82, 98,
];

const groups = {
  Teachers: {
    noun: 'staff',
    listTitle: 'Employee List',
    stats: [
      { id: 'total', label: 'Total Employees', value: '150', Icon: Users },
      { id: 'present', label: 'Present', value: '100', Icon: UserCheck },
      { id: 'absent', label: 'Absent', value: '50', Icon: UserX },
      { id: 'late', label: 'Late', value: '15', Icon: Clock },
      { id: 'rate', label: 'Attendance', value: '92%', Icon: Percent },
    ],
  },
  Students: {
    noun: 'students',
    listTitle: 'Student List',
    stats: [
      { id: 'total', label: 'Total Students', value: '1240', Icon: Users },
      { id: 'present', label: 'Present', value: '1190', Icon: UserCheck },
      { id: 'absent', label: 'Absent', value: '50', Icon: UserX },
      { id: 'late', label: 'Late', value: '22', Icon: Clock },
      { id: 'rate', label: 'Attendance', value: '96%', Icon: Percent },
    ],
  },
};

const makePeople = (name, idLabel) =>
  Array.from({ length: 25 }, (_, i) => ({
    id: `${idLabel}-${i + 1}`,
    name,
    code: `${idLabel} - 00123`,
    attendance: 75,
    photo: null, // put the image URL here
  }));

const people = {
  Teachers: makePeople('Mrs. Aishwarya', 'Emp ID'),
  Students: makePeople('Aarav Sharma', 'Roll No'),
};

const REMINDER_BODY = `Dear {Employee Name},

This is to inform you that your current attendance is {Attendance}%, which is below the organization’s minimum required attendance of ${MIN_ATTENDANCE}%.

We kindly request you to maintain regular attendance and adhere to the organization’s attendance policy. If there are any exceptional circumstances affecting your attendance, please inform your reporting authority.

Thank you for your cooperation.

Regards,
ABC Organization.`;

const REMINDER_EMAIL = `From : ${FROM_EMAIL}
To : {Employee Email ID}
Subject : Low attendance alert

${REMINDER_BODY}`;

/* ---------- helpers ---------- */

function useMediaQuery(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e) => setMatch(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return match;
}

const pad = (n) => String(n).padStart(2, '0');
const initials = (name) => name.replace(/^(Mrs?|Ms|Dr)\.?\s+/i, '').slice(0, 1);

// TODO: replace with a real API call
async function sendNotifications(payload) {
  console.log('send notifications', payload);
  await new Promise((r) => setTimeout(r, 400));
}

/* ---------- small blocks ---------- */

function StatCard({ label, value, Icon }) {
  return (
    <div className={`${styles.card} ${styles.stat}`}>
      <span className={styles.statIcon} aria-hidden="true"><Icon size={36} /></span>
      <div>
        <p className={styles.statLabel}>{label}</p>
        <p className={styles.statValue}>{value}</p>
      </div>
    </div>
  );
}

function PersonCard({ person, selectable, selected, onToggle }) {
  const body = (
    <>
      {person.photo
        ? <img className={styles.avatar} src={person.photo} alt="" />
        : <span className={`${styles.avatar} ${styles.avatarFallback}`}>{initials(person.name)}</span>}
      <p className={styles.personName}>{person.name}</p>
      <p className={styles.personCode}>{person.code}</p>
      <p className={styles.chip}>
        <span className={styles.chipIcon}><BarChart3 size={16} aria-hidden="true" /></span>
        {person.attendance}%
      </p>
    </>
  );

  if (!selectable) return <div className={styles.person}>{body}</div>;

  return (
    <button
      type="button"
      className={`${styles.person} ${styles.personBtn} ${selected ? styles.personSelected : ''}`}
      aria-pressed={selected}
      onClick={() => onToggle(person.id)}
    >
      {selected && <span className={styles.tick}><Check size={16} aria-hidden="true" /></span>}
      {body}
    </button>
  );
}

function Pagination({ page, pages, onChange, shown, total, noun }) {
  const start = Math.max(1, Math.min(page - 1, pages - 2));
  const nums = Array.from({ length: Math.min(3, pages) }, (_, i) => start + i);
  return (
    <div className={styles.pager}>
      <p className={styles.pagerText}>Showing {pad(shown)} of {total} {noun}</p>
      <div className={styles.pagerNav}>
        <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft size={22} />
        </button>
        {nums.map((n) => (
          <button
            key={n}
            type="button"
            aria-current={n === page ? 'page' : undefined}
            className={n === page ? styles.pageActive : ''}
            onClick={() => onChange(n)}
          >
            {n}
          </button>
        ))}
        <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => onChange(page + 1)}>
          <ChevronRight size={22} />
        </button>
      </div>
    </div>
  );
}

function Choice({ name, value, checked, onChange, children }) {
  return (
    <label className={styles.choice}>
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className={styles.srOnly} />
      <span className={styles.choiceBox} aria-hidden="true" />
      {children}
    </label>
  );
}

/* ---------- notification modal ---------- */

function NotifyModal({ count, onCancel, onSend, busy }) {
  const [type, setType] = useState('reminder'); // reminder | custom
  const [channel, setChannel] = useState('sms'); // sms | email
  const [custom, setCustom] = useState('');

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const isEmail = channel === 'email';
  const message = type === 'reminder' ? (isEmail ? REMINDER_EMAIL : REMINDER_BODY) : custom;
  const canSend = !busy && message.trim().length > 0;

  return (
    <div className={styles.overlay} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="notify-title">
        <h2 id="notify-title" className={styles.modalTitle}>Send attendance notification</h2>
        <p className={styles.modalSub}>
          You are about to send notification to {count} selected {count === 1 ? 'employee' : 'employees'}
        </p>

        <div className={styles.options}>
          <fieldset className={styles.fieldset}>
            <legend>Notification Type</legend>
            <Choice name="type" value="reminder" checked={type === 'reminder'} onChange={setType}>Reminder</Choice>
            <Choice name="type" value="custom" checked={type === 'custom'} onChange={setType}>Custom message</Choice>
          </fieldset>
          <fieldset className={styles.fieldset}>
            <legend>Send Message via</legend>
            <Choice name="channel" value="sms" checked={channel === 'sms'} onChange={setChannel}>SMS</Choice>
            <Choice name="channel" value="email" checked={channel === 'email'} onChange={setChannel}>e-mail</Choice>
          </fieldset>
        </div>

        {type === 'reminder' ? (
          <>
            <p className={styles.previewLabel}>{isEmail ? 'Email Preview' : 'Message Preview'}</p>
            <pre className={styles.preview}>{message}</pre>
          </>
        ) : (
          <>
            <label htmlFor="custom-msg" className={styles.previewLabel}>Type a message</label>
            <textarea
              id="custom-msg"
              className={styles.preview}
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
            />
          </>
        )}

        <div className={styles.modalActions}>
          <button type="button" className={styles.btn} onClick={onCancel}>Cancel</button>
          <button
            type="button"
            className={styles.btn}
            disabled={!canSend}
            onClick={() => onSend({ type, channel, message })}
          >
            {isEmail ? 'Send Email' : 'Send SMS'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SuccessModal({ onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2200);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={`${styles.modal} ${styles.success}`} role="status">
        <span className={styles.successIcon}><Check size={44} strokeWidth={3} aria-hidden="true" /></span>
        <p>Attendance notification sent successfully !</p>
      </div>
    </div>
  );
}

/* ---------- chart ---------- */

function TrendChart({ isMobile }) {
  const data = trend.map((value, i) => ({
    label: isMobile ? String(i + 1) : `${i + 1} ${MONTH}`,
    value,
  }));
  const ticks = data.filter((_, i) => (i + 1) % 2 === 0).map((d) => d.label);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e4f77c" stopOpacity={0.95} />
            <stop offset="100%" stopColor="#e4f77c" stopOpacity={0.05} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#bcd8c8" />
        <XAxis dataKey="label" ticks={ticks} interval={0} axisLine={false} tickLine={false} tick={{ fontSize: isMobile ? 13 : 14, fill: '#14181f' }} />
        <YAxis domain={[0, 100]} ticks={[0, 20, 40, 60, 80, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 14, fill: '#14181f' }} width={36} />
        <Tooltip formatter={(v) => [`${v}%`, 'Attendance']} />
        <Area type="monotone" dataKey="value" stroke="none" fill="url(#attFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ---------- page ---------- */

export default function Attendance() {
  const isMobile = useMediaQuery('(max-width: 640px)');
  const isTablet = useMediaQuery('(max-width: 1024px)');

  const [menuOpen, setMenuOpen] = useState(false);
  const [tab, setTab] = useState('Teachers');
  const [mode, setMode] = useState('overview'); // overview | select
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(() => new Set());
  const [modal, setModal] = useState(null); // null | notify | success
  const [busy, setBusy] = useState(false);

  const group = groups[tab];
  const list = people[tab];
  const pageSize = isMobile ? 2 : isTablet ? 3 : 6;
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  const safePage = Math.min(page, pages);
  const visible = useMemo(
    () => (mode === 'select' ? list : list.slice((safePage - 1) * pageSize, safePage * pageSize)),
    [mode, list, safePage, pageSize],
  );

  const changeTab = (t) => { setTab(t); setPage(1); setSelected(new Set()); setMode('overview'); };
  const leaveSelect = () => { setMode('overview'); setSelected(new Set()); };
  const toggle = (id) => setSelected((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const handleSend = async ({ type, channel, message }) => {
    setBusy(true);
    try {
      await sendNotifications({ ids: [...selected], type, channel, message });
      setModal('success');
      setSelected(new Set());
    } finally {
      setBusy(false);
    }
  };

  const inSelect = mode === 'select';

  return (
    <div className={styles.shell}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className={styles.page}>
        <Topbar title="Attendance" subtitle="Academic Year 2025 - 26" onMenuClick={() => setMenuOpen(true)} />

        {inSelect && (
          <button type="button" className={styles.back} onClick={leaveSelect} aria-label="Back to attendance">
            <ArrowLeft size={24} />
          </button>
        )}

        {!inSelect && (
          <>
            <div className={styles.tabs} role="tablist">
              {Object.keys(groups).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  className={tab === t ? styles.tabActive : ''}
                  onClick={() => changeTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className={styles.stats}>
              {group.stats.map((s) => <StatCard key={s.id} {...s} />)}
            </div>

            <section className={`${styles.card} ${styles.chartCard}`}>
              <h2 className={styles.sectionTitle}>Monthly Attendance Report</h2>
              <div className={styles.chartBox}><TrendChart isMobile={isMobile} /></div>
            </section>
          </>
        )}

        <section className={`${styles.card} ${styles.listCard}`}>
          <header className={styles.listHeader}>
            <div>
              <h2 className={styles.sectionTitle}>{group.listTitle}</h2>
              {inSelect && <p className={styles.hint}>Tap and select employees</p>}
            </div>
            <div className={styles.headerBtns}>
              {/* Mark Attendance: wire to your route/modal */}
              <button type="button" className={`${styles.btn} ${inSelect ? styles.hideAboveMobile : ''}`}>
                Mark Attendance
              </button>
              <button
                type="button"
                className={styles.btn}
                disabled={inSelect && selected.size === 0}
                onClick={() => (inSelect ? setModal('notify') : setMode('select'))}
              >
                Send Notifications
              </button>
            </div>
          </header>

          <div className={`${styles.grid} ${inSelect ? styles.gridSelect : ''}`}>
            {visible.map((p) => (
              <PersonCard
                key={p.id}
                person={p}
                selectable={inSelect}
                selected={selected.has(p.id)}
                onToggle={toggle}
              />
            ))}
          </div>

          {!inSelect && (
            <Pagination
              page={safePage}
              pages={pages}
              onChange={setPage}
              shown={visible.length}
              total={list.length}
              noun={group.noun}
            />
          )}
        </section>
      </main>

      {modal === 'notify' && (
        <NotifyModal count={selected.size} busy={busy} onCancel={() => setModal(null)} onSend={handleSend} />
      )}
      {modal === 'success' && <SuccessModal onClose={() => { setModal(null); leaveSelect(); }} />}
    </div>
  );
}