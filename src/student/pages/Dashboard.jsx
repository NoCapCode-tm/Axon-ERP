import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StudentLayout, { StudentLayoutActionsContext } from '../components/StudentLayout';
import styles from '../CSS/Dashboard.module.css';

const summaryCards = [
  { label: 'Pending Assignments', value: '04', detail: '2 due this week' },
  { label: 'Upcoming Exams', value: '03', detail: 'Next: Physics · Oct 25' },
  { label: 'Latest Results', value: '82.4%', detail: 'Unit Test · Sep 2025' },
  { label: 'Attendance', value: '87%', detail: 'This semester' },
];

const schedule = Array.from({ length: 7 }, (_, index) => ({
  id: `class-${index + 1}`,
  time: '08:00',
  subject: 'Mathematics',
  details: 'Mr. Sharma B-201',
}));

const assignments = Array.from({ length: 4 }, (_, index) => ({
  id: `assignment-${index + 1}`,
  title: 'Calculus Problem Set',
  subject: 'Mathematics',
  due: 'Due Tomorrow',
}));

const submissionPercentage = 60;

const announcements = Array.from({ length: 3 }, (_, index) => ({
  id: `announcement-${index + 1}`,
  title: 'Mid-term Exam Schedule Released',
  time: '2 hours ago',
}));

const performance = [
  { subject: 'Math', score: 82 },
  { subject: 'Phy', score: 94 },
  { subject: 'Eng', score: 81 },
  { subject: 'Chem', score: 96 },
  { subject: 'Hist', score: 100 },
];

const lessons = [
  { id: 'lesson-1', className: 'A1', teacher: 'Bernard Carr', starting: '12.07.2022', payment: 'Done' },
  { id: 'lesson-2', className: 'A1', teacher: 'Bernard Carr', starting: '12.07.2022', payment: 'Pending' },
];

function DashboardQuickLinks() {
  return (
    <nav className={styles.quickLinks} aria-label="Dashboard shortcuts">
      <Link to="/student/assignments" className={styles.quickLink}>View Assignment</Link>
      <Link to="/student/assignments" className={styles.quickLink}>Submit Homework</Link>
      <Link to="/student/timetable" className={styles.quickLink}>View Timetable</Link>
      <Link to="/student/study-material" className={styles.quickLink}>Open Study Materials</Link>
    </nav>
  );
}

