
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import {
  AuthProvider,
  useAuth
} from "./context/AuthContext";

import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

import ResumeAnalyzer from "./pages/ResumeAnalyzer";
import MockInterview from "./pages/MockInterview";
import InterviewSession from "./pages/InterviewSession";
import InterviewResults from "./pages/InterviewResults";
import InterviewHistory from "./pages/InterviewHistory";
import ResumeHistory from "./pages/ResumeHistory";
import SkillGapAnalysis from "./pages/SkillGapAnalysis";
import SkillGapHistory from "./pages/SkillGapHistory";
import MySkills from "./pages/MySkills";
import JobRecommendations from "./pages/JobRecommendations";
import SavedJobs from "./pages/SavedJobs";
import CareerAssistant from "./pages/CareerAssistant";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import { ThemeProvider } from "./context/ThemeContext";

// Public Route
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <div className="loading-spinner" />
        <p>Loading CareerPilot AI...</p>
      </div>
    );
  }

  return user ? <Navigate to="/" replace /> : children;
};

// Application Routes
const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
        <Route path="/mock-interview" element={<MockInterview />} />
        <Route path="/mock-interview/session/:interviewId" element={<InterviewSession />} />
        <Route  path="/mock-interview/results/:interviewId" element={<InterviewResults />}/>
        <Route path="/interview-history" element={<InterviewHistory />} />
        <Route path="/resume-history" element={<ResumeHistory />} />
        <Route path="/skill-gap-analysis" element={<SkillGapAnalysis />} />
        <Route path="/skill-gap-history" element={<SkillGapHistory />} />
        <Route path="/my-skills" element={<MySkills />} />
       <Route path="/job-recommendations" element={<JobRecommendations />}/> 
       <Route path="/saved-jobs" element={<SavedJobs />} />  
       <Route path="/career-assistant" element={<CareerAssistant />}/>
       <Route path="/notifications" element={<Notifications />} />
       <Route path="/profile" element={<Profile />} />
       <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// Main App
function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;

