// 1. Function to Load the Monitoring Table
async function loadMonitoringTable() {
    const token = localStorage.getItem('token');
    const tableBody = document.getElementById('monitorTableBody');
    if (!tableBody) return;

    // Security Check: Ensure token exists
    if (!token || token === "undefined") {
        console.error("No valid token found in LocalStorage");
        window.location.href = "index.html"; // Redirect to login if not authenticated
        return;
    }

    try {
        const response = await fetch('/api/breach/monitored', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        
        if (response.ok) {
            tableBody.innerHTML = data.map(item => `
                <tr>
                    <td>${item.monitoredEmail || item.email}</td>
                    <td style="color: ${item.status === 'Safe' ? '#10b981' : '#ef4444'}; font-weight:bold;">
                        ${item.status}
                    </td>
                    <td>${new Date(item.lastCheck).toLocaleDateString()}</td>
                    <td>
                        <button onclick="deleteEmail('${item.id}')" style="color:red; border:none; background:none; cursor:pointer; font-weight:bold;">
                            Remove
                        </button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (err) {
        console.error("Failed to load table:", err);
    }
}

// 2. "Scan Now" Button Logic
const addBtn = document.getElementById('addMonitorBtn');
if (addBtn) {
    addBtn.addEventListener('click', async () => {
        const emailInput = document.getElementById('emailInput');
        const email = emailInput.value.trim();
        const token = localStorage.getItem('token');

        if (!email) return alert("Please enter an email!");
        if (!token) return alert("You are not logged in. Please log in again.");

        try {
            const response = await fetch('/api/breach/add', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ email: email })
            });

            const result = await response.json();

            if (response.ok) {
                // IMPROVED LOGIC: Check totalBreaches OR the breaches array (case-insensitive)
                let status = "Safe";
                
                const hasBreachData = (result.breaches && result.breaches.length > 0) || 
                                     (result.Breaches && result.Breaches.length > 0) ||
                                     (result.totalBreaches > 0);

                if (hasBreachData) {
                    status = "Breached";
                }

                alert(`Scan Complete! Status for ${email}: ${status}`);
                emailInput.value = ""; // Clear input
                loadMonitoringTable(); // Refresh table
            } else {
                alert("Error: " + (result.message || "Failed to add email"));
            }
        } catch (err) {
            console.error("Connection Error:", err);
            alert("Connection Failed. Make sure the server is running.");
        }
    });
}

// 3. Delete Email Function
async function deleteEmail(id) {
    const token = localStorage.getItem('token');
    if (!confirm("Are you sure you want to stop monitoring this email?")) return;

    try {
        const response = await fetch(`/api/breach/delete/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            loadMonitoringTable(); // Refresh table after delete
        } else {
            alert("Failed to delete email.");
        }
    } catch (err) {
        console.error("Delete Error:", err);
    }
}

// 4. Initial Load
window.onload = loadMonitoringTable;