function PerformanceGraph() {
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined'
      && typeof window.matchMedia === 'function'
      && window.matchMedia('(max-width: 560px)').matches,
  );

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;

    const mobileQuery = window.matchMedia('(max-width: 560px)');
    const updateIsMobile = () => setIsMobile(mobileQuery.matches);
    mobileQuery.addEventListener('change', updateIsMobile);
    return () => mobileQuery.removeEventListener('change', updateIsMobile);
  }, []);

  return (
    <section className={`${styles.card} ${styles.performanceCard}`} aria-labelledby="student-performance-heading">
      <div className={styles.performanceHeading}>
        <h2 id="student-performance-heading">Performance Graph</h2>
        <p>Unit Test - Sep 2025</p>
      </div>
      <div className={styles.chart} role="img" aria-label="Subject performance: Math 82%, Physics 94%, English 81%, Chemistry 96%, History 100%">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={performance} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="subject"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#4b5563', fontSize: 10 }}
              interval={0}
            />
            <YAxis domain={[0, 100]} hide />
            <Tooltip
              cursor={{ fill: '#f6f7f5' }}
              formatter={(value) => [`${value}%`, 'Score']}
              contentStyle={{ border: '1px solid #e8eee9', borderRadius: 6, fontSize: 12 }}
            />
            <Bar dataKey="score" fill="#d5f5e6" maxBarSize={isMobile ? 64 : 44} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function DashboardContent() {
  const layoutActions = useContext(StudentLayoutActionsContext);

  return (
    <div className={styles.dashboardPage}>
      <div className={styles.dashboardGrid}>
        <div className={styles.primaryColumn}>
          <section className={styles.summaryGrid} aria-label="Student summary">
            {summaryCards.map((item) => (
              <article className={`${styles.card} ${styles.summaryCard}`} key={item.label}>
                <p className={styles.summaryLabel}>{item.label}</p>
                <p className={styles.summaryValue}>{item.value}</p>
                <p className={styles.summaryDetail}>{item.detail}</p>
              </article>
            ))}
          </section>

          <div className={styles.academicGrid}>
            <section className={`${styles.card} ${styles.scheduleCard}`} aria-labelledby="student-schedule-heading">
              <div className={styles.sectionHeading}>
                <h2 id="student-schedule-heading">Today&apos;s Schedule</h2>
                <span>Monday Oct 16</span>
              </div>
              <ul className={styles.scheduleList}>
                {schedule.map((item) => (
                  <li className={styles.scheduleRow} key={item.id}>
                    <time>{item.time}</time>
                    <div className={styles.scheduleDetails}>
                      <span>{item.subject}</span>
                      <span>{item.details}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className={`${styles.card} ${styles.assignmentsCard}`} aria-labelledby="student-assignments-heading">
              <div className={styles.sectionHeading}>
                <h2 id="student-assignments-heading">Assignments</h2>
                <Link to="/student/assignments" className={styles.viewAll}>View All</Link>
              </div>
              <div className={styles.submissionProgress}>
                <div className={styles.progressLabels}>
                  <span>Submitted</span>
                  <span>{submissionPercentage}%</span>
                </div>
                <div
                  className={styles.progressTrack}
                  role="progressbar"
                  aria-label="Assignments submitted"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={submissionPercentage}
                >
                  <span style={{ width: `${submissionPercentage}%` }} />
                </div>
              </div>
              <ul className={styles.assignmentList}>
                {assignments.map((item) => (
                  <li className={styles.assignmentRow} key={item.id}>
                    <div>
                      <span>{item.title}</span>
                      <small>{item.subject}</small>
                    </div>
                    <span className={styles.dueDate}>{item.due}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <aside className={styles.sideColumn}>
          <section className={`${styles.card} ${styles.announcementsCard}`} aria-labelledby="student-announcements-heading">
            <div className={styles.sectionHeading}>
              <h2 id="student-announcements-heading">Announcements</h2>
              <button
                type="button"
                className={styles.viewAll}
                onClick={layoutActions.openNotifications}
              >
                View All
              </button>
            </div>
            <ul className={styles.announcementList}>
              {announcements.map((item) => (
                <li className={styles.announcementRow} key={item.id}>
                  <span className={styles.announcementIcon} aria-hidden="true">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                      <path d="M10 21h4" />
                    </svg>
                  </span>
                  <span className={styles.announcementCopy}>
                    <span>{item.title}</span>
                    <small>{item.time}</small>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <PerformanceGraph />
        </aside>

        <section className={`${styles.card} ${styles.lessonsCard}`} aria-labelledby="student-lessons-heading">
          <h2 id="student-lessons-heading">Lessons</h2>
          <div className={styles.tableScroller}>
            <table className={styles.lessonsTable}>
              <thead>
                <tr>
                  <th scope="col">Class</th>
                  <th scope="col">Teacher Name</th>
                  <th scope="col">Starting</th>
                  <th scope="col">Material</th>
                  <th scope="col">Payment</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((lesson) => (
                  <tr key={lesson.id}>
                    <td>{lesson.className}</td>
                    <td>{lesson.teacher}</td>
                    <td>{lesson.starting}</td>
                    <td>
                      <Link to="/student/study-material" className={styles.downloadButton}>Download</Link>
                    </td>
                    <td>
                      <span className={lesson.payment === 'Done' ? styles.paymentDone : styles.paymentPending}>
                        {lesson.payment}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

function Dashboard() {
  return (
    <StudentLayout
      title="Dashboard"
      subtitle="Academic Year 2025 - 26"
      headerActions={<DashboardQuickLinks />}
      contentMode="dashboard"
    >
      <DashboardContent />
    </StudentLayout>
  );
}

export default Dashboard;
