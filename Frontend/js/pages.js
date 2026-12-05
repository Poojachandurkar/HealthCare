/* =========================================================
   CARECONNECT - COMMON INNER PAGE JAVASCRIPT
   ========================================================= */


/* =========================================================
   API CONFIGURATION
========================================================= */

const API_BASE_URL = "http://localhost:5000/api";


/* =========================================================
   LOGIN CHECK
========================================================= */

const authToken = localStorage.getItem("token");

if (!authToken) {
    window.location.href = "login.html";
}


/* =========================================================
   CURRENT USER
========================================================= */

let currentUser = null;

const storedUser = localStorage.getItem("user");

if (storedUser) {
    try {
        currentUser = JSON.parse(storedUser);
    } catch (error) {
        console.error(
            "Unable to read stored user information:",
            error
        );

        currentUser = null;
    }
}


/* =========================================================
   LOAD USER INFORMATION
========================================================= */

function loadPageUser() {

    const userName =
        currentUser?.name ||
        currentUser?.fullName ||
        currentUser?.username ||
        "User";


    const userRole =
        currentUser?.role ||
        "Patient";


    /* -----------------------------------------
       User name
    ----------------------------------------- */

    const nameElements = [

        document.getElementById("pageUserName"),

        document.getElementById("sidebarUserName"),

        document.getElementById("profileName"),

        document.getElementById("profileFormName"),

        document.getElementById("headerUserName"),

        document.getElementById("headerProfileName")

    ];


    nameElements.forEach(element => {

        if (element) {
            element.textContent = userName;
        }

    });


    /* -----------------------------------------
       User role
    ----------------------------------------- */

    const formattedRole =
        String(userRole)
            .charAt(0)
            .toUpperCase() +
        String(userRole).slice(1);


    const roleElements = [

        document.getElementById("pageUserRole"),

        document.getElementById("sidebarUserRole"),

        document.getElementById("profileRole"),

        document.getElementById("headerProfileRole")

    ];


    roleElements.forEach(element => {

        if (element) {
            element.textContent = formattedRole;
        }

    });


    /* -----------------------------------------
       User avatar
    ----------------------------------------- */

    const firstLetter =
        userName
            .trim()
            .charAt(0)
            .toUpperCase();


    document
        .querySelectorAll(
            ".user-avatar, .profile-avatar"
        )
        .forEach(avatar => {

            if (firstLetter) {
                avatar.textContent = firstLetter;
            }

        });

}


/* =========================================================
   SIDEBAR ELEMENTS
========================================================= */

const pageMenuBtn =
    document.getElementById("pageMenuBtn");


const pageSidebar =
    document.getElementById("pageSidebar");


const pageOverlay =
    document.getElementById("pageOverlay");


/* =========================================================
   OPEN SIDEBAR
========================================================= */

function openPageSidebar() {

    if (pageSidebar) {

        pageSidebar.classList.add("open");

        pageSidebar.classList.add("active");

    }


    if (pageOverlay) {

        pageOverlay.classList.add("active");

    }

}


/* =========================================================
   CLOSE SIDEBAR
========================================================= */

function closePageSidebar() {

    if (pageSidebar) {

        pageSidebar.classList.remove("open");

        pageSidebar.classList.remove("active");

    }


    if (pageOverlay) {

        pageOverlay.classList.remove("active");

    }

}


/* =========================================================
   MENU BUTTON
========================================================= */

if (pageMenuBtn) {

    pageMenuBtn.addEventListener(
        "click",
        function () {

            const sidebarIsOpen =
                pageSidebar &&
                (
                    pageSidebar.classList.contains("open") ||
                    pageSidebar.classList.contains("active")
                );


            if (sidebarIsOpen) {

                closePageSidebar();

            } else {

                openPageSidebar();

            }

        }
    );

}


/* =========================================================
   OVERLAY
========================================================= */

if (pageOverlay) {

    pageOverlay.addEventListener(
        "click",
        function () {

            closePageSidebar();

        }
    );

}


/* =========================================================
   CLOSE SIDEBAR WHEN NAVIGATION LINK IS CLICKED
========================================================= */

if (pageSidebar) {

    pageSidebar
        .querySelectorAll("a")
        .forEach(link => {

            link.addEventListener(
                "click",
                function () {

                    closePageSidebar();

                }
            );

        });

}


