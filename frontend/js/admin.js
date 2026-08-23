// ==========================================
// SMART PROCUREMENT - ADMIN JAVASCRIPT
// ==========================================


// ==========================================
// DOM CONTENT LOADED
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // ADMIN LOGIN
    // ==========================================

    const adminLoginForm =
        document.getElementById("adminLoginForm");

    if (adminLoginForm) {

        adminLoginForm.addEventListener(
            "submit",
            async function (event) {

                event.preventDefault();

                const adminId =
                    document
                        .getElementById("adminId")
                        .value
                        .trim();

                const password =
                    document
                        .getElementById("adminPassword")
                        .value;

                const errorBox =
                    document.getElementById(
                        "adminLoginError"
                    );

                errorBox.style.display = "none";
                errorBox.textContent = "";

                try {

                    const response =
                        await fetch(
                            "http://localhost:5000/api/admin/login",
                            {
                                method: "POST",

                                headers: {
                                    "Content-Type":
                                        "application/json"
                                },

                                body: JSON.stringify({
                                    adminId: adminId,
                                    password: password
                                })
                            }
                        );

                    const data =
                        await response.json();

                    if (data.success) {

                        localStorage.setItem(
                            "adminLoggedIn",
                            "true"
                        );

                        alert(
                            "Admin login successful!"
                        );

                        window.location.href =
                            "dashboard.html";

                    } else {

                        errorBox.textContent =
                            data.message ||
                            "Invalid Admin ID or Password.";

                        errorBox.style.display =
                            "block";
                    }

                }
                catch (error) {

                    console.error(
                        "Admin login error:",
                        error
                    );

                    errorBox.textContent =
                        "Cannot connect to server. Make sure backend is running.";

                    errorBox.style.display =
                        "block";
                }

            }
        );

    }


    // ==========================================
    // ADMIN DASHBOARD
    // ==========================================

    const adminDate =
        document.getElementById("adminDate");

    if (adminDate) {

        // Today's date

        const today = new Date();

        adminDate.textContent =
            today.toLocaleDateString(
                "en-IN",
                {
                    day: "2-digit",
                    month: "long",
                    year: "numeric"
                }
            );


        // Load dashboard data

        loadAdminDashboard();


        // Refresh bookings

        const refreshBookings =
            document.getElementById(
                "refreshBookings"
            );

        if (refreshBookings) {

            refreshBookings.addEventListener(
                "click",
                function () {

                    loadAdminDashboard();

                }
            );

        }

    }


    // ==========================================
    // FARMERS PAGE
    // ==========================================

    const farmersTableBody =
        document.getElementById(
            "farmersTableBody"
        );

    if (farmersTableBody) {

        loadRegisteredFarmers();


        // Refresh farmers

        const refreshFarmers =
            document.getElementById(
                "refreshFarmers"
            );

        if (refreshFarmers) {

            refreshFarmers.addEventListener(
                "click",
                function () {

                    loadRegisteredFarmers();

                }
            );

        }

    }


    // ==========================================
    // QUICK ACTIONS
    // ==========================================

    setupQuickActions();

});


// ==========================================
// LOAD ADMIN DASHBOARD
// ==========================================

