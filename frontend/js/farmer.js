// ==========================================
// SMART PROCUREMENT - FARMER JS
// REGISTER + LOGIN + DASHBOARD + BOOK SLOT
// + LIVE QUEUE + TRACK STATUS + LOGOUT
// ==========================================


// ==========================================
// REGISTER FORM
// ==========================================

document
    .getElementById("registerForm")
    ?.addEventListener("submit", registerFarmer);


async function registerFarmer(event) {

    event.preventDefault();

    const name =
        document.getElementById("fullName").value.trim();

    const phone =
        document.getElementById("mobile").value.trim();

    const email =
        document.getElementById("email").value.trim();

    const village =
        document.getElementById("village").value.trim();

    const district =
        document.getElementById("district").value.trim();

    const state =
        document.getElementById("state").value;

    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;


    const errorBox =
        document.getElementById("registerError");

    const successBox =
        document.getElementById("registerSuccess");


    errorBox.style.display = "none";
    successBox.style.display = "none";


    if (password !== confirmPassword) {

        errorBox.textContent =
            "Passwords do not match.";

        errorBox.style.display = "block";

        return;
    }


    if (!/^\d{10}$/.test(phone)) {

        errorBox.textContent =
            "Please enter a valid 10-digit mobile number.";

        errorBox.style.display = "block";

        return;
    }


    try {

        const response = await fetch(
            "http://localhost:5000/api/farmers/register",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    name: name,
                    phone: phone,
                    email: email,
                    village: village,
                    district: district,
                    state: state,
                    password: password

                })

            }
        );


        const data =
            await response.json();


        if (data.success) {

            successBox.textContent =
                "Registration successful! Redirecting to login...";

            successBox.style.display =
                "block";


            document
                .getElementById("registerForm")
                .reset();


            setTimeout(() => {

                window.location.href =
                    "login.html";

            }, 1500);

        }
        else {

            errorBox.textContent =
                data.message ||
                "Registration failed.";

            errorBox.style.display =
                "block";

        }

    }
    catch (error) {

        console.error(
            "Registration error:",
            error
        );


        errorBox.textContent =
            "Cannot connect to server. Make sure backend is running.";

        errorBox.style.display =
            "block";

    }

}



// ==========================================
// LOGIN FORM
// ==========================================

document
    .getElementById("loginForm")
    ?.addEventListener("submit", loginFarmer);


async function loginFarmer(event) {

    event.preventDefault();


    const phone =
        document
            .getElementById("loginMobile")
            .value
            .trim();


    const password =
        document
            .getElementById("loginPassword")
            .value;


    const errorBox =
        document.getElementById("loginError");


    errorBox.style.display = "none";


    if (!/^\d{10}$/.test(phone)) {

        errorBox.textContent =
            "Please enter a valid 10-digit mobile number.";

        errorBox.style.display =
            "block";

        return;
    }


    try {

        const response = await fetch(
            "http://localhost:5000/api/farmers/login",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    phone: phone,
                    password: password

                })

            }
        );


        const data =
            await response.json();


        if (data.success) {

            localStorage.setItem(
                "farmer",
                JSON.stringify(data.farmer)
            );


            alert("Login successful!");


            window.location.href =
                "dashboard.html";

        }
        else {

            errorBox.textContent =
                data.message ||
                "Invalid mobile number or password.";

            errorBox.style.display =
                "block";

        }

    }
    catch (error) {

        console.error(
            "Login error:",
            error
        );


        errorBox.textContent =
            "Cannot connect to server. Make sure backend is running.";

        errorBox.style.display =
            "block";

    }

}



// ==========================================
// DASHBOARD
// ==========================================

if (
    document.getElementById("farmerName")
) {

    loadDashboard();

}


async function loadDashboard() {

    const farmerData =
        localStorage.getItem("farmer");


    if (!farmerData) {

        alert("Please login first.");

        window.location.href =
            "login.html";

        return;
    }


    const farmer =
        JSON.parse(farmerData);


    document.getElementById("farmerName").textContent =
        farmer.name || "Farmer";


    document.getElementById("profileName").textContent =
        farmer.name || "--";


    document.getElementById("profileMobile").textContent =
        farmer.phone || "--";


    document.getElementById("profileEmail").textContent =
        farmer.email || "--";


    document.getElementById("profileLocation").textContent =
        "Not Available";


    try {

        const response = await fetch(
            `http://localhost:5000/api/farmers/${farmer.id}/bookings`
        );


        const data =
            await response.json();


        if (
            !data.success ||
            !data.bookings ||
            data.bookings.length === 0
        ) {

            showNoBooking();

            return;
        }


        const booking =
            data.bookings[0];


        document.getElementById("bookingId").textContent =
            booking.bookingId || "--";


        document.getElementById("slotDate").textContent =
            booking.date || "--";


        document.getElementById("slotCentre").textContent =
            booking.centre || "--";


        document.getElementById("slotDateDetail").textContent =
            booking.date || "--";


        document.getElementById("slotTime").textContent =
            booking.time || "--";


        document.getElementById("procurementStatus").textContent =
            booking.status || "Not Started";


        await loadQueue(booking.bookingId);

    }
    catch (error) {

        console.error(
            "Dashboard booking error:",
            error
        );

        showNoBooking();

    }

}



