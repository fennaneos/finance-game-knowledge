import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import Portfolio from './pages/Portfolio'
import Trade from './pages/Trade'
import Profile from './pages/Profile'
import Leaderboard from './pages/LeaderBoard'
import Settings from "./pages/Settings";

import QuizHome from "./pages/QuizHome";
import QuizRun from "./pages/QuizRun";




export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding" replace />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/home" element={<Home />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/trade" element={<Trade />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
<Route path="/leaderboard" element={<Leaderboard />} />
<Route path="/markets" element={<Trade />} />
        <Route path="/quiz" element={<QuizHome />} />
<Route path="/quiz/start" element={<QuizRun />} />
<Route path="*" element={<Navigate to="/onboarding" />} />

      </Routes>
    </BrowserRouter>
  )
}