/* =========================================================
   ESCAPE KEY
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Escape") {

            closePageSidebar();

        }

    }
);


/* =========================================================
   LOGOUT
========================================================= */

const logoutButton =
    document.getElementById("logoutButton");


const pageLogoutButton =
    document.getElementById("pageLogoutBtn");


function logoutUser() {

    const confirmLogout =
        confirm(
            "Are you sure you want to logout?"
        );


    if (!confirmLogout) {
        return;
    }


    /* Remove login information */

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    localStorage.removeItem("isLoggedIn");

    localStorage.removeItem("rememberedEmail");


    /* Go to login page */

    window.location.href =
        "login.html";

}


/* Current pages */

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        logoutUser
    );

}


/* Compatibility with older pages */

if (pageLogoutButton) {

    pageLogoutButton.addEventListener(
        "click",
        logoutUser
    );

}


/* =========================================================
   API REQUEST HELPER
========================================================= */

async function apiRequest(
    endpoint,
    options = {}
) {

    const token =
        localStorage.getItem("token");


    /* -----------------------------------------
       Headers
    ----------------------------------------- */

    const headers = {

        "Content-Type":
            "application/json",

        ...(options.headers || {})

    };


    /* -----------------------------------------
       Add JWT token
    ----------------------------------------- */

    if (token) {

        headers.Authorization =
            `Bearer ${token}`;

    }


    try {

        const response =
            await fetch(
                `${API_BASE_URL}${endpoint}`,
                {
                    ...options,
                    headers: headers
                }
            );


        /* -----------------------------------------
           Unauthorized
        ----------------------------------------- */

        if (response.status === 401) {

            localStorage.removeItem("token");

            localStorage.removeItem("user");

            localStorage.removeItem("isLoggedIn");


            window.location.href =
                "login.html";


            return null;

        }


        /* -----------------------------------------
           Read response
        ----------------------------------------- */

        let data = null;


        try {

            data =
                await response.json();

        } catch (jsonError) {

            data = null;

        }


        /* -----------------------------------------
           Server error
        ----------------------------------------- */

        if (!response.ok) {

            return {

                success: false,

                message:
                    data?.message ||
                    `Request failed with status ${response.status}.`

            };

        }


        /* -----------------------------------------
           Successful response
        ----------------------------------------- */

        return data;


    } catch (error) {

        console.error(
            "API Request Error:",
            error
        );


        return {

            success: false,

            message:
                "Unable to connect to the server. Please make sure the backend is running."

        };

    }

}


/* =========================================================
   TABLE SEARCH
========================================================= */

function setupTableSearch(
    inputId,
    tableId
) {

    const searchInput =
        document.getElementById(
            inputId
        );


    const table =
        document.getElementById(
            tableId
        );


    if (
        !searchInput ||
        !table
    ) {

        return;

    }


    searchInput.addEventListener(
        "input",
        function () {

            const searchValue =
                this.value
                    .toLowerCase()
                    .trim();


            const rows =
                table.querySelectorAll(
                    "tbody tr"
                );


            rows.forEach(row => {

                const rowText =
                    row.textContent
                        .toLowerCase();


                if (
                    rowText.includes(
                        searchValue
                    )
                ) {

                    row.style.display = "";

                } else {

                    row.style.display =
                        "none";

                }

            });

        }
    );

}


/* =========================================================
   COMMON PAGE MESSAGE
========================================================= */

function showPageMessage(
    message,
    type = "success"
) {

    const messageBox =
        document.getElementById(
            "pageMessage"
        );


    if (!messageBox) {
        return;
    }


    messageBox.textContent =
        message;


    messageBox.style.display =
        "block";


    messageBox.style.padding =
        "10px 14px";


    messageBox.style.marginBottom =
        "15px";


    messageBox.style.borderRadius =
        "8px";


    if (type === "success") {

        messageBox.style.background =
            "#dcfce7";

        messageBox.style.color =
            "#166534";

    } else {

        messageBox.style.background =
            "#fee2e2";

        messageBox.style.color =
            "#991b1b";

    }


    setTimeout(
        function () {

            messageBox.style.display =
                "none";

        },
        3000
    );

}


/* =========================================================
   PAGE INITIALIZATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadPageUser();

    }
);