// ==========================================
// NO BOOKING
// ==========================================

function showNoBooking() {

    document.getElementById("bookingId").textContent =
        "Not Booked";


    document.getElementById("slotDate").textContent =
        "--";


    document.getElementById("slotCentre").textContent =
        "No Centre Selected";


    document.getElementById("slotDateDetail").textContent =
        "--";


    document.getElementById("slotTime").textContent =
        "--";


    document.getElementById("queuePosition").textContent =
        "--";


    document.getElementById("dashboardQueuePosition").textContent =
        "--";


    document.getElementById("procurementStatus").textContent =
        "Not Started";

}



// ==========================================
// DASHBOARD QUEUE
// ==========================================

async function loadQueue(bookingId) {

    try {

        const response = await fetch(
            `http://localhost:5000/api/queue/${bookingId}`
        );


        const data =
            await response.json();


        if (data.success) {

            const position =
                data.queue.position;


            document.getElementById("queuePosition").textContent =
                position || "--";


            document.getElementById("dashboardQueuePosition").textContent =
                position || "--";

        }
        else {

            document.getElementById("queuePosition").textContent =
                "--";


            document.getElementById("dashboardQueuePosition").textContent =
                "--";

        }

    }
    catch (error) {

        console.error(
            "Queue error:",
            error
        );

    }

}



// ==========================================
// BOOK SLOT
// ==========================================

document
    .getElementById("bookingForm")
    ?.addEventListener("submit", bookSlot);


async function bookSlot(event) {

    event.preventDefault();


    const errorBox =
        document.getElementById("bookingError");


    const successBox =
        document.getElementById("bookingSuccess");


    errorBox.style.display = "none";
    successBox.style.display = "none";


    const farmerData =
        localStorage.getItem("farmer");


    if (!farmerData) {

        errorBox.textContent =
            "Please login before booking a slot.";

        errorBox.style.display =
            "block";

        return;
    }


    const farmer =
        JSON.parse(farmerData);


    const centre =
        document
            .getElementById("procurementCentre")
            .value;


    const date =
        document
            .getElementById("bookingDate")
            .value;


    const time =
        document
            .getElementById("bookingTime")
            .value;


    const produce =
        document
            .getElementById("produceType")
            .value;


    const quantity =
        document
            .getElementById("quantity")
            .value;


    if (
        !centre ||
        !date ||
        !time ||
        !produce ||
        !quantity
    ) {

        errorBox.textContent =
            "Please fill all booking details.";

        errorBox.style.display =
            "block";

        return;
    }


    if (Number(quantity) <= 0) {

        errorBox.textContent =
            "Quantity must be greater than 0.";

        errorBox.style.display =
            "block";

        return;
    }


    try {

        const response = await fetch(
            "http://localhost:5000/api/bookings",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({

                    farmerId:
                        farmer.id,

                    centre:
                        centre,

                    date:
                        date,

                    time:
                        time,

                    produce:
                        produce,

                    quantity:
                        Number(quantity)

                })

            }
        );


        const data =
            await response.json();


        if (data.success) {

            const booking =
                data.booking;


            successBox.innerHTML =

                "Slot booked successfully!<br>" +

                "Booking ID: <strong>" +

                booking.bookingId +

                "</strong><br>" +

                "Queue Position: <strong>" +

                booking.queuePosition +

                "</strong>";


            successBox.style.display =
                "block";


            document
                .getElementById("bookingForm")
                .reset();


            localStorage.setItem(
                "latestBooking",
                JSON.stringify(booking)
            );

        }
        else {

            errorBox.textContent =
                data.message ||
                "Unable to book slot.";

            errorBox.style.display =
                "block";

        }

    }
    catch (error) {

        console.error(
            "Booking error:",
            error
        );


        errorBox.textContent =
            "Cannot connect to server. Make sure backend is running.";

        errorBox.style.display =
            "block";

    }

}



// ==========================================
// LIVE QUEUE PAGE
// ==========================================

if (
    document.getElementById("refreshQueue")
) {

    loadLiveQueue();


    document
        .getElementById("refreshQueue")
        .addEventListener(
            "click",
            loadLiveQueue
        );

}


