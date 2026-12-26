import { useEffect, useState } from 'react';
import { ChevronDown, CircleAlert, CirclePlus, Pencil, ThumbsUp, Trash2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import styles from '../CSS/AcademicStructure.module.css';
import axios from "axios"

/* ---------- page configuration ---------- */

const tabs = ['Academic Year', 'Class', 'Section', 'Subject', 'Teacher'];
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const ADMIN_API = `${API_BASE_URL}/admin`;

// Backend GET endpoints may return either one object or an array.
const getResponseData = (response) => {
  const payload = response?.data?.message ?? response?.data?.data;
  if (Array.isArray(payload)) return payload;
  return payload && typeof payload === 'object' ? [payload] : [];
};

const getId = (item, ...keys) => {
  for (const key of keys) if (item?.[key] !== undefined && item?.[key] !== null) return item[key];
  return undefined;
};

const teacherList = []; // Teacher API is not part of the supplied controller set.
const initialAssignments = []; // Teacher assignment API is not part of the supplied controller set.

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
function ClassModal({ initial, isEdit, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const max_size = Number(form.max_size);
    if (!name || form.max_size === '') return setError('Fill in all fields.');
    if (!Number.isInteger(max_size) || max_size < 1) return setError('Maximum student count must be a whole number greater than zero.');
    setError('');
    setSaving(true);
    try { await onSave({ name, max_size }); }
    catch (err) { setError(err.response?.data?.message || err.message || 'Unable to save class.'); }
    finally { setSaving(false); }
  };

  return (
    <Modal title={isEdit ? 'Edit class' : 'Add new class'} submitLabel={saving ? 'Saving...' : isEdit ? 'Save Class' : 'Add Class'} insets={insets} error={error} onCancel={onCancel} onSubmit={submit}>
      <Field label="Class Name*">
        <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Enter Class" autoFocus />
      </Field>
      <Field label="Maximum Number of Students*">
        <input type="number" inputMode="numeric" min="1" value={form.max_size} onChange={(e) => setForm((f) => ({ ...f, max_size: e.target.value }))} placeholder="Enter maximum student count" />
      </Field>
    </Modal>
  );
}

function SectionModal({ initial, isEdit, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const size = Number(form.size);
    if (!name || form.size === '') return setError('Fill in all fields.');
    if (!Number.isInteger(size) || size < 1) return setError('Section capacity must be a whole number greater than zero.');
    setError('');
    setSaving(true);
    try { await onSave({ name, size }); }
    catch (err) { setError(err.response?.data?.message || err.message || 'Unable to save section.'); }
    finally { setSaving(false); }
  };

  return (
    <Modal title={isEdit ? 'Edit section' : 'Add new section'} submitLabel={saving ? 'Saving...' : isEdit ? 'Save Section' : 'Add Section'} insets={insets} error={error} onCancel={onCancel} onSubmit={submit}>
      <Field label="Section Name*">
        <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Enter section name" autoFocus />
      </Field>
      <Field label="Maximum Student Capacity*">
        <input type="number" min="1" value={form.size} onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))} placeholder="Enter capacity" />
      </Field>
      <p className={styles.cardMeta}>The supplied backend creates this section for every class in the school.</p>
    </Modal>
  );
}

