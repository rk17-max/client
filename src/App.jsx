import NextNode from "./Components/NextNode";
import Signup from "./Components/Signup";
import Login from "./Components/Login";
import Navbar from "./Components/Navbar";
import ProfileSettings from "./Components/Profile.jsx";
import Dashboard from "./Components/Dashboard.jsx";
import ProtectedRoute from "./Components/ProtectedRoute";
import ResumeUpload from "./Components/ResumeUpload.jsx";
import SkillMatrix from "./Components/SkillMatrix.jsx";
import Jobs from "./Pages/Jobs.jsx";
import Tracker from "./Components/Tracker";
import Mentor from "./Components/Mentor";
import Assignments from "./Components/Assignments";
import Interviews from "./Components/Interviews";
import LiveInterview from "./Components/LiveInterview";
import AITester from "./Components/AITester";

import { Routes, Route } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route path="/" element={<NextNode />} />
      <Route path="/Signup" element={<Signup />} />
      <Route path="/Login" element={<Login />} />

      
      <Route element={<ProtectedRoute />}>
        <Route path="/Home" element={<Navbar />} />
        <Route path="/Profile" element={<ProfileSettings />} />
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/resume" element={<ResumeUpload />} />
        <Route path="/matrix" element={<SkillMatrix />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/tracker" element={<Tracker />} />
        <Route path="/ai" element={<Mentor />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/interviews" element={<Interviews />} />
        <Route path="/interviews/live" element={<LiveInterview />} />
        <Route path="/ai-sandbox" element={<AITester />} />
      </Route>
    </Routes>
  );
}

export default App;