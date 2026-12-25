import { useEffect, useState } from 'react';
import { ChevronDown, CircleAlert, CirclePlus, Pencil, ThumbsUp, Trash2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import styles from '../CSS/AcademicStructure.module.css';
import axios from "axios"
import {toast} from "react-toastify"

/* ---------- dummy data (replace with API data) ---------- */

const tabs = ['Academic Year', 'Class', 'Section', 'Subject', 'Teacher'];

// const initialYears = [
//   { id: 1, name: '2025-2026', start: '2025-04-01', end: '2026-03-31', active: false },
//   { id: 2, name: '2024-2025', start: '2024-04-01', end: '2025-03-31', active: false },
//   { id: 3, name: '2023-2024', start: '2023-04-01', end: '2024-03-31', active: false },
// ];

const initialClasses = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  name: `Class ${10 - i}`,
  sections: 4,
  students: 152,
  year: '2025-2026',
}));

// sections point to a class by id, so renaming a class never breaks the link
const initialSections = [
  ...['A', 'B', 'C', 'D'].map((name, i) => ({ id: i + 1, classId: 1, name, teacher: 'Ananya Iyer', students: 50 })),
  ...['A', 'B', 'C'].map((name, i) => ({ id: i + 5, classId: 2, name, teacher: 'Ananya Iyer', students: 50 })),
];

// subjects point to a section by id (the class comes from the section)
const initialSubjects = [
  { id: 1, name: 'Maths', code: 'MAT001', sectionId: 1, teacher: 'Ananya Iyer' },
  { id: 2, name: 'English', code: 'ENG001', sectionId: 1, teacher: 'Rohan Mehta' },
  { id: 3, name: 'Science', code: 'SCI001', sectionId: 2, teacher: 'Priya Sharma' },
  { id: 4, name: 'Maths', code: 'MAT001', sectionId: 2, teacher: 'Ananya Iyer' },
];

// teacher assignments point to a subject by id
const initialAssignments = [
  { id: 1, subjectId: 1, teacher: 'Ananya Iyer' },
  { id: 2, subjectId: 2, teacher: 'Rohan Mehta' },
  { id: 3, subjectId: 3, teacher: 'Priya Sharma' },
];

// replace with the real teacher list from the Teachers & Staff page / API
const teacherList = ['Ananya Iyer', 'Rohan Mehta', 'Priya Sharma', 'Vikram Rao'];

const emptyYearForm = { name: '', start: '', end: '' };
const emptySectionForm = { name: '', classId: '', teacher: '', students: '' };
const emptySubjectForm = { name: '', code: '', classId: '', sectionId: '', teacher: '' };
const emptyAssignForm = { subjectId: '', teacher: '' };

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
    <span className={active === true? styles.statusActive : styles.statusInactive}>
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

