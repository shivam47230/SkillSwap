import { useEffect, useState } from 'react';
import {
  Store,
  Wallet,
  CalendarCheck,
  GraduationCap,
  Moon,
  Sun,
  RotateCcw,
  FlaskConical,
  ArrowRight,
  Clock,
} from 'lucide-react';
import {
  loadState,
  saveState,
  resetDemoState,
  setSelectedMember,
  setDarkMode,
  getMemberById,
  calculateMemberBalance,
  getActiveBookingsCount,
  bookSlot,
  cancelBooking,
  rateBooking,
  createOffer,
  markBookingCompleted,
} from './logic';
import CreditDial from './components/CreditDial';
import MarketplacePage from './components/MarketplacePage';
import WalletPage from './components/WalletPage';
import MySessionsPage from './components/MySessionsPage';
import MentorDeskPage from './components/MentorDeskPage';
import HowToTestPanel from './components/HowToTestPanel';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [activeTab, setActiveTab] = useState('marketplace');
  const [showHowToTest, setShowHowToTest] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetMessage, setResetMessage] = useState(null);

  useEffect(() => {
    saveState(state);
    document.documentElement.setAttribute('data-theme', state.darkMode ? 'dark' : 'light');
  }, [state]);

  const currentMember = getMemberById(state, state.selectedMemberId);
  const currentBalance = calculateMemberBalance(state, currentMember.id);
  const activeBookingsCount = getActiveBookingsCount(state, currentMember.id);

  const handleMemberChange = (memberId) => {
    setState((prev) => setSelectedMember(prev, memberId));
  };

  const handleToggleDark = () => {
    setState((prev) => setDarkMode(prev, !prev.darkMode));
  };

  const handleConfirmReset = () => {
    const fresh = resetDemoState();
    setState(fresh);
    setConfirmResetOpen(false);
    setResetMessage('Demo data reset to fresh initial state.');
    setTimeout(() => setResetMessage(null), 3500);
  };

  // Business-rule dispatchers (all rules enforced inside logic.js)
  const handleBookSlot = ({ offerId, slotId }) => {
    const res = bookSlot(state, {
      memberId: currentMember.id,
      offerId,
      slotId,
    });
    if (res.ok) setState(res.state);
    return res;
  };

  const handleCancelBooking = ({ bookingId }) => {
    const res = cancelBooking(state, {
      memberId: currentMember.id,
      bookingId,
    });
    if (res.ok) setState(res.state);
    return res;
  };

  const handleRateBooking = ({ bookingId, rating }) => {
    const res = rateBooking(state, {
      memberId: currentMember.id,
      bookingId,
      rating,
    });
    if (res.ok) setState(res.state);
    return res;
  };

  const handleCreateOffer = (payload) => {
    const res = createOffer(state, {
      memberId: currentMember.id,
      ...payload,
    });
    if (res.ok) setState(res.state);
    return res;
  };

  const handleMarkCompleted = ({ bookingId }) => {
    const res = markBookingCompleted(state, {
      memberId: currentMember.id,
      bookingId,
    });
    if (res.ok) setState(res.state);
    return res;
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="container">
          <div className="header-inner">
            <button
              type="button"
              className="brand"
              onClick={() => setActiveTab('marketplace')}
              data-testid="brand-home-btn"
            >
              <span className="brand-mark" aria-hidden="true">
                SS
              </span>
              <span>
                <span className="brand-title">SkillSwap</span>
                <span className="brand-sub">Peer Time Bank</span>
              </span>
            </button>

            <nav className="nav-tabs" aria-label="Primary navigation">
              <button
                type="button"
                className={`nav-tab ${activeTab === 'marketplace' ? 'active' : ''}`}
                onClick={() => setActiveTab('marketplace')}
                data-testid="nav-marketplace"
              >
                <Store size={16} /> Marketplace
              </button>
              <button
                type="button"
                className={`nav-tab ${activeTab === 'wallet' ? 'active' : ''}`}
                onClick={() => setActiveTab('wallet')}
                data-testid="nav-wallet"
              >
                <Wallet size={16} /> Wallet
                <span className="nav-badge" data-testid="nav-balance-badge">
                  {currentBalance} cr
                </span>
              </button>
              <button
                type="button"
                className={`nav-tab ${activeTab === 'sessions' ? 'active' : ''}`}
                onClick={() => setActiveTab('sessions')}
                data-testid="nav-sessions"
              >
                <CalendarCheck size={16} /> My Sessions
                {activeBookingsCount > 0 && (
                  <span className="nav-badge">{activeBookingsCount}</span>
                )}
              </button>
              <button
                type="button"
                className={`nav-tab ${activeTab === 'mentor' ? 'active' : ''}`}
                onClick={() => setActiveTab('mentor')}
                data-testid="nav-mentor"
              >
                <GraduationCap size={16} /> Mentor Desk
              </button>
            </nav>

            <div className="header-controls">
              <div className="member-picker-wrap">
                <label className="member-picker-label" htmlFor="demo-member-select">
                  Member
                </label>
                <select
                  id="demo-member-select"
                  className="member-select"
                  value={currentMember.id}
                  onChange={(e) => handleMemberChange(e.target.value)}
                  data-testid="member-select"
                >
                  {state.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({calculateMemberBalance(state, m.id)} cr)
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowHowToTest((v) => !v)}
                aria-expanded={showHowToTest}
                data-testid="toggle-howto-btn"
              >
                <FlaskConical size={16} /> How to test
              </button>

              <button
                type="button"
                className="icon-btn"
                onClick={handleToggleDark}
                aria-label={state.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                data-testid="dark-mode-toggle"
              >
                {state.darkMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              <button
                type="button"
                className="icon-btn danger-outline"
                onClick={() => setConfirmResetOpen((v) => !v)}
                data-testid="reset-demo-btn"
              >
                <RotateCcw size={15} /> Reset Demo
              </button>
            </div>
          </div>
        </div>

        {/* In-page Reset Confirmation Banner (never window.confirm) */}
        {confirmResetOpen && (
          <div className="confirm-banner" role="alertdialog" aria-label="Confirm demo reset" data-testid="reset-confirm-banner">
            <div className="container">
              <div className="confirm-banner-inner">
                <span style={{ fontWeight: 700 }}>
                  Reset all offers, bookings, ratings, and ledger entries back to fresh demo seed data?
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => setConfirmResetOpen(false)}
                    data-testid="cancel-reset-btn"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-coral"
                    onClick={handleConfirmReset}
                    data-testid="confirm-reset-btn"
                  >
                    Yes, Reset Demo
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="main-content">
        <div className="container">
          {resetMessage && (
            <div className="alert-box alert-info" role="status" data-testid="reset-success-banner">
              <span>{resetMessage}</span>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setResetMessage(null)}
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Landing Hero on Marketplace */}
          {activeTab === 'marketplace' && (
            <section className="hero" aria-label="SkillSwap Time Bank Hero" data-testid="landing-hero">
              <div className="hero-corner-bar">
                <span className="hero-tag">
                  <Clock size={14} /> 10 Starting Time Credits · Zero Money
                </span>
                <span className="roll-badge hero-roll-corner" data-testid="roll-no-badge">
                  Roll No: 2601040054
                </span>
              </div>

              <div className="hero-grid">
                <div>

                  <h1 className="hero-title">
                    Trade Hours, Not Money. <span>Teach &amp; Learn</span> Peer-to-Peer.
                  </h1>
                  <p className="hero-subtitle">
                    Welcome to SkillSwap, the campus time bank. Spend 1–5 time credits to book 30 or 60-minute
                    mentoring sessions, and earn credits back by teaching what you know.
                  </p>

                  <div className="hero-actions">
                    <button
                      type="button"
                      className="btn btn-yellow"
                      onClick={() => {
                        const el = document.getElementById('market-search');
                        if (el) el.focus();
                      }}
                      data-testid="hero-explore-btn"
                    >
                      Browse Skills <ArrowRight size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost-light"
                      onClick={() => setActiveTab('mentor')}
                      data-testid="hero-offer-btn"
                    >
                      Offer a Skill
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost-light"
                      onClick={() => setShowHowToTest(true)}
                      data-testid="hero-howto-btn"
                    >
                      How to Test
                    </button>
                  </div>
                </div>

                <div className="hero-dial-card">
                  <CreditDial
                    balance={currentBalance}
                    size={184}
                    variant="hero"
                    testId="hero-credit-dial"
                  />
                  <div className="hero-member-meta">
                    <div style={{ fontWeight: 800, fontSize: '1.05rem' }} data-testid="active-member-name">
                      {currentMember.name}
                    </div>
                    <div style={{ opacity: 0.85, fontSize: '0.84rem' }}>
                      {currentMember.role} · {activeBookingsCount}/3 active bookings
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {showHowToTest && (
            <HowToTestPanel
              onClose={() => setShowHowToTest(false)}
              onSwitchMember={handleMemberChange}
              onNavigate={setActiveTab}
            />
          )}

          <div style={{ marginTop: 24 }}>
            {activeTab === 'marketplace' && (
              <MarketplacePage
                state={state}
                currentMember={currentMember}
                onBookSlot={handleBookSlot}
              />
            )}
            {activeTab === 'wallet' && (
              <WalletPage state={state} currentMember={currentMember} />
            )}
            {activeTab === 'sessions' && (
              <MySessionsPage
                state={state}
                currentMember={currentMember}
                onCancelBooking={handleCancelBooking}
                onRateBooking={handleRateBooking}
              />
            )}
            {activeTab === 'mentor' && (
              <MentorDeskPage
                state={state}
                currentMember={currentMember}
                onCreateOffer={handleCreateOffer}
                onMarkCompleted={handleMarkCompleted}
              />
            )}
          </div>
        </div>
      </main>

      <footer className="site-footer">
        <div
          className="container"
          style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}
        >
          <span>
            <strong>SkillSwap</strong> · Campus Peer Time Bank · Roll No: 2601040054
          </span>
          <span>All balances reconciled via ledger (`10 + sum(ledger)`) · Persisted in localStorage</span>
        </div>
      </footer>
    </div>
  );
}
