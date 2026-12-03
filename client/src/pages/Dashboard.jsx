
import { useEffect, useState , useRef } from "react";

import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  BrainCircuit,
  ChevronDown,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Users,
  X,
  Clock,
  CheckCircle2,
  MessageSquare,
  Palette,
} from "lucide-react";

import API from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

function App() {
 const { theme, toggleTheme } = useTheme();

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const skillsMenuRef = useRef(null);

  const [interviewHistoryOpen, setInterviewHistoryOpen] = useState(false);

const interviewMenuRef = useRef(null);

  const [backendStatus, setBackendStatus] = useState("checking");
  const [databaseStatus, setDatabaseStatus] = useState("checking");

  const [recentInterviews, setRecentInterviews] = useState([]);

  const [resumeCount, setResumeCount] = useState(0);
const [latestResumeScore, setLatestResumeScore] = useState(null);
const [recentResumes, setRecentResumes] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);
const [searchQuery, setSearchQuery] = useState("");
const [searchOpen, setSearchOpen] = useState(false);
const searchBoxRef = useRef(null);


// Close dropdowns and mobile search when clicking outside
useEffect(() => {
  const handleOutsideClick = (event) => {
    if (
      skillsMenuRef.current &&
      !skillsMenuRef.current.contains(event.target)
    ) {
      setSkillsOpen(false);
    }

    if (
      interviewMenuRef.current &&
      !interviewMenuRef.current.contains(event.target)
    ) {
      setInterviewHistoryOpen(false);
    }

    // Close search when clicking outside
    if (
      searchBoxRef.current &&
      !searchBoxRef.current.contains(event.target)
    ) {
      setSearchOpen(false);
    }
  };

  document.addEventListener("pointerdown", handleOutsideClick);

  return () => {
    document.removeEventListener("pointerdown", handleOutsideClick);
  };
}, []);

  // Theme management

  // Backend connection check
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await API.get("/health");

        setBackendStatus("connected");
        setDatabaseStatus(response.data.database);
      } catch (error) {
        console.error("Backend connection error:", error);

        setBackendStatus("disconnected");
        setDatabaseStatus("disconnected");
      }
    };

    checkBackend();
  }, []);

  // Fetch recent interview activity
useEffect(() => {
  const fetchRecentInterviews = async () => {
    try {
      const response = await API.get("/interviews/history");

      setRecentInterviews(response.data.interviews || []);
    } catch (error) {
      console.error("Failed to fetch recent interviews:", error);
    }
  };
  fetchRecentInterviews();
}, []);

// Fetch resume history for dashboard statistics and activity
useEffect(() => {
  const fetchResumeStats = async () => {
    try {
      const response = await API.get("/resumes/history");

      const resumes = response.data.resumes || [];

      setResumeCount(response.data.count || resumes.length);
      setRecentResumes(resumes);

      if (resumes.length > 0) {
        setLatestResumeScore(resumes[0].score);
      }
    } catch (error) {
      console.error("Failed to fetch resume statistics:", error);
    }
  };

  fetchResumeStats();
}, []);

// Fetch unread notification count
useEffect(() => {
  const fetchUnreadNotifications = async () => {
    try {
      const response = await API.get("/notifications");

      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error(
        "Failed to fetch notification count:",
        error
      );
    }
  };

  fetchUnreadNotifications();
}, []);

// Calculate dynamic interview statistics
const completedInterviews = recentInterviews.filter(
  (interview) => interview.status === "completed"
);

const inProgressInterviews = recentInterviews.filter(
  (interview) => interview.status === "in-progress"
);

const averageInterviewScore =
  completedInterviews.length > 0
    ? (
        completedInterviews.reduce(
          (total, interview) =>
            total + (Number(interview.overallScore) || 0),
          0
        ) / completedInterviews.length
      ).toFixed(1)
    : "0.0";

    const searchItems = [
  { name: "Dashboard", path: "/" },
  { name: "Resume Analyzer", path: "/resume-analyzer" },
  { name: "Mock Interview", path: "/mock-interview" },
  { name: "Interview History", path: "/interview-history" },
  { name: "Skill Gap Analysis", path: "/skill-gap-analysis" },
  { name: "My Skills", path: "/my-skills" },
  { name: "Job Recommendations", path: "/job-recommendations" },
  { name: "Saved Jobs", path: "/saved-jobs" },
  { name: "Career Assistant", path: "/career-assistant" },
  { name: "Notifications", path: "/notifications" },
  { name: "My Profile", path: "/profile" },
  { name: "Settings", path: "/settings" },
];

