/*
const API_URL = "http://localhost:3000"; // Placeholder for backend API



// === LOGIN REDIRECT ===
async function login(role) {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(API_URL + "/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });
  const data = await res.json();
  if (!res.ok) {
    alert(data.message);
    return;
  }
  localStorage.setItem("username", data.username);
  localStorage.setItem("role", data.role);

  if (data.role === "user") window.location.href = "3_Usr_1.html";
  if (data.role === "admin") window.location.href = "3_adm_1.html";
  if (data.role === "approver") window.location.href = "4_adm_leavreq.html";
}


// === APPLY LEAVE ===
async function applyLeave() {
  const username = localStorage.getItem("username");
  const type = document.getElementById("leaveType").value;
  const from = document.getElementById("fromDate").value;
  const to = document.getElementById("toDate").value;
  const reason = document.getElementById("reason").value;

  const res = await fetch(API_URL + "/leave", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user: username, type, from, to, reason })
  });

  const data = await res.json();
  alert(data.message);
  window.location.href = "3_Usr_1.html";
}

// === LOAD LEAVES ===
async function renderTables() {
  const res = await fetch(API_URL + "/leave");
  const leaves = await res.json();
  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");

  // USER STATUS PAGE
  const statusTable = document.getElementById("statusTable");
  if (statusTable) {
    statusTable.innerHTML = "";
    leaves
      .filter(r => r.user === username)
      .forEach(r => {
        statusTable.innerHTML += `
          <tr>
            <td>${r._id}</td>
            <td>${r.type}</td>
            <td>${new Date(r.from).toLocaleDateString()}</td>
            <td>${new Date(r.to).toLocaleDateString()}</td>
            <td>${r.status}</td>
          </tr>`;
      });

    console.log("Leaves fetched:", leaves);
    console.log("Role:", role, "User:", username);

  }
  // USER CANCEL
  const cancelTable = document.getElementById("cancelTable");
  if (cancelTable) {
    cancelTable.innerHTML = "";
    leaves.filter(r => r.user === username).forEach(r => {
      let actionCell = (r.status === "Pending")
        ? `<button onclick="cancelRequest('${r._id}')">Cancel</button>` : "Not Allowed";
      cancelTable.innerHTML +=
        `<tr>
          <td>${r._id}</td>
          <td>${r.type}</td>
          <td>${new Date(r.from).toLocaleDateString()}</td>
          <td>${new Date(r.to).toLocaleDateString()}</td>
          <td>${r.status}</td>
          <td>${actionCell}</td>
        </tr>`;
    });
  }
  // ADMIN/APPROVER
  let allLeaves = []; // global cache

async function renderTables() {
  const res = await fetch(API_URL + "/leave");
  allLeaves = await res.json();
  const role = localStorage.getItem("role");
  const username = localStorage.getItem("username");

  const adminTable = document.getElementById("adminTable");
  if (adminTable && (role === "admin" || role === "approver")) {
    const filtered = getFilteredData();
    adminTable.innerHTML = "";
    filtered.forEach(r => {
      let actionBtns = (r.status === "Pending")
        ? `<button onclick="updateStatus('${r._id}','Approved')">Approve</button>
           <button onclick="updateStatus('${r._id}','Rejected')">Reject</button>`
        : "-";
      adminTable.innerHTML += `
        <tr>
          <td>${r.user}</td>
          <td>${r.type}</td>
          <td>${new Date(r.from).toLocaleDateString()}</td>
          <td>${new Date(r.to).toLocaleDateString()}</td>
          <td>${r.status}</td>
          <td>${actionBtns}</td>
        </tr>`;
    });
  }
}

function getFilteredData() {
  const status = document.getElementById("filterStatus").value;
  const type = document.getElementById("filterType").value;
  const from = document.getElementById("filterFrom").value;
  const to = document.getElementById("filterTo").value;

  return allLeaves.filter(r => {
    let ok = true;
    if (status !== "all" && r.status !== status) ok = false;
    if (type !== "all" && r.type !== type) ok = false;
    if (from && new Date(r.from) < new Date(from)) ok = false;
    if (to && new Date(r.to) > new Date(to)) ok = false;
    return ok;
  });
}


  // ADMIN HISTORY PAGE
  const historyTable = document.getElementById("historyTable");
  if (historyTable) {
    historyTable.innerHTML = "";
    leaves.forEach(r => {
      historyTable.innerHTML += `
        <tr>
          <td>${r.user}</td>
          <td>${r.type}</td>
          <td>${new Date(r.from).toLocaleDateString()}</td>
          <td>${new Date(r.to).toLocaleDateString()}</td>
          <td>${r.status}</td>
        </tr>`;
    });
  }
}
// === CANCEL REQUEST ===
async function cancelRequest(id) {
  await fetch(API_URL + `/leave/${id}/cancel`, { method: "PUT" });
  renderTables();
}

// === APPROVE / REJECT ===
async function updateStatus(id, action) {
  await fetch(API_URL + `/leave/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: action })
  });
  renderTables();
}


// === REGISTER USER ===
document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = document.getElementById("role").value;
  const messageEl = document.getElementById("message");

  try {
    const res = await fetch("http://localhost:3000/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role })
    });

    const data = await res.json();

    if (res.ok) {
      messageEl.textContent = data.message;
      messageEl.className = "mt-4 text-center font-medium text-green-600";
      document.getElementById("registerForm").reset();
    } else {
      messageEl.textContent = data.error || "Registration failed";
      messageEl.className = "mt-4 text-center font-medium text-red-600";
    }
  } catch (err) {
    messageEl.textContent = "Server error. Please try again later.";
    messageEl.className = "mt-4 text-center font-medium text-red-600";
  }

  window.location.href = "index.html";
});


// 3_adm_1.html

// Apply filters
async function getFilteredData() {
  const status = document.getElementById("filterStatus").value;
  const type = document.getElementById("filterType").value;
  const from = document.getElementById("filterFrom").value;
  const to = document.getElementById("filterTo").value;

  return leaveRequests.filter(r => {
    let ok = true;
    if (status !== "all" && r.status !== status) ok = false;
    if (type !== "all" && r.type !== type) ok = false;
    if (from && r.from < from) ok = false;
    if (to && r.to > to) ok = false;
    return ok;
  });
}

// Override renderTables for Admin
async function renderTables() {
  const adminTable = document.getElementById("adminTable");
  if (adminTable) {
    adminTable.innerHTML = "";
    getFilteredData().forEach(r => {
      let actionBtns = (r.status === "Pending")
        ? `<button onclick="updateStatus('${r.id}','Approved')">Approve</button>
               <button onclick="updateStatus('${r.id}','Rejected')">Reject</button>`
        : "-";
      adminTable.innerHTML += `
            <tr>
              <td>${r.user}</td>
              <td>${r.type}</td>
              <td>${r.from}</td>
              <td>${r.to}</td>
              <td>${r.reason}</td>
              <td>${r.status}</td>
              <td>${actionBtns}</td>
            </tr>`;
    });
  }
}

// Export filtered data
async function downloadAdminPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text("Leave Requests Report (Filtered)", 14, 15);
  doc.autoTable({
    head: [['User', 'Type', 'From', 'To', 'Reason', 'Status']],
    body: getFilteredData().map(r => [r.user, r.type, r.from, r.to, r.reason, r.status])
  });
  doc.save("Leave_Requests_Report.pdf");
}

async function downloadAdminExcel() {
  const data = getFilteredData().map(r => ({
    User: r.user,
    Type: r.type,
    From: r.from,
    To: r.to,
    Reason: r.reason,
    Status: r.status
  }));
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Requests");
  XLSX.writeFile(workbook, "Leave_Requests_Report.xlsx");
}




// Auto render when page loads
window.onload = renderTables;

*/


