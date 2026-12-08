
// ======================================
// 1. SAMPLE CLASSROOM AND LABORATORY DATA
// ======================================

const rooms = [
    { id: 1, name: "Class 1", building: "Old Classroom", type: "Classroom", status: "Available" },
    { id: 2, name: "Class 2", building: "Old Classroom", type: "Classroom", status: "Occupied", course: "Internet Programming II", teacher: "Mr. Daniel", endTime: "10:00" },
    { id: 3, name: "Class 3", building: "Old Classroom", type: "Classroom", status: "Available" },
    { id: 4, name: "Class 4", building: "Old Classroom", type: "Classroom", status: "Reserved" },
    { id: 5, name: "Class 5", building: "Old Classroom", type: "Classroom", status: "Available" },
    { id: 6, name: "Class 6", building: "Old Classroom", type: "Classroom", status: "Occupied", course: "Database Systems", teacher: "Ms. Hana", endTime: "12:00" },
    { id: 7, name: "Lab 1", building: "Old Classroom", type: "Laboratory", status: "Available" },

    { id: 8, name: "Class 8", building: "New Classroom", type: "Classroom", status: "Available" },
    { id: 9, name: "Class 9", building: "New Classroom", type: "Classroom", status: "Occupied", course: "Computer Architecture", teacher: "Mr. Samuel", endTime: "11:00" },
    { id: 10, name: "Class 10", building: "New Classroom", type: "Classroom", status: "Available" },
    { id: 11, name: "Class 11", building: "New Classroom", type: "Classroom", status: "Reserved" },
    { id: 12, name: "Class 12", building: "New Classroom", type: "Classroom", status: "Available" },
    { id: 13, name: "Class 13", building: "New Classroom", type: "Classroom", status: "Available" },
    { id: 14, name: "Lab 2", building: "New Classroom", type: "Laboratory", status: "Available" },
    { id: 15, name: "Lab 3", building: "New Classroom", type: "Laboratory", status: "Available" }
];

// ======================================
// 2. USER INFORMATION
// ======================================

let currentUser = null;
let currentRole = null;

// Reservations are saved in this browser only.
let reservations = JSON.parse(
    localStorage.getItem("ccrmsReservations") || "[]"
);

// ======================================
// 3. LOGIN AS STUDENT
// ======================================

function enterAsStudent() {
    currentUser = "Student";
    currentRole = "student";
    openWebsite();
}

// ======================================
// 4. TEACHER LOGIN
// ======================================

document.getElementById("teacherLoginForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");

    // Demonstration account only.
    if (username === "teacher" && password === "1234") {
        currentUser = "Demo Teacher";
        currentRole = "teacher";
        openWebsite();
    } else {
        message.textContent = "Incorrect username or password.";
        message.style.color = "red";
    }
});

// ======================================
// 5. OPEN WEBSITE
// ======================================

function openWebsite() {
    document.getElementById("loginScreen").classList.add("hidden");
    document.getElementById("mainWebsite").classList.remove("hidden");

    const roleText = currentRole === "teacher"
        ? "Teacher: " + currentUser
        : "Student";

    document.getElementById("userRole").textContent = roleText;

    // Only teachers see reservation features.
    document.getElementById("reservationNav")
        .classList.toggle("hidden", currentRole !== "teacher");

    document.getElementById("myReservationsNav")
        .classList.toggle("hidden", currentRole !== "teacher");

    showSection("dashboard");
    updateDashboard();
    displayRooms();
    updateRoomOptions();
}

// ======================================
// 6. LOGOUT
// ======================================

function logout() {
    currentUser = null;
    currentRole = null;

    document.getElementById("mainWebsite").classList.add("hidden");
    document.getElementById("loginScreen").classList.remove("hidden");

    document.getElementById("teacherLoginForm").reset();
    document.getElementById("loginMessage").textContent = "";
}

// ======================================
// 7. SHOW WEBSITE SECTIONS
// ======================================

