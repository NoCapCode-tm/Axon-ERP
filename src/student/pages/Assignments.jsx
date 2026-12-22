import React, { useState } from 'react';
import StudentLayout from '../components/StudentLayout';
import styles from '../CSS/Assignments.module.css';

const filters = ['All', 'Pending', 'Submitted', 'Evaluated', 'Overdue'];

const assignments = [
  { id: 1, status: 'Pending' },
  { id: 2, status: 'Submitted' },
  { id: 3, status: 'Pending' },
  { id: 4, status: 'Evaluated' },
  { id: 5, status: 'Overdue' },
  { id: 6, status: 'Submitted' },
  { id: 7, status: 'Evaluated' },
  { id: 8, status: 'Overdue' },
];

function AssignmentList() {
  const [activeFilter, setActiveFilter] = useState('All');
  const visibleAssignments = assignments.filter(
    (assignment) => activeFilter === 'All' || assignment.status === activeFilter,
  );

  return (
    <div className={styles.page}>
      <div className={styles.filters} role="group" aria-label="Filter assignments">
        {filters.map((filter) => (
          <button
            key={filter}
            className={`${styles.filterButton}${activeFilter === filter ? ` ${styles.filterButtonActive}` : ''}`}
            type="button"
            aria-pressed={activeFilter === filter}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <section className={styles.assignmentList} aria-label={`${activeFilter} assignments`}>
        {visibleAssignments.map((assignment) => (
          <article className={styles.assignmentCard} key={assignment.id}>
            <span className={styles.assignmentMarker} aria-hidden="true" />
            <div className={styles.assignmentDetails}>
              <h2>Algebraic Expressions - Chapter 5 Exercise</h2>
              <p>
                Solve all problems from Exercise 5.3 (Q1-Q15). Show complete working for each step.
                <br className={styles.mobileDescriptionBreak} />
                Reference: NCERT Class X Chapter 5.
              </p>
              <div className={styles.assignmentMeta}>
                <span>Due: 06 Jun 2025 (3 days ago)</span>
                <span>Mr. Arjun Mehta</span>
              </div>
            </div>
            <div className={styles.tags} aria-label="Assignment categories">
              <span>Mathematics</span>
              <span>Overview</span>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

function Assignments() {
  return (
    <StudentLayout
      title="Assignment"
      subtitle="Academic Year 2025 - 26"
      contentMode="assignments"
    >
      <AssignmentList />
    </StudentLayout>
  );
}

export default Assignments;
