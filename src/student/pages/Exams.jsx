import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StudentLayout from '../components/StudentLayout';
import styles from '../CSS/Exams.module.css';

const examResults = [
  { exam: 'Mid Term Exam', date: '15 Aug 2025', marks: '84/100', grade: 'A+' },
  { exam: 'Mid Term Exam', date: '15 Aug 2025', marks: '84/100', grade: 'A+' },
  { exam: 'Mid Term Exam', date: '15 Aug 2025', marks: '84/100', grade: 'A+' },
];

const subjects = [
  { subject: 'Mathematics', chartLabel: 'Math', score: 92, grade: 'A+' },
  { subject: 'Science', chartLabel: 'Science', score: 85, grade: 'A' },
  { subject: 'English', chartLabel: 'English', score: 88, grade: 'A+' },
  { subject: 'Hindi', chartLabel: 'Hindi', score: 80, grade: 'B+' },
  { subject: 'Social Studies', chartLabel: 'Soc.St', score: 91, grade: 'A+' },
  { subject: 'Computer Science', chartLabel: 'Comp.', score: 87, grade: 'A' },
];

const gradeScale = [
  { grade: 'A+ (90-100)', label: 'Outstanding' },
  { grade: 'A (80-89)', label: 'Excellent' },
  { grade: 'B+ (70-79)', label: 'Very Good' },
  { grade: 'B (60-69)', label: 'Good' },
  { grade: 'C (Below 60)', label: 'Need Improvement' },
];

const upcomingExams = [
  { id: 'pre-board', day: '18', month: 'NOV', title: 'Pre Board Exam' },
  { id: 'board-practice', day: '05', month: 'JAN', title: 'Board Practice Test' },
];