function showSection(sectionId) {
    // Students cannot open teacher-only sections.
    const teacherSections = ["reservation", "myReservations"];

    if (teacherSections.includes(sectionId) && currentRole !== "teacher") {
        alert("Only teachers can access this section.");
        return;
    }

    document.querySelectorAll(".page-section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionId).classList.remove("hidden");

    if (sectionId === "rooms") {
        displayRooms();
    }

    if (sectionId === "myReservations") {
        displayMyReservations();
    }
}

// ======================================
// 8. CHECK ROOM STATUS
// ======================================

function getRoomStatus(room) {
    const today = getLocalDate();

    const hasReservation = reservations.some(reservation => {
        return reservation.roomId === room.id &&
            reservation.date === today;
    });

    if (hasReservation) {
        return "Reserved";
    }

    return room.status;
}

// ======================================
// 9. DISPLAY ROOM CARDS
// ======================================

function displayRooms() {
    const container = document.getElementById("roomContainer");

    const building = document.getElementById("buildingFilter").value;
    const status = document.getElementById("statusFilter").value;
    const search = document.getElementById("roomSearch").value.toLowerCase();

    container.innerHTML = "";

    const filteredRooms = rooms.filter(room => {
        const roomStatus = getRoomStatus(room);

        return (building === "all" || room.building === building) &&
            (status === "all" || roomStatus === status) &&
            room.name.toLowerCase().includes(search);
    });

    if (filteredRooms.length === 0) {
        container.innerHTML = "<p>No rooms found.</p>";
        return;
    }

    filteredRooms.forEach(room => {
        const roomStatus = getRoomStatus(room);

        const card = document.createElement("div");
        card.className = "room-card " + roomStatus;

        card.innerHTML = `
            <h3>${room.name}</h3>
            <p>${room.building}</p>
            <p>Type: ${room.type}</p>
            <span class="status ${roomStatus}">
                ${roomStatus}
            </span>
            <p>Click to view details</p>
        `;

        card.addEventListener("click", function() {
            showRoomDetails(room.id);
        });

        container.appendChild(card);
    });

    updateDashboard();
}

// ======================================
// 10. ROOM DETAILS
// ======================================

function showRoomDetails(roomId) {
    const room = rooms.find(item => item.id === roomId);
    const roomStatus = getRoomStatus(room);

    let details = `
        <h2>${room.name}</h2>
        <p><strong>Building:</strong> ${room.building}</p>
        <p><strong>Type:</strong> ${room.type}</p>
        <p><strong>Status:</strong> ${roomStatus}</p>
    `;

    if (roomStatus === "Occupied") {
        details += `
            <p><strong>Course:</strong> ${room.course || "Not provided"}</p>
            <p><strong>Teacher:</strong> ${room.teacher || "Not provided"}</p>
            <p><strong>Finishing time:</strong> ${room.endTime || "Not provided"}</p>
        `;
    }

    const roomReservations = reservations.filter(reservation =>
        reservation.roomId === room.id &&
        reservation.date === getLocalDate()
    );

    if (roomReservations.length > 0) {
        details += "<h3>Today's Reservations</h3>";

        roomReservations.forEach(reservation => {
            details += `
                <p><strong>Course:</strong> ${escapeHTML(reservation.course)}</p>
                <p><strong>Teacher:</strong> ${escapeHTML(reservation.teacher)}</p>
                <p><strong>Time:</strong> ${reservation.startTime} - ${reservation.endTime}</p>
            `;
        });
    }

    if (roomStatus === "Available") {
        details += "<p>This room is currently available.</p>";
    }

    document.getElementById("roomDetails").innerHTML = details;
    document.getElementById("roomModal").classList.remove("hidden");
}

// ======================================
// 11. CLOSE ROOM DETAILS
// ======================================

function closeModal() {
    document.getElementById("roomModal").classList.add("hidden");
}

// ======================================
// 12. DASHBOARD STATISTICS
// ======================================

function updateDashboard() {
    let available = 0;
    let occupied = 0;
    let reserved = 0;

    rooms.forEach(room => {
        const status = getRoomStatus(room);

        if (status === "Available") available++;
        if (status === "Occupied") occupied++;
        if (status === "Reserved") reserved++;
    });

    document.getElementById("totalRooms").textContent = rooms.length;
    document.getElementById("availableRooms").textContent = available;
    document.getElementById("occupiedRooms").textContent = occupied;
    document.getElementById("reservedRooms").textContent = reserved;
}

// ======================================
// 13. FILL ROOM DROPDOWN
// ======================================

function updateRoomOptions() {
    const building = document.getElementById("reserveBuilding").value;
    const roomSelect = document.getElementById("reserveRoom");

    roomSelect.innerHTML = '<option value="">Select a room</option>';

    rooms.filter(room => room.building === building)
        .forEach(room => {
            const option = document.createElement("option");
            option.value = room.id;
            option.textContent = room.name + " (" + room.type + ")";
            roomSelect.appendChild(option);
        });
}

document.getElementById("reserveBuilding").addEventListener("change", updateRoomOptions);

// ======================================
// 14. GET LOCAL DATE
// ======================================

function getLocalDate() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

document.getElementById("reserveDate").min = getLocalDate();

// ======================================
// 15. SAVE RESERVATION
// ======================================

document.getElementById("reservationForm").addEventListener("submit", function(event) {
    event.preventDefault();

    if (currentRole !== "teacher") {
        alert("Only teachers can reserve rooms.");
        return;
    }

    const roomId = Number(document.getElementById("reserveRoom").value);
    const course = document.getElementById("course").value.trim();
    const teacher = document.getElementById("teacherName").value.trim();
    const date = document.getElementById("reserveDate").value;
    const startTime = document.getElementById("startTime").value;
    const endTime = document.getElementById("endTime").value;

    const message = document.getElementById("reservationMessage");
    const room = rooms.find(item => item.id === roomId);

    if (!room) {
        message.textContent = "Please select a room.";
        message.style.color = "red";
        return;
    }

    if (!course || !teacher || !date || !startTime || !endTime) {
        message.textContent = "Please complete all fields.";
        message.style.color = "red";
        return;
    }

    if (date < getLocalDate()) {
        message.textContent = "You cannot reserve a room for a past date.";
        message.style.color = "red";
        return;
    }

    if (startTime >= endTime) {
        message.textContent = "Ending time must be after starting time.";
        message.style.color = "red";
        return;
    }

    // Check if this room has an overlapping reservation.
    const conflict = reservations.some(reservation => {
        return reservation.roomId === roomId &&
            reservation.date === date &&
            startTime < reservation.endTime &&
            endTime > reservation.startTime;
    });

    if (conflict) {
        message.textContent = "This room is already reserved during that time.";
        message.style.color = "red";
        return;
    }

    // Existing occupied rooms are unavailable for this demo.
    if (room.status === "Occupied") {
        message.textContent = "This room is marked as occupied.";
        message.style.color = "red";
        return;
    }

    const newReservation = {
        id: Date.now(),
        roomId: roomId,
        course: course,
        teacher: teacher,
        date: date,
        startTime: startTime,
        endTime: endTime
    };

    reservations.push(newReservation);

    localStorage.setItem(
        "ccrmsReservations",
        JSON.stringify(reservations)
    );

    message.textContent = "Reservation saved successfully!";
    message.style.color = "green";

    document.getElementById("reservationForm").reset();
    document.getElementById("reserveRoom").innerHTML =
        '<option value="">Select a room</option>';

    updateDashboard();
    displayRooms();
});

// ======================================
// 16. DISPLAY TEACHER RESERVATIONS
// ======================================

function displayMyReservations() {
    const container = document.getElementById("myReservationsList");

    container.innerHTML = "";

    reservations.forEach(reservation => {
        const room = rooms.find(item => item.id === reservation.roomId);

        if (!room) return;

        const item = document.createElement("div");
        item.className = "reservation-item";

        item.innerHTML = `
            <h3>${room.name} - ${room.building}</h3>
            <p><strong>Course:</strong> ${escapeHTML(reservation.course)}</p>
            <p><strong>Teacher:</strong> ${escapeHTML(reservation.teacher)}</p>
            <p><strong>Date:</strong> ${reservation.date}</p>
            <p><strong>Time:</strong> ${reservation.startTime} - ${reservation.endTime}</p>
            <button class="cancel-btn" data-id="${reservation.id}">
                Cancel Reservation
            </button>
        `;

        item.querySelector("button").addEventListener("click", function() {
            cancelReservation(reservation.id);
        });

        container.appendChild(item);
    });

    if (reservations.length === 0) {
        container.innerHTML = "<p>You have no reservations.</p>";
    }
}

// ======================================
// 17. CANCEL RESERVATION
// ======================================

function cancelReservation(id) {
    const confirmed = confirm("Are you sure you want to cancel this reservation?");

    if (!confirmed) return;

    reservations = reservations.filter(item => item.id !== id);

    localStorage.setItem(
        "ccrmsReservations",
        JSON.stringify(reservations)
    );

    displayMyReservations();
    displayRooms();
    updateDashboard();
}

// ======================================
// 18. PREVENT HTML INJECTION IN USER TEXT
// ======================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

// ======================================
// 19. FILTER AND SEARCH EVENTS
// ======================================

document.getElementById("buildingFilter")
    .addEventListener("change", displayRooms);

document.getElementById("statusFilter")
    .addEventListener("change", displayRooms);

document.getElementById("roomSearch")
    .addEventListener("input", displayRooms);

// ======================================
// 20. INITIAL DASHBOARD
// ======================================

updateDashboard();
