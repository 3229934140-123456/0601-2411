import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Members from './pages/Members';
import TrainingPlan from './pages/TrainingPlan';
import TrainingRecord from './pages/TrainingRecord';
import Assessment from './pages/Assessment';
import Calendar from './pages/Calendar';
import { useUIStore } from './store/useUIStore';

function AppLayout() {
  const { sidebarCollapsed } = useUIStore();

  return (
    <div className="flex min-h-screen bg-dark-950">
      <Sidebar />
      <main
        className={`flex-1 transition-all duration-300 ${
          sidebarCollapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        <Routes>
          <Route path="/" element={<Members />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/plans/:memberId" element={<TrainingPlan />} />
          <Route path="/records/:memberId" element={<TrainingRecord />} />
          <Route path="/assessments/:memberId" element={<Assessment />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}
