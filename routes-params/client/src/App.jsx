import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Users from "./Users";
import UserDetail from "./UserDetail";

function App() {
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">All Users</Link> |{" "}
        <Link to="/admins">Admins</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Users />} />
        <Route path="/admins" element={<Users role="admin" />} />
        <Route path="/user/:id" element={<UserDetail />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;