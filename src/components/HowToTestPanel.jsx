import { FlaskConical, X } from 'lucide-react';

export default function HowToTestPanel({ onClose, onSwitchMember, onNavigate }) {
  const quickSwitch = (memberId, page) => {
    onSwitchMember(memberId);
    if (page) onNavigate(page);
  };

  return (
    <section
      className="howto-panel"
      aria-label="How to test SkillSwap rules"
      data-testid="how-to-test-panel"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <FlaskConical size={20} color="#1B1F8A" />
          <h3 style={{ fontSize: '1.25rem' }}>How to Test (Seed Data Guide)</h3>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="Close How to test panel"
          data-testid="close-howto-btn"
        >
          <X size={16} /> Close
        </button>
      </div>

      <p className="section-subtitle" style={{ marginTop: 6 }}>
        All demo members and relative timestamps are pre-seeded so every business rule can be tested immediately.
      </p>

      <div className="howto-grid">
        <div className="howto-item">
          <strong>1. Initial Credits &amp; Own Offer Block (Aarav · 10 credits)</strong>
          <p style={{ margin: '6px 0 8px' }}>
            Aarav starts with 10 credits and zero ledger history. Try booking{' '}
            <em>CSS Grid &amp; Responsive Layouts</em> to see{' '}
            <code>You cannot book your own offer</code>.
          </p>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => quickSwitch('aarav', 'marketplace')}
            data-testid="howto-switch-aarav"
          >
            Switch to Aarav
          </button>
        </div>

        <div className="howto-item">
          <strong>2. Insufficient Credits &amp; Fully Booked (Diya · 4 credits)</strong>
          <p style={{ margin: '6px 0 8px' }}>
            Diya has 4 credits. Try booking the 5-credit <em>System Design &amp; Scaling 101</em> to see{' '}
            <code>Not enough credits</code>. Check <em>Linear Algebra for ML</em> for{' '}
            <code>Fully Booked</code>.
          </p>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => quickSwitch('diya', 'marketplace')}
            data-testid="howto-switch-diya"
          >
            Switch to Diya
          </button>
        </div>

        <div className="howto-item">
          <strong>3. 3-Booking Limit (Kabir · 3 active bookings, 5 credits left)</strong>
          <p style={{ margin: '6px 0 8px' }}>
            Kabir has 3 Booked sessions and 5 credits. Try booking any open offer to trigger{' '}
            <code>Booking limit reached: 3 active bookings</code>.
          </p>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => quickSwitch('kabir', 'marketplace')}
            data-testid="howto-switch-kabir"
          >
            Switch to Kabir
          </button>
        </div>

        <div className="howto-item">
          <strong>4. Overlap, Back-to-Back, Booked &amp; Past Slots (Aarav)</strong>
          <p style={{ margin: '6px 0 8px' }}>
            Book <em>Portfolio &amp; Resume Critique</em> (+20h), then try the same +20h slot on{' '}
            <em>SQL Query Optimization</em> (blocked overlap) vs its +20h30m slot (back-to-back allowed!).
            Select Booked slot on <em>Conversational Spanish Basics</em> or Past slot on{' '}
            <em>UI Prototyping in Figma</em>.
          </p>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => quickSwitch('aarav', 'marketplace')}
          >
            Test on Marketplace
          </button>
        </div>

        <div className="howto-item">
          <strong>5. Early vs Late Cancel Refund (3-credit slots)</strong>
          <p style={{ margin: '6px 0 8px' }}>
            As Aarav, book <em>Python Data Cleaning with Pandas</em> (+90m, 3 cr) and{' '}
            <em>UI Prototyping in Figma</em> (+5.5h, 3 cr). Cancel in My Sessions: +5.5h refunds 3 cr;
            +90m (&lt;2h) refunds 50% rounded down = 1 cr (mentor receives 0 of the 2 forfeited credits).
          </p>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => quickSwitch('aarav', 'sessions')}
          >
            Go to My Sessions
          </button>
        </div>

        <div className="howto-item">
          <strong>6. Complete Started Session &amp; Rate Completed (Meera &amp; Rohan)</strong>
          <p style={{ margin: '6px 0 8px' }}>
            Switch to <strong>Meera</strong> → Mentor Desk to mark Rohan&rsquo;s started session{' '}
            <code>BK-1001</code> Completed (+3 cr) or test future/cancelled blocks. Switch to{' '}
            <strong>Rohan</strong> → My Sessions to rate completed session <code>BK-1002</code> (1–5).
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => quickSwitch('meera', 'mentor')}
              data-testid="howto-switch-meera"
            >
              Switch to Meera
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => quickSwitch('rohan', 'sessions')}
              data-testid="howto-switch-rohan"
            >
              Switch to Rohan
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
