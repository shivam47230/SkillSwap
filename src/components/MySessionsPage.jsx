import { useMemo, useState } from 'react';
import { CalendarDays, Star, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import {
  LATE_CANCEL_WINDOW_MS,
  getMemberSessions,
  getUpcomingSessionsCalendar,
  getOfferStats,
} from '../logic';
import {
  formatDateTime,
  formatShortDate,
  formatTimeOnly,
  formatRelativeHint,
} from '../utils/format';

export default function MySessionsPage({
  state,
  currentMember,
  onCancelBooking,
  onRateBooking,
}) {
  const [feedback, setFeedback] = useState(null);
  const nowMs = Date.now();

  const sessions = useMemo(
    () => getMemberSessions(state, currentMember.id),
    [state, currentMember.id]
  );

  const upcomingCalendar = useMemo(
    () => getUpcomingSessionsCalendar(state, currentMember.id, nowMs),
    [state, currentMember.id, nowMs]
  );

  // Group calendar sessions by local calendar day label
  const groupedCalendar = useMemo(() => {
    const map = new Map();
    for (const item of upcomingCalendar) {
      const dayKey = formatShortDate(item.startTime);
      if (!map.has(dayKey)) map.set(dayKey, []);
      map.get(dayKey).push(item);
    }
    return Array.from(map.entries());
  }, [upcomingCalendar]);

  const handleCancelClick = (session) => {
    const res = onCancelBooking({ bookingId: session.id });
    if (res.ok) {
      const policyNote = res.isFullRefund
        ? `Full refund of ${res.refundAmount} credits issued (>= 2h before start).`
        : `Late cancel (< 2h before start): 50% rounded down = ${res.refundAmount} credit(s) refunded (${res.forfeitedAmount} forfeited, not paid to mentor).`;
      setFeedback({
        type: 'success',
        text: `Cancelled ${session.id}. ${policyNote} Slot reopened.`,
      });
    } else {
      setFeedback({ type: 'error', text: res.error });
    }
  };

  const handleRateClick = (session, stars) => {
    const res = onRateBooking({ bookingId: session.id, rating: stars });
    if (res.ok) {
      const updatedStats = getOfferStats(res.state, session.offerId, Date.now());
      setFeedback({
        type: 'success',
        text: `Rated "${session.skillTitle}" ${stars}/5. Updated offer average: ${updatedStats?.averageRating} (${updatedStats?.ratingCount} ratings).`,
      });
    } else {
      setFeedback({ type: 'error', text: res.error });
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Booked') return <span className="status-badge status-booked">Booked</span>;
    if (status === 'Completed') return <span className="status-badge status-completed">Completed</span>;
    return <span className="status-badge status-cancelled">Cancelled</span>;
  };

  return (
    <div data-testid="my-sessions-page">
      <div className="section-header">
        <div>
          <h2 className="section-title">My Sessions</h2>
          <p className="section-subtitle">
            Manage booked sessions, view cancellation refund policies, and rate completed learning sessions.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`alert-box ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
          role="alert"
          data-testid="sessions-feedback"
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {feedback.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            {feedback.text}
          </span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setFeedback(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Extra: Upcoming Sessions Calendar */}
      <section className="panel" style={{ marginBottom: 22 }} data-testid="upcoming-calendar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <CalendarDays size={20} color="#1B1F8A" />
          <h3 style={{ fontSize: '1.25rem' }}>Upcoming Sessions Calendar</h3>
        </div>
        <p className="section-subtitle" style={{ marginBottom: 14 }}>
          Chronological schedule for {currentMember.name} (learning &amp; teaching).
        </p>

        {groupedCalendar.length === 0 ? (
          <p style={{ color: 'var(--ink-muted)', margin: 0, fontSize: '0.92rem' }}>
            No upcoming booked sessions on your calendar yet.
          </p>
        ) : (
          <div className="calendar-grid">
            {groupedCalendar.map(([dayLabel, items]) => (
              <div key={dayLabel} className="calendar-day">
                <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: 8, color: 'var(--ultramarine)' }}>
                  {dayLabel}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 10,
                        padding: '8px 10px',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 6, alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>
                          {formatTimeOnly(item.startTime)}
                        </span>
                        <span
                          className={`pill ${item.role === 'Teaching' ? 'pill-cost' : 'pill-category'}`}
                        >
                          {item.role}
                        </span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 4 }}>
                        {item.skillTitle}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        with {item.counterpartName} · {item.duration}m
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Learner Sessions Table/List */}
      <section className="panel" data-testid="sessions-list-section">
        <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>All Learning Bookings</h3>
        {sessions.length === 0 ? (
          <div className="empty-state" data-testid="sessions-empty">
            <h4 style={{ marginBottom: 6 }}>No sessions booked yet</h4>
            <p className="section-subtitle">
              Head over to the Marketplace to spend your credits on a peer session.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table" data-testid="sessions-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Skill &amp; Mentor</th>
                  <th>Date &amp; Time</th>
                  <th>Credits</th>
                  <th>Status</th>
                  <th>Actions &amp; Rating</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => {
                  const msUntil = session.startTime - nowMs;
                  const isLateWindow = msUntil > 0 && msUntil < LATE_CANCEL_WINDOW_MS;
                  const estRefund =
                    msUntil >= LATE_CANCEL_WINDOW_MS ? session.cost : Math.floor(session.cost / 2);

                  return (
                    <tr key={session.id} data-testid={`session-row-${session.id}`}>
                      <td>
                        <code>{session.id}</code>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{session.skillTitle}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                          Mentor: {session.mentorName}
                        </div>
                      </td>
                      <td>
                        <div>{formatDateTime(session.startTime)}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={12} /> {formatRelativeHint(session.startTime, nowMs)} · {session.duration}m
                        </div>
                      </td>
                      <td style={{ fontWeight: 800 }}>
                        {session.cost} {session.cost === 1 ? 'cr' : 'crs'}
                        {session.status === 'Booked' && msUntil > 0 && (
                          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: isLateWindow ? 'var(--coral)' : 'var(--success)' }}>
                            Cancel refund: {estRefund} cr
                          </div>
                        )}
                      </td>
                      <td>{getStatusBadge(session.status)}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
                          <button
                            type="button"
                            className={`btn btn-sm ${session.status === 'Booked' ? 'btn-coral' : 'btn-ghost'}`}
                            onClick={() => handleCancelClick(session)}
                            data-testid={`cancel-session-btn-${session.id}`}
                          >
                            Cancel Session
                          </button>

                          <div className="star-row" aria-label={`Rate ${session.skillTitle}`}>
                            {[1, 2, 3, 4, 5].map((star) => {
                              const isActive = typeof session.rating === 'number' && star <= session.rating;
                              return (
                                <button
                                  key={star}
                                  type="button"
                                  className={`star-btn ${isActive ? 'active' : ''}`}
                                  onClick={() => handleRateClick(session, star)}
                                  title={`Rate ${star} out of 5`}
                                  aria-label={`Rate ${star} stars for ${session.id}`}
                                  data-testid={`rate-btn-${session.id}-${star}`}
                                >
                                  <Star size={14} fill={isActive ? 'currentColor' : 'none'} />
                                </button>
                              );
                            })}
                            {typeof session.rating === 'number' && (
                              <span style={{ fontSize: '0.78rem', fontWeight: 700, marginLeft: 4 }}>
                                {session.rating}/5
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