async function loadLiveQueue() {

    const farmerData =
        localStorage.getItem("farmer");


    if (!farmerData) {

        document.getElementById("queueStatus").textContent =
            "Please login first.";

        return;
    }


    const farmer =
        JSON.parse(farmerData);


    try {

        const response = await fetch(
            `http://localhost:5000/api/farmers/${farmer.id}/bookings`
        );


        const data =
            await response.json();


        if (
            !data.success ||
            !data.bookings ||
            data.bookings.length === 0
        ) {

            document.getElementById("queuePosition").textContent =
                "--";


            document.getElementById("queueBookingId").textContent =
                "--";


            document.getElementById("queueCentre").textContent =
                "--";


            document.getElementById("waitingTime").textContent =
                "--";


            document.getElementById("queueStatus").textContent =
                "No active booking found. Please book a slot first.";

            return;
        }


        const booking =
            data.bookings[0];


        const queueResponse =
            await fetch(
                `http://localhost:5000/api/queue/${booking.bookingId}`
            );


        const queueData =
            await queueResponse.json();


        if (!queueData.success) {

            document.getElementById("queueStatus").textContent =
                queueData.message ||
                "Unable to load queue information.";

            return;
        }


        const queue =
            queueData.queue;


        document.getElementById("queuePosition").textContent =
            queue.position;


        document.getElementById("queueBookingId").textContent =
            queue.bookingId;


        document.getElementById("queueCentre").textContent =
            booking.centre;


        document.getElementById("waitingTime").textContent =
            queue.estimatedWaitingTime +
            " Minutes";


        if (
            queue.status ===
            "Waiting in Queue"
        ) {

            if (queue.position === 1) {

                document.getElementById("queueStatus").textContent =
                    "You are next in line. Please be ready for procurement.";

            }
            else {

                document.getElementById("queueStatus").textContent =
                    "Your slot is active. Please wait for your turn.";

            }

        }
        else if (
            queue.status ===
            "In Procurement"
        ) {

            document.getElementById("queueStatus").textContent =
                "Your procurement is currently in progress.";

        }
        else if (
            queue.status ===
                "Procurement Completed" ||
            queue.status ===
                "Completed"
        ) {

            document.getElementById("queueStatus").textContent =
                "Your procurement has been completed.";

        }
        else if (
            queue.status ===
            "Cancelled"
        ) {

            document.getElementById("queueStatus").textContent =
                "This booking has been cancelled.";

        }
        else {

            document.getElementById("queueStatus").textContent =
                "Current status: " +
                queue.status;

        }

    }
    catch (error) {

        console.error(
            "Live queue error:",
            error
        );


        document.getElementById("queueStatus").textContent =
            "Cannot connect to server.";

    }

}



// ==========================================
// TRACK STATUS
// ==========================================

document
    .getElementById("trackingForm")
    ?.addEventListener(
        "submit",
        trackBookingStatus
    );


async function trackBookingStatus(event) {

    event.preventDefault();


    const bookingId =
        document
            .getElementById("bookingInput")
            .value
            .trim()
            .toUpperCase();


    const errorBox =
        document.getElementById("searchError");


    const resultBox =
        document.getElementById("statusResult");


    errorBox.style.display =
        "none";


    resultBox.style.display =
        "none";


    if (!bookingId) {

        errorBox.textContent =
            "Please enter a booking ID.";

        errorBox.style.display =
            "block";

        return;
    }


    try {

        const response = await fetch(
            `http://localhost:5000/api/status/${bookingId}`
        );


        const data =
            await response.json();


        if (!data.success) {

            errorBox.textContent =
                data.message ||
                "Booking not found.";

            errorBox.style.display =
                "block";

            return;
        }


        const status =
            data.status;


        // ==========================================
        // BOOKING SUMMARY
        // ==========================================

        document.getElementById(
            "displayBookingId"
        ).textContent =
            status.bookingId;


        document.getElementById(
            "displayCentre"
        ).textContent =
            status.centre;


        document.getElementById(
            "displayDate"
        ).textContent =
            status.date;


        // ==========================================
        // PAYMENT
        // ==========================================

        document.getElementById(
            "paymentAmount"
        ).textContent =
            "₹" +
            Number(
                status.paymentAmount || 0
            ).toLocaleString("en-IN");


        document.getElementById(
            "paymentStatus"
        ).textContent =
            status.paymentStatus || "Pending";


        const paymentStatusElement =
            document.getElementById(
                "paymentStatus"
            );


        if (
            status.paymentStatus ===
            "Paid"
        ) {

            paymentStatusElement.className =
                "paid";

            document.getElementById(
                "paymentDate"
            ).textContent =
                "Payment Completed";

        }
        else {

            paymentStatusElement.className =
                "pending";

            document.getElementById(
                "paymentDate"
            ).textContent =
                "After Procurement";

        }


        // ==========================================
        // UPDATE PROCUREMENT TIMELINE
        // ==========================================

        updateTimeline(
            status.procurementStatus
        );


        // Show result
        resultBox.style.display =
            "block";


        // Save latest tracked booking
        localStorage.setItem(
            "latestTrackedBooking",
            bookingId
        );

    }
    catch (error) {

        console.error(
            "Track status error:",
            error
        );


        errorBox.textContent =
            "Cannot connect to server. Make sure backend is running.";

        errorBox.style.display =
            "block";

    }

}