async function loadAdminDashboard() {

    try {

        const response =
            await fetch(
                "http://localhost:5000/api/admin/dashboard"
            );

        const data =
            await response.json();

        console.log(
            "Admin dashboard data:",
            data
        );


        if (!data.success) {

            console.error(
                data.message ||
                "Failed to load dashboard"
            );

            return;
        }


        // ==========================================
        // GET DASHBOARD OBJECT
        // ==========================================

        const dashboard =
            data.dashboard || {};


        // ==========================================
        // STATISTICS
        // ==========================================

        const totalFarmers =
            document.getElementById(
                "totalFarmers"
            );

        const todayBookings =
            document.getElementById(
                "todayBookings"
            );

        const activeQueue =
            document.getElementById(
                "activeQueue"
            );

        const completedProcurement =
            document.getElementById(
                "completedProcurement"
            );


        if (totalFarmers) {

            totalFarmers.textContent =
                dashboard.totalFarmers ?? 0;

        }


        if (todayBookings) {

            /*
                Backend currently returns
                totalBookings.

                Today's booking count can be
                calculated from recent bookings.
            */

            const bookings =
                data.recentBookings || [];

            const today =
                new Date().toISOString()
                    .split("T")[0];

            const todayCount =
                bookings.filter(function (booking) {

                    return booking.date === today;

                }).length;

            todayBookings.textContent =
                todayCount;

        }


        if (activeQueue) {

            activeQueue.textContent =
                dashboard.activeQueue ?? 0;

        }


        if (completedProcurement) {

            completedProcurement.textContent =
                dashboard.completedProcurement ?? 0;

        }


        // ==========================================
        // CARD COUNTS
        // ==========================================

        const farmerCount =
            document.getElementById(
                "farmerCount"
            );

        const bookingCount =
            document.getElementById(
                "bookingCount"
            );

        const queueCount =
            document.getElementById(
                "queueCount"
            );


        if (farmerCount) {

            farmerCount.textContent =
                dashboard.totalFarmers ?? 0;

        }


        if (bookingCount) {

            const bookings =
                data.recentBookings || [];

            const today =
                new Date().toISOString()
                    .split("T")[0];

            const todayCount =
                bookings.filter(function (booking) {

                    return booking.date === today;

                }).length;

            bookingCount.textContent =
                todayCount;

        }


        if (queueCount) {

            queueCount.textContent =
                dashboard.activeQueue ?? 0;

        }


        // ==========================================
        // BOOKINGS TABLE
        // ==========================================

        if (
            Array.isArray(
                data.recentBookings
            )
        ) {

            renderBookingsTable(
                data.recentBookings
            );

        }

    }
    catch (error) {

        console.error(
            "Dashboard loading error:",
            error
        );

    }

}


// ==========================================
// RENDER BOOKINGS TABLE
// ==========================================

