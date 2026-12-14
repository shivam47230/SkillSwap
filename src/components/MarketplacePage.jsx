import { useMemo, useState } from 'react';
import {
  Clock,
  Star,
  Calendar,
  Search,
  Sparkles,
  Trophy,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  CATEGORIES,
  LEVELS,
  filterAndSortOffers,
  getOfferStats,
  getRecommendedOffers,
  getTopMentors,
  getMemberById,
} from '../logic';
import { formatDateTime, formatRelativeHint } from '../utils/format';

export default function MarketplacePage({ state, currentMember, onBookSlot }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState('default');

  const [selectedOfferId, setSelectedOfferId] = useState(null);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [modalFeedback, setModalFeedback] = useState(null);
  const [pageFeedback, setPageFeedback] = useState(null);

  const nowMs = Date.now();

  const offers = useMemo(
    () => filterAndSortOffers(state, { search, category, level, sortBy }, nowMs),
    [state, search, category, level, sortBy, nowMs]
  );

  const recommendedOffers = useMemo(
    () => getRecommendedOffers(state, currentMember.id, nowMs),
    [state, currentMember.id, nowMs]
  );

  const topMentors = useMemo(() => getTopMentors(state).slice(0, 5), [state]);

  const activeOffer = selectedOfferId
    ? state.offers.find((o) => o.id === selectedOfferId) || null
    : null;
  const activeOfferStats = activeOffer ? getOfferStats(state, activeOffer.id, nowMs) : null;
  const activeOfferMentor = activeOffer ? getMemberById(state, activeOffer.mentorId) : null;

  const hasFilters = search.trim() !== '' || category !== 'All' || level !== 'All' || sortBy !== 'default';

  const handleClearFilters = () => {
    setSearch('');
    setCategory('All');
    setLevel('All');
    setSortBy('default');
  };

  const openSlotModal = (offer) => {
    const stats = getOfferStats(state, offer.id, Date.now());
    const firstOpen = stats?.annotatedSlots.find((s) => s.availability === 'open');
    const firstSlot = firstOpen || stats?.annotatedSlots[0] || null;
    setSelectedOfferId(offer.id);
    setSelectedSlotId(firstSlot ? firstSlot.id : null);
    setModalFeedback(null);
  };

  const closeSlotModal = () => {
    setSelectedOfferId(null);
    setSelectedSlotId(null);
    setModalFeedback(null);
  };

  const handleConfirmBooking = () => {
    if (!activeOffer || !selectedSlotId) {
      setModalFeedback({ type: 'error', text: 'Please select a slot first.' });
      return;
    }
    const result = onBookSlot({ offerId: activeOffer.id, slotId: selectedSlotId });
    if (result.ok) {
      setModalFeedback({
        type: 'success',
        text: `Booking confirmed! Booking ID: ${result.booking.id} (${activeOffer.cost} credits deducted).`,
      });
      setPageFeedback({
        type: 'success',
        text: `Booked "${activeOffer.title}" · ID ${result.booking.id}`,
      });
    } else {
      setModalFeedback({ type: 'error', text: result.error });
    }
  };

  return (
    <div data-testid="marketplace-page">
      <div className="section-header">
        <div>
          <h2 className="section-title">Skill Marketplace</h2>
          <p className="section-subtitle">
            Browse {state.offers.length} peer-led sessions. Spend time credits to book a 30 or 60-minute slot.
          </p>
        </div>
      </div>

      {pageFeedback && (
        <div
          className={`alert-box ${pageFeedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
          role="status"
          data-testid="marketplace-feedback"
        >
          <span>{pageFeedback.text}</span>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setPageFeedback(null)}
            aria-label="Dismiss notification"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search, Filters & Sort */}
      <section className="panel" aria-label="Search and filter skill offers" style={{ marginBottom: 20 }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="field-group">
            <label className="field-label" htmlFor="market-search">
              Search skill or mentor
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="market-search"
                data-testid="marketplace-search"
                className="input"
                type="search"
                placeholder="e.g. Figma, Meera, Python..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="market-category">
              Category
            </label>
            <select
              id="market-category"
              data-testid="filter-category"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="market-level">
              Level
            </label>
            <select
              id="market-level"
              data-testid="filter-level"
              className="select"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="All">All Levels</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="market-sort">
              Sort by
            </label>
            <select
              id="market-sort"
              data-testid="sort-select"
              className="select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Featured Order</option>
              <option value="cost-asc">Cost: Low to High</option>
              <option value="cost-desc">Cost: High to Low</option>
              <option value="rating-desc">Rating: High to Low</option>
              <option value="rating-asc">Rating: Low to High</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-ghost"
            data-testid="clear-filters-btn"
            onClick={handleClearFilters}
            disabled={!hasFilters}
          >
            Clear filters
          </button>
        </div>
      </section>

      {/* Offers Grid or Empty State */}
      {offers.length === 0 ? (
        <div className="empty-state" data-testid="marketplace-empty-state">
          <Search size={32} style={{ marginBottom: 10, opacity: 0.6 }} />
          <h3>No matching skill offers found</h3>
          <p className="section-subtitle" style={{ marginBottom: 16 }}>
            Try clearing your search or switching category and level filters.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleClearFilters}
            data-testid="empty-clear-filters-btn"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="offers-grid" data-testid="offers-grid">
          {offers.map((offer) => {
            const levelClass = `pill-level-${offer.level.toLowerCase()}`;
            const isOwn = offer.mentorId === currentMember.id;
            return (
              <article
                key={offer.id}
                className="offer-card"
                data-testid={`offer-card-${offer.id}`}
              >
                <div>
                  <div className="offer-card-top">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="pill pill-category">{offer.category}</span>
                      <span className={`pill ${levelClass}`}>{offer.level}</span>
                    </div>
                    <span className="pill pill-cost" data-testid={`offer-cost-${offer.id}`}>
                      {offer.cost} {offer.cost === 1 ? 'credit' : 'credits'}
                    </span>
                  </div>

                  <h3 className="offer-title">{offer.title}</h3>
                  <p className="offer-desc">{offer.description}</p>

                  <div className="mentor-row">
                    <span
                      className="avatar"
                      style={{ backgroundColor: offer.mentorAccent }}
                      aria-hidden="true"
                    >
                      {offer.mentorInitials}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                        {offer.mentorName}
                        {isOwn ? ' (You)' : ''}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        Peer Mentor
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="offer-meta-row">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={15} /> {offer.duration} min
                    </span>
                    <span
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      data-testid={`offer-rating-${offer.id}`}
                    >
                      <Star size={15} fill={offer.averageRating ? '#FFD23F' : 'none'} />
                      {offer.averageRating !== null
                        ? `${offer.averageRating} (${offer.ratingCount})`
                        : 'New'}
                    </span>
                    <span
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      data-testid={`offer-slots-${offer.id}`}
                    >
                      <Calendar size={15} />
                      {offer.isFullyBooked
                        ? '0 open slots'
                        : `${offer.openSlotsCount} open ${offer.openSlotsCount === 1 ? 'slot' : 'slots'}`}
                    </span>
                  </div>

                  <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    {offer.isFullyBooked ? (
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ width: '100%' }}
                        disabled
                        data-testid={`book-offer-btn-${offer.id}`}
                      >
                        Fully Booked
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        onClick={() => openSlotModal(offer)}
                        data-testid={`book-offer-btn-${offer.id}`}
                      >
                        Choose Slot &amp; Book
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Extras: Recommendations & Top-Mentor Leaderboard */}
      <div className="two-col" style={{ marginTop: 28 }}>
        <section className="panel" data-testid="recommendations-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Sparkles size={20} color="#1B1F8A" />
            <h3 style={{ fontSize: '1.2rem' }}>Recommended for {currentMember.name.split(' ')[0]}</h3>
          </div>
          <p className="section-subtitle" style={{ marginBottom: 14 }}>
            Picked from categories you have previously booked.
          </p>
          {recommendedOffers.length === 0 ? (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', margin: 0 }}>
              Book your first session to unlock personalized recommendations based on your interests.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {recommendedOffers.map((rec) => (
                <div key={rec.id} className="leaderboard-row">
                  <div>
                    <div style={{ fontWeight: 700 }}>{rec.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      {rec.category} · {rec.mentorName} · {rec.cost} credits
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-yellow"
                    onClick={() => openSlotModal(rec)}
                    data-testid={`reco-book-btn-${rec.id}`}
                  >
                    View Slots
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel" data-testid="leaderboard-panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Trophy size={20} color="#D97706" />
            <h3 style={{ fontSize: '1.2rem' }}>Top Mentors Leaderboard</h3>
          </div>
          <p className="section-subtitle" style={{ marginBottom: 14 }}>
            Ranked by learner ratings, completed sessions, and credits earned.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topMentors.map((mentor, idx) => (
              <div key={mentor.id} className="leaderboard-row" data-testid={`leaderboard-row-${mentor.id}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: idx === 0 ? 'var(--yellow)' : 'var(--surface)',
                      color: idx === 0 ? 'var(--yellow-ink)' : 'var(--ink)',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      border: '1px solid var(--border)',
                    }}
                  >
                    #{idx + 1}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{mentor.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                      {mentor.completedCount} completed · {mentor.creditsEarned} credits earned
                    </div>
                  </div>
                </div>
                <span className="pill pill-cost">
                  {mentor.averageRating > 0 ? `★ ${mentor.averageRating}` : 'New'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Slot Selection & Booking Modal */}
      {activeOffer && activeOfferStats && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          data-testid="booking-modal"
        >
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <span className="pill pill-category">{activeOffer.category}</span>
                <h3 id="booking-modal-title" style={{ fontSize: '1.45rem', marginTop: 8 }}>
                  {activeOffer.title}
                </h3>
                <p style={{ margin: '4px 0 0', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                  Mentor: <strong>{activeOfferMentor?.name}</strong> · {activeOffer.duration} min ·{' '}
                  <strong>{activeOffer.cost} credits</strong>
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={closeSlotModal}
                aria-label="Close booking modal"
                data-testid="close-booking-modal"
              >
                <X size={18} />
              </button>
            </div>

            {modalFeedback && (
              <div
                className={`alert-box ${modalFeedback.type === 'error' ? 'alert-error' : 'alert-success'}`}
                style={{ marginTop: 14, marginBottom: 0 }}
                role="alert"
                data-testid="booking-modal-feedback"
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {modalFeedback.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
                  {modalFeedback.text}
                </span>
              </div>
            )}

            <div className="slot-list" role="radiogroup" aria-label="Available and scheduled slots">
              {activeOfferStats.annotatedSlots.map((slot) => {
                const isSelected = selectedSlotId === slot.id;
                const badgeLabel =
                  slot.availability === 'open'
                    ? 'Open'
                    : slot.availability === 'booked'
                      ? 'Booked'
                      : slot.availability === 'completed'
                        ? 'Completed'
                        : 'Past';
                const badgeClass =
                  slot.availability === 'open'
                    ? 'status-completed'
                    : slot.availability === 'booked'
                      ? 'status-booked'
                      : 'status-cancelled';

                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`slot-option ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedSlotId(slot.id);
                      setModalFeedback(null);
                    }}
                    data-testid={`slot-option-${slot.id}`}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{formatDateTime(slot.startTime)}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                        {formatRelativeHint(slot.startTime, nowMs)} · {activeOffer.duration} min
                      </div>
                    </div>
                    <span className={`status-badge ${badgeClass}`}>{badgeLabel}</span>
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <button type="button" className="btn btn-ghost" onClick={closeSlotModal}>
                Close
              </button>
              <button
                type="button"
                className="btn btn-yellow"
                onClick={handleConfirmBooking}
                data-testid="confirm-booking-btn"
              >
                Confirm Booking ({activeOffer.cost} {activeOffer.cost === 1 ? 'credit' : 'credits'})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
