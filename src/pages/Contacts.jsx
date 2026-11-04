
import { useEffect, useState } from "react";
import api from "../api/axios";

function Contacts() {
    const [contacts, setContacts] = useState([]);
    const [phoneNumber, setPhoneNumber] = useState("");
    const [message, setMessage] = useState("");

    const fetchContacts = async () => {
        try {
            const response = await api.get("/user/view-contacts");
            setContacts(response.data);
        } catch (error) {
            console.error("Failed to fetch contacts:", error);
            setMessage("Failed to load contacts.");
        }
    };

    const addContact = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            await api.post("/user/add-contact", {
                phoneNumber
            });

            setMessage("Contact added successfully.");
            setPhoneNumber("");
            await fetchContacts();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Failed to add contact."
            );
        }
    };

    const deleteContact = async (phoneNumber) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${phoneNumber}?`
        );

        if (!confirmed) return;

        setMessage("");

        try {
            await api.delete("/user/delete-contact", {
                data: { phoneNumber }
            });

            setMessage("Contact deleted successfully.");
            await fetchContacts();
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Failed to delete contact."
            );
        }
    };

    useEffect(() => {
        fetchContacts();
    }, []);

    return (
        <div style={{
            maxWidth: "900px",
            margin: "0 auto",
            padding: "30px 20px",
            textAlign: "center"
        }}>

            <h1>My Contacts</h1>
            <p>Manage the contacts you can add to your expense groups.</p>

            {message && (
                <p style={{
                    padding: "10px",
                    backgroundColor: "#f1f1f1",
                    borderRadius: "5px"
                }}>
                    {message}
                </p>
            )}

            <section style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "20px",
                marginTop: "25px"
            }}>
                <h2>Add a Contact</h2>

                <form onSubmit={addContact}>
                    <input
                        type="tel"
                        placeholder="Enter phone number"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required
                        style={{
                            padding: "10px",
                            marginRight: "10px"
                        }}
                    />

                    <button
                        type="submit"
                        style={{ padding: "10px 15px" }}
                    >
                        Add Contact
                    </button>
                </form>
            </section>

            <section style={{ marginTop: "30px" }}>
                <h2>Saved Contacts</h2>

                {contacts.length === 0 ? (
                    <p>No contacts found. Add your first contact above.</p>
                ) : (
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "15px",
                        marginTop: "15px"
                    }}>
                        {contacts.map((contact, index) => (
                            <div
                                key={contact.phoneNumber || index}
                                style={{
                                    border: "1px solid #ddd",
                                    borderRadius: "8px",
                                    padding: "20px"
                                }}
                            >
                                <p>
                                    <strong>Phone Number</strong>
                                </p>

                                <p>{contact.phoneNumber}</p>

                                <button
                                    type="button"
                                    onClick={() => deleteContact(contact.phoneNumber)}
                                    style={{
                                        padding: "8px 15px",
                                        cursor: "pointer"
                                    }}
                                >
                                    Delete Contact
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Contacts;