function renderBookingsTable(bookings) {

    const tableBody =
        document.getElementById(
            "bookingTableBody"
        );


    if (!tableBody) {
        return;
    }


    // ==========================================
    // NO BOOKINGS
    // ==========================================

    if (
        !bookings ||
        bookings.length === 0
    ) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    No bookings yet
                </td>
            </tr>
        `;

        return;
    }


    // ==========================================
    // CLEAR TABLE
    // ==========================================

    tableBody.innerHTML = "";


    // ==========================================
    // ADD BOOKINGS
    // ==========================================

    bookings.forEach(function (booking) {

        const row =
            document.createElement("tr");


        // Status class

        let statusClass = "pending";

        if (
            booking.status ===
            "Completed" ||
            booking.status ===
            "Procurement Completed"
        ) {

            statusClass = "completed";

        }
        else if (
            booking.status ===
            "Cancelled"
        ) {

            statusClass = "cancelled";

        }
        else if (
            booking.status ===
            "In Procurement"
        ) {

            statusClass = "processing";

        }


        row.innerHTML = `

            <td>
                ${booking.bookingId || "--"}
            </td>

            <td>
                ${booking.farmerName || "--"}
            </td>

            <td>
                ${booking.centre || "--"}
            </td>

            <td>
                ${booking.date || "--"}
            </td>

            <td>
                ${booking.time || "--"}
            </td>

            <td>
                <span class="table-status ${statusClass}">
                    ${booking.status || "Pending"}
                </span>
            </td>

        `;


        tableBody.appendChild(row);

    });

}


// ==========================================
// LOAD REGISTERED FARMERS
// ==========================================

async function loadRegisteredFarmers() {

    const tableBody =
        document.getElementById(
            "farmersTableBody"
        );


    if (tableBody) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    Loading farmers...
                </td>
            </tr>
        `;

    }


    try {

        const response =
            await fetch(
                "http://localhost:5000/api/admin/farmers"
            );


        const data =
            await response.json();


        console.log(
            "Registered farmers:",
            data
        );


        if (!data.success) {

            console.error(
                data.message ||
                "Failed to load farmers"
            );

            if (tableBody) {

                tableBody.innerHTML = `
                    <tr>
                        <td colspan="5">
                            Failed to load farmers.
                        </td>
                    </tr>
                `;

            }

            return;
        }


        // ==========================================
        // TOTAL FARMERS COUNT
        // ==========================================

        const farmersPageCount =
            document.getElementById(
                "farmersPageCount"
            );


        if (farmersPageCount) {

            farmersPageCount.textContent =
                data.count ?? 0;

        }


        // ==========================================
        // FARMERS TABLE
        // ==========================================

        if (
            Array.isArray(
                data.farmers
            )
        ) {

            renderFarmersTable(
                data.farmers
            );

        }

    }
    catch (error) {

        console.error(
            "Farmers loading error:",
            error
        );


        if (tableBody) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        Cannot connect to server.
                    </td>
                </tr>
            `;

        }

    }

}


// ==========================================
// RENDER FARMERS TABLE
// ==========================================

function renderFarmersTable(farmers) {

    const tableBody =
        document.getElementById(
            "farmersTableBody"
        );


    if (!tableBody) {

        return;

    }


    // ==========================================
    // NO FARMERS
    // ==========================================

    if (
        !farmers ||
        farmers.length === 0
    ) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">
                    No farmers registered yet.
                </td>
            </tr>
        `;

        return;

    }


    // ==========================================
    // CLEAR TABLE
    // ==========================================

    tableBody.innerHTML = "";


    // ==========================================
    // ADD FARMERS
    // ==========================================

    farmers.forEach(function (farmer) {

        const row =
            document.createElement("tr");


        // Registration date

        const registeredDate =
            farmer.createdAt
                ? new Date(
                    farmer.createdAt
                ).toLocaleDateString(
                    "en-IN",
                    {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                    }
                )
                : "--";


        row.innerHTML = `

            <td>
                ${farmer._id || "--"}
            </td>

            <td>
                ${farmer.name || "--"}
            </td>

            <td>
                ${farmer.phone || "--"}
            </td>

            <td>
                ${farmer.email || "--"}
            </td>

            <td>
                ${registeredDate}
            </td>

        `;


        tableBody.appendChild(row);

    });

}


// ==========================================
// ADMIN LOGOUT
// ==========================================

function adminLogout() {

    localStorage.removeItem(
        "adminLoggedIn"
    );

    window.location.href =
        "login.html";

}


// ==========================================
// QUICK ACTIONS
// ==========================================

function setupQuickActions() {

    const manageFarmers =
        document.getElementById(
            "manageFarmers"
        );

    const manageBookings =
        document.getElementById(
            "manageBookings"
        );

    const manageQueue =
        document.getElementById(
            "manageQueue"
        );

    const manageCentres =
        document.getElementById(
            "manageCentres"
        );


    // ==========================================
    // MANAGE FARMERS
    // ==========================================

    if (manageFarmers) {

        manageFarmers.addEventListener(
            "click",
            function () {

                window.location.href =
                    "farmers.html";

            }
        );

    }


    // ==========================================
    // MANAGE BOOKINGS
    // ==========================================

    if (manageBookings) {

        manageBookings.addEventListener(
            "click",
            function () {

                alert(
                    "Booking management module coming next."
                );

            }
        );

    }


    // ==========================================
    // MANAGE QUEUE
    // ==========================================

    if (manageQueue) {

        manageQueue.addEventListener(
            "click",
            function () {

                alert(
                    "Queue management module coming next."
                );

            }
        );

    }


    // ==========================================
    // MANAGE CENTRES
    // ==========================================

    if (manageCentres) {

        manageCentres.addEventListener(
            "click",
            function () {

                alert(
                    "Centre management module coming next."
                );

            }
        );

    }

}