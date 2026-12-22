import { useRef, useState } from 'react';
import { ChevronDown, Clock, PlusCircle, Trash2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import dash from '../CSS/Dashboard.module.css'; // shared tokens: .shell .page .card .btn
import styles from '../CSS/Timetable.module.css';

const tabs = [
  { id: 'periods', label: 'Period & Timing' },
  { id: 'subjects', label: 'Subject & Teacher' },
  { id: 'overview', label: 'Time-table Overview' },
];

/* TODO: replace these placeholders with data from your API. */
const CLASSES = ['9', '10'];
const SECTIONS = ['A', 'B'];
const SUBJECTS = ['English', 'Mathematics', 'Science', 'Social Science', 'Hindi', 'Computer Science'];
const TEACHERS = ['Anita Sharma', 'Rahul Verma', 'Priya Singh', 'Mohit Jain', 'Neha Patel'];
const DAYS = [
  { value: 'mon', long: 'Monday', short: 'Mon' },
  { value: 'tue', long: 'Tuesday', short: 'Tue' },
  { value: 'wed', long: 'Wednesday', short: 'Wed' },
  { value: 'thu', long: 'Thursday', short: 'Thurs' },
  { value: 'fri', long: 'Friday', short: 'Fri' },
  { value: 'sat', long: 'Saturday', short: 'Sat' },
];

const toOptions = (arr) => arr.map((v) => ({ value: v, label: v }));
const dayOptions = DAYS.map((d) => ({ value: d.value, label: d.long }));
const dayLong = (value) => DAYS.find((d) => d.value === value)?.long ?? value;

const emptyForm = { name: '', start: '', end: '' };

const pad2 = (n) => String(n).padStart(2, '0');
const toMinutes = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/* Dates (e.g. "Oct 13") for Mon..Sat of the current week. */
function weekDates() {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return DAYS.map((_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  });
}

/* Returns an error message, or '' if the period is fine. */
function validate(entry, existing) {
  if (!entry.name.trim()) return 'Enter a period name.';
  if (!entry.start) return 'Select a start time.';
  if (!entry.end) return 'Select an end time.';
  const s = toMinutes(entry.start);
  const e = toMinutes(entry.end);
  if (e <= s) return 'End time must be after the start time.';
  const clash = existing.find((p) => s < toMinutes(p.end) && e > toMinutes(p.start));
  if (clash) return `Overlaps with ${clash.name} (${clash.start}-${clash.end}).`;
  const sameName = existing.find((p) => p.name.toLowerCase() === entry.name.trim().toLowerCase());
  if (sameName) return `A period named "${sameName.name}" already exists.`;
  return '';
}

/* ---------- small building blocks ---------- */

function TimeField({ id, label, value, onChange, placeholder }) {
  const ref = useRef(null);
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}*</label>
      <div className={`${styles.control} ${value ? '' : styles.empty}`}>
        <input ref={ref} id={id} type="time" value={value} onChange={(e) => onChange(e.target.value)} />
        {!value && <span className={styles.placeholder} aria-hidden="true">{placeholder}</span>}
        <button
          type="button"
          className={styles.clockBtn}
          aria-label={`Open ${label.toLowerCase()} picker`}
          onClick={() => ref.current?.showPicker?.()}
        >
          <Clock size={24} />
        </button>
      </div>
    </div>
  );
}

/* Native <select> in the same rounded mint control as the other fields. */
function SelectField({ id, label, value, onChange, placeholder, options, icon: Icon = ChevronDown, disabled }) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>{label}*</label>
      <div className={`${styles.control} ${value ? '' : styles.unset}`}>
        <select id={id} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <Icon className={styles.selectIcon} size={24} aria-hidden="true" />
      </div>
    </div>
  );
}

/* Small lime dropdown used for Class / Section filters. */
function PillSelect({ label, value, onChange, options, placeholder }) {
  return (
    <div className={styles.pill}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <ChevronDown size={18} className={styles.pillIcon} aria-hidden="true" />
    </div>
  );
}