function ResultsPanel() {
  return (
    <section className={`${styles.panel} ${styles.resultsPanel}`} aria-labelledby="student-exam-results">
      <h2 id="student-exam-results">Exam Results</h2>
      <div className={styles.resultsTableScroller}>
        <table className={styles.resultsTable}>
          <thead>
            <tr>
              <th scope="col">Exam Name</th>
              <th scope="col">Date</th>
              <th scope="col">Marks</th>
              <th scope="col">Marks</th>
              <th scope="col">Report</th>
            </tr>
          </thead>
          <tbody>
            {examResults.map((result, index) => (
              <tr key={`${result.exam}-${index}`}>
                <td>{result.exam}</td>
                <td>{result.date}</td>
                <td>{result.marks}</td>
                <td>{result.grade}</td>
                <td>
                  <a
                    className={styles.downloadButton}
                    href={`data:text/csv;charset=utf-8,${encodeURIComponent(`Exam Name,Date,Marks,Grade\n${result.exam},${result.date},${result.marks},${result.grade}`)}`}
                    download="mid-term-exam-report.csv"
                    aria-label={`Download report for ${result.exam}`}
                  >
                    Download
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function SubjectMarksPanel() {
  const [hoveredSubjectIndex, setHoveredSubjectIndex] = useState(null);
  const chartData = subjects.map(({ chartLabel, score }) => ({
    subject: chartLabel,
    score,
  }));

  return (
    <section className={`${styles.panel} ${styles.subjectPanel}`} aria-labelledby="student-subject-marks">
      <h2 id="student-subject-marks">Subject wise Marks</h2>
      <div
        className={styles.subjectChart}
        role="img"
        aria-label="Subject marks: Mathematics 92, Science 85, English 88, Hindi 80, Social Studies 91, Computer Science 87 out of 100"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 4, left: 4, bottom: 0 }}
          >
            <XAxis
              dataKey="subject"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#6B7280', fontSize: 12 }}
              interval={0}
            />
            <YAxis domain={[0, 120]} hide />
            <Tooltip
              cursor={false}
              formatter={(value) => [`${value}/100`, 'Marks']}
              contentStyle={{
                border: '1px solid #E5E7EB',
                borderRadius: 6,
                fontFamily: 'Manrope, sans-serif',
                fontSize: 12,
              }}
            />
            <Bar dataKey="score" radius={[4, 4, 0, 0]} maxBarSize={140}>
              {chartData.map((item, index) => (
                <Cell
                  key={item.subject}
                  fill={index === hoveredSubjectIndex ? '#E5F588' : '#D5F5E6'}
                  onMouseEnter={() => setHoveredSubjectIndex(index)}
                  onMouseLeave={() => setHoveredSubjectIndex(null)}
                />
              ))}
              <LabelList
                dataKey="score"
                position="top"
                fill="#6B7280"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className={styles.chartSummary}>
        <span>Max Marks : 100 per subject</span>
        <span>Total : 523/600</span>
      </div>
      <div className={styles.subjectTable} role="table" aria-label="Subject scores and grades">
        <div className={styles.subjectTableHeader} role="row">
          <span role="columnheader">Subject</span>
          <span role="columnheader">Score / grade</span>
        </div>
        {subjects.map(({ subject, score, grade }) => (
          <div className={styles.subjectRow} role="row" key={subject}>
            <span className={styles.subjectName} role="cell">{subject}</span>
            <span className={styles.subjectScore} role="cell">{score}%</span>
            <span className={styles.subjectGrade} role="cell">{grade}</span>
            <div
              className={styles.progressTrack}
              role="meter"
              aria-label={`${subject} score`}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow={score}
            >
              <span style={{ width: `${score}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function UpcomingStatusPanel() {
  return (
    <section className={`${styles.panel} ${styles.upcomingStatusPanel}`} aria-labelledby="student-upcoming-status">
      <h2 id="student-upcoming-status">Upcoming Status</h2>
      <div className={styles.statusTable} role="table" aria-label="Upcoming exam status">
        <div className={styles.statusHeader} role="row">
          <span role="columnheader">Exam Name</span>
          <span role="columnheader">Date</span>
          <span role="columnheader">Status</span>
        </div>
        {upcomingExams.map(({ id, day, month, title }) => (
          <div className={styles.statusRow} role="row" key={id}>
            <span role="cell">{title}</span>
            <span role="cell">{day} {month}</span>
            <span className={styles.scheduledStatus} role="cell">Scheduled</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function GradeScalePanel() {
  return (
    <section className={`${styles.panel} ${styles.gradePanel}`} aria-labelledby="student-grade-scale">
      <h2 id="student-grade-scale">Grade Scale</h2>
      <dl className={styles.gradeList}>
        {gradeScale.map(({ grade, label }) => (
          <div className={styles.gradeRow} key={grade}>
            <dt>{grade}</dt>
            <dd>{label}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function UpcomingExamsPanel() {
  return (
    <section className={`${styles.panel} ${styles.upcomingPanel}`} aria-labelledby="student-upcoming-exams">
      <div className={styles.upcomingHeading}>
        <h2 id="student-upcoming-exams">Upcoming Exams</h2>
        <span>2 Exams</span>
      </div>
      <ul className={styles.upcomingList}>
        {upcomingExams.map(({ id, day, month, title }) => (
          <li className={styles.upcomingItem} key={id}>
            <time className={styles.examDate} dateTime={id === 'pre-board' ? '2025-11-18' : '2026-01-05'}>
              <strong>{day}</strong>
              <span>{month}</span>
            </time>
            <div className={styles.upcomingDetails}>
              <span>{title}</span>
              <small>All Subjects 10:00 AM</small>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Exams() {
  const [activeTab, setActiveTab] = useState('results');
  const headerActions = (
    <div className={styles.tabs} role="tablist" aria-label="Exam information">
      <button
        className={`${styles.tab}${activeTab === 'results' ? ` ${styles.activeTab}` : ''}`}
        id="student-results-tab"
        type="button"
        role="tab"
        aria-selected={activeTab === 'results'}
        aria-controls="student-exams-tabpanel"
        onClick={() => setActiveTab('results')}
      >
        Results
      </button>
      <button
        className={`${styles.tab}${activeTab === 'upcoming' ? ` ${styles.activeTab}` : ''}`}
        id="student-upcoming-tab"
        type="button"
        role="tab"
        aria-selected={activeTab === 'upcoming'}
        aria-controls="student-exams-tabpanel"
        onClick={() => setActiveTab('upcoming')}
      >
        Upcoming Status
      </button>
    </div>
  );

  return (
    <StudentLayout
      title="Exams & Results"
      subtitle="Academic Year 2025 - 26"
      headerActions={headerActions}
    >
      <div
        className={styles.page}
        id="student-exams-tabpanel"
        role="tabpanel"
        aria-labelledby={activeTab === 'results' ? 'student-results-tab' : 'student-upcoming-tab'}
      >
        <div className={styles.columns}>
          <div className={styles.primaryColumn}>
            {activeTab === 'results' ? (
              <>
                <ResultsPanel />
                <SubjectMarksPanel />
              </>
            ) : (
              <UpcomingStatusPanel />
            )}
          </div>
          <aside className={styles.sideColumn} aria-label="Exam information">
            <GradeScalePanel />
            <UpcomingExamsPanel />
          </aside>
        </div>
      </div>
    </StudentLayout>
  );
}

export default Exams;
