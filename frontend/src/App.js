import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import HomePage from './pages/HomePage';
import AdminPage from './pages/AdminPage';
import HistoriquePage from './pages/HistoriquePage';
import CommercialPage from './pages/CommercialPage';
import CataloguePage from './pages/CataloguePage';
import './App.css';

function App() {
    return (
        <Router>
            <div className="App">
                <Header />
                <Routes>
                    <Route path="/"           element={<HomePage />} />
                    <Route path="/catalogue"  element={<CataloguePage />} />
                    <Route path="/commercial" element={<CommercialPage />} />
                    <Route path="/admin"      element={<AdminPage />} />
                    <Route path="/historique" element={<HistoriquePage />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;