const API_URL = "http://localhost:3000"; 
let allLeaves = []; // cache for filters

// === LOGIN ===
async function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  const res = await fetch(API_URL + "/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  });

  const data = await res.json();
  if (!res.ok) {
    alert(data.message);
    return;
  }

  localStorage.setItem("username", data.username);
  localStorage.setItem("role", data.role);

  if (data.role === "user") window.location.href = "3_Usr_1.html";
  if (data.role === "admin") window.location.href = "3_adm_1.html";
  if (data.role === "approver") window.location.href = "4_adm_leavreq.html";
}

// === REGISTER ===
document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = document.getElementById("role").value;
  const messageEl = document.getElementById("message");

  try {
    const res = await fetch(API_URL + "/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role })
    });

    const data = await res.json();

    if (res.ok) {
      messageEl.textContent = data.message;
      messageEl.className = "mt-4 text-center font-medium text-green-600";
      document.getElementById("registerForm").reset();
      window.location.href = "index.html"; // redirect only on success
    } else {
      messageEl.textContent = data.error || "Registration failed";
      messageEl.className = "mt-4 text-center font-medium text-red-600";
    }
  } catch (err) {
    messageEl.textContent = "Server error. Please try again later.";
    messageEl.className = "mt-4 text-center font-medium text-red-600";
  }


});

// === APPLY LEAVE ===
async function applyLeave() {
  const username = localStorage.getItem("username");
  const type = document.getElementById("leaveType").value;
  const from = document.getElementById("fromDate").value;
  const to = document.getElementById("toDate").value;
  const reason = document.getElementById("reason").value;

  const res = await fetch(API_URL + "/leave", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user: username, type, from, to, reason })
  });

  const data = await res.json();
  alert(data.message);
  window.location.href = "3_Usr_1.html";
}

