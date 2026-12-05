/* =========================================
   CARECONNECT DASHBOARD JAVASCRIPT
   ========================================= */

const API_BASE_URL = "http://localhost:5000/api";


/* =========================================
   CHECK LOGIN
   ========================================= */

const token = localStorage.getItem("token");
const storedUser = localStorage.getItem("user");

if (!token || !storedUser) {
    window.location.href = "login.html";
}


/* =========================================
   GET USER
   ========================================= */

let currentUser = null;

try {
    currentUser = storedUser
        ? JSON.parse(storedUser)
        : null;

} catch (error) {

    console.error(
        "Invalid user data:",
        error
    );

    localStorage.removeItem("user");
    localStorage.removeItem("token");

    window.location.href = "login.html";
}


/* =========================================
   USER INFORMATION
   ========================================= */

function loadUserInformation() {

    if (!currentUser) {
        return;
    }

    const name =
        currentUser.name ||
        currentUser.fullName ||
        currentUser.username ||
        "User";

    const role =
        currentUser.role ||
        "Patient";


    /* =====================================
       SIDEBAR USER
       ===================================== */

    const sidebarUserName =
        document.getElementById(
            "sidebarUserName"
        );

    const sidebarUserRole =
        document.getElementById(
            "sidebarUserRole"
        );


    if (sidebarUserName) {
        sidebarUserName.textContent = name;
    }

    if (sidebarUserRole) {
        sidebarUserRole.textContent =
            capitalize(role);
    }


    /* =====================================
       HEADER USER
       ===================================== */

    const headerUserName =
        document.getElementById(
            "headerUserName"
        );

    const headerProfileName =
        document.getElementById(
            "headerProfileName"
        );

    const headerProfileRole =
        document.getElementById(
            "headerProfileRole"
        );


    if (headerUserName) {
        headerUserName.textContent = name;
    }

    if (headerProfileName) {
        headerProfileName.textContent = name;
    }

    if (headerProfileRole) {
        headerProfileRole.textContent =
            capitalize(role);
    }


    /* =====================================
       AVATAR
       ===================================== */

    const firstLetter =
        name.trim().charAt(0).toUpperCase();


    const avatarElements = [

        document.getElementById(
            "sidebarAvatar"
        ),

        document.getElementById(
            "headerAvatar"
        )

    ];


    avatarElements.forEach(
        (avatar) => {

            if (avatar && firstLetter) {
                avatar.textContent =
                    firstLetter;
            }

        }
    );
}


/* =========================================
   SIDEBAR
   ========================================= */

const menuBtn =
    document.getElementById(
        "menuBtn"
    );

const sidebar =
    document.getElementById(
        "sidebar"
    );

const sidebarOverlay =
    document.getElementById(
        "sidebarOverlay"
    );


function openSidebar() {

    if (sidebar) {
        sidebar.classList.add(
            "open"
        );
    }

    if (sidebarOverlay) {
        sidebarOverlay.classList.add(
            "active"
        );
    }
}


function closeSidebar() {

    if (sidebar) {
        sidebar.classList.remove(
            "open"
        );
    }

    if (sidebarOverlay) {
        sidebarOverlay.classList.remove(
            "active"
        );
    }
}


if (menuBtn) {

    menuBtn.addEventListener(
        "click",
        openSidebar
    );

}


if (sidebarOverlay) {

    sidebarOverlay.addEventListener(
        "click",
        closeSidebar
    );

}


/* =========================================
   CLOSE SIDEBAR WHEN LINK IS CLICKED
   ========================================= */

const sidebarLinks =
    document.querySelectorAll(
        "#sidebar a"
    );


sidebarLinks.forEach(
    (link) => {

        link.addEventListener(
            "click",
            closeSidebar
        );

    }
);


/* =========================================
   LOGOUT
   ========================================= */

const logoutBtn =
    document.getElementById(
        "logoutBtn"
    );


if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",
        function () {

            const confirmLogout =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (!confirmLogout) {
                return;
            }


            localStorage.removeItem(
                "token"
            );

            localStorage.removeItem(
                "user"
            );

            localStorage.removeItem(
                "isLoggedIn"
            );


            window.location.href =
                "login.html";
        }
    );

}


/* =========================================
   API REQUEST HELPER
   ========================================= */

async function apiRequest(
    endpoint,
    options = {}
) {

    const authToken =
        localStorage.getItem(
            "token"
        );


    const headers = {

        "Content-Type":
            "application/json",

        ...(options.headers || {})

    };


    if (authToken) {

        headers.Authorization =
            `Bearer ${authToken}`;

    }


    try {

        const response =
            await fetch(
                `${API_BASE_URL}${endpoint}`,
                {
                    ...options,
                    headers
                }
            );


        /* ===============================
           TOKEN EXPIRED / UNAUTHORIZED
           =============================== */

        if (response.status === 401) {

            localStorage.removeItem(
                "token"
            );

            localStorage.removeItem(
                "user"
            );

            localStorage.removeItem(
                "isLoggedIn"
            );

            window.location.href =
                "login.html";

            return null;
        }


        /* ===============================
           READ RESPONSE
           =============================== */

        const data =
            await response.json();


        /* ===============================
           API ERROR
           =============================== */

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Something went wrong."
            );

        }


        return data;

    }

    catch (error) {

        console.error(
            "API Error:",
            error
        );

        return null;
    }
}


