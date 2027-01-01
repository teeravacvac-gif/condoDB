import React from "react";
import { Route, Routes } from "react-router-dom";
import App2 from './App2.jsx'
import CondoDetail from "./components/CondoDetail.jsx";
import CondoDetail2 from "./components/CondoDetail2.jsx";

function About() {
  return <div>About page</div>;
}
function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<App2  />} />
        <Route path="/condos/:id" element={<CondoDetail/>} />
      </Routes>
    </div>
  );
}

export default App;
