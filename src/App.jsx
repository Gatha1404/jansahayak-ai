import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Bot, Camera, Check, CheckCircle2, CircleDot,
  Clock3, FileText, Filter, Gauge, ImagePlus, LocateFixed, MapPin, Menu,
  MessageSquareText, Plus, Search, Send, ShieldCheck, Sparkles, Star, UploadCloud,
  Waves, X, Zap,
} from "lucide-react";

const STORAGE_KEY = "jansahayak-reports-v1";
const ROLE_STORAGE_KEY = "jansahayak-demo-role-v1";
const MOCK_LOCATION = { lat: 19.076, lng: 72.8777, label: "Andheri East, Mumbai" };
const publicImage = (name) => `${import.meta.env.BASE_URL}images/${name}`;
const SEED_REPORTS = [
  { id: "JSA-2026-104", category: "Roads & Potholes", issue: "Deep pothole near the bus stop, difficult for two-wheelers to cross.", ward: "Ward 72 · Andheri East", location: "Andheri East, Mumbai", lat: 19.1197, lng: 72.8468, department: "Municipal PWD", severity: "High", status: "In Progress", date: "Today, 9:42 AM", citizen: "Aarav M.", icon: "road", updates: 3 },
  { id: "JSA-2026-103", category: "Waste Management", issue: "Garbage has not been collected from the corner for several days.", ward: "Ward 14 · Shivajinagar", location: "Shivajinagar, Pune", lat: 18.5308, lng: 73.8475, department: "Solid Waste Dept.", severity: "Medium", status: "Pending", date: "Today, 8:16 AM", citizen: "Priya K.", icon: "waste", updates: 1 },
  { id: "JSA-2026-102", category: "Street Lighting", issue: "Streetlight is not working on the lane outside the community park.", ward: "Ward 31 · Indiranagar", location: "Indiranagar, Bengaluru", lat: 12.9719, lng: 77.6412, department: "Electrical Dept.", severity: "Medium", status: "Resolved", date: "Yesterday, 6:20 PM", citizen: "Kabir S.", icon: "light", updates: 4, rating: 5 },
  { id: "JSA-2026-101", category: "Water & Drainage", issue: "Water is leaking continuously from a damaged roadside pipe.", ward: "Ward 8 · Adyar", location: "Adyar, Chennai", lat: 13.0067, lng: 80.257, department: "Water Works", severity: "High", status: "In Progress", date: "Yesterday, 2:05 PM", citizen: "Meera R.", icon: "water", updates: 2 },
  { id: "JSA-2026-100", category: "Roads & Potholes", issue: "Uneven road surface after recent utility work.", ward: "Ward 55 · Kothrud", location: "Kothrud, Pune", lat: 18.5074, lng: 73.8077, department: "Municipal PWD", severity: "Low", status: "Resolved", date: "18 Nov, 11:30 AM", citizen: "Dev P.", icon: "road", updates: 5, rating: 4 },
  { id: "JSA-2026-099", category: "Waste Management", issue: "Overflowing public bin attracting stray animals.", ward: "Ward 62 · Banjara Hills", location: "Banjara Hills, Hyderabad", lat: 17.4156, lng: 78.4347, department: "Solid Waste Dept.", severity: "High", status: "Pending", date: "17 Nov, 4:48 PM", citizen: "Sana F.", icon: "waste", updates: 1 },
];

const issueTypes = [
  { category: "Roads & Potholes", department: "Municipal PWD", icon: "road", terms: ["road", "pothole", "pavement", "street", "footpath", "crater"] },
  { category: "Waste Management", department: "Solid Waste Dept.", icon: "waste", terms: ["garbage", "waste", "dump", "rubbish", "bin", "litter"] },
  { category: "Street Lighting", department: "Electrical Dept.", icon: "light", terms: ["light", "lamp", "dark", "electric", "streetlight"] },
  { category: "Water & Drainage", department: "Water Works", icon: "water", terms: ["water", "leak", "pipe", "drain", "sewage", "flood"] },
];

function readRole() {
  try {
    return localStorage.getItem(ROLE_STORAGE_KEY) === "developer" ? "developer" : "citizen";
  } catch (error) {
    console.warn("Could not read the JanSahayak demo role.", error);
    return "citizen";
  }
}

function readReports() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.warn("Could not read saved JanSahayak reports.", error);
  }
  return SEED_REPORTS;
}

function IconFor({ kind, size = 18 }) {
  if (kind === "waste") return <Sparkles size={size} />;
  if (kind === "light") return <Zap size={size} />;
  if (kind === "water") return <Waves size={size} />;
  return <ArrowUpRight size={size} />;
}

function getTrackerImage(report) {
  if (report.photo) return report.photo;
  if (report.icon === "road") return publicImage("road-pothole.svg");
  if (report.icon === "light") return publicImage("streetlight.svg");
  return "";
}

function getResolutionImage(report, stage) {
  if (stage === "before" && report.photo) {
    return { src: report.photo, alt: "Citizen-submitted photo before repair" };
  }
  if (report.icon === "road") {
    return stage === "before"
      ? { src: publicImage("road-pothole.svg"), alt: "Pothole before road repair" }
      : { src: publicImage("road-repaired.svg"), alt: "Road after pothole repair" };
  }
  if (report.icon === "light") {
    return stage === "before"
      ? { src: publicImage("streetlight-broken.svg"), alt: "Streetlight before repair, switched off" }
      : { src: publicImage("streetlight.svg"), alt: "Streetlight after repair, switched on" };
  }
  return null;
}

function statusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}

function StatusPill({ status }) {
  return <span className={`status-pill status-${statusClass(status)}`}><span />{status}</span>;
}

