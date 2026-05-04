import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import UnitDetails from './pages/UnitDetails';
import Quiz from './pages/Quiz';
import ReviewQuiz from './pages/ReviewQuiz';
import TopNav from './components/TopNav';
import { getToken } from './auth';

function PrivateRoute({ children }) {
  return getToken() ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <div className="app-shell">
      <TopNav />
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/units/:id" element={<PrivateRoute><UnitDetails /></PrivateRoute>} />
          <Route path="/units/:id/quiz" element={<PrivateRoute><Quiz /></PrivateRoute>} />
          <Route path="/review-quiz" element={<PrivateRoute><ReviewQuiz /></PrivateRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
