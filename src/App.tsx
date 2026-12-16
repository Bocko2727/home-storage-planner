

import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="*" element={<main style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center" }}><h1 style={{ fontSize: 28, margin: 0 }}>Page not found</h1><p style={{ margin: 0 }}>This page does not exist.</p><a href="/" style={{ textDecoration: "underline" }}>Go to the home page</a></main>} />
    </Routes>
  );
}