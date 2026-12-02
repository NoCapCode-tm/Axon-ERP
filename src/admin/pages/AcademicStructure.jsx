import { useEffect, useState } from 'react';
import { CirclePlus, Pencil, Trash2, ThumbsUp } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import styles from '../CSS/AcademicStructure.module.css';

/* ---------- dummy data ---------- */

const tabs = ['Academic Year', 'Class', 'Section', 'Subject', 'Teacher'];

const initialYears = [
  { id: 1, name: '2025-2026', start: '2025-04-01', end: '2026-03-31', active: false },
  { id: 2, name: '2024-2025', start: '2024-04-01', end: '2025-03-31', active: false },
  { id: 3, name: '2023-2024', start: '2023-04-01', end: '2024-03-31', active: false },
];

const emptyForm = { name: '', start: '', end: '' };

/* ---------- small building blocks ---------- */

function EmptyState({ title, text, actionLabel, onAction }) {
  return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon} aria-hidden="true" />
      <h2 className={styles.emptyTitle}>{title}</h2>
      <p className={styles.emptyText}>{text}</p>

      {actionLabel && (
        <button
          type="button"
          className={`${styles.btn} ${styles.btnIcon}`}
          onClick={onAction}
        >
          {actionLabel}
          <CirclePlus size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function IconButton({ label, onClick, children }) {
  return (
    <button
      type="button"
      className={styles.iconBtn}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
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

/* ---------- calculate modal insets ---------- */

function getOverlayInsets(topbarEl) {
  const laptop = window.matchMedia('(min-width: 1025px)').matches;
  const mobile = window.matchMedia('(max-width: 640px)').matches;

  const sidebar = document.querySelector(
    'aside[aria-label="Main navigation"]'
  );

  const bottomNav = document.querySelector(
    'nav[aria-label="Quick navigation"]'
  );

  return {
    top: laptop
      ? 0
      : Math.max(
          0,
          Math.round(topbarEl?.getBoundingClientRect().bottom ?? 0)
        ),

    left: laptop
      ? Math.max(
          0,
          Math.round(sidebar?.getBoundingClientRect().right ?? 0)
        )
      : 0,

    bottom:
      mobile && bottomNav
        ? Math.max(
            0,
            Math.round(
              window.innerHeight - bottomNav.getBoundingClientRect().top
            )
          )
        : 0,
  };
}

/* ---------- year modal ---------- */

function YearModal({ initial, isEdit, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel();
    };

    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
    };
  }, [onCancel]);

  const set = (key) => (e) => {
    setForm((f) => ({
      ...f,
      [key]: e.target.value,
    }));
  };

  const submit = (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.start || !form.end) {
      return setError('Fill in all fields.');
    }

    if (form.end <= form.start) {
      return setError('End date must be after the start date.');
    }

    onSave({
      ...form,
      name: form.name.trim(),
    });
  };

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
      <form
        className={styles.modal}
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="yearModalTitle"
        noValidate
      >
        <h2 id="yearModalTitle" className={styles.modalTitle}>
          {isEdit ? 'Edit academic year' : 'Add new academic year'}
        </h2>

        <label className={styles.field}>
          <span>Year Name*</span>
          <input
            type="text"
            value={form.name}
            onChange={set('name')}
            placeholder="Enter Name"
            autoFocus
          />
        </label>

        <label className={styles.field}>
          <span>Start Date*</span>
          <input
            type="date"
            value={form.start}
            onChange={set('start')}
          />
        </label>

        <label className={styles.field}>
          <span>End Date*</span>
          <input
            type="date"
            value={form.end}
            min={form.start || undefined}
            onChange={set('end')}
          />
        </label>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.modalActions}>
          <button
            type="button"
            className={styles.btn}
            onClick={onCancel}
          >
            Cancel
          </button>

          <button type="submit" className={styles.btn}>
            {isEdit ? 'Save Year' : 'Add Year'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- academic year tab ---------- */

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

  return (
    <section className={styles.card}>
      <header className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Academic Year</h2>

        <button
          type="button"
          className={`${styles.btn} ${styles.btnIcon}`}
          onClick={onAdd}
        >
          Add Year
          <CirclePlus size={20} aria-hidden="true" />
        </button>
      </header>

      {/* Laptop + tablet: table */}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Academic Year</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {years.map((y) => (
              <tr key={y.id}>
                <td>{y.name}</td>

                <td>
                  <Status active={y.active} />
                </td>

                <td>
                  <div className={styles.rowActions}>
                    <IconButton
                      label={`Edit ${y.name}`}
                      onClick={() => onEdit(y)}
                    >
                      <Pencil size={20} />
                    </IconButton>

                    <IconButton
                      label={`Delete ${y.name}`}
                      onClick={() => onDelete(y.id)}
                    >
                      <Trash2 size={20} />
                    </IconButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}

      <ul className={styles.cardList}>
        {years.map((y) => (
          <li key={y.id} className={styles.yearCard}>
            <div>
              <p className={styles.yearName}>{y.name}</p>
              <Status active={y.active} />
            </div>

            <div className={styles.rowActions}>
              <IconButton
                label={`Edit ${y.name}`}
                onClick={() => onEdit(y)}
              >
                <Pencil size={20} />
              </IconButton>

              <IconButton
                label={`Delete ${y.name}`}
                onClick={() => onDelete(y.id)}
              >
                <Trash2 size={20} />
              </IconButton>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- main page ---------- */

export default function AcademicStructure() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [tab, setTab] = useState(tabs[0]);
  const [years, setYears] = useState(initialYears);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');

  // Added insets state
  const [insets, setInsets] = useState({
    top: 0,
    left: 0,
    bottom: 0,
  });

  useEffect(() => {
    if (!toast) return undefined;

    const t = setTimeout(() => setToast(''), 3000);

    return () => clearTimeout(t);
  }, [toast]);

  const closeModal = () => {
    setModal(null);
  };

  // Open modal and calculate layout insets
  const openModal = (year = null) => {
    const topbar = document.querySelector('main header');

    const calculatedInsets = getOverlayInsets(topbar);

    setInsets(calculatedInsets);

    setModal(year ? { year } : {});
  };

  const saveYear = (values) => {
    if (modal?.year) {
      setYears((list) =>
        list.map((y) =>
          y.id === modal.year.id
            ? { ...y, ...values }
            : y
        )
      );

      setToast(
        `Academic Year ${values.name} has been updated successfully`
      );
    } else {
      setYears((list) => [
        ...list,
        {
          id: Date.now(),
          active: false,
          ...values,
        },
      ]);

      setToast(
        `New Academic Year ${values.name} has been added successfully`
      );
    }

    closeModal();
  };

  const deleteYear = (id) => {
    setYears((list) => list.filter((y) => y.id !== id));
  };

  return (
    <div className={styles.shell}>
      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <main className={styles.page}>
        <Topbar
          title="Academic structure"
          subtitle="Academic Year 2025 - 26"
          onMenuClick={() => setMenuOpen(true)}
        />

        <div
          className={styles.tabs}
          role="tablist"
          aria-label="Academic structure sections"
        >
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`${styles.tab} ${
                tab === t ? styles.tabActive : ''
              }`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'Academic Year' ? (
          <AcademicYearTab
            years={years}
            onAdd={() => openModal()}
            onEdit={(year) => openModal(year)}
            onDelete={deleteYear}
          />
        ) : (
          <div className={styles.card}>
            <EmptyState
              title={`${tab} coming soon`}
              text={`The ${tab.toLowerCase()} screen will be added here.`}
            />
          </div>
        )}
      </main>

      {/* Modal */}

      {modal && (
        <YearModal
          initial={
            modal.year
              ? {
                  name: modal.year.name,
                  start: modal.year.start,
                  end: modal.year.end,
                }
              : emptyForm
          }
          isEdit={Boolean(modal.year)}
          insets={insets}
          onCancel={closeModal}
          onSave={saveYear}
        />
      )}

      {/* Toast */}

      {toast && (
        <div className={styles.toast} role="status">
          <ThumbsUp size={28} aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