function SubjectModal({ initial, isEdit, classOptions, insets, onCancel, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const toggleClass = (classId) => setForm((f) => ({
    ...f,
    classes: f.classes.includes(classId) ? f.classes.filter((id) => id !== classId) : [...f.classes, classId],
  }));

  const submit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name || form.classes.length === 0) return setError('Enter subject name and select at least one class.');
    setError('');
    setSaving(true);
    try { await onSave({ name, classes: form.classes }); }
    catch (err) { setError(err.response?.data?.message || err.message || 'Unable to save subject.'); }
    finally { setSaving(false); }
  };

  return (
    <Modal title={isEdit ? 'Edit subject' : 'Add new subject'} submitLabel={saving ? 'Saving...' : isEdit ? 'Save Subject' : 'Add Subject'} insets={insets} error={error} onCancel={onCancel} onSubmit={submit}>
      <Field label="Subject Name*">
        <input type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Enter subject name" autoFocus />
      </Field>
      <Field label="Classes*">
        <div className={styles.selectWrap} style={{ display: 'grid', gap: '10px', padding: '10px' }}>
          {classOptions.length === 0 ? <span>No classes available</span> : classOptions.map((cls) => (
            <label key={cls.value} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input type="checkbox" checked={form.classes.includes(Number(cls.value))} onChange={() => toggleClass(Number(cls.value))} />
              {cls.label}
            </label>
          ))}
        </div>
      </Field>
      <p className={styles.cardMeta}>Subject code is generated automatically by the backend from the subject name.</p>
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
    id: c.class_id,
    item: c,
    label: c.class_name,
    cells: [c.class_name, c.max_size ?? '-'],
    cardTitle: c.class_name,
    cardMeta: `Maximum students - ${c.max_size ?? '-'}`, 
  }));

  return (
    <ListSection
      title="Class"
      addLabel="Add Class"
      onAdd={onAdd}
      columns={['Class Name','Max Number of Students', 'Action']}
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

  const className = (id) => classes.find((c) => String(c.class_id) === String(id))?.class_name ?? 'Class';

  const rows = sections.map((s) => {
    const cls = className(s.class_id);
    return {
      id: s.section_id,
      item: s,
      label: `${cls} - ${s.section_name}`,
      cells: [cls, s.section_name, '-', '-'],
      cardTitle: `${cls} - ${s.section_name}`,
      cardMeta: 'Section details returned by API', 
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
  if (subjects.length === 0) return <div className={styles.card}><EmptyState title="No Subject Created Yet" text="Add subjects to define what is taught in each class." actionLabel="Create Subject" onAction={onAdd} /></div>;
  const rows = subjects.map((s) => ({
    id: s.subject_id, item: s, label: s.subject_name,
    cells: [s.subject_name, s.subject_code || '-', '-', '-'],
    cardTitle: s.subject_name, cardMeta: `Subject Code - ${s.subject_code || '-'}`,
  }));
  return <ListSection title="Subject" addLabel="Add Subject" onAdd={onAdd} columns={['Subject Name', 'Subject Code', 'Assigned Teacher', 'Class', 'Action']} rows={rows} onEdit={onEdit} onDelete={onDelete} />;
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
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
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

  const fetchAcademicStructure = async () => {
    try {
      const [yearRes, classRes, sectionRes, subjectRes] = await Promise.all([
        axios.get(`${ADMIN_API}/getacademicyear`, { withCredentials: true }),
        axios.get(`${ADMIN_API}/getclass`, { withCredentials: true }),
        axios.get(`${ADMIN_API}/getsection`, { withCredentials: true }),
        axios.get(`${ADMIN_API}/getsubject`, { withCredentials: true }),
      ]);

      setYear(getResponseData(yearRes));
      setClasses(getResponseData(classRes));
      setSections(getResponseData(sectionRes));
      setSubjects(getResponseData(subjectRes));
      console.log(sectionRes.data.message)
    } catch (error) {
      console.error('Failed to fetch academic structure:', error);
      showToast(error.response?.data?.data || 'Failed to fetch academic structure.', true);
    }
  };

useEffect(() => {
  fetchAcademicStructure();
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

      await fetchAcademicStructure();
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


    try {
      await axios.post(
        `http://localhost:5000/api/v1/admin/deleteacademicyear/${academicYear.academic_year_id}`,
        {},
        { withCredentials: true }
      );

      showToast(`Academic Year ${yearName} has been deleted successfully`);
      await fetchAcademicStructure();
    } catch (error) {
      console.error('Failed to delete academic year:', error);
      showToast(
        error.response?.data?.message || 'Unable to delete academic year.',
        true
      );
    }
  };
  /* classes */

  const saveClass = async (values) => {
    const editing = modal.item;
    try {
      if (editing) {
        await axios.post(`${ADMIN_API}/updateclass/${editing.class_id}`, values, { withCredentials: true });
        showToast(`Class ${values.name} has been updated successfully`);
      } else {
        await axios.post(`${ADMIN_API}/createclass`, values, { withCredentials: true });
        showToast(`Class ${values.name} has been added successfully`);
      }
      await fetchAcademicStructure();
      closeModal();
    } catch (error) {
      console.error('Failed to save class:', error);
      showToast(error.response?.data?.message || 'Unable to save class.', true);
      throw error;
    }
  };

  const deleteClass = async (cls) => {
     try {
      await axios.post(
        `http://localhost:5000/api/v1/admin/deleteclass/${cls.class_id}`,
        {},
        { withCredentials: true }
      );

      showToast(`${cls.class_name} has been deleted successfully`);
      await fetchAcademicStructure();
    } catch (error) {
      console.error('Failed to delete academic year:', error);
      showToast(
        error.response?.data?.data || 'Unable to delete academic year.',
        true
      );
    }
  };

  /* sections */

  const saveSection = async (values) => {
    const editing = modal.item;
    try {
      if (editing) {
        await axios.post(`${ADMIN_API}/updatesection/${editing.section_id}`, values, { withCredentials: true });
        showToast(`Section ${values.name} updated successfully`);
      } else {
        await axios.post(`${ADMIN_API}/createsection`, values, { withCredentials: true });
        showToast(`Section ${values.name} created successfully`);
      }
      await fetchAcademicStructure();
      closeModal();
    } catch (error) {
      console.error('Failed to save section:', error);
      showToast(error.response?.data?.message || 'Unable to save section.', true);
      throw error;
    }
  };

  const deleteSection = () => {
    showToast('Section deletion is unavailable because the supplied deletesection controller has invalid SQL.', true);
  };

  /* subjects */

  const saveSubject = async (values) => {
    const editing = modal.item;
    console.log(values)
    try {
      if (editing) {
        await axios.post(`${ADMIN_API}/updatesubject/${editing.subject_id}`, values, { withCredentials: true });
        showToast(`Subject ${values.name} updated successfully`);
      } else {
        await axios.post(`${ADMIN_API}/createsubject`, values, { withCredentials: true });
        showToast(`Subject ${values.name} created successfully`);
      }
      await fetchAcademicStructure();
      closeModal();
    } catch (error) {
      console.error('Failed to save subject:', error);
      showToast(error.response?.data?.message || 'Unable to save subject.', true);
      throw error;
    }
  };

  const deleteSubject = () => {
    showToast('Subject deletion API was not included in the supplied controllers.', true);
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

  const yearNames = year.map((y) => y?.academic_year_name).filter(Boolean).sort().reverse();
  const latestYear = yearNames[0] ?? '';
  const classOptions = classes?.map((c) => ({ value: String(c.class_id), label: c.class_name }));
  const subjectOptions = subjects?.map((s) => ({ value: String(s.subject_id), label: s.subject_name }));

  const subjectFormFor = (item) => item ? { name: item.subject_name || '', classes: [] } : { name: '', classes: [] };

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
          initial={modal.item ? { name: modal.item.class_name || '', max_size: String(modal.item.max_size ?? '') } : { name: '', max_size: '' }}
          isEdit={Boolean(modal.item)}
          insets={insets}
          onCancel={closeModal}
          onSave={saveClass}
        />
      )}

      {modal?.type === 'section' && (
        <SectionModal
          initial={modal.item ? { name: modal.item.section_name || '', size: String(modal.item.max_capacity ?? '') } : { name: '', size: '' }}
          isEdit={Boolean(modal.item)}
          insets={insets}
          onCancel={closeModal}
          onSave={saveSection}
        />
      )}

      {modal?.type === 'subject' && (
        <SubjectModal
          initial={subjectFormFor(modal.item)}
          isEdit={Boolean(modal.item)}
          classOptions={classOptions}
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