// dropdown with the chevron, used by the section, subject and teacher forms
function SelectField({ label, value, onChange, placeholder, emptyLabel = 'Nothing to select yet', options }) {
  return (
    <Field label={label}>
      <div className={styles.selectWrap}>
        <select value={value} onChange={onChange}>
          <option value="" disabled>{options.length === 0 ? emptyLabel : placeholder}</option>
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <ChevronDown size={20} aria-hidden="true" />
      </div>
    </Field>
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
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.start || !form.end) {
      return setError('Fill in all fields.');
    }
    if (form.end <= form.start) {
      return setError('End date must be after the start date.');
    }

    setError('');
    setSaving(true);
    try {
      await onSave({ ...form, name: form.name.trim() });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to save academic year.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Edit academic year' : 'Add new academic year'}
      submitLabel={saving ? 'Saving...' : isEdit ? 'Save Year' : 'Add Year'}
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

function SectionModal({ initial, isEdit, editingId, classOptions, teachers, sections, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name || !form.classId || !form.teacher || form.students === '') {
      return setError('Fill in all fields.');
    }

    const students = Number(form.students);
    if (!Number.isInteger(students) || students < 0) {
      return setError('Student count must be a whole number.');
    }

    const duplicate = sections.some(
      (s) => s.id !== editingId && String(s.classId) === form.classId && s.name.toLowerCase() === name.toLowerCase(),
    );
    if (duplicate) return setError(`Section ${name} already exists in this class.`);

    return onSave({ name, classId: Number(form.classId), teacher: form.teacher, students });
  };

  return (
    <Modal
      title={isEdit ? 'Edit section' : 'Add new section'}
      submitLabel={isEdit ? 'Save Section' : 'Add Section'}
      insets={insets}
      error={error}
      onCancel={onCancel}
      onSubmit={submit}
    >
      <Field label="Section Name*">
        <input type="text" value={form.name} onChange={set('name')} placeholder="Enter Name" autoFocus />
      </Field>
      <SelectField
        label="Section Class*"
        value={form.classId}
        onChange={set('classId')}
        placeholder="Select class"
        emptyLabel="No class yet"
        options={classOptions}
      />
      <SelectField
        label="Teacher*"
        value={form.teacher}
        onChange={set('teacher')}
        placeholder="Assign teacher"
        emptyLabel="No teacher yet"
        options={teachers.map((t) => ({ value: t, label: t }))}
      />
      <Field label="Student Count*">
        <input type="number" inputMode="numeric" min="0" value={form.students} onChange={set('students')} placeholder="Enter student count" />
      </Field>
    </Modal>
  );
}

function SubjectModal({ initial, isEdit, editingId, classOptions, sections, teachers, subjects, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  // changing the class clears the section, because sections belong to one class
  const setClass = (e) => setForm((f) => ({ ...f, classId: e.target.value, sectionId: '' }));

  const sectionOptions = sections
    .filter((s) => String(s.classId) === form.classId)
    .map((s) => ({ value: String(s.id), label: s.name }));

  const submit = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const code = form.code.trim().toUpperCase();
    if (!name || !code || !form.classId || !form.sectionId || !form.teacher) {
      return setError('Fill in all fields.');
    }

    const sectionId = Number(form.sectionId);
    const inSameSection = (s) => s.id !== editingId && s.sectionId === sectionId;

    if (subjects.some((s) => inSameSection(s) && s.name.toLowerCase() === name.toLowerCase())) {
      return setError(`${name} already exists in this section.`);
    }
    if (subjects.some((s) => inSameSection(s) && s.code === code)) {
      return setError(`Subject code ${code} is already used in this section.`);
    }

    return onSave({ name, code, sectionId, teacher: form.teacher });
  };

  return (
    <Modal
      title={isEdit ? 'Edit subject' : 'Add new subject'}
      submitLabel={isEdit ? 'Save Subject' : 'Add Subject'}
      insets={insets}
      error={error}
      onCancel={onCancel}
      onSubmit={submit}
    >
      <Field label="Subject Name*">
        <input type="text" value={form.name} onChange={set('name')} placeholder="Enter name" autoFocus />
      </Field>
      <Field label="Subject Code*">
        <input type="text" value={form.code} onChange={set('code')} placeholder="Enter code" />
      </Field>
      <SelectField
        label="Class*"
        value={form.classId}
        onChange={setClass}
        placeholder="Select class"
        emptyLabel="No class yet"
        options={classOptions}
      />
      <SelectField
        label="Section*"
        value={form.sectionId}
        onChange={set('sectionId')}
        placeholder="Select section"
        emptyLabel={form.classId ? 'No section in this class' : 'Select a class first'}
        options={sectionOptions}
      />
      <SelectField
        label="Teacher*"
        value={form.teacher}
        onChange={set('teacher')}
        placeholder="Assign teacher"
        emptyLabel="No teacher yet"
        options={teachers.map((t) => ({ value: t, label: t }))}
      />
    </Modal>
  );
}

function AssignModal({ initial, isEdit, editingId, subjectOptions, teachers, assignments, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.subjectId || !form.teacher) return setError('Fill in all fields.');

    const duplicate = assignments.some(
      (a) => a.id !== editingId && String(a.subjectId) === form.subjectId && a.teacher === form.teacher,
    );
    if (duplicate) return setError('This teacher is already assigned to this subject.');

    return onSave({ subjectId: Number(form.subjectId), teacher: form.teacher });
  };

  return (
    <Modal
      title={isEdit ? 'Edit teacher assignment' : 'Assign Teacher'}
      submitLabel={isEdit ? 'Save' : 'Assign'}
      insets={insets}
      error={error}
      onCancel={onCancel}
      onSubmit={submit}
    >
      <SelectField
        label="Subject*"
        value={form.subjectId}
        onChange={set('subjectId')}
        placeholder="Select subject"
        emptyLabel="No subject yet"
        options={subjectOptions}
      />
      <SelectField
        label="Teacher*"
        value={form.teacher}
        onChange={set('teacher')}
        placeholder="Select teacher"
        emptyLabel="No teacher yet"
        options={teachers.map((t) => ({ value: t, label: t }))}
      />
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
    id: y.academic_year_id,
    item: y,
    label: y?.academic_year_name,
    cells: [y?.academic_year_name, <Status key="s" active={y?.is_active} />],
    cardTitle: y?.academic_year_name,
    cardMeta: <Status active={y?.is_active} />,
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

function SectionTab({ sections, classes, onAdd, onEdit, onDelete }) {
  if (sections.length === 0) {
    return (
      <div className={styles.card}>
        <EmptyState
          title="No Section Created Yet"
          text="Add sections to divide each class and assign a class teacher."
          actionLabel="Create Section"
          onAction={onAdd}
        />
      </div>
    );
  }

  const className = (id) => classes.find((c) => c.id === id)?.name ?? 'Unknown class';

  const rows = sections.map((s) => {
    const cls = className(s.classId);
    return {
      id: s.id,
      item: s,
      label: `${cls} - ${s.name}`,
      cells: [cls, s.name, s.teacher, s.students],
      cardTitle: `${cls} - ${s.name}`,
      cardMeta: `Teacher - ${s.teacher} • Student - ${s.students}`,
    };
  });

  return (
    <ListSection
      title="Section"
      addLabel="Add Section"
      onAdd={onAdd}
      columns={['Class', 'Section', 'Class Teacher', 'Number of Students', 'Action']}
      rows={rows}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

function SubjectTab({ subjects, sections, classes, onAdd, onEdit, onDelete }) {
  if (subjects.length === 0) {
    return (
      <div className={styles.card}>
        <EmptyState
          title="No Subject Created Yet"
          text="Add subjects to define what is taught in each class and section."
          actionLabel="Create Subject"
          onAction={onAdd}
        />
      </div>
    );
  }

  // "Class 1" + "A" -> { full: "Class 1 A", short: "1 A" }
  const place = (sectionId) => {
    const sec = sections.find((s) => s.id === sectionId);
    const cls = classes.find((c) => c.id === sec?.classId);
    if (!sec || !cls) return { full: 'Unknown', short: 'Unknown' };
    return { full: `${cls.name} ${sec.name}`, short: `${shortClass(cls.name)} ${sec.name}` };
  };

  const rows = subjects.map((s) => {
    const where = place(s.sectionId);
    return {
      id: s.id,
      item: s,
      label: `${s.name} (${where.full})`,
      cells: [s.name, s.code, s.teacher, where.full],
      cardTitle: `${s.code} - ${s.name}`,
      cardMeta: `Teacher - ${s.teacher} • Class - ${where.short}`,
    };
  });

  return (
    <ListSection
      title="Subject"
      addLabel="Add Subject"
      onAdd={onAdd}
      columns={['Subject Name', 'Subject Code', 'Assigned Teacher', 'Class', 'Action']}
      rows={rows}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

function TeacherTab({ assignments, subjects, onAdd, onEdit, onDelete }) {
  if (assignments.length === 0) {
    return (
      <div className={styles.card}>
        <EmptyState
          title="No Teacher Assigned Yet"
          text="Assign teachers to subjects so every class has someone to teach it."
          actionLabel="Assign Teacher"
          onAction={onAdd}
        />
      </div>
    );
  }

  const subjectName = (id) => subjects.find((s) => s.id === id)?.name ?? 'Unknown subject';

  const rows = assignments.map((a) => {
    const subject = subjectName(a.subjectId);
    return {
      id: a.id,
      item: a,
      label: `${subject} - ${a.teacher}`,
      cells: [subject, a.teacher],
      cardTitle: subject,
      cardMeta: `Teacher - ${a.teacher}`,
    };
  });

  return (
    <ListSection
      title="Teacher"
      addLabel="Assign Teacher"
      onAdd={onAdd}
      columns={['Subject', 'Teacher', 'Action']}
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
  const [year, setYear] = useState([]);
  const [classes, setClasses] = useState(initialClasses);
  const [sections, setSections] = useState(initialSections);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [assignments, setAssignments] = useState(initialAssignments);
  const [modal, setModal] = useState(null); // null | { type: 'year' | 'class' | 'section' | 'subject' | 'assign', item: object | null }
  const [insets, setInsets] = useState({ top: 0, left: 0, bottom: 0 });
  const [toast, setToast] = useState(null); // null | { text, error }

  const showToast = (text, error = false) => setToast({ text, error });

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchAcademicYears = async () => {
    try {
      const response = await axios.get(
        'http://localhost:5000/api/v1/admin/getacademicyear',
        { withCredentials: true }
      );

      const academicYears = response.data?.message;
      setYear(Array.isArray(academicYears) ? academicYears : []);
    } catch (error) {
      console.error('Failed to fetch academic years:', error);
      showToast(
        error.response?.data?.data || 'Unable to load academic years.',
        true
      );
      setYear([]);
    }
  };

  useEffect(() => {
    fetchAcademicYears();
  }, []);

  const openModal = (type, item = null) => {
    setInsets(getOverlayInsets(document.querySelector('main header')));
    setModal({ type, item });
  };
  const closeModal = () => setModal(null);

  // on mobile the tab bar scrolls sideways, so bring the picked tab into view
  const pickTab = (name, el) => {
    setTab(name);
    el?.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  /* years */

  const saveYear = async (values) => {
    const editing = modal.item;

    try {
      if (editing) {
        await axios.post(
          `http://localhost:5000/api/v1/admin/updateacademicyear/${editing.academic_year_id}`,
          {
            name: values.name,
            start: values.start,
            end: values.end,
            active: editing.is_active,
          },
          { withCredentials: true }
        );

        showToast(`Academic Year ${values.name} has been updated successfully`);
      } else {
        await axios.post(
          'http://localhost:5000/api/v1/admin/createacademicyear',
          {
            name: values.name,
            start: values.start,
            end: values.end,
            active: true,
          },
          { withCredentials: true }
        );

        showToast(`New Academic Year ${values.name} has been added successfully`);
      }

      await fetchAcademicYears();
      closeModal();
    } catch (error) {
      console.error('Failed to save academic year:', error);
      showToast(
        error.response?.data?.message || 'Unable to save academic year.',
        true
      );
      throw error;
    }
  };

  const deleteYear = async (academicYear) => {
    const yearName = academicYear.academic_year_name;

    if (classes.some((c) => c.year === yearName)) {
      showToast(`Remove the classes in ${yearName} before deleting it`, true);
      return;
    }

    try {
      await axios.post(
        `http://localhost:5000/api/v1/admin/deleteacademicyear/${academicYear.academic_year_id}`,
        {},
        { withCredentials: true }
      );

      showToast(`Academic Year ${yearName} has been deleted successfully`);
      await fetchAcademicYears();
    } catch (error) {
      console.error('Failed to delete academic year:', error);
      showToast(
        error.response?.data?.message || 'Unable to delete academic year.',
        true
      );
    }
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

  const deleteClass = (cls) => {
    if (sections.some((s) => s.classId === cls.id)) {
      showToast(`Remove the sections in ${cls.name} before deleting it`, true);
      return;
    }
    setClasses((list) => list.filter((c) => c.id !== cls.id));
  };

  /* sections */

  const saveSection = (values) => {
    const editing = modal.item;
    if (editing) {
      setSections((list) => list.map((s) => (s.id === editing.id ? { ...s, ...values } : s)));
      showToast('Section has been updated successfully');
    } else {
      setSections((list) => [...list, { id: Date.now(), ...values }]);
      showToast('New section has been added successfully');
    }
    closeModal();
  };

  const deleteSection = (section) => {
    if (subjects.some((s) => s.sectionId === section.id)) {
      showToast(`Remove the subjects in section ${section.name} before deleting it`, true);
      return;
    }
    setSections((list) => list.filter((s) => s.id !== section.id));
  };

  /* subjects */

  const saveSubject = (values) => {
    const editing = modal.item;
    if (editing) {
      setSubjects((list) => list.map((s) => (s.id === editing.id ? { ...s, ...values } : s)));
      showToast('Subject has been updated successfully');
    } else {
      setSubjects((list) => [...list, { id: Date.now(), ...values }]);
      showToast('New subject has been added successfully');
    }
    closeModal();
  };

  const deleteSubject = (subject) => {
    if (assignments.some((a) => a.subjectId === subject.id)) {
      showToast(`Remove the teacher assignments for ${subject.name} before deleting it`, true);
      return;
    }
    setSubjects((list) => list.filter((s) => s.id !== subject.id));
  };

  /* teacher assignments */

  const saveAssignment = (values) => {
    const editing = modal.item;
    if (editing) {
      setAssignments((list) => list.map((a) => (a.id === editing.id ? { ...a, ...values } : a)));
      showToast('Assignment has been updated successfully');
    } else {
      setAssignments((list) => [...list, { id: Date.now(), ...values }]);
      showToast('Teacher has been assigned successfully');
    }
    closeModal();
  };

  const deleteAssignment = (assignment) => setAssignments((list) => list.filter((a) => a.id !== assignment.id));

  /* derived values */

  const yearNames = (Array.isArray(year) ? year : []).map((y) => y?.academic_year_name).filter(Boolean).sort().reverse(); // newest first
  const latestYear = yearNames[0] ?? '';

  // if classes span several years, show the year so same-named classes are not confusing
  const multiYear = new Set(classes.map((c) => c.year)).size > 1;
  const classOptions = classes.map((c) => ({
    value: String(c.id),
    label: multiYear ? `${c.name} (${c.year})` : c.name,
  }));

  // the same subject name repeats across sections, so the dropdown shows where it belongs
  const subjectOptions = subjects.map((s) => {
    const sec = sections.find((x) => x.id === s.sectionId);
    const cls = classes.find((c) => c.id === sec?.classId);
    return { value: String(s.id), label: `${s.name} - ${cls?.name ?? '?'} ${sec?.name ?? ''}`.trim() };
  });

  const subjectFormFor = (item) => {
    if (!item) return emptySubjectForm;
    const sec = sections.find((s) => s.id === item.sectionId);
    return {
      name: item.name,
      code: item.code,
      classId: sec ? String(sec.classId) : '',
      sectionId: String(item.sectionId),
      teacher: item.teacher,
    };
  };

  return (
    <div className={styles.shell}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className={styles.page}>
        <Topbar title="Academic structure" subtitle={`Academic Year ${year.find((y) => y.is_active)?.academic_year_name || latestYear || "Not set"}`} onMenuClick={() => setMenuOpen(true)} />

        <div className={styles.tabs} role="tablist" aria-label="Academic structure sections">
          {tabs.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`}
              onClick={(e) => pickTab(t, e.currentTarget)}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'Academic Year' && (
          <AcademicYearTab
            years={year}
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

        {tab === 'Section' && (
          <SectionTab
            sections={sections}
            classes={classes}
            onAdd={() => openModal('section')}
            onEdit={(s) => openModal('section', s)}
            onDelete={deleteSection}
          />
        )}

        {tab === 'Subject' && (
          <SubjectTab
            subjects={subjects}
            sections={sections}
            classes={classes}
            onAdd={() => openModal('subject')}
            onEdit={(s) => openModal('subject', s)}
            onDelete={deleteSubject}
          />
        )}

        {tab === 'Teacher' && (
          <TeacherTab
            assignments={assignments}
            subjects={subjects}
            onAdd={() => openModal('assign')}
            onEdit={(a) => openModal('assign', a)}
            onDelete={deleteAssignment}
          />
        )}
      </main>

      {modal?.type === 'year' && (
        <YearModal
          initial={
            modal.item
              ? {
                  name: modal.item.academic_year_name || '',
                  start: modal.item.startes_at ? String(modal.item.startes_at).slice(0, 10) : '',
                  end: modal.item.end_at ? String(modal.item.end_at).slice(0, 10) : '',
                }
              : emptyYearForm
          }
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

      {modal?.type === 'section' && (
        <SectionModal
          initial={
            modal.item
              ? {
                  name: modal.item.name,
                  classId: String(modal.item.classId),
                  teacher: modal.item.teacher,
                  students: String(modal.item.students),
                }
              : emptySectionForm
          }
          isEdit={Boolean(modal.item)}
          editingId={modal.item?.id}
          classOptions={classOptions}
          teachers={teacherList}
          sections={sections}
          insets={insets}
          onCancel={closeModal}
          onSave={saveSection}
        />
      )}

      {modal?.type === 'subject' && (
        <SubjectModal
          initial={subjectFormFor(modal.item)}
          isEdit={Boolean(modal.item)}
          editingId={modal.item?.id}
          classOptions={classOptions}
          sections={sections}
          teachers={teacherList}
          subjects={subjects}
          insets={insets}
          onCancel={closeModal}
          onSave={saveSubject}
        />
      )}

      {modal?.type === 'assign' && (
        <AssignModal
          initial={
            modal.item
              ? { subjectId: String(modal.item.subjectId), teacher: modal.item.teacher }
              : emptyAssignForm
          }
          isEdit={Boolean(modal.item)}
          editingId={modal.item?.id}
          subjectOptions={subjectOptions}
          teachers={teacherList}
          assignments={assignments}
          insets={insets}
          onCancel={closeModal}
          onSave={saveAssignment}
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