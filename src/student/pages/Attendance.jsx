import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Link } from 'react-router-dom';
import StudentLayout from '../components/StudentLayout';
import styles from '../CSS/Attendance.module.css';

const summary = [
  { label: 'Overall Attendance', value: '92%' },
  { label: 'Total Classes', value: '06' },
  { label: 'Attendance Days', value: '96' },
  { label: 'Leave Days', value: '04' },
];

const attendanceByDay = {
  2: 'present',
  3: 'present',
  4: 'present',
  5: 'present',
  6: 'present',
  9: 'present',
  10: 'present',
  11: 'present',
  12: 'present',
  13: 'present',
  16: 'present',
  17: 'present',
  18: 'present',
  19: 'present',
  20: 'absent',
  23: 'absent',
  24: 'absent',
  25: 'leave',
  26: 'present',
  27: 'present',
  30: 'present',
};

const attendanceTrend = [
  42, 66, 42, 49, 61, 43, 40, 37,
  49, 46, 42, 68, 54, 41, 61, 53,
].map((value, index) => ({ day: index, value }));

const attendanceTrendTicks = Array.from({ length: 10 }, (_, index) => (index * 15) / 9);
const mobileAttendanceTrend = [42, 66, 40, 60, 40, 36, 50, 40, 68, 53]
  .map((value, index) => ({ day: index, value }));
const mobileAttendanceTrendTicks = Array.from({ length: 10 }, (_, index) => index);

const lessons = [
  { id: 1, className: 'A1', teacher: 'Bernard Carr', starting: '12.07.2022', payment: 'Done' },
  { id: 2, className: 'A1', teacher: 'Bernard Carr', starting: '12.07.2022', payment: 'Pending' },
  { id: 3, className: 'A1', teacher: 'Bernard Carr', starting: '12.07.2022', payment: 'Done' },
  { id: 4, className: 'A1', teacher: 'Bernard Carr', starting: '12.07.2022', payment: 'Done' },
  { id: 5, className: 'A1', teacher: 'Bernard Carr', starting: '12.07.2022', payment: 'Pending' },
];

const weekdays = ['Mon', 'Tue', 'Wed', 'Thur', 'Fri', 'Sat', 'Sun'];
const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function AttendanceCalendar({ isCompact }) {
  const [month, setMonth] = useState(new Date(2026, 6, 1));
  const calendarDays = useMemo(() => {
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    const weekdayOffset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
    const offset = isCompact && year === 2026 && monthIndex === 6 ? 6 : weekdayOffset;
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const daysInPreviousMonth = new Date(year, monthIndex, 0).getDate();

    return Array.from({ length: 42 }, (_, index) => {
      const date = index - offset + 1;
      if (date < 1) {
        return { day: daysInPreviousMonth + date, outsideMonth: true, key: `prev-${date}` };
      }
      if (date > daysInMonth) {
        return { day: date - daysInMonth, outsideMonth: true, key: `next-${date}` };
      }
      return {
        day: date,
        outsideMonth: false,
        status: year === 2026 && monthIndex === 6 ? attendanceByDay[date] : undefined,
        today: year === 2026 && monthIndex === 6 && date === 31,
        key: `${year}-${monthIndex}-${date}`,
      };
    });
  }, [isCompact, month]);

  const moveMonth = (amount) => {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  return (
    <section className={`${styles.panel} ${styles.calendarPanel}`} aria-labelledby="student-attendance-calendar">
      <h2 id="student-attendance-calendar">Calendar</h2>
      <div className={styles.calendar}>
        <div className={styles.monthPicker}>
          <button type="button" aria-label="Previous month" onClick={() => moveMonth(-1)}>
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          <span aria-live="polite">{monthNames[month.getMonth()]}, {month.getFullYear()}</span>
          <button type="button" aria-label="Next month" onClick={() => moveMonth(1)}>
            <ChevronRight size={17} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.calendarGrid} role="grid" aria-label={`${monthNames[month.getMonth()]} ${month.getFullYear()}`}>
          {weekdays.map((day) => (
            <span className={styles.weekday} role="columnheader" key={day}>{day}</span>
          ))}
          {calendarDays.map(({ day, outsideMonth, status, today, key }) => (
            <span
              className={[
                styles.calendarDay,
                outsideMonth ? styles.outsideMonth : '',
                status ? styles[status] : '',
                today ? styles.today : '',
              ].filter(Boolean).join(' ')}
              role="gridcell"
              aria-label={`${day}${status ? `, ${status}` : ''}${today ? ', today' : ''}`}
              key={key}
            >
              {day}
            </span>
          ))}
        </div>
        <div className={styles.legend} aria-label="Attendance status legend">
          <span><i className={styles.presentDot} />Present</span>
          <span><i className={styles.absentDot} />Absent</span>
          <span><i className={styles.leaveDot} />Leave</span>
          <span><i className={styles.todayDot} />Today</span>
        </div>
      </div>
    </section>
  );
}

