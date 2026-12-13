// Existing HTTPS Spring Boot API. Update this value only if your API domain changes.
const API_BASE_URL = "https://api.employee-api.aclclouds.online";
const EMPLOYEES_URL = `${API_BASE_URL}/api/employees`;
const HEALTH_URL = `${API_BASE_URL}/actuator/health`;
let employees = [];
const $ = id => document.getElementById(id);
const modal = $("modal"),
    form = $("form"),
    rows = $("rows");

function message(text, error = false) {
    $("message").textContent = text;
    $("message").className = "message" + (error ? " error" : "");
    clearTimeout(message.timer);
    message.timer = setTimeout(() => $("message").classList.add("hidden"), 5000)
}

function connection(ok) {
    $("connection").textContent = ok ? "Connected" : "Not connected";
    $("dot").classList.toggle("on", ok);
    $("health").textContent = ok ? "Online" : "Unavailable";
    $("health").classList.toggle("on", ok);
    $("healthText").textContent = ok ? "Spring Boot API is responding" : "Could not reach API"
}

function esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    } [c]))
}

function empId(e) {
    return e.id ?? e.employeeId
}

function money(v) {
    if (v == null || v === "") return "—";
    let n = Number(v);
    return Number.isFinite(n) ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(n) : esc(v)
}
async function api(url, opts = {}) {
    const r = await fetch(url, {
        ...opts,
        headers: {
            "Content-Type": "application/json",
            ...(opts.headers || {})
        }
    });
    if (!r.ok) throw new Error((await r.text()) || `HTTP ${r.status}`);
    if (r.status === 204) return null;
    const t = await r.text();
    return t ? JSON.parse(t) : null
}

function render(list = employees) {
    $("total").textContent = employees.length;
    $("departments").textContent = new Set(employees.map(e => e.department).filter(Boolean)).size;
    $("count").textContent = `${list.length} employee${list.length === 1 ? "" : "s"} shown`;
    if (!list.length) {
        rows.innerHTML = '<tr><td colspan="5" class="empty">No employees found. Add your first employee to get started.</td></tr>';
        return
    }
    rows.innerHTML = list.map(e => {
        let name = `${e.firstName ?? ""} ${e.lastName ?? ""}`.trim() || "Unnamed employee",
            initials = name.split(/\s+/).map(x => x[0]).join("").slice(0, 2).toUpperCase(),
            id = empId(e);
        return `<tr><td><span class="avatar">${esc(initials)}</span><span class="name">${esc(name)}</span></td><td>${esc(e.email)}</td><td><span class="pill">${esc(e.department)}</span></td><td>${money(e.salary)}</td><td><div class="rowactions"><button data-action="edit" data-id="${esc(id)}">Edit</button><button class="del" data-action="delete" data-id="${esc(id)}">Delete</button></div></td></tr>`
    }).join("")
}
async function load() {
    rows.innerHTML = '<tr><td colspan="5" class="empty">Loading employees…</td></tr>';
    try {
        let data = await api(EMPLOYEES_URL);
        employees = Array.isArray(data) ? data : (data?.content ?? []);
        render();
        connection(true);
    } catch (e) {
        rows.innerHTML = '<tr><td colspan="5" class="empty">Unable to load employees. Check API/CORS settings.</td></tr>';
        $("count").textContent = "Unable to load records";
        connection(false);
        message(`Could not load employees: ${e.message}. Check the browser console and CORS setup.`, true);
        console.error(e)
    }
}

function open(e = null) {
    form.reset();
    $("formError").classList.add("hidden");
    $("id").value = e ? empId(e) : "";
    $("modalTitle").textContent = e ? "Edit employee" : "Add employee";
    $("save").textContent = e ? "Update employee" : "Save employee";
    if (e)
        for (let k of ["firstName", "lastName", "email", "department", "salary"]) $(k).value = e[k] ?? "";
    modal.classList.remove("hidden")
}

function close() {
    modal.classList.add("hidden")
}
$("add").onclick = () => open();
$("close").onclick = close;
$("cancel").onclick = close;
$("refresh").onclick = load;
modal.onclick = e => {
    if (e.target === modal) close()
};
document.onkeydown = e => {
    if (e.key === "Escape") close()
};
$("search").oninput = e => {
    let q = e.target.value.toLowerCase().trim();
    render(employees.filter(x => [x.firstName, x.lastName, x.email, x.department].some(v => String(v ?? "").toLowerCase().includes(q))))
};
rows.onclick = async e => {
    let b = e.target.closest("button[data-action]");
    if (!b) return;
    let item = employees.find(x => String(empId(x)) === b.dataset.id);
    if (!item) return;
    if (b.dataset.action === "edit") {
        open(item);
        return
    }
    let name = `${item.firstName ?? ""} ${item.lastName ?? ""}`.trim();
    if (!confirm(`Permanently delete ${name || "this employee"} from the database?`)) return;
    b.disabled = true;
    try {
        await api(`${EMPLOYEES_URL}/${encodeURIComponent(b.dataset.id)}`, {
            method: "DELETE"
        });
        message("Employee deleted.");
        await load()
    } catch (err) {
        message(`Delete failed: ${err.message}`, true);
        b.disabled = false
    }
};
form.onsubmit = async e => {
    e.preventDefault();
    let id = $("id").value,
        payload = {
            firstName: $("firstName").value.trim(),
            lastName: $("lastName").value.trim(),
            email: $("email").value.trim(),
            department: $("department").value.trim(),
            salary: Number($("salary").value)
        };
    let b = $("save");
    b.disabled = true;
    b.textContent = id ? "Updating…" : "Saving…";
    $("formError").classList.add("hidden");
    try {
        await api(id ? `${EMPLOYEES_URL}/${encodeURIComponent(id)}` : EMPLOYEES_URL, {
            method: id ? "PUT" : "POST",
            body: JSON.stringify(payload)
        });
        close();
        message(id ? "Employee updated." : "Employee added.");
        await load()
    } catch (err) {
        $("formError").textContent = `Save failed: ${err.message}`;
        $("formError").classList.remove("hidden")
    } finally {
        b.disabled = false;
        b.textContent = id ? "Update employee" : "Save employee"
    }
};
load();