import { useEffect, useState } from 'react';
import { ChevronDown, CircleAlert, CirclePlus, Pencil, ThumbsUp, Trash2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import styles from '../CSS/AcademicStructure.module.css';

/* ---------- dummy data (replace with API data) ---------- */

const tabs = ['Academic Year', 'Class', 'Section', 'Subject', 'Teacher'];

const initialYears = [
  { id: 1, name: '2025-2026', start: '2025-04-01', end: '2026-03-31', active: false },
  { id: 2, name: '2024-2025', start: '2024-04-01', end: '2025-03-31', active: false },
  { id: 3, name: '2023-2024', start: '2023-04-01', end: '2024-03-31', active: false },
];

const initialClasses = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: `Class ${10 - i}`,
  sections: 4,
  students: 152,
  year: '2025-2026',
}));

const emptyYearForm = { name: '', start: '', end: '' };

// "Class 10" -> "10" (mobile cards show "Class - 10")
const shortClass = (name) => name.replace(/^class\s*/i, '');

/* ---------- small building blocks ---------- */

function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon} aria-hidden="true" />
      <h2 className={styles.emptyTitle}>{title}</h2>
      <p className={styles.emptyText}>{text}</p>

      {actionLabel && (
        <button type="button" className={`${styles.btn} ${styles.btnIcon}`} onClick={onAction}>
          {actionLabel}
          <CirclePlus size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button type="button" className={styles.iconBtn} aria-label={label} title={label} onClick={onClick}>
      {children}
    </button>
  );
}