/* =========================================
   LOAD DASHBOARD STATISTICS
   ========================================= */

async function loadDashboardStats() {

    const data =
        await apiRequest(
            "/dashboard/stats"
        );


    if (!data) {
        return;
    }


    /* =====================================
       GET HTML ELEMENTS
       ===================================== */

    const totalPatients =
        document.getElementById(
            "totalPatients"
        );

    const totalDoctors =
        document.getElementById(
            "totalDoctors"
        );

    const totalAppointments =
        document.getElementById(
            "totalAppointments"
        );

    const pendingAppointments =
        document.getElementById(
            "pendingAppointments"
        );


    /* =====================================
       DISPLAY DATA
       ===================================== */

    if (totalPatients) {

        totalPatients.textContent =
            data.totalPatients ?? 0;

    }


    if (totalDoctors) {

        totalDoctors.textContent =
            data.totalDoctors ?? 0;

    }


    if (totalAppointments) {

        totalAppointments.textContent =
            data.totalAppointments ?? 0;

    }


    if (pendingAppointments) {

        pendingAppointments.textContent =
            data.pendingAppointments ?? 0;

    }
}


/* =========================================
   LOAD RECENT APPOINTMENTS
   ========================================= */

async function loadRecentAppointments() {

    const data =
        await apiRequest(
            "/appointments/recent"
        );


    if (!data) {
        return;
    }


    const appointments =
        data.appointments ||
        data ||
        [];


    const table =
        document.getElementById(
            "appointmentsTable"
        );


    if (!table) {
        return;
    }


    /* =====================================
       NO APPOINTMENTS
       ===================================== */

    if (!Array.isArray(appointments) ||
        appointments.length === 0) {

        table.innerHTML = `

            <tr>

                <td
                    colspan="4"
                    class="empty-row"
                >
                    No appointments available
                </td>

            </tr>

        `;

        return;
    }


    /* =====================================
       DISPLAY APPOINTMENTS
       ===================================== */

    table.innerHTML =

        appointments
            .slice(0, 5)
            .map(
                (appointment) => {

                    const status =
                        (
                            appointment.status ||
                            "pending"
                        ).toLowerCase();


                    const patientName =
                        appointment.patientName ||
                        appointment.patient?.name ||
                        "Patient";


                    const doctorName =
                        appointment.doctorName ||
                        appointment.doctor?.name ||
                        "Doctor";


                    return `

                        <tr>

                            <td>
                                ${patientName}
                            </td>

                            <td>
                                ${doctorName}
                            </td>

                            <td>
                                ${formatDate(
                                    appointment.date
                                )}
                            </td>

                            <td>

                                <span
                                    class="status ${status}"
                                >
                                    ${capitalize(
                                        status
                                    )}
                                </span>

                            </td>

                        </tr>

                    `;
                }
            )
            .join("");
}


/* =========================================
   LOAD UPCOMING APPOINTMENTS
   ========================================= */

async function loadUpcomingAppointments() {

    const data =
        await apiRequest(
            "/appointments/upcoming"
        );


    if (!data) {
        return;
    }


    const appointments =
        data.appointments ||
        data ||
        [];


    const container =
        document.getElementById(
            "upcomingAppointments"
        );


    if (!container) {
        return;
    }


    /* =====================================
       NO UPCOMING APPOINTMENTS
       ===================================== */

    if (!Array.isArray(appointments) ||
        appointments.length === 0) {

        container.innerHTML = `

            <div class="empty-upcoming">

                <i
                    class="fa-regular fa-calendar"
                ></i>

                <p>
                    No upcoming appointments
                </p>

            </div>

        `;

        return;
    }


    /* =====================================
       DISPLAY UPCOMING APPOINTMENTS
       ===================================== */

    container.innerHTML =

        appointments
            .slice(0, 4)
            .map(
                (appointment) => {

                    const date =
                        new Date(
                            appointment.date
                        );


                    const day =
                        date.getDate();


                    const month =
                        date.toLocaleString(
                            "en-US",
                            {
                                month: "short"
                            }
                        );


                    const doctorName =
                        appointment.doctorName ||
                        appointment.doctor?.name ||
                        "Doctor";


                    const time =
                        appointment.time ||
                        "Time not specified";


                    return `

                        <div
                            class="upcoming-item"
                        >

                            <div
                                class="upcoming-date"
                            >

                                <strong>
                                    ${day}
                                </strong>

                                <span>
                                    ${month}
                                </span>

                            </div>


                            <div
                                class="upcoming-info"
                            >

                                <strong>
                                    ${doctorName}
                                </strong>

                                <span>
                                    ${time}
                                </span>

                            </div>

                        </div>

                    `;
                }
            )
            .join("");
}


/* =========================================
   HELPER - CAPITALIZE
   ========================================= */

function capitalize(value) {

    if (!value) {
        return "";
    }


    return (
        value.charAt(0).toUpperCase() +
        value.slice(1)
    );
}


/* =========================================
   HELPER - FORMAT DATE
   ========================================= */

function formatDate(value) {

    if (!value) {
        return "Not specified";
    }


    const date =
        new Date(value);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return value;

    }


    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}


/* =========================================
   INITIALIZE DASHBOARD
   ========================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadUserInformation();

        loadDashboardStats();

        loadRecentAppointments();

        loadUpcomingAppointments();

    }
);