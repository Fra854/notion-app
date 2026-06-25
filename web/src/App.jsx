import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Habits from './pages/Habits';
import Diario from './pages/Diario';
import Progetti from './pages/Progetti';
import Finanza from './pages/Finanza';
import Altro from './pages/Altro';
import Meal from './pages/Meal';
import Book from './pages/Book';
import Movies from './pages/Movies';
import Language from './pages/Language';
import Goals from './pages/Goals';
import { watchTheme } from './lib/theme';

export default function App() {
  useEffect(() => watchTheme(), []);

  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/habits" element={<Habits />} />
          <Route path="/diario" element={<Diario />} />
          <Route path="/progetti" element={<Progetti />} />
          <Route path="/finanza" element={<Finanza />} />
          <Route path="/altro" element={<Altro />} />
          <Route path="/meal" element={<Meal />} />
          <Route path="/book" element={<Book />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/language" element={<Language />} />
          <Route path="/goals" element={<Goals />} />
        </Routes>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}
