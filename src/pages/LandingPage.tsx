import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Check,
  ChevronRight,
  Compass,
  Dna,
  GitBranch,
  Orbit,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { useMarg } from "../context/MargContext";
import { Brand, ReadinessRing } from "../components/ui";
import { createInitialState } from "../data/ananyaDemoSeed";
import { calculateReadiness } from "../utils/readinessMath";

export function LandingPage() {
  const { resetDemo, dispatch } = useMarg();
  const navigate = useNavigate();
  const preview = createInitialState(true);
  function launchDemo() {
    resetDemo();
    navigate("/dashboard");
  }
  function start() {
    dispatch({ type: "RESET", seeded: false });
    navigate("/onboarding");
  }
  return (
    <div className="landing">
      <div className="landing-grid-bg" />
      <header className="landing-header">
        <Brand />
        <nav aria-label="Landing navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#your-control">Built for you</a>
          <Link to="/explorer">
            Explore pathways
            <ChevronRight size={13} />
          </Link>
        </nav>
        <button className="btn btn-secondary landing-nav-cta" onClick={start}>
          Start your journey
          <ArrowRight size={14} />
        </button>
      </header>
      <main>
        <section className="landing-hero">
          <motion.div
            className="landing-copy"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="landing-kicker">
              <span className="live-dot" />A NEW WAY TO FIND YOUR WAY
              <span className="kicker-version">V.01</span>
            </div>
            <h1>
              Your future.
              <br />
              <span>In motion.</span>
            </h1>
            <p className="hero-description">
              You don’t need to have it all figured out.
              <br />
              Turn your curiosity into clarity, your skills into proof,
              <br className="desktop-br" /> and your next step into{" "}
              <strong>your own path.</strong>
            </p>
            <div className="landing-actions">
              <button
                className="btn btn-primary btn-large"
                onClick={launchDemo}
              >
                <Play size={15} fill="currentColor" />
                Launch seeded demo
                <ArrowRight size={17} />
              </button>
              <button className="btn btn-secondary btn-large" onClick={start}>
                Start onboarding
                <ArrowRight size={16} />
              </button>
            </div>
            <div className="demo-persona">
              <div className="avatar avatar-small">A</div>
              <span>Meet Ananya. Class 10. A world of possibilities.</span>
            </div>
            <div className="hero-trust">
              <span>
                <Check size={13} />
                No signup. No API key.
              </span>
              <span>
                <ShieldCheck size={13} />
                Student-first. Always.
              </span>
            </div>
          </motion.div>
          <motion.div
            className="landing-cockpit"
            initial={{ opacity: 0, y: 25, rotateX: 3 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <div className="cockpit-top">
              <div>
                <span className="window-dot" />
                <span className="window-dot" />
                <span className="window-dot" />
              </div>
              <span className="mono">ANANYA’S FLIGHT DECK</span>
              <span className="live-dot" />
            </div>
            <div className="cockpit-greeting">
              <div>
                <span className="eyebrow">YOUR JOURNEY, YOUR SIGNAL</span>
                <h3>A little clearer. Every day.</h3>
              </div>
              <Sparkles size={21} />
            </div>
            <div className="cockpit-main">
              <div className="cockpit-score">
                <ReadinessRing skills={preview.skills} size={174} />
                <span className="cockpit-evidence">
                  <Activity size={12} />
                  Live, evidence-based progress
                </span>
              </div>
              <div className="cockpit-path">
                <div className="cockpit-label">YOUR EMERGING DIRECTION</div>
                <div className="cockpit-path-icon">
                  <Orbit size={23} />
                </div>
                <h3>
                  Technology meets
                  <br />
                  human possibility.
                </h3>
                <p>Explore. Test. Adapt.</p>
                <div className="cockpit-path-chips">
                  <span>Problem-solving</span>
                  <span>Curiosity</span>
                </div>
              </div>
            </div>
            <div className="cockpit-route">
              <div className="route-node done">
                <Dna size={14} />
                <span>Discover</span>
              </div>
              <i />
              <div className="route-node current">
                <Compass size={14} />
                <span>Explore</span>
              </div>
              <i />
              <div className="route-node">
                <Target size={14} />
                <span>Build proof</span>
              </div>
              <i />
              <div className="route-node">
                <GitBranch size={14} />
                <span>Adapt</span>
              </div>
            </div>
            <div className="cockpit-agent">
              <div className="agent-spark">
                <Sparkles size={16} />
              </div>
              <div>
                <strong>Not a prediction. A direction.</strong>
                <p>Your co-pilot helps you make the next move.</p>
              </div>
              <ArrowRight size={16} />
            </div>
            <span className="cockpit-corner corner-tl" />
            <span className="cockpit-corner corner-br" />
          </motion.div>
        </section>
        <div className="landing-signal-strip">
          <span>MADE FOR YOUR NEXT CHAPTER</span>
          <div>
            <span>
              Class 10 <ArrowRight size={13} /> Stream choice
            </span>
            <span>
              Class 12 <ArrowRight size={13} /> Career direction
            </span>
            <span>
              Every step <ArrowRight size={13} /> Real evidence
            </span>
          </div>
          <span className="mono">INDIA, IN FOCUS.</span>
        </div>
        <section className="landing-how" id="how-it-works">
          <div className="landing-section-intro">
            <span className="eyebrow">FROM “WHAT IF?” TO “WHAT’S NEXT.”</span>
            <h2>
              Clarity isn’t a quiz result.
              <br />
              It’s something you build.
            </h2>
            <p>
              MARG connects what you’re curious about with what you can actually
              do. One small, meaningful step at a time.
            </p>
          </div>
          <div className="landing-process">
            {[
              {
                icon: Dna,
                n: "01",
                title: "Discover your signals",
                text: "Calibrate your interests. Try real-world challenges. See possibilities beyond a single label.",
                tone: "violet",
              },
              {
                icon: Orbit,
                n: "02",
                title: "Try a future on",
                text: "Compare Indian streams and step into a career before you commit to one.",
                tone: "blue",
              },
              {
                icon: Target,
                n: "03",
                title: "Make your progress real",
                text: "Build a portfolio through practical missions. Let evidence shape what comes next.",
                tone: "mint",
              },
            ].map((item) => (
              <div className="process-item" key={item.n}>
                <div className={`process-icon tone-${item.tone}`}>
                  <item.icon size={22} />
                </div>
                <span className="process-number mono">{item.n}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="landing-control" id="your-control">
          <div className="control-orbit">
            <ShieldCheck size={32} />
            <span className="orbit-dot dot-one" />
            <span className="orbit-dot dot-two" />
          </div>
          <div>
            <span className="eyebrow">AN AI CO-PILOT. NOT AN AUTOPILOT.</span>
            <h2>
              Your roadmap.
              <br />
              Your final say.
            </h2>
            <p>
              Every suggested change needs your approval. Every parent brief
              needs your consent. Your learning stays on this device until you
              choose to share it.
            </p>
            <div className="control-facts">
              <span>
                <Check size={14} />
                No labels that limit you
              </span>
              <span>
                <Check size={14} />
                No invisible decisions
              </span>
              <span>
                <Check size={14} />
                No unnecessary personal data
              </span>
            </div>
          </div>
          <button className="btn btn-primary" onClick={launchDemo}>
            Take a look inside
            <ArrowRight size={16} />
          </button>
        </section>
      </main>
      <footer className="landing-footer">
        <Brand small />
        <p>My Adaptive Roadmap Guide</p>
        <span>Guidance, not a guarantee. Possibility, not a prediction.</span>
        <span className="mono">BUILT AROUND YOU.</span>
      </footer>
    </div>
  );
}