function ProofImage({ report, stage, fallbackClass }) {
  const image = getResolutionImage(report, stage);
  return (
    <div className={`proof-scene ${image ? "proof-image-scene" : fallbackClass}`}>
      {image ? <img src={image.src} alt={image.alt} /> : <span className="scene-object" />}
    </div>
  );
}

function App() {
  const [reports, setReports] = useState(readReports);
  const [role, setRole] = useState(readRole);
  const [page, setPage] = useState(() => role === "developer" ? "admin" : "home");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All reports");
  const [selectedId, setSelectedId] = useState(SEED_REPORTS[0].id);
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState(null);
  const [photo, setPhoto] = useState("");
  const [scanOpen, setScanOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [ratingFor, setRatingFor] = useState("");
  const [rating, setRating] = useState(0);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantInput, setAssistantInput] = useState("");
  const [assistantMessages, setAssistantMessages] = useState([
    { role: "assistant", content: "Hi! I’m your JanSahayak civic helper. Ask about reporting, issue routing, or tracking a ticket." },
  ]);
  const fileInput = useRef(null);
  const reportRef = useRef(null);
  const assistantEndRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    } catch (error) {
      console.warn("Could not save JanSahayak reports.", error);
      setNotice("Your report could not be saved in this browser.");
    }
  }, [reports]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (assistantOpen) assistantEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [assistantOpen, assistantMessages]);

  const visibleReports = reports;
  const selectedReport = visibleReports.find((report) => report.id === selectedId) || visibleReports[0] || null;
  const filteredReports = useMemo(() => visibleReports.filter((report) => {
    const matchesText = `${report.id} ${report.category} ${report.issue} ${report.location}`.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = filter === "All reports" || report.status === filter;
    return matchesText && matchesStatus;
  }), [visibleReports, query, filter]);

  const scrollToReport = () => {
    if (role !== "citizen") {
      setNotice("Switch to Citizen view to submit a report.");
      return;
    }
    setPage("home");
    setMobileMenu(false);
    window.setTimeout(() => reportRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 40);
  };

  const useLocation = () => {
    setNotice("");
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setLocation(MOCK_LOCATION);
        setNotice("Location unavailable — using a demo location in Mumbai.");
        resolve(MOCK_LOCATION);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          const currentLocation = { lat: coords.latitude, lng: coords.longitude, label: "Current location" };
          setLocation(currentLocation);
          resolve(currentLocation);
        },
        () => {
          setLocation(MOCK_LOCATION);
          setNotice("Location permission unavailable — using a demo location in Mumbai.");
          resolve(MOCK_LOCATION);
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
      );
    });
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setNotice("Please choose an image file.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setNotice("That image is larger than 8 MB. Choose a smaller file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.onerror = () => setNotice("We couldn't preview that photo. Please try another.");
    reader.readAsDataURL(file);
  };

  const classifyIssue = (source = description) => {
    const text = source.toLowerCase();
    const type = issueTypes.find((candidate) => candidate.terms.some((term) => text.includes(term))) || issueTypes[0];
    const severity = /(danger|accident|flood|overflow|deep|urgent|injur|exposed|continuous)/i.test(text) ? "High"
      : /(small|minor|slight|little|once)/i.test(text) ? "Low" : "Medium";
    return { ...type, severity };
  };

  const beginAnalysis = (event) => {
    event.preventDefault();
    if (role !== "citizen") {
      setNotice("Switch to Citizen view to submit a report.");
      return;
    }
    if (!description.trim()) {
      setNotice("Add a short description so the AI can route your report.");
      return;
    }
    if (!location) {
      setNotice("Add your location before submitting the report.");
      return;
    }
    const type = classifyIssue();
    const nextNumber = Math.max(104, ...reports.map((report) => Number(report.id.split("-").pop()) || 0)) + 1;
    const ticketId = `JSA-2026-${nextNumber}`;
    setAnalysis({
      id: ticketId,
      category: type.category,
      department: type.department,
      severity: type.severity,
      icon: type.icon,
      issue: description.trim(),
      location: location.label,
      lat: location.lat,
      lng: location.lng,
      ward: "Ward 72 · Mumbai",
      date: "Just now",
      citizen: "You",
      status: "Pending",
      updates: 1,
      photo,
    });
    setScanOpen(true);
    setScanning(true);
    window.setTimeout(() => setScanning(false), 1500);
  };

  const publishReport = () => {
    if (!analysis) return;
    if (role !== "citizen") {
      setNotice("Switch to Citizen view to submit a report.");
      return;
    }
    setReports((current) => [analysis, ...current]);
    setSelectedId(analysis.id);
    setScanOpen(false);
    setAnalysis(null);
    setDescription("");
    setPhoto("");
    setLocation(null);
    setPage("tracker");
    setNotice(`Report submitted. Your ticket is ${analysis.id}.`);
  };

  const updateStatus = (id, status) => {
    if (role !== "developer") {
      setNotice("Only the Developer demo view can update report status.");
      return;
    }
    setReports((current) => current.map((report) => report.id === id
      ? { ...report, status, updates: report.updates + 1, ...(status === "Resolved" ? { resolvedAt: "Just now" } : {}) }
      : report));
    setNotice(`${id} is now marked ${status.toLowerCase()}.`);
  };

  const submitRating = (id) => {
    if (role !== "citizen") {
      setNotice("Switch to Citizen view to rate a resolved report.");
      return;
    }
    if (!rating) return;
    setReports((current) => current.map((report) => report.id === id ? { ...report, rating } : report));
    setRatingFor("");
    setRating(0);
    setNotice("Thanks for helping us improve local services.");
  };

  const nav = (destination) => {
    const permittedDestination = role === "developer"
      ? destination === "home" ? "admin" : destination
      : destination === "admin" ? "home" : destination;
    if (permittedDestination !== destination) setNotice("Switch to Developer view to open the municipal dashboard.");
    setPage(permittedDestination);
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const switchRole = () => {
    const nextRole = role === "citizen" ? "developer" : "citizen";
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, nextRole);
    } catch (error) {
      console.warn("Could not save the JanSahayak demo role.", error);
      setNotice("The selected view will not persist after refresh in this browser.");
    }
    setRole(nextRole);
    setPage(nextRole === "developer" ? "admin" : "home");
    setQuery("");
    setFilter("All reports");
    setMobileMenu(false);
    setAssistantOpen(false);
    setScanOpen(false);
    setAnalysis(null);
    setRatingFor("");
    setRating(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openReport = (id) => {
    setSelectedId(id);
    setQuery("");
    setPage("tracker");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const sendAssistantMessage = async (message = assistantInput) => {
    const text = message.trim();
    if (!text) return;
    setAssistantInput("");
    setAssistantMessages((current) => [...current, { role: "user", content: text }]);
    const normalized = text.toLowerCase();

    if (/(location|gps|near me|where am i|address)/i.test(normalized)) {
      if (role !== "citizen") {
        setAssistantMessages((current) => [...current, { role: "assistant", content: "Location is collected when a citizen submits a report. Switch to Citizen view to use GPS." }]);
        return;
      }
      setAssistantMessages((current) => [...current, { role: "assistant", content: "I’ll request your browser location and add it to the report form." }]);
      const currentLocation = await useLocation();
      const isDemoLocation = currentLocation.label !== "Current location";
      setAssistantMessages((current) => [...current, {
        role: "assistant",
        content: isDemoLocation
          ? `I added the Mumbai demo location (${currentLocation.lat.toFixed(5)}, ${currentLocation.lng.toFixed(5)}). You can change it in the report form.`
          : `Location added (${currentLocation.lat.toFixed(5)}, ${currentLocation.lng.toFixed(5)}). It will be used to route your report.`,
      }]);
      return;
    }

    if (/what can i report|what issues|issue types|reportable/i.test(normalized)) {
      setAssistantMessages((current) => [...current, { role: "assistant", content: "You can report roads and potholes, waste or garbage, streetlights, and water or drainage issues. Add a description and location, then AI suggests the right civic department." }]);
      return;
    }

    if (/start a report|report an issue|make a complaint/i.test(normalized)) {
      if (role !== "citizen") {
        setAssistantMessages((current) => [...current, { role: "assistant", content: "Report submissions are available in Citizen view. Switch views to open the report form." }]);
        return;
      }
      setAssistantMessages((current) => [...current, { role: "assistant", content: "Opening the report form. Add a short description, a photo if you have one, and your location." }]);
      setAssistantOpen(false);
      scrollToReport();
      return;
    }

    if (/track|ticket|status/i.test(normalized)) {
      const ticketId = normalized.match(/jsa-\d{4}-\d+/i)?.[0];
      const report = ticketId ? visibleReports.find((item) => item.id.toLowerCase() === ticketId.toLowerCase()) : null;
      if (role === "developer" && report) {
        setSelectedId(report.id);
        setAssistantMessages((current) => [...current, { role: "assistant", content: `${report.id} is currently ${report.status.toLowerCase()}. I opened it in the public tracker.` }]);
      } else if (role === "citizen" && report) {
        setSelectedId(report.id);
        setAssistantMessages((current) => [...current, { role: "assistant", content: `${report.id} is currently ${report.status.toLowerCase()}. I opened it in your tracker.` }]);
      } else {
        setAssistantMessages((current) => [...current, { role: "assistant", content: role === "citizen"
          ? "I couldn’t find that ticket in your reports. Check the ID or use the Citizen view to submit a report."
          : "I opened the municipal tracker. Search there with the JSA ticket ID to see the latest status." }]);
      }
      nav("tracker");
      return;
    }

    if (/photo|picture|camera/i.test(normalized)) {
      setAssistantMessages((current) => [...current, { role: "assistant", content: "A clear photo helps the civic crew understand the issue. In the report form, choose “Tap to upload a photo”; JPG, PNG, or HEIC images up to 8 MB are supported." }]);
      return;
    }

    const issueType = issueTypes.find((type) => type.terms.some((term) => normalized.includes(term)));
    if (issueType) {
      const result = classifyIssue(text);
      setAssistantMessages((current) => [...current, { role: "assistant", content: `This sounds like ${result.category}. I’d route it to ${result.department} with ${result.severity.toLowerCase()} priority. Add your location in the report form so the right ward team can find it.` }]);
      return;
    }

    setAssistantMessages((current) => [...current, { role: "assistant", content: "I can help with issue categories, photos, GPS location, or ticket tracking. Try describing the problem or ask “What can I report?”" }]);
  };

  const stats = {
    total: reports.length,
    high: reports.filter((report) => report.severity === "High" && report.status !== "Resolved").length,
    resolved: reports.filter((report) => report.status === "Resolved").length,
    active: reports.filter((report) => report.status !== "Resolved").length,
  };
  const resolutionRate = reports.length ? Math.round((stats.resolved / reports.length) * 100) : 0;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button className="brand" onClick={() => nav("home")} aria-label="JanSahayak home">
            <span className="brand-mark"><ShieldCheck size={21} strokeWidth={2.2} /></span>
            <span className="brand-copy"><strong>JanSahayak<span>AI</span></strong><small>PUBLIC SERVICE, TOGETHER</small></span>
          </button>
          <nav className={`main-nav ${mobileMenu ? "nav-open" : ""}`} aria-label={`${role === "citizen" ? "Citizen" : "Developer"} navigation`}>
            {role === "citizen" ? (
              <>
                <button className={page === "home" ? "nav-active" : ""} onClick={() => nav("home")}>Home</button>
                <button className={page === "tracker" ? "nav-active" : ""} onClick={() => nav("tracker")}>Public tracker</button>
                <button className="role-switch" onClick={switchRole} aria-label="Switch to Developer demo view" title="Demo role switch — not secure authentication"><ShieldCheck size={14} /> Developer demo</button>
              </>
            ) : (
              <>
                <button className={page === "admin" ? "nav-active" : ""} onClick={() => nav("admin")}>Dashboard</button>
                <button className={page === "tracker" ? "nav-active" : ""} onClick={() => nav("tracker")}>All reports</button>
                <button className="role-switch" onClick={switchRole} aria-label="Switch to Citizen view"><MapPin size={14} /> Citizen view</button>
              </>
            )}
          </nav>
          {role === "citizen" && <button className="topbar-cta" onClick={scrollToReport}><Plus size={16} /> Report an issue</button>}
          <button className="menu-toggle" onClick={() => setMobileMenu((open) => !open)} aria-label="Toggle menu">
            {mobileMenu ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      <main>
        {page === "home" && role === "citizen" && (
          <>
            <section className="hero">
              <div className="hero-inner">
                <div className="hero-content">
                  <div className="eyebrow"><span className="live-dot" /> A smarter way to build better neighbourhoods</div>
                  <h1>Your city.<br /><span>Your voice.</span><br />Real change.</h1>
                  <p className="hero-lede">Spot a civic issue? Share it in seconds. Our AI gets it to the right team, and keeps you in the loop until it’s fixed.</p>
                  <div className="hero-actions">
                    <button className="button button-primary" onClick={scrollToReport}>Report an issue <ArrowRight size={17} /></button>
                    <button className="button button-quiet" onClick={() => nav("tracker")}><Search size={16} /> Track a report</button>
                  </div>
                  <div className="hero-trust"><div className="avatar-stack"><span>AM</span><span>PK</span><span>SR</span><span>+2k</span></div><p><strong>2,400+ citizens</strong> making their streets better</p></div>
                </div>
                <div className="hero-visual">
                  <div className="city-card">
                    <div className="city-topline"><div><span className="small-label">COMMUNITY PULSE</span><strong>Mumbai, Maharashtra</strong></div><span className="live-tag"><span /> LIVE</span></div>
                    <div className="map-illustration">
                      <div className="map-block map-block-a" /><div className="map-block map-block-b" /><div className="map-block map-block-c" /><div className="map-block map-block-d" />
                      <div className="road road-horizontal" /><div className="road road-vertical" /><div className="road road-diagonal" />
                      <div className="map-park"><span>AZAD MAIDAN</span></div>
                      <span className="map-label label-one">FORT</span><span className="map-label label-two">CHURCHGATE</span><span className="map-label label-three">MARINE DR</span>
                      <span className="issue-marker marker-one"><IconFor kind="road" size={14} /></span><span className="issue-marker marker-two"><IconFor kind="waste" size={14} /></span><span className="issue-marker marker-three"><IconFor kind="water" size={14} /></span>
                      <span className="you-marker"><span /></span>
                    </div>
                    <div className="city-foot"><div className="pulse-stat"><span className="pulse-icon pulse-orange"><CircleDot size={16} /></span><span><strong>{stats.active} active</strong><small>reports being handled</small></span></div><div className="pulse-stat"><span className="pulse-icon pulse-green"><CheckCircle2 size={16} /></span><span><strong>{stats.resolved} resolved</strong><small>neighbourhood wins</small></span></div></div>
                  </div>
                  <div className="floating-route"><span className="route-spark"><Sparkles size={16} /></span><div><strong>AI routed in 2 sec</strong><small>Municipal PWD · Ward 72</small></div><CheckCircle2 size={18} className="route-check" /></div>
                  <span className="hero-orbit orbit-one" /><span className="hero-orbit orbit-two" />
                </div>
              </div>
              <div className="hero-bottom"><span>BUILT FOR CITIZENS, POWERED BY COMMUNITY</span><span><ShieldCheck size={14} /> Transparent by design</span><span><Zap size={14} /> AI-assisted routing</span><span><MapPin size={14} /> Ward-level action</span></div>
            </section>

            <section className="how-section section-wrap">
              <div className="section-heading">
                <div><span className="kicker">SMALL ACTION. VISIBLE IMPACT.</span><h2>From street-level to solved.</h2></div>
                <p>No confusing forms or unanswered complaints. Just a clear path from reporting an issue to seeing it resolved.</p>
              </div>
              <div className="steps-grid">
                <article className="step-card">
                  <div className="step-top"><span className="step-number">01</span><span className="step-icon"><Camera size={19} /></span></div>
                  <h3>Snap what you see</h3>
                  <p>Share a photo, add a few details and pin the location. It takes less than a minute.</p>
                  <div className="step-preview capture-preview"><img src={publicImage("road-pothole.svg")} alt="Example photo of a pothole on a city road" /><span className="capture-chip"><Camera size={12} /> Photo added</span><span className="capture-location"><MapPin size={11} /> Location pinned</span></div>
                  <span className="step-link">YOU’RE THE EYES ON THE GROUND</span>
                </article>
                <article className="step-card">
                  <div className="step-top"><span className="step-number">02</span><span className="step-icon"><Sparkles size={19} /></span></div>
                  <h3>AI finds the right team</h3>
                  <p>Smart categorisation sends your report to the right department, with a clear priority.</p>
                  <div className="step-preview routing-preview">
                    <span className="routing-label"><Sparkles size={11} /> JANSAHAYAK AI ANALYSIS</span>
                    <div className="routing-match"><span className="routing-category"><span className="routing-category-icon"><ArrowUpRight size={14} /></span><span><small>ISSUE DETECTED</small><strong>Roads & Potholes</strong></span></span><ArrowRight size={15} className="routing-arrow" /><span className="routing-confidence">98%<small>MATCH</small></span></div>
                    <div className="routing-department"><ShieldCheck size={13} /><strong>Municipal PWD</strong><span>Ward 72 · Mumbai</span></div>
                  </div>
                  <span className="step-link">NO MORE LOST COMPLAINTS</span>
                </article>
                <article className="step-card">
                  <div className="step-top"><span className="step-number">03</span><span className="step-icon"><CheckCircle2 size={19} /></span></div>
                  <h3>Track it to resolution</h3>
                  <p>Follow every status change, see resolution proof and let your civic team know how they did.</p>
                  <div className="step-preview tracking-preview">
                    <div className="tracking-proof-pair"><span className="tracking-proof"><img src={publicImage("road-pothole.svg")} alt="Road before repair" /><small>BEFORE</small></span><ArrowRight size={14} className="tracking-arrow" /><span className="tracking-proof"><img src={publicImage("road-repaired.svg")} alt="Road after repair" /><small>AFTER</small></span></div>
                    <div className="tracking-status"><CheckCircle2 size={13} /><span><strong>Issue resolved</strong><small>Verified by civic team</small></span><BadgeCheck size={14} className="tracking-verified" /></div>
                  </div>
                  <span className="step-link">CLOSED LOOP. REAL ACCOUNTABILITY.</span>
                </article>
              </div>
            </section>

            <section className="report-section" ref={reportRef} id="report">
              <div className="report-wrap">
                <div className="report-intro">
                  <span className="kicker kicker-light">YOUR NEIGHBOURHOOD NEEDS YOU</span>
                  <h2>See something?<br /><span>Say something.</span></h2>
                  <p>Every report helps your municipal team understand what needs attention. Add a photo if you can — it helps the crew arrive prepared.</p>
                  <div className="report-note"><ShieldCheck size={18} /><span><strong>Local demo data.</strong><br />Reports stay in this browser. Avoid entering sensitive personal information.</span></div>
                  <div className="report-side-stat"><span className="stat-big">{stats.total.toLocaleString("en-IN")}</span><span>reports from citizens<br />and counting</span></div>
                </div>
                <form className="report-form" onSubmit={beginAnalysis}>
                  <div className="form-heading"><div><span className="form-step">NEW REPORT <span>·</span> 1 MIN</span><h3>Tell us what’s going on</h3></div><span className="secure-label"><ShieldCheck size={14} /> Local demo</span></div>
                  <label className="field-label">Add a photo <span>OPTIONAL · MAX 8 MB</span></label>
                  {photo ? (
                    <div className="upload-preview" style={{ backgroundImage: `url(${photo})` }}>
                      <button type="button" className="remove-photo" onClick={() => setPhoto("")} aria-label="Remove photo"><X size={16} /></button>
                      <span><Check size={14} /> Photo ready</span>
                    </div>
                  ) : (
                    <button type="button" className="upload-box" onClick={() => fileInput.current?.click()}>
                      <span className="upload-icon"><ImagePlus size={20} /></span><span><strong>Tap to upload a photo</strong><small>JPG, PNG or HEIC · A clear photo helps us act faster</small></span><UploadCloud className="upload-cloud" size={18} />
                    </button>
                  )}
                  <input ref={fileInput} className="visually-hidden" type="file" accept="image/*" onChange={handlePhoto} />
                  <label className="field-label" htmlFor="description">Describe the issue <span>REQUIRED</span></label>
                  <textarea id="description" className="description-input" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. A deep pothole on the road near the bus stop..." maxLength={500} required />
                  <div className="input-footer"><span>Be specific about what you noticed.</span><span>{description.length}/500</span></div>
                  <label className="field-label location-label">Where is it? <span>REQUIRED</span></label>
                  <div className={`location-box ${location ? "location-set" : ""}`}>
                    <span className="location-symbol"><MapPin size={18} /></span>
                    <span className="location-copy"><strong>{location ? location.label : "Pin your current location"}</strong><small>{location ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : "GPS is only used to route your report"}</small></span>
                    <button type="button" className="location-button" onClick={useLocation}><LocateFixed size={15} /> {location ? "Update" : "Use my location"}</button>
                  </div>
                  <button className="button button-submit" type="submit"><Sparkles size={17} /> Submit & analyse with AI <ArrowRight size={17} /></button>
                  <p className="form-disclaimer"><ShieldCheck size={13} /> Demo only — anyone using this browser can switch views.</p>
                </form>
              </div>
            </section>
          </>
        )}

        {page === "tracker" && (
          <section className="page-section tracker-page">
            <div className="page-title-row">
              <div><span className="kicker">{role === "developer" ? "MUNICIPAL REPORTS" : "PUBLIC CITIZEN TRACKER"}</span><h1>{role === "developer" ? <>All reports, <span>across wards.</span></> : <>Reports, <span>in the open.</span></>}</h1><p>{role === "developer" ? "Review every submitted civic issue and its current status." : "Search public tickets by ID, issue, or location and follow their progress."}</p></div>
              {role === "citizen" && <button className="button button-primary" onClick={scrollToReport}><Plus size={16} /> New report</button>}
            </div>
            <div className="tracker-layout">
              <div className="tracker-list-panel">
                <div className="tracker-search"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={role === "developer" ? "Search all ticket IDs or issues..." : "Search your ticket IDs or issues..."} aria-label="Search reports" /><span>{filteredReports.length} reports</span></div>
                <div className="filter-tabs" role="tablist">
                  {["All reports", "Pending", "In Progress", "Resolved"].map((item) => <button key={item} role="tab" aria-selected={filter === item} className={filter === item ? "filter-active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
                </div>
                <div className="ticket-list">
                  {filteredReports.map((report) => (
                    <button className={`ticket-list-item ${selectedReport?.id === report.id ? "ticket-selected" : ""}`} key={report.id} onClick={() => setSelectedId(report.id)}>
                      {getTrackerImage(report)
                        ? <img className="ticket-photo-thumb" src={getTrackerImage(report)} alt={`${report.category} issue`} />
                        : <span className={`issue-icon issue-${report.icon}`}><IconFor kind={report.icon} /></span>}
                      <span className="ticket-list-copy"><strong>{report.category}</strong><small>{report.id} · {report.location}</small></span><span className="ticket-list-right"><StatusPill status={report.status} /><small>{report.date}</small></span>
                    </button>
                  ))}
                  {!filteredReports.length && <div className="empty-state"><Search size={21} /><strong>{visibleReports.length ? "No reports found" : "No reports yet"}</strong><span>{visibleReports.length ? "Try a different ticket ID or filter." : "Submit an issue and its ticket will appear here."}</span>{role === "citizen" && !visibleReports.length && <button className="empty-report-button" onClick={scrollToReport}>Report an issue <ArrowRight size={13} /></button>}</div>}
                </div>
              </div>
              <div className="ticket-detail-panel">
                {selectedReport ? (
                  <>
                    <div className="detail-topline"><div><span className="detail-ticket">TICKET · {selectedReport.id}</span><span className="detail-date"><Clock3 size={13} /> {selectedReport.date}</span></div><StatusPill status={selectedReport.status} /></div>
                    <div className="detail-issue-title"><span className={`issue-icon issue-${selectedReport.icon}`}><IconFor kind={selectedReport.icon} size={20} /></span><div><h2>{selectedReport.category}</h2><span className={`severity severity-${selectedReport.severity.toLowerCase()}`}><span /> {selectedReport.severity} priority</span></div></div>
                    <p className="detail-description">{selectedReport.issue}</p>
                    {getTrackerImage(selectedReport) && (
                      <div className="reported-photo">
                        <img src={getTrackerImage(selectedReport)} alt={`${selectedReport.category} issue`} />
                        <span><Camera size={13} /> {selectedReport.photo ? "CITIZEN PHOTO" : "DEMO ISSUE IMAGE"}</span>
                      </div>
                    )}
                    <div className="detail-meta"><span><MapPin size={15} />{selectedReport.location}</span><span><FileText size={15} />{selectedReport.ward}</span><span><Zap size={15} />{selectedReport.department}</span></div>
                    <div className="timeline">
                      <h3>Progress so far <span>{selectedReport.updates} updates</span></h3>
                      {[
                        { label: "Report submitted", detail: "Report recorded in the system", done: true, icon: <Check size={13} /> },
                        { label: "AI routed to department", detail: `${selectedReport.department} · ${selectedReport.ward.split(" · ")[0]}`, done: true, icon: <Sparkles size={13} /> },
                        { label: "Crew assigned", detail: selectedReport.status === "Pending" ? "Waiting for a civic crew" : selectedReport.status === "Resolved" ? "Crew visit completed" : "A civic crew is on the way", done: selectedReport.status !== "Pending", current: selectedReport.status === "In Progress", icon: <CircleDot size={13} /> },
                        { label: "Verified resolved", detail: selectedReport.status === "Resolved" ? "Marked complete by the civic team" : "Status updates will appear here", done: selectedReport.status === "Resolved", icon: <BadgeCheck size={13} /> },
                      ].map((step, index) => <div className={`timeline-step ${step.done ? "step-done" : ""} ${step.current ? "step-current" : ""}`} key={step.label}><span className="timeline-node">{step.done ? <Check size={13} /> : step.icon}</span><span className="timeline-copy"><strong>{step.label}</strong><small>{step.detail}</small></span>{index < 2 && <span className="timeline-date">{index === 0 ? selectedReport.date : "AI · 2 sec"}</span>}</div>)}
                    </div>
                    {selectedReport.status === "Resolved" ? (
                      <div className="proof-section">
                        <div className="proof-head"><h3>Resolution proof</h3><span><BadgeCheck size={14} /> VERIFIED BY CIVIC TEAM</span></div>
                        <div className="proof-images">
                          <div className="proof-card proof-before"><span>BEFORE</span><ProofImage report={selectedReport} stage="before" fallbackClass="scene-before" /><small>{selectedReport.photo ? "Citizen-submitted issue photo" : "Reported issue · demo image"}</small></div>
                          <div className="proof-card proof-after"><span>AFTER</span><ProofImage report={selectedReport} stage="after" fallbackClass="scene-after" /><small>{getResolutionImage(selectedReport, "after") ? "Resolved condition · demo image" : "Work completed by municipal crew"}</small></div>
                        </div>
                        {role === "citizen" && (selectedReport.rating ? <div className="rated-message"><CheckCircle2 size={16} /> You rated this resolution {selectedReport.rating} out of 5 stars.</div> : (
                          <div className="rating-row"><div><strong>Was this resolved well?</strong><small>Your feedback helps improve local services.</small></div>{ratingFor === selectedReport.id ? <div className="rating-control">{[1, 2, 3, 4, 5].map((value) => <button key={value} className={rating >= value ? "star-active" : ""} onClick={() => setRating(value)} aria-label={`${value} stars`}><Star size={18} fill={rating >= value ? "currentColor" : "none"} /></button>)}<button className="rating-send" onClick={() => submitRating(selectedReport.id)} disabled={!rating}>Send</button></div> : <button className="rate-button" onClick={() => setRatingFor(selectedReport.id)}>Rate resolution <ArrowRight size={14} /></button>}</div>
                        ))}
                      </div>
                    ) : (
                      <div className="detail-next"><span className="next-icon"><Clock3 size={17} /></span><span><strong>{selectedReport.status === "Pending" ? "This report is in the queue" : "The civic team is on it"}</strong><small>Status updates will appear here as work progresses.</small></span></div>
                    )}
                  </>
                ) : <div className="empty-state"><Filter size={22} /><strong>{visibleReports.length ? "Select a report" : "Your tracker is ready"}</strong><span>{visibleReports.length ? "Choose a report to see its progress." : "Submit your first issue to follow its progress here."}</span></div>}
              </div>
            </div>
            <div className="tracker-footer"><ShieldCheck size={15} /> Report status is updated by the responsible municipal team. <span>{role === "developer" ? "All-ward administrative view." : "Public demo tickets are visible to everyone."}</span></div>
          </section>
        )}

        {page === "admin" && role === "developer" && (
          <section className="page-section admin-page">
            <div className="admin-heading"><div><span className="kicker">MUNICIPAL OPERATIONS</span><h1>Good morning, <span>Team.</span></h1><p>Here’s what’s happening across your wards today.</p></div><div className="admin-date"><span className="live-dot" /> LIVE DATA <small>Demo workspace · Mumbai</small></div></div>
            <div className="kpi-grid">
              <article className="kpi-card"><div className="kpi-top"><span>Total reports</span><span className="kpi-icon kpi-blue"><FileText size={17} /></span></div><strong>{stats.total.toLocaleString("en-IN")}</strong><small><span className="kpi-trend">+12%</span> vs last month</small><div className="mini-chart chart-blue"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
              <article className="kpi-card"><div className="kpi-top"><span>Avg. resolution time</span><span className="kpi-icon kpi-violet"><Clock3 size={17} /></span></div><strong>2.4 <small>days</small></strong><small><span className="kpi-trend">↓ 18%</span> faster this month</small><div className="mini-chart chart-purple"><i /><i /><i /><i /><i /><i /><i /><i /></div></article>
              <article className="kpi-card"><div className="kpi-top"><span>High-priority alerts</span><span className="kpi-icon kpi-orange"><Zap size={17} /></span></div><strong>{stats.high.toString().padStart(2, "0")}</strong><small>Require attention today</small><div className="kpi-alert-track"><span style={{ width: `${Math.min(100, stats.high * 18)}%` }} /></div></article>
              <article className="kpi-card"><div className="kpi-top"><span>Resolution rate</span><span className="kpi-icon kpi-green"><Gauge size={17} /></span></div><strong>{resolutionRate}<small>%</small></strong><small>Of all submitted reports</small><div className="kpi-progress"><span style={{ width: `${resolutionRate}%` }} /></div></article>
            </div>
            <div className="dashboard-body">
              <div className="admin-table-card">
                <div className="table-heading"><div><h2>Ward-wise issue reports</h2><p>Prioritise, route and update community reports.</p></div><span className="table-live"><span /> LIVE UPDATES</span></div>
                <div className="table-scroll">
                  <table><thead><tr><th>REPORT</th><th>WARD / LOCATION</th><th>PRIORITY</th><th>DEPARTMENT</th><th>STATUS</th><th>UPDATE</th></tr></thead>
                    <tbody>{reports.map((report) => <tr key={report.id}><td><button className="table-report-link" onClick={() => { setSelectedId(report.id); nav("tracker"); }}>{report.id}<small>{report.category}</small></button></td><td>{report.ward}<small>{report.location}</small></td><td><span className={`severity severity-${report.severity.toLowerCase()}`}><span />{report.severity}</span></td><td>{report.department}</td><td><StatusPill status={report.status} /></td><td><select aria-label={`Update status for ${report.id}`} value={report.status} onChange={(event) => updateStatus(report.id, event.target.value)}><option>Pending</option><option>In Progress</option><option>Resolved</option></select></td></tr>)}</tbody>
                  </table>
                  {!reports.length && <div className="empty-table">New reports will appear here.</div>}
                </div>
                <div className="table-foot"><span>Showing <strong>{reports.length}</strong> reports across all wards</span><button onClick={() => nav("tracker")}>View all reports <ArrowUpRight size={14} /></button></div>
              </div>
              <aside className="admin-side">
                <div className="priority-card"><div className="priority-heading"><span className="priority-flash"><Zap size={16} /></span><div><h3>Needs attention</h3><small>HIGH PRIORITY · OPEN</small></div></div>
                  {reports.filter((report) => report.severity === "High" && report.status !== "Resolved").slice(0, 3).map((report) => <button className="priority-row" key={report.id} onClick={() => { setSelectedId(report.id); nav("tracker"); }}><span className={`priority-dot ${report.status === "In Progress" ? "priority-active" : ""}`} /><span><strong>{report.category}</strong><small>{report.ward}</small></span><ArrowUpRight size={15} /></button>)}
                  {stats.high === 0 && <p className="all-clear"><CheckCircle2 size={16} /> No open high-priority reports.</p>}
                </div>
                <div className="admin-note"><span className="note-icon"><MessageSquareText size={17} /></span><strong>Keep the community in the loop.</strong><p>Status updates appear in citizen trackers right away. Clear communication builds trust.</p><button onClick={() => nav("tracker")}>Open all reports <ArrowRight size={14} /></button></div>
              </aside>
            </div>
            <div className="demo-banner"><Sparkles size={16} /><span><strong>Developer demo view</strong> — all reports are stored in this browser. Role separation is presentation-only, not authentication; do not use this prototype to protect real data.</span><button onClick={() => { setReports(SEED_REPORTS); setNotice("Demo reports restored to their original state."); }}>Reset demo data</button></div>
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="footer-main"><button className="brand footer-brand" onClick={() => nav("home")}><span className="brand-mark"><ShieldCheck size={20} /></span><span className="brand-copy"><strong>JanSahayak<span>AI</span></strong><small>PUBLIC SERVICE, TOGETHER</small></span></button><p>Better neighbourhoods start with all of us.</p><div className="footer-links"><button onClick={() => nav("tracker")}>{role === "developer" ? "All reports" : "Public tracker"}</button>{role === "developer" ? <button onClick={switchRole}>Citizen view</button> : <button onClick={() => nav("admin")}>Developer demo</button>}{role === "citizen" && <button onClick={scrollToReport}>Report an issue</button>}</div></div>
        <div className="footer-bottom"><span>© 2026 JanSahayak AI · College GovTech Project</span><span>Made for communities, with care <span className="footer-heart">♥</span></span></div>
      </footer>

      {assistantOpen && (
        <section className="assistant-panel" role="dialog" aria-labelledby="assistant-title">
          <div className="assistant-header">
            <span className="assistant-avatar"><Bot size={19} /></span>
            <div><h2 id="assistant-title">JanSahayak AI</h2><span><i /> Civic assistant · Demo</span></div>
            <button type="button" className="assistant-close" onClick={() => setAssistantOpen(false)} aria-label="Close AI assistant"><X size={17} /></button>
          </div>
          <div className="assistant-messages" role="log" aria-live="polite">
            {assistantMessages.map((message, index) => <p className={`assistant-message message-${message.role}`} key={`${message.role}-${index}`}>{message.content}</p>)}
            <div ref={assistantEndRef} />
          </div>
          <div className="assistant-quick-actions">
            <button type="button" onClick={() => sendAssistantMessage("What can I report?")}>What can I report?</button>
            <button type="button" onClick={() => sendAssistantMessage("Use my location") }><MapPin size={11} /> Use my location</button>
            <button type="button" onClick={() => sendAssistantMessage("Track a report")}>Track a report</button>
          </div>
          <form className="assistant-composer" onSubmit={(event) => { event.preventDefault(); sendAssistantMessage(); }}>
            <label className="visually-hidden" htmlFor="assistant-input">Ask JanSahayak AI</label>
            <input id="assistant-input" value={assistantInput} onChange={(event) => setAssistantInput(event.target.value)} placeholder="Ask about an issue or ticket..." />
            <button type="submit" disabled={!assistantInput.trim()} aria-label="Send message"><Send size={16} /></button>
          </form>
          <p className="assistant-disclaimer"><MapPin size={11} /> Location is only used for report routing. Demo assistant responses.</p>
        </section>
      )}
      <button className={`assistant-fab ${assistantOpen ? "assistant-fab-open" : ""}`} onClick={() => setAssistantOpen((open) => !open)} aria-label={assistantOpen ? "Close JanSahayak AI assistant" : "Open JanSahayak AI assistant"} aria-expanded={assistantOpen}>
        {assistantOpen ? <X size={18} /> : <Bot size={19} />}<span>{assistantOpen ? "Close" : "Ask AI"}</span>
      </button>

      {scanOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !scanning) setScanOpen(false); }}>
          <section className="analysis-modal" role="dialog" aria-modal="true" aria-labelledby="analysis-heading">
            <button className="modal-close" onClick={() => !scanning && setScanOpen(false)} aria-label="Close dialog" disabled={scanning}><X size={18} /></button>
            {scanning ? (
              <div className="scan-state"><div className="scan-animation"><div className="scan-ring ring-a" /><div className="scan-ring ring-b" /><div className="scan-core"><Sparkles size={27} /></div><span className="scan-sweep" /></div><span className="kicker">JANSAHAYAK AI · LIVE ANALYSIS</span><h2 id="analysis-heading">Understanding your report</h2><p>Identifying the issue, assessing priority and finding the right municipal team.</p><div className="scan-progress"><span /></div><div className="scan-tasks"><span className="task-complete"><Check size={12} /> Reading description</span><span><CircleDot size={12} /> Matching department</span><span><CircleDot size={12} /> Creating secure ticket</span></div></div>
            ) : analysis && (
              <div className="analysis-results"><div className="analysis-success"><span><Check size={21} /></span><div><small>AI ANALYSIS COMPLETE</small><h2 id="analysis-heading">We’ve got it from here.</h2></div></div><p className="analysis-summary">Your report has been categorised and is ready to go to the right municipal team.</p>
                <div className="analysis-id"><span>YOUR TICKET ID</span><strong>{analysis.id}</strong><small>Keep this ID to track your report</small></div>
                <div className="analysis-tags"><div><span>ISSUE CATEGORY</span><strong><span className={`issue-icon issue-${analysis.icon}`}><IconFor kind={analysis.icon} size={15} /></span>{analysis.category}</strong></div><div><span>PRIORITY</span><strong><span className={`severity severity-${analysis.severity.toLowerCase()}`}><span />{analysis.severity}</span></strong></div><div><span>ROUTED TO</span><strong><span className="department-icon"><ShieldCheck size={15} /></span>{analysis.department}</strong></div></div>
                <div className="analysis-location"><MapPin size={15} /><span>{analysis.location}</span><span className="location-coords">{analysis.lat.toFixed(4)}, {analysis.lng.toFixed(4)}</span></div>
                <button className="button button-primary analysis-submit" onClick={publishReport}>Submit to municipal team <ArrowRight size={16} /></button><button className="analysis-cancel" onClick={() => setScanOpen(false)}>Cancel and edit report</button>
              </div>
            )}
          </section>
        </div>
      )}

      {notice && <div className="toast" role="status"><span className="toast-icon"><Check size={14} /></span>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss notification"><X size={15} /></button></div>}
    </div>
  );
}

export default App;