const filteredSearchItems = searchItems.filter((item) =>
  item.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
);

const handleSearchNavigate = (path, name) => {
  navigate(path);
  setActivePage(name);
  setSearchQuery("");
  setSearchOpen(false);
  setSidebarOpen(false);
};

const handleSearchKeyDown = (event) => {
  if (event.key === "Enter" && filteredSearchItems.length > 0) {
    handleSearchNavigate(
      filteredSearchItems[0].path,
      filteredSearchItems[0].name
    );
  }

  if (event.key === "Escape") {
    setSearchOpen(false);
    setSearchQuery("");
  }
};

  // Logout functionality
  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Navigation items
 const navigation = [
  {
    section: "MAIN MENU",
    items: [
      { name: "Dashboard", icon: LayoutDashboard },
      { name: "Resume Analyzer", icon: FileText },
      { name: "Mock Interview", icon: BrainCircuit, hasInterviewSubmenu: true },
      { name: "Skills", icon: GraduationCap, hasSubmenu: true },
      { name: "Career Assistant", icon: MessageSquare },
    ],
  },
  {
    section: "ACCOUNT",
    items: [
      { name: "My Profile", icon: Users },
      { name: "Settings", icon: Settings },
    ],
  },
];

 // Dashboard statistics
const stats = [
  {
    title: "Total Resumes",
    value: resumeCount,
    change: "Resumes analyzed",
    icon: FileText,
    color: "purple",
  },
  {
    title: "Total Interviews",
    value: recentInterviews.length,
    change: "All practice sessions",
    icon: BrainCircuit,
    color: "blue",
  },
  {
    title: "Completed Interviews",
    value: completedInterviews.length,
    change: "Successfully completed",
    icon: CheckCircle2,
    color: "green",
  },
  {
    title: "Latest Resume Score",
    value:
      latestResumeScore !== null
        ? `${latestResumeScore}/100`
        : "N/A",
    change: "Your latest resume analysis",
    icon: Target,
    color: "orange",
  },
];

  // Recent activities
  const activities = [
    {
      title: "Resume Analyzer",
      description: "Your resume analysis will appear here",
      time: "Getting started",
      icon: FileText,
      color: "purple",
    },
    {
      title: "Mock Interview",
      description: "Your interview sessions will appear here",
      time: "Getting started",
      icon: BrainCircuit,
      color: "blue",
    },
    {
      title: "Job Recommendations",
      description: "Your recommended jobs will appear here",
      time: "Getting started",
      icon: BriefcaseBusiness,
      color: "green",
    },
  ];

  // Toggle light and dark theme
  

  // Backend status CSS class
  const getStatusClass = (status) => {
    if (status === "connected") return "status-connected";
    if (status === "disconnected") return "status-disconnected";
    return "status-checking";
  };

  return (
   <div className={`app-container ${sidebarOpen ? "mobile-sidebar-active" : ""}`}>
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={24} />
          </div>

          <div className="brand-text">
            <h2>
              CareerPilot<span>AI</span>
            </h2>
            <p>YOUR CAREER COMPANION</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.section}>
              <p className="nav-heading">{group.section}</p>

             
{group.items.map((item) => {
  const Icon = item.icon;

  return (
    <div
      className="nav-item-group"
      key={item.name}
      ref={
        item.hasSubmenu
          ? skillsMenuRef
          : item.hasInterviewSubmenu
          ? interviewMenuRef
          : null
      }
    >
      <button
        className={`nav-item ${
          activePage === item.name ? "active" : ""
        }`}
        onClick={() => {
          if (item.hasSubmenu) {
            setSkillsOpen((previous) => !previous);
            setInterviewHistoryOpen(false);
            return;
          }

          if (item.hasInterviewSubmenu) {
            setInterviewHistoryOpen((previous) => !previous);
            setSkillsOpen(false);
            return;
          }

          if (item.name === "Resume Analyzer") {
            navigate("/resume-analyzer");
          } else if (item.name === "Career Assistant") {
            navigate("/career-assistant");
          } else if (item.name === "Dashboard") {
  navigate("/");
} else if (item.name === "My Profile") {
  navigate("/profile");
}else if (item.name === "Settings") {
  navigate("/settings");
} else {
  setActivePage(item.name);
}

          setActivePage(item.name);
          setSidebarOpen(false);
        }}
        aria-expanded={
          item.hasSubmenu
            ? skillsOpen
            : item.hasInterviewSubmenu
            ? interviewHistoryOpen
            : undefined
        }
      >
        <Icon size={19} strokeWidth={1.8} />

        <span>{item.name}</span>

        {(item.hasSubmenu || item.hasInterviewSubmenu) && (
          <ChevronDown
            size={16}
            className={`skills-chevron ${
              (item.hasSubmenu && skillsOpen) ||
              (item.hasInterviewSubmenu && interviewHistoryOpen)
                ? "rotated"
                : ""
            }`}
          />
        )}

        {/* {item.name === "Resume Analyzer" && (
          <span className="nav-badge">AI</span>
        )} */}
      </button>

      {/* MOCK INTERVIEW SUBMENU */}
      {item.hasInterviewSubmenu && interviewHistoryOpen && (
        <div className="skills-submenu">
          <button
            className="nav-sub-item"
            onClick={() => {
              navigate("/mock-interview");
              setActivePage("Mock Interview");
              setInterviewHistoryOpen(false);
              setSidebarOpen(false);
            }}
          >
            <BrainCircuit size={17} />
            <span>Mock Interview</span>
          </button>

          <button
            className={`nav-sub-item ${
              activePage === "Interview History" ? "active" : ""
            }`}
            onClick={() => {
              navigate("/interview-history");
              setActivePage("Interview History");
              setInterviewHistoryOpen(false);
              setSidebarOpen(false);
            }}
          >
            <Clock size={17} />
            <span>Interview History</span>
          </button>
        </div>
      )}

      {/* SKILLS SUBMENU */}
      {item.hasSubmenu && skillsOpen && (
        <div className="skills-submenu">
          <button
            className={`nav-sub-item ${
              activePage === "Skill Gap Analysis" ? "active" : ""
            }`}
            onClick={() => {
              navigate("/skill-gap-analysis");
              setActivePage("Skill Gap Analysis");
              setSkillsOpen(false);
              setSidebarOpen(false);
            }}
          >
            <Target size={17} />
            <span>Skill Gap Analysis</span>
          </button>

          <button
            className={`nav-sub-item ${
              activePage === "My Skills" ? "active" : ""
            }`}
            onClick={() => {
              navigate("/my-skills");
              setActivePage("My Skills");
              setSkillsOpen(false);
              setSidebarOpen(false);
            }}
          >
            <Users size={17} />
            <span>My Skills</span>
          </button>

          <button
            className={`nav-sub-item ${
              activePage === "Job Recommendations" ? "active" : ""
            }`}
            onClick={() => {
              navigate("/job-recommendations");
              setActivePage("Job Recommendations");
              setSkillsOpen(false);
              setSidebarOpen(false);
            }}
          >
            <BriefcaseBusiness size={17} />
            <span>Job Recommendations</span>
          </button>
        </div>
      )}
    </div>
  );
})}

            </div>
          ))}
        </nav>

        <div className="sidebar-bottom ">
         
            <button
  className="sidebar-logout"
  onClick={handleLogout}