function AttendanceTrend({ isCompact }) {
  return (
    <section className={`${styles.panel} ${styles.trendPanel}`} aria-label="Attendance trend chart">
      <div className={styles.chartFilters}>
        <label>
          <span className={styles.screenReaderOnly}>Attendance view</span>
          <select defaultValue="Student">
            <option>Student</option>
            <option>Class</option>
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
        <label>
          <span className={styles.screenReaderOnly}>Chart period</span>
          <select defaultValue="Jan">
            <option>Jan</option>
            <option>Feb</option>
            <option>Mar</option>
            <option>Apr</option>
            <option>May</option>
            <option>Jun</option>
            <option>Jul</option>
            <option>Aug</option>
            <option>Sep</option>
            <option>Oct</option>
            <option>Nov</option>
            <option>Dec</option>
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
      </div>
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={isCompact ? mobileAttendanceTrend : attendanceTrend}
            margin={isCompact
              ? { top: 76, right: 14, bottom: 25, left: 8 }
              : { top: 115, right: 29, bottom: 53, left: 52 }}
          >
            <defs>
              <linearGradient id="studentAttendanceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e5f588" />
                <stop offset="100%" stopColor="#fff" />
              </linearGradient>
            </defs>
            <CartesianGrid
              horizontalValues={[0, 20, 40, 60, 80, 100]}
              vertical={false}
              stroke="#d5f5e6"
            />
            <XAxis
              dataKey="day"
              type="number"
              domain={isCompact ? [-0.1, 9] : [-0.1, 15]}
              ticks={isCompact ? mobileAttendanceTrendTicks : attendanceTrendTicks}
              axisLine={false}
              tickLine={false}
              tick={({ x, y, index }) => (
                <text
                  x={isCompact ? x - index * 3 : x}
                  y={y + (isCompact ? 22 : 36)}
                  fill="#89919d"
                  fontSize={isCompact ? 11 : 12}
                  textAnchor={isCompact ? 'start' : index === 0 ? 'start' : index === 9 ? 'end' : 'middle'}
                >
                  {index + 1} Oct
                </text>
              )}
              interval={0}
            />
            <YAxis
              domain={[-8, 100]}
              ticks={[0, 20, 40, 60, 80, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#89919d', fontSize: 12, dx: isCompact ? 0 : -36 }}
              width={34}
            />
            {!isCompact && (
              <Tooltip
                formatter={(value) => [`${value}%`, 'Attendance']}
                contentStyle={{ border: '1px solid #e8eee9', borderRadius: 6, fontSize: 12 }}
              />
            )}
            <Area
              type="monotone"
              dataKey="value"
              baseValue={-8}
              stroke="#e5f588"
              strokeWidth={2}
              fill="url(#studentAttendanceFill)"
              activeDot={isCompact ? false : { r: 4, fill: '#c9df53', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

function Attendance() {
  const [isCompact, setIsCompact] = useState(() => window.innerWidth <= 1024);

  useEffect(() => {
    const updateCompactLayout = () => setIsCompact(window.innerWidth <= 1024);
    window.addEventListener('resize', updateCompactLayout);
    return () => window.removeEventListener('resize', updateCompactLayout);
  }, []);

  return (
    <StudentLayout title="Attendance" subtitle="Academic Year 2025 - 26">
      <div className={styles.page}>
        <section className={styles.summaryGrid} aria-label="Attendance summary">
          {summary.map(({ label, value }) => (
            <article className={styles.summaryCard} key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </section>

        <div className={styles.visualizationGrid}>
          <AttendanceCalendar isCompact={isCompact} />
          <AttendanceTrend isCompact={isCompact} />
        </div>

        <section className={`${styles.panel} ${styles.lessonsPanel}`} aria-labelledby="student-attendance-lessons">
          <h2 id="student-attendance-lessons">Lessons</h2>
          <div className={styles.tableScroller}>
            <table className={styles.lessonsTable}>
              <thead>
                <tr>
                  <th scope="col">Class</th>
                  <th scope="col">Teacher&apos;s Name</th>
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
                      <Link className={styles.downloadButton} to="/student/study-material">Download</Link>
                    </td>
                    <td className={lesson.payment === 'Done' ? styles.paymentDone : styles.paymentPending}>
                      {lesson.payment}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </StudentLayout>
  );
}

export default Attendance;
