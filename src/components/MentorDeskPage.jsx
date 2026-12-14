import { useMemo, useState } from 'react';
import { Plus, Trash2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import {
  CATEGORIES,
  LEVELS,
  DURATIONS,
  getMentorBookings,
  getOfferStats,
} from '../logic';
import { formatDateTime, formatRelativeHint, toLocalDateTimeInputValue } from '../utils/format';

export default function MentorDeskPage({
  state,
  currentMember,
  onCreateOffer,
  onMarkCompleted,
}) {
  const defaultFutureSlot = toLocalDateTimeInputValue(Date.now() + 24 * 60 * 60 * 1000);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [duration, setDuration] = useState(30);
  const [cost, setCost] = useState('2');
  const [slotInputs, setSlotInputs] = useState([defaultFutureSlot]);

  const [formFeedback, setFormFeedback] = useState(null);
  const [deskFeedback, setDeskFeedback] = useState(null);

  const nowMs = Date.now();

  const myOffers = useMemo(
    () =>
      state.offers
        .filter((o) => o.mentorId === currentMember.id)
        .map((o) => ({ ...o, stats: getOfferStats(state, o.id, nowMs) })),
    [state, currentMember.id, nowMs]
  );

  const mentorBookings = useMemo(
    () => getMentorBookings(state, currentMember.id),
    [state, currentMember.id]
  );

  const handleAddSlotField = () => {
    const lastVal = slotInputs[slotInputs.length - 1];
    const baseMs = lastVal ? new Date(lastVal).getTime() : Date.now() + 24 * 60 * 60 * 1000;
    const nextMs = Number.isFinite(baseMs) ? baseMs + 2 * 60 * 60 * 1000 : Date.now() + 26 * 60 * 60 * 1000;
    setSlotInputs((prev) => [...prev, toLocalDateTimeInputValue(nextMs)]);
  };

  const handleSlotChange = (index, value) => {
    setSlotInputs((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleRemoveSlot = (index) => {
    setSlotInputs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      duration: Number(duration),
      cost: Number(cost),
      slots: slotInputs,
    });

    if (res.ok) {
      setFormFeedback({
        type: 'success',
        text: `Published "${res.offer.title}" (${res.offer.cost} credits, ${res.offer.slots.length} slot${res.offer.slots.length === 1 ? '' : 's'})!`,
      });
      setTitle('');
      setDescription('');
      setCost('2');
      setSlotInputs([toLocalDateTimeInputValue(Date.now() + 48 * 60 * 60 * 1000)]);
    } else {
      setFormFeedback({ type: 'error', text: res.error });
    }
  };

  const handleCompleteClick = (booking) => {
    const res = onMarkCompleted({ bookingId: booking.id });
    if (res.ok) {
      setDeskFeedback({
        type: 'success',
        text: `Marked ${booking.id} Completed! +${res.earned} credits added to ${currentMember.name}'s wallet.`,
      });
    } else {
      setDeskFeedback({ type: 'error', text: res.error });
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'Booked') return <span className="status-badge status-booked">Booked</span>;
    if (status === 'Completed') return <span className="status-badge status-completed">Completed</span>;
    return <span className="status-badge status-cancelled">Cancelled</span>;
  };

  return (
    <div data-testid="mentor-desk-page">
      <div className="section-header">
        <div>
          <h2 className="section-title">Mentor Desk</h2>
          <p className="section-subtitle">
            Publish new peer skill offers and complete started sessions to earn time credits.
          </p>
        </div>
      </div>

      <div className="split-grid">
        {/* Create Offer Form */}
        <section className="panel" data-testid="create-offer-section">
          <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>Create a Skill Offer</h3>

          {formFeedback && (
            <div
              className={`alert-box ${formFeedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
              role="alert"
              data-testid="create-offer-feedback"
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {formFeedback.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                {formFeedback.text}
              </span>
            </div>
          )}

          <form onSubmit={handleCreateSubmit} noValidate>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="field-group">
                <label className="field-label" htmlFor="offer-title">
                  Skill Title
                </label>
                <input
                  id="offer-title"
                  data-testid="offer-title-input"
                  className="input"
                  type="text"
                  placeholder="e.g. TypeScript Generics Deep Dive"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="offer-desc">
                  Short Description (optional)
                </label>
                <textarea
                  id="offer-desc"
                  data-testid="offer-desc-input"
                  className="textarea"
                  rows={2}
                  placeholder="What will learners build or practice in this session?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="two-col">
                <div className="field-group">
                  <label className="field-label" htmlFor="offer-category">
                    Category
                  </label>
                  <select
                    id="offer-category"
                    data-testid="offer-category-select"
                    className="select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="offer-level">
                    Level
                  </label>
                  <select
                    id="offer-level"
                    data-testid="offer-level-select"
                    className="select"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="two-col">
                <div className="field-group">
                  <label className="field-label" htmlFor="offer-duration">
                    Duration
                  </label>
                  <select
                    id="offer-duration"
                    data-testid="offer-duration-select"
                    className="select"
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                  >
                    {DURATIONS.map((d) => (
                      <option key={d} value={d}>
                        {d} minutes
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="offer-cost">
                    Credit Cost (1–5)
                  </label>
                  <input
                    id="offer-cost"
                    data-testid="offer-cost-input"
                    className="input"
                    type="number"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 8,
                  }}
                >
                  <span className="field-label">Time Slots</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={handleAddSlotField}
                    data-testid="add-slot-btn"
                  >
                    <Plus size={14} /> Add Slot
                  </button>
                </div>

                {slotInputs.length === 0 ? (
                  <p style={{ color: 'var(--coral)', fontSize: '0.86rem', margin: '4px 0' }}>
                    No slots added. Click &ldquo;Add Slot&rdquo; to schedule at least one slot.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {slotInputs.map((slotVal, index) => (
                      <div key={index} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <label className="field-label" htmlFor={`slot-input-${index}`} style={{ minWidth: 52 }}>
                          Slot {index + 1}
                        </label>
                        <input
                          id={`slot-input-${index}`}
                          data-testid={`slot-datetime-input-${index}`}
                          className="input"
                          type="datetime-local"
                          value={slotVal}
                          onChange={(e) => handleSlotChange(index, e.target.value)}
                        />
                        <button
                          type="button"
                          className="icon-btn danger-outline"
                          onClick={() => handleRemoveSlot(index)}
                          aria-label={`Remove slot ${index + 1}`}
                          data-testid={`remove-slot-btn-${index}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                data-testid="create-offer-submit"
              >
                Publish Skill Offer
              </button>
            </div>
          </form>
        </section>

        {/* Mentor's Published Offers Summary */}
        <section className="panel" data-testid="my-offers-section">
          <h3 style={{ fontSize: '1.25rem', marginBottom: 14 }}>
            My Published Offers ({myOffers.length})
          </h3>
          {myOffers.length === 0 ? (
            <p style={{ color: 'var(--ink-muted)', margin: 0 }}>
              {currentMember.name} hasn&rsquo;t published any offers yet. Create one on the left!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {myOffers.map((offer) => (
                <div
                  key={offer.id}
                  className="leaderboard-row"
                  style={{ flexDirection: 'column', alignItems: 'stretch' }}
                  data-testid={`mentor-offer-${offer.id}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                    <strong>{offer.title}</strong>
                    <span className="pill pill-cost">{offer.cost} cr</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                    {offer.category} · {offer.level} · {offer.duration}m ·{' '}
                    {offer.stats?.openSlotsCount} open slots ·{' '}
                    {offer.stats?.averageRating !== null
                      ? `★ ${offer.stats?.averageRating} (${offer.stats?.ratingCount})`
                      : 'No ratings yet'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Bookings on Own Offers */}
      <section className="panel" style={{ marginTop: 22 }} data-testid="mentor-bookings-section">
        <h3 style={{ fontSize: '1.25rem', marginBottom: 6 }}>Bookings on My Offers</h3>
        <p className="section-subtitle" style={{ marginBottom: 14 }}>
          Sorted chronologically by start time. Mark Booked sessions completed after their start time to earn credits.
        </p>

        {deskFeedback && (
          <div
            className={`alert-box ${deskFeedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
            role="alert"
            data-testid="mentor-desk-feedback"
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {deskFeedback.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
              {deskFeedback.text}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => setDeskFeedback(null)}
            >
              Dismiss
            </button>
          </div>
        )}

        {mentorBookings.length === 0 ? (
          <div className="empty-state" data-testid="mentor-bookings-empty">
            <h4 style={{ marginBottom: 6 }}>No bookings on your offers yet</h4>
            <p className="section-subtitle">
              When learners book slots on {currentMember.name}&rsquo;s offers, they will appear here.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table" data-testid="mentor-bookings-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Skill</th>
                  <th>Learner</th>
                  <th>Start Time</th>
                  <th>Credits</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {mentorBookings.map((b) => {
                  const hasStarted = b.startTime <= nowMs;
                  return (
                    <tr key={b.id} data-testid={`mentor-booking-row-${b.id}`}>
                      <td>
                        <code>{b.id}</code>
                      </td>
                      <td style={{ fontWeight: 700 }}>{b.skillTitle}</td>
                      <td>{b.learnerName}</td>
                      <td>
                        <div>{formatDateTime(b.startTime)}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={12} /> {formatRelativeHint(b.startTime, nowMs)}
                        </div>
                      </td>
                      <td style={{ fontWeight: 800 }}>+{b.cost} cr</td>
                      <td>{getStatusBadge(b.status)}</td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${
                            b.status === 'Booked' && hasStarted ? 'btn-yellow' : 'btn-ghost'
                          }`}
                          onClick={() => handleCompleteClick(b)}
                          data-testid={`mark-completed-btn-${b.id}`}
                        >
                          Mark Completed
                        </button>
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