function Status({ active }) {
  return (
    <span className={active ? styles.statusActive : styles.statusInactive}>
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

function Field({ label, children }) {
  return (
    <label className={styles.field}>
      <span>{label}</span>
      {children}
    </label>
  );
}

/* ---------- overlay insets (measured, never guessed) ---------- */

function getOverlayInsets(topbarEl) {
  const laptop = window.matchMedia('(min-width: 1025px)').matches;
  const mobile = window.matchMedia('(max-width: 640px)').matches;

  const sidebar = document.querySelector('aside[aria-label="Main navigation"]');
  const bottomNav = document.querySelector('nav[aria-label="Quick navigation"]');

  return {
    top: laptop ? 0 : Math.max(0, Math.round(topbarEl?.getBoundingClientRect().bottom ?? 0)),
    left: laptop ? Math.max(0, Math.round(sidebar?.getBoundingClientRect().right ?? 0)) : 0,
    bottom:
      mobile && bottomNav
        ? Math.max(0, Math.round(window.innerHeight - bottomNav.getBoundingClientRect().top))
        : 0,
  };
}

/* ---------- modal shell (shared by every form) ---------- */

function Modal({ title, submitLabel, insets, error, onCancel, onSubmit, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div
      className={styles.overlay}
      style={{
        '--overlay-top': `${insets.top}px`,
        '--overlay-left': `${insets.left}px`,
        '--overlay-bottom': `${insets.bottom}px`,
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <form className={styles.modal} onSubmit={onSubmit} role="dialog" aria-modal="true" aria-label={title} noValidate>
        <h2 className={styles.modalTitle}>{title}</h2>

        {children}

        {error && <p className={styles.error} role="alert">{error}</p>}

        <div className={styles.modalActions}>
          <button type="button" className={styles.btn} onClick={onCancel}>Cancel</button>
          <button type="submit" className={styles.btn}>{submitLabel}</button>
        </div>
      </form>
    </div>
  );
}

function YearModal({ initial, isEdit, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.start || !form.end) return setError('Fill in all fields.');
    if (form.end <= form.start) return setError('End date must be after the start date.');
    return onSave({ ...form, name: form.name.trim() });
  };

  return (
    <Modal
      title={isEdit ? 'Edit academic year' : 'Add new academic year'}
      submitLabel={isEdit ? 'Save Year' : 'Add Year'}
      insets={insets}
      error={error}
      onCancel={onCancel}
      onSubmit={submit}
    >
      <Field label="Year Name*">
        <input type="text" value={form.name} onChange={set('name')} placeholder="Enter Name" autoFocus />
      </Field>
      <Field label="Start Date*">
        <input type="date" value={form.start} onChange={set('start')} />
      </Field>
      <Field label="End Date*">
        <input type="date" value={form.end} min={form.start || undefined} onChange={set('end')} />
      </Field>
    </Modal>
  );
}

function ClassModal({ initial, isEdit, editingId, yearNames, classes, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const raw = form.name.trim();
    if (!raw || form.sections === '' || form.students === '' || !form.year) {
      return setError('Fill in all fields.');
    }

    const sections = Number(form.sections);
    const students = Number(form.students);
    if (!Number.isInteger(sections) || sections < 1) {
      return setError('Section count must be a whole number, 1 or more.');
    }
    if (!Number.isInteger(students) || students < 0) {
      return setError('Student count must be a whole number.');
    }

    // "10" -> "Class 10"
    const name = /^\d+$/.test(raw) ? `Class ${raw}` : raw;
    const duplicate = classes.some(
      (c) => c.id !== editingId && c.year === form.year && c.name.toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) return setError(`${name} already exists in ${form.year}.`);

    return onSave({ name, sections, students, year: form.year });
  };

  return (
    <Modal
      title={isEdit ? 'Edit class' : 'Add new class'}
      submitLabel={isEdit ? 'Save Class' : 'Add Class'}
      insets={insets}
      error={error}
      onCancel={onCancel}
      onSubmit={submit}
    >
      <Field label="Class Name*">
        <input type="text" value={form.name} onChange={set('name')} placeholder="Enter Class" autoFocus />
      </Field>
      <Field label="Section Count*">
        <input type="number" inputMode="numeric" min="1" value={form.sections} onChange={set('sections')} placeholder="Enter number of section" />
      </Field>
      <Field label="Student Count*">
        <input type="number" inputMode="numeric" min="0" value={form.students} onChange={set('students')} placeholder="Enter student count" />
      </Field>
      <Field label="Academic Year*">
        <div className={styles.selectWrap}>
          <select value={form.year} onChange={set('year')}>
            {yearNames.length === 0 && <option value="">No academic year yet</option>}
            {yearNames.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <ChevronDown size={20} aria-hidden="true" />
        </div>
      </Field>
    </Modal>
  );
}

/* ---------- reusable list: table on laptop, cards on tablet + mobile ---------- */

function ListSection({ title, addLabel, onAdd, columns, rows, onEdit, onDelete }) {
  const actions = (r) => (
    <div className={styles.rowActions}>
      <IconButton label={`Edit ${r.label}`} onClick={() => onEdit(r.item)}><Pencil size={20} /></IconButton>
      <IconButton label={`Delete ${r.label}`} onClick={() => onDelete(r.item)}><Trash2 size={20} /></IconButton>
    </div>
  );

  return (
    <section className={styles.card}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{title}</h2>
        <button type="button" className={`${styles.btn} ${styles.btnIcon}`} onClick={onAdd}>
          {addLabel}
          <CirclePlus size={20} aria-hidden="true" />
        </button>
      </header>

      {/* laptop: table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                {r.cells.map((cell, i) => <td key={i}>{cell}</td>)}
                <td>{actions(r)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* tablet + mobile: cards */}
      <ul className={styles.cardList}>
        {rows.map((r) => (
          <li key={r.id} className={styles.yearCard}>
            <div className={styles.cardText}>
              <p className={styles.yearName}>{r.cardTitle}</p>
              <p className={styles.cardMeta}>{r.cardMeta}</p>
            </div>
            {actions(r)}
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- tabs ---------- */

function AcademicYearTab({ years, onAdd, onEdit, onDelete }) {
  if (years.length === 0) {
    return (
      <div className={styles.card}>
        <EmptyState
          title="No Academic Year Created Yet"
          text="Create an academic year to define the start and end dates and organize classes and subjects."
          actionLabel="Create Academic Year"
          onAction={onAdd}
        />
      </div>
    );
  }

  const rows = years.map((y) => ({
    id: y.id,
    item: y,
    label: y.name,
    cells: [y.name, <Status key="s" active={y.active} />],
    cardTitle: y.name,
    cardMeta: <Status active={y.active} />,
  }));

  return (
    <ListSection
      title="Academic Year"
      addLabel="Add Year"
      onAdd={onAdd}
      columns={['Academic Year', 'Status', 'Action']}
      rows={rows}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

function ClassTab({ classes, onAdd, onEdit, onDelete }) {
  if (classes.length === 0) {
    return (
      <div className={styles.card}>
        <EmptyState
          title="No Class Created Yet"
          text="Add classes to organize sections, subjects and students for each academic year."
          actionLabel="Create Class"
          onAction={onAdd}
        />
      </div>
    );
  }

  const rows = classes.map((c) => ({
    id: c.id,
    item: c,
    label: c.name,
    cells: [c.name, c.sections, c.year, c.students],
    cardTitle: c.year,
    cardMeta: `Class - ${shortClass(c.name)} • Section Count - ${c.sections} • Student - ${c.students}`,
  }));

  return (
    <ListSection
      title="Class"
      addLabel="Add Class"
      onAdd={onAdd}
      columns={['Class Name', 'Section Count', 'Academic Year', 'Number of Students', 'Action']}
      rows={rows}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

/* ---------- page ---------- */

export default function AcademicStructure() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tab, setTab] = useState(tabs[0]);
  const [years, setYears] = useState(initialYears);
  const [classes, setClasses] = useState(initialClasses);
  const [modal, setModal] = useState(null); // null | { type: 'year' | 'class', item: object | null }
  const [insets, setInsets] = useState({ top: 0, left: 0, bottom: 0 });
  const [toast, setToast] = useState(null); // null | { text, error }

  const showToast = (text, error = false) => setToast({ text, error });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const openModal = (type, item = null) => {
    setInsets(getOverlayInsets(document.querySelector('main header')));
    setModal({ type, item });
  };
  const closeModal = () => setModal(null);

  /* years */

  const saveYear = (values) => {
    const editing = modal.item;
    if (editing) {
      setYears((list) => list.map((y) => (y.id === editing.id ? { ...y, ...values } : y)));
      // keep classes linked if the year was renamed
      setClasses((list) => list.map((c) => (c.year === editing.name ? { ...c, year: values.name } : c)));
      showToast(`Academic Year ${values.name} has been updated successfully`);
    } else {
      setYears((list) => [...list, { id: Date.now(), active: false, ...values }]);
      showToast(`New Academic Year ${values.name} has been added successfully`);
    }
    closeModal();
  };

  const deleteYear = (year) => {
    if (classes.some((c) => c.year === year.name)) {
      showToast(`Remove the classes in ${year.name} before deleting it`, true);
      return;
    }
    setYears((list) => list.filter((y) => y.id !== year.id));
  };

  /* classes */

  const saveClass = (values) => {
    const editing = modal.item;
    if (editing) {
      setClasses((list) => list.map((c) => (c.id === editing.id ? { ...c, ...values } : c)));
      showToast('Class has been updated successfully');
    } else {
      setClasses((list) => [...list, { id: Date.now(), ...values }]);
      showToast('New class has been added successfully');
    }
    closeModal();
  };

  const deleteClass = (cls) => setClasses((list) => list.filter((c) => c.id !== cls.id));

  const yearNames = years.map((y) => y.name).sort().reverse(); // newest first
  const latestYear = yearNames[0] ?? '';

  return (
    <div className={styles.shell}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className={styles.page}>
        <Topbar title="Academic structure" subtitle="Academic Year 2025 - 26" onMenuClick={() => setMenuOpen(true)} />

        <div className={styles.tabs} role="tablist" aria-label="Academic structure sections">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'Academic Year' && (
          <AcademicYearTab
            years={years}
            onAdd={() => openModal('year')}
            onEdit={(y) => openModal('year', y)}
            onDelete={deleteYear}
          />
        )}

        {tab === 'Class' && (
          <ClassTab
            classes={classes}
            onAdd={() => openModal('class')}
            onEdit={(c) => openModal('class', c)}
            onDelete={deleteClass}
          />
        )}

        {tab !== 'Academic Year' && tab !== 'Class' && (
          <div className={styles.card}>
            <EmptyState title={`${tab} coming soon`} text={`The ${tab.toLowerCase()} screen will be added here.`} />
          </div>
        )}
      </main>

      {modal?.type === 'year' && (
        <YearModal
          initial={modal.item ? { name: modal.item.name, start: modal.item.start, end: modal.item.end } : emptyYearForm}
          isEdit={Boolean(modal.item)}
          insets={insets}
          onCancel={closeModal}
          onSave={saveYear}
        />
      )}

      {modal?.type === 'class' && (
        <ClassModal
          initial={
            modal.item
              ? {
                  name: modal.item.name,
                  sections: String(modal.item.sections),
                  students: String(modal.item.students),
                  year: modal.item.year,
                }
              : { name: '', sections: '', students: '', year: latestYear }
          }
          isEdit={Boolean(modal.item)}
          editingId={modal.item?.id}
          yearNames={yearNames}
          classes={classes}
          insets={insets}
          onCancel={closeModal}
          onSave={saveClass}
        />
      )}

      {toast && (
        <div className={`${styles.toast} ${toast.error ? styles.toastError : ''}`} role="status">
          {toast.error ? <CircleAlert size={28} aria-hidden="true" /> : <ThumbsUp size={28} aria-hidden="true" />}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}