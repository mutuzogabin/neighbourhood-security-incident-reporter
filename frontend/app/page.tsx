import IncidentFeed from "../components/IncidentFeed";
export default function HomePage() {
  return (
    <main>
      <section className="shell hero">
        <div className="eyebrow">A safer neighbourhood starts with awareness</div>
        <h1>See something that matters?<br />Report it.</h1>
        <p>Share neighbourhood security concerns with community leaders. Reports help residents stay informed and help leaders coordinate a response. You can report anonymously.</p>
        <div className="stats">
          <div className="stat"><strong>24/7</strong><span>Community reporting</span></div>
          <div className="stat"><strong>Private</strong><span>Reporter identity protected</span></div>
          <div className="stat"><strong>Local</strong><span>Community-led follow-up</span></div>
          <div className="stat"><strong>Free</strong><span>Open to all residents</span></div>
        </div>
      </section>
      <section className="shell section">
        <div className="sectionhead">
          <div>
            <div className="eyebrow">Community updates</div>
            <h2>Recent incident reports</h2>
          </div>
        </div>
        <IncidentFeed />
      </section>
    </main>
  );
}
