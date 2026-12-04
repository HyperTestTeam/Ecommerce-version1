
import { Routes, Route } from "react-router-dom";

import LandingPage from "./pages/landingpage";
import ShopAll from "./pages/ShopAll";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/shop-all" element={<ShopAll />} />
    </Routes>
  );
}

export default App;
