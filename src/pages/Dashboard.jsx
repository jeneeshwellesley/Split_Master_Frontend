
import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Dashboard() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    const sections = [
        {
            title: "Groups",
            description: "Create groups and manage group members.",
            path: "/groups"
        },
        {
            title: "Contacts",
            description: "Manage your saved contacts.",
            path: "/contacts"
        },
        {
            title: "Expenses",
            description: "Create expense splits and track balances.",
            path: "/expenses"
        }
    ];

    return (
        <div style={{
            maxWidth: "900px",
            margin: "0 auto",
            padding: "40px 20px",
            textAlign: "center"
        }}>

            <h1>Split Master</h1>

            <p>Manage shared expenses with ease.</p>

            <section style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "25px",
                marginTop: "30px"
            }}>
                <h2>Welcome, {user?.name || "User"}!</h2>

                <p>
                    <strong>Phone:</strong> {user?.phoneNumber}
                </p>
            </section>

            <h2 style={{ marginTop: "35px" }}>Your Dashboard</h2>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "15px",
                marginTop: "20px"
            }}>
                {sections.map((section) => (
                    <Link
                        key={section.path}
                        to={section.path}
                        style={{
                            textDecoration: "none",
                            color: "inherit",
                            border: "1px solid #ddd",
                            borderRadius: "8px",
                            padding: "25px",
                            display: "block"
                        }}
                    >
                        <h3>{section.title}</h3>
                        <p>{section.description}</p>
                        <strong>Open →</strong>
                    </Link>
                ))}
            </div>

            <button
                onClick={handleLogout}
                style={{
                    marginTop: "35px",
                    padding: "10px 25px",
                    cursor: "pointer"
                }}
            >
                Logout
            </button>
        </div>
    );
}

export default Dashboard;