/* One markup, two looks: table on laptop, cards on tablet + mobile. */
function PeriodList({ items, onDelete }) {
  return (
    <div className={styles.table}>
      <div className={styles.head} aria-hidden="true">
        <span>Serial Number</span>
        <span>Period</span>
        <span>Start Time</span>
        <span>End Time</span>
        <span>Action</span>
      </div>
      <ul className={styles.rows}>
        {items.map((p, i) => (
          <li key={p.id} className={styles.row}>
            <span className={styles.serial}>{pad2(i + 1)}</span>
            <span className={styles.name}>{p.name}</span>
            <span className={styles.range}>{p.start}-{p.end}</span>
            <span className={styles.start}>{p.start}</span>
            <span className={styles.end}>{p.end}</span>
            <button type="button" className={styles.del} onClick={() => onDelete(p.id)} aria-label={`Delete ${p.name}`}>
              <Trash2 size={20} className={styles.delIcon} aria-hidden="true" />
              <span className={styles.delText}>Delete</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- page ---------- */

export default function Timetable() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tab, setTab] = useState('periods');

  const [periods, setPeriods] = useState([]); // saved
  const [draft, setDraft] = useState([]);     // added via "Save & Add Another", not saved yet
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const nextId = useRef(1);

  /* Subject & Teacher tab */
  const rowId = useRef(1);
  const makeRow = () => ({ id: rowId.current++, period: '', subject: '', day: '', teacher: '' });
  const [entries, setEntries] = useState([]); // saved timetable slots
  const [rows, setRows] = useState(() => Array.from({ length: 5 }, makeRow));
  const [cls, setCls] = useState('');
  const [sec, setSec] = useState('');
  const [filterOpen, setFilterOpen] = useState(false); // mobile "Filter" panel
  const [rowError, setRowError] = useState('');
  const [notice, setNotice] = useState('');

  /* Overview tab */
  const [ovClass, setOvClass] = useState(CLASSES[CLASSES.length - 1]);
  const [ovSec, setOvSec] = useState(SECTIONS[0]);

  const mode = adding ? 'form' : periods.length ? 'list' : 'empty';
  const setField = (key) => (value) => { setForm((f) => ({ ...f, [key]: value })); setError(''); };
  const formTouched = form.name || form.start || form.end;

  const reset = () => { setForm(emptyForm); setDraft([]); setError(''); setAdding(false); };

  const makeEntry = () => {
    const msg = validate(form, [...periods, ...draft]);
    if (msg) { setError(msg); return null; }
    return { id: nextId.current++, name: form.name.trim(), start: form.start, end: form.end };
  };

  const saveAndAddAnother = () => {
    const entry = makeEntry();
    if (!entry) return;
    setDraft((d) => [...d, entry]);
    setForm(emptyForm);
  };

  const save = () => {
    let toSave = [...draft];
    if (formTouched) {
      const entry = makeEntry();
      if (!entry) return;
      toSave = [...toSave, entry];
    }
    if (!toSave.length) { setError('Add at least one period.'); return; }
    setPeriods((p) => [...p, ...toSave].sort((a, b) => toMinutes(a.start) - toMinutes(b.start)));
    reset();
  };

  const removeSaved = (id) => {
    setPeriods((p) => p.filter((x) => x.id !== id));
    setEntries((e) => e.filter((x) => x.periodId !== id)); // slots that used this period go too
  };
  const removeDraft = (id) => setDraft((d) => d.filter((x) => x.id !== id));

  /* ---- Subject & Teacher handlers ---- */
  const periodOptions = periods.map((p) => ({ value: String(p.id), label: `${p.name} (${p.start}-${p.end})` }));

  const setRowField = (id, key) => (value) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
    setRowError('');
    setNotice('');
  };
  const addRow = () => setRows((rs) => [...rs, makeRow()]);
  const setClass = (v) => { setCls(v); setRowError(''); setNotice(''); };
  const setSection = (v) => { setSec(v); setRowError(''); setNotice(''); };

  const saveRows = () => {
    if (!cls || !sec) { setRowError('Select a class and section first.'); return; }
    if (!periods.length) { setRowError('Add periods in the Period & Timing tab first.'); return; }

    const filled = rows.filter((r) => r.period || r.subject || r.day || r.teacher);
    if (!filled.length) { setRowError('Fill in at least one row.'); return; }

    const next = [...entries];
    for (const r of rows) {
      if (!(r.period || r.subject || r.day || r.teacher)) continue;
      const n = rows.indexOf(r) + 1;
      if (!(r.period && r.subject && r.day && r.teacher)) {
        setRowError(`Row ${n} is incomplete. Fill in time, subject, day and teacher.`);
        return;
      }
      const periodId = Number(r.period);
      const slot = next.find((e) => e.cls === cls && e.sec === sec && e.periodId === periodId && e.day === r.day);
      if (slot) {
        setRowError(`Row ${n}: ${dayLong(r.day)} at that time is already filled for Class ${cls}-${sec}.`);
        return;
      }
      const busy = next.find((e) => e.teacher === r.teacher && e.periodId === periodId && e.day === r.day);
      if (busy) {
        setRowError(`Row ${n}: ${r.teacher} already teaches Class ${busy.cls}-${busy.sec} at that time.`);
        return;
      }
      next.push({ id: `${cls}-${sec}-${periodId}-${r.day}`, cls, sec, periodId, subject: r.subject, day: r.day, teacher: r.teacher });
    }

    setEntries(next);
    setRows(Array.from({ length: 5 }, makeRow));
    setRowError('');
    setNotice(`Timetable saved for Class ${cls}-${sec}.`);
    setOvClass(cls);
    setOvSec(sec);
  };

  /* ---- Overview helpers ---- */
  const dates = weekDates();
  const slotAt = (periodId, day) =>
    entries.find((e) => e.cls === ovClass && e.sec === ovSec && e.periodId === periodId && e.day === day);

  return (
    <div className={dash.shell}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className={dash.page}>
        <Topbar title="Timetable" subtitle="Academic Year 2025 - 26" onMenuClick={() => setMenuOpen(true)} />

        <div className={styles.tabs} role="tablist" aria-label="Timetable sections">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ---------- Subject & Teacher ---------- */}
        {tab === 'subjects' && (
          <section className={dash.card}>
            <header className={styles.toolbar}>
              <h2 className={dash.sectionTitle}>Create time table</h2>

              <div className={styles.tools}>
                <button
                  type="button"
                  className={`${styles.pillBtn} ${styles.filterBtn}`}
                  aria-expanded={filterOpen}
                  onClick={() => setFilterOpen((o) => !o)}
                >
                  Filter <ChevronDown size={18} aria-hidden="true" />
                </button>

                <div className={`${styles.filterGroup} ${filterOpen ? styles.filterOpen : ''}`}>
                  <PillSelect label="Class" placeholder="Select Class" value={cls} onChange={setClass} options={toOptions(CLASSES)} />
                  <PillSelect label="Section" placeholder="Select Section" value={sec} onChange={setSection} options={toOptions(SECTIONS)} />
                </div>

                <button type="button" className={styles.pillBtn} onClick={addRow}>
                  <span className={styles.labelDesktop}>Select Row</span>
                  <span className={styles.labelMobile}>Add Row</span>
                  <PlusCircle size={22} aria-hidden="true" />
                </button>
              </div>
            </header>

            <div className={styles.slotList}>
              {rows.map((r, i) => (
                <div key={r.id} className={styles.slotRow} role="group" aria-label={`Row ${i + 1}`}>
                  <SelectField
                    id={`row-${r.id}-time`}
                    label="Time"
                    placeholder="Select time"
                    icon={Clock}
                    value={r.period}
                    onChange={setRowField(r.id, 'period')}
                    options={periodOptions}
                    disabled={!periods.length}
                  />
                  <SelectField
                    id={`row-${r.id}-subject`}
                    label="Subject"
                    placeholder="Select a subject"
                    value={r.subject}
                    onChange={setRowField(r.id, 'subject')}
                    options={toOptions(SUBJECTS)}
                  />
                  <SelectField
                    id={`row-${r.id}-day`}
                    label="Day"
                    placeholder="Select the day in a week"
                    value={r.day}
                    onChange={setRowField(r.id, 'day')}
                    options={dayOptions}
                  />
                  <SelectField
                    id={`row-${r.id}-teacher`}
                    label="Teacher"
                    placeholder="Assign a teacher"
                    value={r.teacher}
                    onChange={setRowField(r.id, 'teacher')}
                    options={toOptions(TEACHERS)}
                  />
                </div>
              ))}
            </div>

            {rowError && <p className={`${styles.error} ${styles.errorSpaced}`} role="alert">{rowError}</p>}
            {notice && <p className={styles.notice} role="status">{notice}</p>}

            <div className={`${styles.formActions} ${styles.slotActions}`}>
              <button type="button" className={dash.btn} onClick={saveRows}>Save</button>
            </div>
          </section>
        )}

        {/* ---------- Time-table Overview ---------- */}
        {tab === 'overview' && !periods.length && (
          <section className={`${dash.card} ${styles.fill} ${styles.stage}`}>
            <div className={styles.emptyArt} aria-hidden="true" />
            <h2 className={styles.emptyTitle}>No Timetable is Created Yet</h2>
            <p className={styles.emptyText}>Set up periods first, then assign subjects and teachers to see the weekly timetable here.</p>
            <button type="button" className={`${dash.btn} ${dash.btnIcon}`} onClick={() => setTab('periods')}>
              Set up Periods <PlusCircle size={22} aria-hidden="true" />
            </button>
          </section>
        )}

        {tab === 'overview' && periods.length > 0 && (
          <section className={dash.card}>
            <header className={styles.toolbar}>
              <h2 className={dash.sectionTitle}>Timetable</h2>
              <div className={styles.overviewFilters}>
                <PillSelect label="Class" value={ovClass} onChange={setOvClass} options={toOptions(CLASSES)} />
                <PillSelect label="Section" value={ovSec} onChange={setOvSec} options={toOptions(SECTIONS)} />
              </div>
            </header>

            <div className={styles.gridWrap}>
              <table className={styles.grid}>
                <thead>
                  <tr>
                    <th scope="col" className={styles.gridCorner}>Time / Day</th>
                    {DAYS.map((d, i) => (
                      <th key={d.value} scope="col" className={styles.gridHead}>
                        <span>{dates[i]}</span>
                        <span>{d.short}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {periods.map((p) => (
                    <tr key={p.id}>
                      <th scope="row" className={styles.gridPeriod}>
                        <span>{p.name}</span>
                        <span>{p.start} - {p.end}</span>
                      </th>
                      {DAYS.map((d) => {
                        const slot = slotAt(p.id, d.value);
                        return slot ? (
                          <td key={d.value} className={styles.gridCell}>
                            <span className={styles.cellMain}>{slot.subject}</span>
                            <span className={styles.cellSub}>{slot.teacher}</span>
                          </td>
                        ) : (
                          <td key={d.value} className={`${styles.gridCell} ${styles.cellEmpty}`}>-</td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ---------- Period & Timing ---------- */}
        {tab === 'periods' && mode === 'empty' && (
          <section className={`${dash.card} ${styles.fill} ${styles.stage}`}>
            <div className={styles.emptyArt} aria-hidden="true" />
            <h2 className={styles.emptyTitle}>No Timetable is Created Yet</h2>
            <p className={styles.emptyText}>Define school periods, breaks, and lunch timing to build your daily schedule.</p>
            <button type="button" className={`${dash.btn} ${dash.btnIcon}`} onClick={() => setAdding(true)}>
              Set up Periods <PlusCircle size={22} aria-hidden="true" />
            </button>
          </section>
        )}

        {tab === 'periods' && mode === 'list' && (
          <section className={dash.card}>
            <header className={dash.sectionHeader}>
              <h2 className={dash.sectionTitle}>Period & Time</h2>
              <button type="button" className={`${dash.btn} ${dash.btnIcon}`} onClick={() => setAdding(true)}>
                Add Period <PlusCircle size={22} aria-hidden="true" />
              </button>
            </header>
            <PeriodList items={periods} onDelete={removeSaved} />
          </section>
        )}

        {tab === 'periods' && mode === 'form' && (
          <>
            <section className={dash.card}>
              <h2 className={dash.sectionTitle}>Set Period & Time</h2>

              <div className={styles.form}>
                <div className={styles.field}>
                  <label htmlFor="period-name" className={styles.label}>Period *</label>
                  <div className={styles.control}>
                    <input
                      id="period-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setField('name')(e.target.value)}
                      placeholder="Enter period name"
                      autoComplete="off"
                    />
                  </div>
                </div>

                <div className={styles.timeRow}>
                  <TimeField id="period-start" label="Start time" value={form.start} onChange={setField('start')} placeholder="Select start time" />
                  <TimeField id="period-end" label="End time" value={form.end} onChange={setField('end')} placeholder="Select end time" />
                </div>

                {error && <p className={styles.error} role="alert">{error}</p>}

                <div className={styles.formActions}>
                  <button type="button" className={dash.btn} onClick={reset}>Cancel</button>
                  <button type="button" className={dash.btn} onClick={save}>Save</button>
                  <button type="button" className={dash.btn} onClick={saveAndAddAnother}>Save & Add Another</button>
                </div>
              </div>
            </section>

            {draft.length > 0 && (
              <section className={dash.card}>
                <h2 className={dash.sectionTitle}>Preview</h2>
                <PeriodList items={draft} onDelete={removeDraft} />
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}