// === GET FILTERED DATA ===
function getFilteredData() {
  const status = document.getElementById("filterStatus")?.value || "all";
  const type = document.getElementById("filterType")?.value || "all";
  const from = document.getElementById("filterFrom")?.value;
  const to = document.getElementById("filterTo")?.value;

  return allLeaves.filter(r => {
    let ok = true;
    if (status !== "all" && r.status !== status) ok = false;
    if (type !== "all" && r.type !== type) ok = false;
    if (from && new Date(r.from) < new Date(from)) ok = false;
    if (to && new Date(r.to) > new Date(to)) ok = false;
    return ok;
  });
}

// === RENDER TABLES ===
async function renderTables() {
  const res = await fetch(API_URL + "/leave");
  allLeaves = await res.json();

  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");

  // USER: Status Table
  const statusTable = document.getElementById("statusTable");
  if (statusTable) {
    statusTable.innerHTML = "";
    allLeaves
      .filter(r => r.user === username)
      .forEach(r => {
        statusTable.innerHTML += `
          <tr>
            <td>${r._id}</td>
            <td>${r.type}</td>
            <td>${new Date(r.from).toLocaleDateString()}</td>
            <td>${new Date(r.to).toLocaleDateString()}</td>
            <td>${r.status}</td>
          </tr>`;
      });
  }

  // USER: Cancel Table
  const cancelTable = document.getElementById("cancelTable");
  if (cancelTable) {
    cancelTable.innerHTML = "";
    allLeaves.filter(r => r.user === username).forEach(r => {
      let actionCell = (r.status === "Pending")
        ? `<button onclick="cancelRequest('${r._id}')">Cancel</button>`
        : "Not Allowed";
      cancelTable.innerHTML += `
        <tr>
          <td>${r._id}</td>
          <td>${r.type}</td>
          <td>${new Date(r.from).toLocaleDateString()}</td>
          <td>${new Date(r.to).toLocaleDateString()}</td>
          <td>${r.status}</td>
          <td>${actionCell}</td>
        </tr>`;
    });
  }

  // ADMIN / APPROVER: Admin Table
  const adminTable = document.getElementById("adminTable");
  if (adminTable && (role === "admin" || role === "approver")) {
    const filtered = getFilteredData();
    adminTable.innerHTML = "";
    filtered.forEach(r => {
      let actionBtns = (r.status === "Pending")
        ? `<button onclick="updateStatus('${r._id}','Approved')">Approve</button>
           <button onclick="updateStatus('${r._id}','Rejected')">Reject</button>`
        : "-";
      adminTable.innerHTML += `
        <tr>
          <td>${r.user}</td>
          <td>${r.type}</td>
          <td>${new Date(r.from).toLocaleDateString()}</td>
          <td>${new Date(r.to).toLocaleDateString()}</td>
          <td>${r.reason || "-"}</td>
          <td>${r.status}</td>
          <td>${actionBtns}</td>
        </tr>`;
    });
  }

  // ADMIN: History Table
  const historyTable = document.getElementById("historyTable");
  if (historyTable) {
    historyTable.innerHTML = "";
    allLeaves.forEach(r => {
      historyTable.innerHTML += `
        <tr>
          <td>${r.user}</td>
          <td>${r.type}</td>
          <td>${new Date(r.from).toLocaleDateString()}</td>
          <td>${new Date(r.to).toLocaleDateString()}</td>
          <td>${r.status}</td>
        </tr>`;
    });
  }
}

// === CANCEL LEAVE ===
async function cancelRequest(id) {
  await fetch(API_URL + `/leave/${id}/cancel`, { method: "PUT" });
  renderTables();
}

// === APPROVE / REJECT ===
async function updateStatus(id, action) {
  await fetch(API_URL + `/leave/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status: action })
  });
  renderTables();
}

// === EXPORT: PDF ===
async function downloadAdminPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.text("Leave Requests Report (Filtered)", 14, 15);
  doc.autoTable({
    head: [['User', 'Type', 'From', 'To', 'Reason', 'Status']],
    body: getFilteredData().map(r => [
      r.user, r.type,
      new Date(r.from).toLocaleDateString(),
      new Date(r.to).toLocaleDateString(),
      r.reason || "-", r.status
    ])
  });
  doc.save("Leave_Requests_Report.pdf");
}

// === EXPORT: EXCEL ===
async function downloadAdminExcel() {
  const data = getFilteredData().map(r => ({
    User: r.user,
    Type: r.type,
    From: new Date(r.from).toLocaleDateString(),
    To: new Date(r.to).toLocaleDateString(),
    Reason: r.reason || "-",
    Status: r.status
  }));
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Requests");
  XLSX.writeFile(workbook, "Leave_Requests_Report.xlsx");
}

// Auto-render tables on page load
window.onload = renderTables;