>
  <LogOut size={19} />
  <span>Logout</span>
</button>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">
        {/* TOPBAR */}

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="breadcrumb">Workspace / Overview</p>
              <h2>{activePage}</h2>
            </div>
          </div>

          <div className="topbar-right">

  
<div
  ref={searchBoxRef}
  className={`search-box ${searchOpen ? "search-active" : ""}`}
  onClick={() => {
    if (window.innerWidth <= 520) {
      setSearchOpen(true);
    }
  }}
>
  <Search
    size={19}
    className="search-icon"
    onClick={() => setSearchOpen(true)}
  />

  <input
    type="text"
    placeholder="Search anything..."
    value={searchQuery}
    onChange={(e) => {
      setSearchQuery(e.target.value);
      setSearchOpen(true);
    }}
    onFocus={() => setSearchOpen(true)}
    onKeyDown={handleSearchKeyDown}
  />

  {searchQuery && (
    <button
      className="search-clear"
      onClick={() => {
        setSearchQuery("");
        setSearchOpen(true);
      }}
      aria-label="Clear search"
      type="button"
    >
      <X size={16} />
    </button>
  )}

  {searchOpen && searchQuery.trim() && (
    <div className="search-results">
      {filteredSearchItems.length > 0 ? (
        filteredSearchItems.map((item) => (
          <button
            type="button"
            className="search-result-item"
            key={item.path}
            onClick={() =>
              handleSearchNavigate(item.path, item.name)
            }
          >
            <Search size={15} />
            <span>{item.name}</span>
            <ArrowUpRight
              size={15}
              className="search-result-arrow"
            />
          </button>
        ))
      ) : (
        <div className="search-no-results">
          <Search size={19} />
          <p>No results found</p>
          <span>Try searching for another page.</span>
        </div>
      )}
    </div>
  )}
