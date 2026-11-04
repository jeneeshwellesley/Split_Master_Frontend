
import { useEffect, useState } from "react";
import api from "../api/axios";

function Groups() {
    const [groups, setGroups] = useState([]);
    const [groupName, setGroupName] = useState("");
    const [message, setMessage] = useState("");
    const [selectedGroupId, setSelectedGroupId] = useState("");
    const [memberPhone, setMemberPhone] = useState("");

    const fetchGroups = async () => {
        try {
            const response = await api.get("/groups/my-groups");
            setGroups(response.data);
        } catch (error) {
            console.error("Failed to fetch groups:", error);
            setMessage("Failed to load groups.");
        }
    };

    const createGroup = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            await api.post("/groups/create-group", {
                groupName
            });

            setMessage("Group created successfully.");
            setGroupName("");
            await fetchGroups();
        } catch (error) {
            setMessage("Failed to create group.");
        }
    };

    const deleteGroup = async (groupId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this group?"
        );

        if (!confirmed) return;

        setMessage("");

        try {
            await api.delete(`/groups/delete-group/${groupId}`);

            setMessage("Group deleted successfully.");

            if (String(selectedGroupId) === String(groupId)) {
                setSelectedGroupId("");
                setMemberPhone("");
            }

            await fetchGroups();
        } catch (error) {
            console.error("Failed to delete group:", error);
            setMessage(
                error.response?.data?.message || "Failed to delete group."
            );
        }
    };

    const addMember = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            await api.post(
                `/groups/add-contact-to-group/${selectedGroupId}`,
                { phoneNumber: memberPhone }
            );

            setMessage("Member added successfully.");
            setMemberPhone("");
        } catch (error) {
            console.error("Failed to add member:", error);
            setMessage(
                error.response?.data?.message || "Failed to add member."
            );
        }
    };

    const removeMember = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            await api.delete(
                `/groups/remove-contact/${selectedGroupId}`,
                { data: { phoneNumber: memberPhone } }
            );

            setMessage("Member removed successfully.");
            setMemberPhone("");
        } catch (error) {
            console.error("Failed to remove member:", error);
            setMessage(
                error.response?.data?.message || "Failed to remove member."
            );
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    return (
        <div style={{
            maxWidth: "900px",
            margin: "0 auto",
            padding: "30px 20px",
            textAlign: "center"
        }}>

            <h1>My Groups</h1>
            <p>Create and manage your expense groups.</p>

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
                <h2>Create a Group</h2>

                <form onSubmit={createGroup}>
                    <input
                        type="text"
                        placeholder="Enter group name"
                        value={groupName}
                        onChange={(e) => setGroupName(e.target.value)}
                        required
                        style={{ padding: "10px", marginRight: "10px" }}
                    />

                    <button type="submit" style={{ padding: "10px 15px" }}>
                        Create Group
                    </button>
                </form>
            </section>

            <section style={{ marginTop: "30px" }}>
                <h2>Your Groups</h2>

                {groups.length === 0 ? (
                    <p>No groups found. Create your first group above.</p>
                ) : (
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "15px",
                        marginTop: "15px"
                    }}>
                        {groups.map((group) => (
                            <div
                                key={group.groupId}
                                style={{
                                    border: "1px solid #ddd",
                                    borderRadius: "8px",
                                    padding: "20px"
                                }}
                            >
                                <h3>{group.groupName}</h3>

                                <p>
                                    Role: <strong>{group.role}</strong>
                                </p>

                                <button
                                    type="button"
                                    onClick={() => deleteGroup(group.groupId)}
                                    style={{
                                        padding: "8px 15px",
                                        cursor: "pointer"
                                    }}
                                >
                                    Delete Group
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section style={{
                border: "1px solid #ddd",
                borderRadius: "8px",
                padding: "20px",
                marginTop: "30px"
            }}>
                <h2>Manage Group Members</h2>

                <p>Select a group and enter the phone number of a contact.</p>

                <div style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "12px"
                }}>
                    <select
                        value={selectedGroupId}
                        onChange={(e) => setSelectedGroupId(e.target.value)}
                        style={{
                            padding: "10px",
                            width: "100%",
                            maxWidth: "350px"
                        }}
                    >
                        <option value="">Select a group</option>

                        {groups.map((group) => (
                            <option
                                key={group.groupId}
                                value={group.groupId}
                            >
                                {group.groupName}
                            </option>
                        ))}
                    </select>

                    <input
                        type="text"
                        placeholder="Contact phone number"
                        value={memberPhone}
                        onChange={(e) => setMemberPhone(e.target.value)}
                        style={{
                            padding: "10px",
                            width: "100%",
                            maxWidth: "328px"
                        }}
                    />

                    <div style={{
                        display: "flex",
                        gap: "10px",
                        flexWrap: "wrap",
                        justifyContent: "center"
                    }}>
                        <button
                            type="button"
                            onClick={addMember}
                            disabled={!selectedGroupId || !memberPhone.trim()}
                            style={{ padding: "10px 15px" }}
                        >
                            Add Member
                        </button>

                        <button
                            type="button"
                            onClick={removeMember}
                            disabled={!selectedGroupId || !memberPhone.trim()}
                            style={{ padding: "10px 15px" }}
                        >
                            Remove Member
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Groups;
