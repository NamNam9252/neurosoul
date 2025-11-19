import { BrowserRouter, Routes, Route } from "react-router-dom";
import Bot from "./pages/Bot";
import Home from "./pages/Home";
import ConfigPage from "./pages/ConfigPage";


function App() {
  return (
    <BrowserRouter>
      <>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bot" element={<Bot />} />
          <Route path="/config" element={<ConfigPage />} />
        </Routes>
      </>
    </BrowserRouter>
  );
}

export default App;