</div>


            <button
              className="icon-button theme-button"
              onClick={toggleTheme}
              title="Toggle theme"
            >
              {theme === "light" ? (
                <Moon size={19} />
              ) : (
                <Sun size={19} />
              )}
            </button>

            <button
  className="icon-button notification-button"
  title="Notifications"
  onClick={() => navigate("/notifications")}
  aria-label={`Notifications, ${unreadCount} unread`}
>
  <Bell size={19} />

  {unreadCount > 0 && (
    <span className="notification-count">
      {unreadCount > 99 ? "99+" : unreadCount}
    </span>
  )}
</button>

  
<div className="topbar-account">
  <div className="topbar-avatar">
    {user?.profileImage ? (
      <img
        src={user.profileImage}
        alt="Profile"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          borderRadius: "50%"
        }}
      />
    ) : (
      user?.name?.charAt(0)?.toUpperCase() || "U"
    )}
  </div>

  <div className="account-tooltip">
    <h4>{user?.name || "Welcome Student"}</h4>
    <p>{user?.email || "Career Explorer"}</p>
  </div>
</div>

          </div>
        </header>

        {/* DASHBOARD BODY */}

        <div className="dashboard-content">
          {activePage === "Dashboard" ? (
            <>
              {/* WELCOME BANNER */}

              <section className="welcome-banner">
                <div className="welcome-content">
                  <div className="welcome-label">
                    <Sparkles size={15} />
                    AI-POWERED CAREER PLATFORM
                  </div>

                  <h1>
                    Build your future.
                    <br />
                    <span>Navigate your career.</span>
                  </h1>

                  <p>
                    Analyze your skills, improve your resume and prepare for
                    your dream job with AI.
                  </p>

                  <button
                    className="primary-button"
                    onClick={() => navigate("/resume-analyzer")}
                  >
                    Get Started <ArrowUpRight size={17} />
                  </button>
                </div>

                <div className="welcome-art">
                  <div className="art-circle circle-one" />
                  <div className="art-circle circle-two" />

                  <div className="art-main">
                    <GraduationCap size={76} strokeWidth={1.2} />
                  </div>

                  <div className="art-floating floating-one">
                    <BrainCircuit size={22} />
                  </div>

                  <div className="art-floating floating-two">
                    <Target size={22} />
                  </div>
                </div>
              </section>

              {/* STATISTICS */}

              <section className="stats-section">
                <div className="section-heading">
                  <div>
                    <h3>Career Overview</h3>
                    <p>Track your career preparation progress.</p>
                  </div>

                  <span className="overview-label">
                    <Activity size={14} /> Overview
                  </span>
                </div>

                <div className="stats-grid">
                  {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                      <div className="stat-card" key={stat.title}>
                        <div className="stat-top">
                          <div className={`stat-icon ${stat.color}`}>
                            <Icon size={21} />
                          </div>

                          <ArrowUpRight
                            size={17}
                            className="stat-arrow"
                          />
                        </div>

                        <h2>{stat.value}</h2>
                        <h4>{stat.title}</h4>
                        <p>{stat.change}</p>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* QUICK ACTIONS */}
            
<section className="quick-section">
  <div className="section-heading">
    <div>
      <h3>Quick Actions</h3>
      <p>Start improving your career today.</p>
    </div>
  </div>

  <div className="quick-grid">
    <button
  className="quick-card"
  onClick={() => navigate("/job-recommendations")}
>
  <div className="quick-icon green">
    <BriefcaseBusiness size={22} />
  </div>

  <h4>Job Recommendations</h4>
  <p>Discover jobs matched to your technical skills using AI.</p>

  <ArrowUpRight size={17} className="quick-arrow" />
</button>

    <button
      className="quick-card"
      onClick={() => navigate("/resume-analyzer")}
    >
      <div className="quick-icon purple">
        <FileText size={22} />
      </div>
      <h4>Analyze Resume</h4>
      <p>Get AI-powered resume feedback.</p>
      <ArrowUpRight size={17} className="quick-arrow" />
    </button>

    <button
      className="quick-card"
      onClick={() => navigate("/mock-interview")}
    >
      <div className="quick-icon blue">
        <BrainCircuit size={22} />
      </div>
      <h4>Mock Interview</h4>
      <p>Practice with your AI interviewer.</p>
      <ArrowUpRight size={17} className="quick-arrow" />
    </button>

    <button
      className="quick-card"
      onClick={() => navigate("/interview-history")}
    >
      <div className="quick-icon green">
        <Clock size={22} />
      </div>
      <h4>Interview History</h4>
      <p>Review your previous interview sessions.</p>
      <ArrowUpRight size={17} className="quick-arrow" />
    </button>

    <button
  className="quick-card"
  onClick={() => navigate("/skill-gap-analysis")}
>
      <div className="quick-icon orange">
        <Target size={22} />
      </div>
      <h4>Skill Gap Analysis</h4>
      <p>Discover skills you need to learn.</p>
      <ArrowUpRight size={17} className="quick-arrow" />
    </button>
  </div>
</section>


              {/* BOTTOM SECTION */}

              <section className="bottom-grid">
    
<div className="panel activity-panel">
  <div className="panel-heading">
    <div>
      <h3>Recent Activity</h3>
      <p>Your latest career preparation activities.</p>
    </div>

    <button
      className="text-button"
      onClick={() => navigate("/interview-history")}
    >
      View interviews
    </button>
  </div>

  {[
    ...recentInterviews.map((interview) => ({
      id: interview._id,
      type: "interview",
      title: `${interview.role} Interview`,
      description:
        interview.status === "completed"
          ? `Completed • Score: ${interview.overallScore ?? 0}/10`
          : "Interview in progress",
      date: interview.completedAt || interview.createdAt,
    })),

    ...recentResumes.map((resume) => ({
      id: resume._id,
      type: "resume",
      title: resume.originalName || "Resume Analysis",
      description: `Resume analyzed • Score: ${resume.score ?? 0}/100`,
      date: resume.createdAt,
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    .slice(0, 3)
    .map((activity) => (
      <div className="activity-item" key={`${activity.type}-${activity.id}`}>
        <div
          className={`activity-icon ${
            activity.type === "resume" ? "purple" : "blue"
          }`}
        >
          {activity.type === "resume" ? (
            <FileText size={19} />
          ) : (
            <BrainCircuit size={19} />
          )}
        </div>

        <div className="activity-details">
          <h4>{activity.title}</h4>
          <p>{activity.description}</p>
        </div>

        <span className="activity-time">
          {activity.date
            ? new Date(activity.date).toLocaleDateString()
            : "Recently"}
        </span>
      </div>
    ))}

  {recentInterviews.length === 0 && recentResumes.length === 0 && (
    <div className="activity-item">
      <div className="activity-icon blue">
        <Activity size={19} />
      </div>

      <div className="activity-details">
        <h4>No recent activity</h4>
        <p>Start analyzing resumes or practicing interviews.</p>
      </div>
    </div>
  )}
</div>


                
              </section>

              {/* FOOTER */}

              <footer className="dashboard-footer">
                <p>© 2026 CareerPilot AI. Built for your future.</p>
                <p>Powered by intelligence. Driven by ambition.</p>
              </footer>
            </>
          ) : (
            <section className="coming-soon">
              <div className="coming-icon">
                <Sparkles size={34} />
              </div>

              <span>CAREERPILOT AI</span>

              <h1>{activePage}</h1>

              <p>
                This module will be developed in the upcoming development
                phase.
              </p>

              <button
                className="primary-button"
                onClick={() => setActivePage("Dashboard")}
              >
                Back to Dashboard
              </button>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