// ==========================================
// UPDATE STATUS TIMELINE
// ==========================================

function updateTimeline(status) {

    const timelineItems =
        document.querySelectorAll(
            ".timeline-item"
        );


    if (!timelineItems.length) {

        return;
    }


    // Reset all timeline items
    timelineItems.forEach(
        item => {

            item.classList.remove(
                "completed",
                "active-step"
            );

        }
    );


    let currentStep = 2;


    if (
        status ===
        "Waiting in Queue"
    ) {

        currentStep = 2;

    }
    else if (
        status ===
        "In Procurement"
    ) {

        currentStep = 3;

    }
    else if (
        status ===
        "Procurement Completed" ||
        status ===
        "Completed"
    ) {

        currentStep = 4;

    }
    else if (
        status ===
        "Cancelled"
    ) {

        currentStep = 2;

    }


    timelineItems.forEach(
        (item, index) => {

            const stepNumber =
                index + 1;


            if (
                stepNumber <
                currentStep
            ) {

                item.classList.add(
                    "completed"
                );

            }
            else if (
                stepNumber ===
                currentStep
            ) {

                item.classList.add(
                    "active-step"
                );

            }

        }
    );


    // Change text according to current status

    if (
        status ===
        "Waiting in Queue"
    ) {

        updateTimelineText(
            1,
            "Completed",
            "Slot has been successfully booked."
        );


        updateTimelineText(
            2,
            "In Progress",
            "Your booking is currently waiting in the procurement queue."
        );


        updateTimelineText(
            3,
            "Pending",
            "Procurement will begin when your turn arrives."
        );


        updateTimelineText(
            4,
            "Pending",
            "Payment will be processed after procurement."
        );

    }
    else if (
        status ===
        "In Procurement"
    ) {

        updateTimelineText(
            1,
            "Completed",
            "Slot has been successfully booked."
        );


        updateTimelineText(
            2,
            "Completed",
            "Queue waiting has been completed."
        );


        updateTimelineText(
            3,
            "In Progress",
            "Your produce is currently being received and verified."
        );


        updateTimelineText(
            4,
            "Pending",
            "Payment will be processed after procurement."
        );

    }
    else if (
        status ===
        "Procurement Completed"
    ) {

        updateTimelineText(
            1,
            "Completed",
            "Slot has been successfully booked."
        );


        updateTimelineText(
            2,
            "Completed",
            "Queue process has been completed."
        );


        updateTimelineText(
            3,
            "Completed",
            "Produce has been received and verified."
        );


        updateTimelineText(
            4,
            "Pending",
            "Payment is ready to be processed."
        );

    }
    else if (
        status ===
        "Completed"
    ) {

        updateTimelineText(
            1,
            "Completed",
            "Slot has been successfully booked."
        );


        updateTimelineText(
            2,
            "Completed",
            "Queue process has been completed."
        );


        updateTimelineText(
            3,
            "Completed",
            "Produce has been received and verified."
        );


        updateTimelineText(
            4,
            "Completed",
            "Procurement and payment process completed."
        );

    }
    else if (
        status ===
        "Cancelled"
    ) {

        updateTimelineText(
            1,
            "Completed",
            "Booking was created."
        );


        updateTimelineText(
            2,
            "Cancelled",
            "This booking has been cancelled."
        );


        updateTimelineText(
            3,
            "Not Started",
            "Procurement was not completed."
        );


        updateTimelineText(
            4,
            "Not Applicable",
            "Payment is not applicable."
        );

    }

}



// ==========================================
// TIMELINE TEXT HELPER
// ==========================================

function updateTimelineText(
    stepNumber,
    statusText,
    description
) {

    const items =
        document.querySelectorAll(
            ".timeline-item"
        );


    const item =
        items[stepNumber - 1];


    if (!item) {

        return;
    }


    const paragraph =
        item.querySelector("p");


    const statusSpan =
        item.querySelector("span");


    if (paragraph) {

        paragraph.textContent =
            description;

    }


    if (statusSpan) {

        statusSpan.textContent =
            statusText;

    }

}



// ==========================================
// LOGOUT
// ==========================================

function logout() {

    localStorage.removeItem(
        "farmer"
    );


    localStorage.removeItem(
        "latestBooking"
    );


    localStorage.removeItem(
        "latestTrackedBooking"
    );


    window.location.href =
        "login.html";

}