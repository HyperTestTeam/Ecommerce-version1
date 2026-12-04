import { BrowserRouter, Routes, Route } from 'react-router-dom';

import UserHome from './UserHome';
import Login from './Login';
import Signup from './Signup';
import Products from './Products';
import UserDashboard from './UserDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<UserHome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/products" element={<Products />} />
        <Route path="/dashboard" element={<UserDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;