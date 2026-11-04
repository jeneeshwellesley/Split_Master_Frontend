
import { useEffect, useState } from "react";
import api from "../api/axios";

function Expenses() {
    const [groupId, setGroupId] = useState("");
    const [splits, setSplits] = useState([]);
    const [balances, setBalances] = useState(null);

    const [description, setDescription] = useState("");
    const [totalAmount, setTotalAmount] = useState("");
    const [paidByCreator, setPaidByCreator] = useState("");
    const [participants, setParticipants] = useState([""]);

    const [autoDescription, setAutoDescription] = useState("");
    const [autoTotalAmount, setAutoTotalAmount] = useState("");
    const [autoPaidByCreator, setAutoPaidByCreator] = useState("");
    const [autoParticipants, setAutoParticipants] = useState([""]);

    const [payExpenseId, setPayExpenseId] = useState("");
    const [payAmount, setPayAmount] = useState("");

    const [groups, setGroups] = useState([]);

    const fetchGroups = async () => {
        try {
            const response = await api.get("/groups/my-groups");
            setGroups(response.data);
        } catch (error) {
            console.error("Failed to fetch groups:", error);
        }
    };

    useEffect(() => {
        fetchGroups();
    }, []);

    const loadGroupExpenses = async (selectedGroupId) => {
        setGroupId(selectedGroupId);
        setSplits([]);
        setBalances(null);
        setPayExpenseId("");

        if (!selectedGroupId) return;

        try {
            const [splitsResponse, balancesResponse] = await Promise.all([
                api.get("/expenses/viewAllSplits", {
                    params: { groupId: selectedGroupId }
                }),
                api.get("/expenses/viewOweAndOwedAmount", {
                    params: { groupId: selectedGroupId }
                })
            ]);

            setSplits(splitsResponse.data);
            setBalances(balancesResponse.data);
        } catch (error) {
            console.error("Failed to load group expenses:", error);
        }
    };

    const addParticipant = () => {
        setParticipants([...participants, ""]);
    };

    const updateParticipant = (index, value) => {
        const updated = [...participants];
        updated[index] = value;
        setParticipants(updated);
    };

    const addAutoParticipant = () => {
        setAutoParticipants([...autoParticipants, ""]);
    };

    const updateAutoParticipant = (index, value) => {
        const updated = [...autoParticipants];
        updated[index] = value;
        setAutoParticipants(updated);
    };

    const createAutoSplit = async (e) => {
        e.preventDefault();

        const requestData = {
            groupId: Number(groupId),
            totalAmount: Number(autoTotalAmount),
            paidByCreator: Number(autoPaidByCreator),
            desc: autoDescription,
            contacts: autoParticipants.map((phone) => ({
                phoneNumber: phone
            }))
        };

        try {
            await api.post("/expenses/createSplitAuto", requestData);
            await loadGroupExpenses(groupId);
            alert("Automatic expense created successfully!");
        } catch (error) {
            console.error("Failed to create automatic expense:", error);
            alert(error.response?.data?.message || "Failed to create expense");
        }
    };

    const paySplit = async (e) => {
        e.preventDefault();

        const requestData = {
            groupId: Number(groupId),
            expenseId: Number(payExpenseId),
            amount: Number(payAmount)
        };

        try {
            await api.post("/expenses/paySplit", requestData);
            await loadGroupExpenses(groupId);
            setPayAmount("");
            setPayExpenseId("");
            alert("Payment successful!");
        } catch (error) {
            console.error("Payment failed:", error);
            alert(error.response?.data?.message || "Payment failed");
        }
    };

    const createManualSplit = async (e) => {
        e.preventDefault();

        const participantCount = participants.length;
        const share =
            (Number(totalAmount) - Number(paidByCreator)) / participantCount;

        const requestData = {
            groupId: Number(groupId),
            totalAmount: Number(totalAmount),
            paidByCreator: Number(paidByCreator),
            desc: description,
            phoneNumbers: participants.map((phone) => ({
                phoneNumber: phone,
                amount: share
            }))
        };

        try {
            await api.post("/expenses/createSplitManual", requestData);
            await loadGroupExpenses(groupId);
            alert("Expense created successfully!");
        } catch (error) {
            console.error("Failed to create expense:", error);
            alert(error.response?.data?.message || "Failed to create expense");
        }
    };

    return (
        <div style={{
            maxWidth: "900px",
            margin: "0 auto",
            padding: "30px 20px",
            textAlign: "center"
        }}>
            <h1>Expenses</h1>

            <label>Select a group</label>
            <br />

            <select
                value={groupId}
                onChange={(e) => loadGroupExpenses(e.target.value)}
            >
                <option value="">Select a group</option>
                {groups.map((group) => (
                    <option key={group.groupId} value={group.groupId}>
                        {group.groupName}
                    </option>
                ))}
            </select>

            <h2>Expense Splits</h2>

            {splits?.splits?.length > 0 ? (
                <table style={{
                    margin: "20px auto",
                    borderCollapse: "collapse",
                    width: "100%"
                }}>
                    <thead>
                        <tr>
                            <th style={cellStyle}>Description</th>
                            <th style={cellStyle}>Total Amount</th>
                            <th style={cellStyle}>Paid by Creator</th>
                            <th style={cellStyle}>Expense ID</th>
                        </tr>
                    </thead>
                    <tbody>
                        {splits.splits.map((expense) => (
                            <tr key={expense.SplitId}>
                                <td style={cellStyle}>{expense.desc}</td>
                                <td style={cellStyle}>₹{expense.totalAmount}</td>
                                <td style={cellStyle}>₹{expense.amountpaid}</td>
                                <td style={cellStyle}>{expense.SplitId}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>No expenses found for this group.</p>
            )}

            <h2>Balances</h2>

            {balances ? (
                <div>
                    <p>You owe: ₹{balances.owedAmount}</p>
                    <p>Others owe you: ₹{balances.paidAmount}</p>
                </div>
            ) : (
                <p>Select a group to view balances.</p>
            )}

            <h2>Create Manual Expense</h2>

            <form onSubmit={createManualSplit}>
                <input
                    type="text"
                    placeholder="Expense description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                />
                <br /><br />

                <input
                    type="number"
                    placeholder="Total amount"
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    required
                />
                <br /><br />

                <input
                    type="number"
                    placeholder="Amount paid by you"
                    value={paidByCreator}
                    onChange={(e) => setPaidByCreator(e.target.value)}
                    required
                />

                <h3>Participants</h3>

                {participants.map((phone, index) => (
                    <div key={index}>
                        <input
                            type="tel"
                            placeholder="Participant phone number"
                            value={phone}
                            onChange={(e) =>
                                updateParticipant(index, e.target.value)
                            }
                            required
                        />
                    </div>
                ))}

                <br />
                <button type="button" onClick={addParticipant}>
                    Add Participant
                </button>
                <br /><br />

                <button type="submit" disabled={!groupId}>
                    Create Expense
                </button>
            </form>

            <h2>Create Automatic Expense</h2>

            <form onSubmit={createAutoSplit}>
                <input
                    type="text"
                    placeholder="Expense description"
                    value={autoDescription}
                    onChange={(e) => setAutoDescription(e.target.value)}
                    required
                />
                <br /><br />

                <input
                    type="number"
                    placeholder="Total amount"
                    value={autoTotalAmount}
                    onChange={(e) => setAutoTotalAmount(e.target.value)}
                    required
                />
                <br /><br />

                <input
                    type="number"
                    placeholder="Amount paid by you"
                    value={autoPaidByCreator}
                    onChange={(e) => setAutoPaidByCreator(e.target.value)}
                    required
                />

                <h3>Participants</h3>

                {autoParticipants.map((phone, index) => (
                    <div key={index}>
                        <input
                            type="tel"
                            placeholder="Participant phone number"
                            value={phone}
                            onChange={(e) =>
                                updateAutoParticipant(index, e.target.value)
                            }
                            required
                        />
                    </div>
                ))}

                <br />
                <button type="button" onClick={addAutoParticipant}>
                    Add Participant
                </button>
                <br /><br />

                <button type="submit" disabled={!groupId}>
                    Create Automatic Split
                </button>
            </form>

            <h2>Pay Split</h2>

            <form onSubmit={paySplit}>
                <select
                    value={payExpenseId}
                    onChange={(e) => setPayExpenseId(e.target.value)}
                    required
                >
                    <option value="">Select an expense</option>
                    {splits?.splits?.map((expense) => (
                        <option
                            key={expense.SplitId}
                            value={expense.SplitId}
                        >
                            {expense.desc} — ₹{expense.totalAmount}
                            {" "} (ID: {expense.SplitId})
                        </option>
                    ))}
                </select>
                <br /><br />

                <input
                    type="number"
                    placeholder="Amount to pay"
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    required
                />
                <br /><br />

                <button type="submit" disabled={!groupId}>
                    Pay
                </button>
            </form>
        </div>
    );
}

const cellStyle = {
    border: "1px solid #888",
    padding: "12px"
};

export default Expenses;
