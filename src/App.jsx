import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoute";

import Groups from "./pages/Groups";
import Contacts from "./pages/Contacts";
import Expenses from "./pages/Expenses";

function App() {
    return (
        <BrowserRouter>
            <nav>
                <Link to="/login">Login</Link> |{" "}
                <Link to="/register">Register</Link>
            </nav>

            <Routes>
                <Route path="/" element={<Navigate to="/login" />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />

                <Route path="/groups" element={<ProtectedRoute><Groups /></ProtectedRoute>} />

                <Route path="/contacts" element={<ProtectedRoute><Contacts /></ProtectedRoute>} />

                <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />

                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;