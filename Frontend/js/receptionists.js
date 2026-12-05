/* =========================================================
   CARECONNECT - RECEPTIONISTS
   File: js/receptionists.js
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
       ===================================================== */

    const openReceptionistForm =
        document.getElementById("openReceptionistForm");

    const closeReceptionistForm =
        document.getElementById("closeReceptionistForm");

    const cancelReceptionistForm =
        document.getElementById("cancelReceptionistForm");

    const receptionistModal =
        document.getElementById("receptionistModal");

    const receptionistForm =
        document.getElementById("receptionistForm");

    const receptionistSearch =
        document.getElementById("receptionistSearch");

    const receptionistsTableBody =
        document.getElementById("receptionistsTableBody");

    const receptionistEmptyState =
        document.getElementById("receptionistEmptyState");

    const emptyAddReceptionist =
        document.getElementById("emptyAddReceptionist");

    const receptionistFormMessage =
        document.getElementById("receptionistFormMessage");

    const logoutButton =
        document.getElementById("logoutButton");


    /* =====================================================
       FORM FIELDS
       ===================================================== */

    const receptionistName =
        document.getElementById("receptionistName");

    const receptionistEmail =
        document.getElementById("receptionistEmail");

    const receptionistPhone =
        document.getElementById("receptionistPhone");

    const receptionistPassword =
        document.getElementById("receptionistPassword");

    const receptionistAddress =
        document.getElementById("receptionistAddress");

    const receptionistStatus =
        document.getElementById("receptionistStatus");


    /* =====================================================
       DATA
       ===================================================== */

    let receptionists =
        JSON.parse(localStorage.getItem("receptionists")) || [];

    let editingReceptionistId = null;


    /* =====================================================
       GENERATE ID
       ===================================================== */

    function generateReceptionistId() {

        return "REC" + Date.now();

    }


    /* =====================================================
       SAVE TO LOCAL STORAGE
       ===================================================== */

    function saveReceptionists() {

        localStorage.setItem(
            "receptionists",
            JSON.stringify(receptionists)
        );

    }


    /* =====================================================
       OPEN MODAL
       ===================================================== */

    function openModal(editData = null) {

        receptionistModal.classList.add("active");

        receptionistModal.setAttribute(
            "aria-hidden",
            "false"
        );

        clearMessage();


        if (editData) {

            editingReceptionistId = editData.id;

            document.getElementById(
                "receptionistModalTitle"
            ).textContent = "Edit Receptionist";

            receptionistName.value =
                editData.name || "";

            receptionistEmail.value =
                editData.email || "";

            receptionistPhone.value =
                editData.phone || "";

            receptionistAddress.value =
                editData.address || "";

            receptionistStatus.value =
                editData.status || "Active";

            /*
             * Password is not loaded while editing.
             * Leave it blank.
             */
            receptionistPassword.value = "";

            receptionistPassword.removeAttribute("required");

        } else {

            editingReceptionistId = null;

            document.getElementById(
                "receptionistModalTitle"
            ).textContent = "Add Receptionist";

            receptionistForm.reset();

            receptionistStatus.value = "Active";

            receptionistPassword.setAttribute(
                "required",
                "required"
            );
        }

    }


    /* =====================================================
       CLOSE MODAL
       ===================================================== */

    function closeModal() {

        receptionistModal.classList.remove("active");

        receptionistModal.setAttribute(
            "aria-hidden",
            "true"
        );

        editingReceptionistId = null;

        receptionistForm.reset();

        receptionistStatus.value = "Active";

        receptionistPassword.setAttribute(
            "required",
            "required"
        );

        clearMessage();

    }


    /* =====================================================
       MESSAGE
       ===================================================== */

    function showMessage(message, type) {

        receptionistFormMessage.textContent = message;

        receptionistFormMessage.className =
            "receptionist-form-message " + type;

    }


    function clearMessage() {

        receptionistFormMessage.textContent = "";

        receptionistFormMessage.className =
            "receptionist-form-message";

    }


    /* =====================================================
       ESCAPE HTML
       ===================================================== */

    function escapeHTML(value) {

        if (value === null || value === undefined) {
            return "";
        }

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    }


    /* =====================================================
       DISPLAY RECEPTIONISTS
       ===================================================== */

    function displayReceptionists(list = receptionists) {

        receptionistsTableBody.innerHTML = "";


        if (list.length === 0) {

            receptionistEmptyState.style.display = "block";

            return;

        }


        receptionistEmptyState.style.display = "none";


        list.forEach((receptionist) => {

            const row =
                document.createElement("tr");

            const statusClass =
                receptionist.status === "Active"
                    ? "active"
                    : "inactive";


            row.innerHTML = `

                <td>
                    <strong>
                        ${escapeHTML(receptionist.id)}
                    </strong>
                </td>

                <td>
                    ${escapeHTML(receptionist.name)}
                </td>

                <td>
                    ${escapeHTML(receptionist.email)}
                </td>

                <td>
                    ${escapeHTML(receptionist.phone)}
                </td>

                <td>
                    ${escapeHTML(
                        receptionist.address || "—"
                    )}
                </td>

                <td>
                    <span class="receptionist-status ${statusClass}">
                        ${escapeHTML(receptionist.status)}
                    </span>
                </td>

                <td>

                    <div class="receptionist-action-buttons">

                        <button
                            type="button"
                            class="receptionist-action-btn receptionist-edit-btn"
                            data-action="edit"
                            data-id="${escapeHTML(receptionist.id)}"
                            title="Edit"
                        >
                            <i class="fa-solid fa-pen"></i>
                        </button>

                        <button
                            type="button"
                            class="receptionist-action-btn receptionist-delete-btn"
                            data-action="delete"
                            data-id="${escapeHTML(receptionist.id)}"
                            title="Delete"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>

                    </div>

                </td>
            `;

            receptionistsTableBody.appendChild(row);

        });

    }


    /* =====================================================
       ADD / EDIT RECEPTIONIST
       ===================================================== */

    receptionistForm.addEventListener(
        "submit",
        (event) => {

            event.preventDefault();

            clearMessage();


            const name =
                receptionistName.value.trim();

            const email =
                receptionistEmail.value.trim();

            const phone =
                receptionistPhone.value.trim();

            const password =
                receptionistPassword.value.trim();

            const address =
                receptionistAddress.value.trim();

            const status =
                receptionistStatus.value;


            /* ---------------------------------------------
               VALIDATION
               --------------------------------------------- */

            if (!name || !email || !phone) {

                showMessage(
                    "Please fill in all required fields.",
                    "error"
                );

                return;

            }


            if (!editingReceptionistId && !password) {

                showMessage(
                    "Please enter a password.",
                    "error"
                );

                return;

            }


            if (!/^\d{10}$/.test(phone)) {

                showMessage(
                    "Please enter a valid 10-digit phone number.",
                    "error"
                );

                return;

            }


            /* ---------------------------------------------
               CHECK DUPLICATE EMAIL
               --------------------------------------------- */

            const duplicateEmail =
                receptionists.some((receptionist) => {

                    return (
                        receptionist.email.toLowerCase() ===
                        email.toLowerCase() &&
                        receptionist.id !==
                        editingReceptionistId
                    );

                });


            if (duplicateEmail) {

                showMessage(
                    "A receptionist with this email already exists.",
                    "error"
                );

                return;

            }


            /* ---------------------------------------------
               EDIT
               --------------------------------------------- */

            if (editingReceptionistId) {

                const index =
                    receptionists.findIndex(
                        (receptionist) =>
                            receptionist.id ===
                            editingReceptionistId
                    );


                if (index !== -1) {

                    receptionists[index].name =
                        name;

                    receptionists[index].email =
                        email;

                    receptionists[index].phone =
                        phone;

                    receptionists[index].address =
                        address;

                    receptionists[index].status =
                        status;


                    /*
                     * Only update password if
                     * the user entered a new one.
                     *
                     * NOTE:
                     * This localStorage version is only
                     * for frontend testing.
                     * Passwords will be securely hashed
                     * when connected to the backend.
                     */
                    if (password) {

                        receptionists[index].password =
                            password;

                    }

                }

                saveReceptionists();

                displayReceptionists();

                showMessage(
                    "Receptionist updated successfully.",
                    "success"
                );


                setTimeout(() => {
                    closeModal();
                }, 800);


                return;
            }


            /* ---------------------------------------------
               ADD NEW RECEPTIONIST
               --------------------------------------------- */

            const newReceptionist = {

                id: generateReceptionistId(),

                name: name,

                email: email,

                phone: phone,

                password: password,

                address: address,

                status: status,

                createdAt:
                    new Date().toISOString()

            };


            receptionists.push(newReceptionist);

            saveReceptionists();

            displayReceptionists();


            showMessage(
                "Receptionist added successfully.",
                "success"
            );


            setTimeout(() => {

                closeModal();

            }, 800);

        }
    );


    /* =====================================================
       TABLE ACTIONS
       ===================================================== */

    receptionistsTableBody.addEventListener(
        "click",
        (event) => {

            const button =
                event.target.closest(
                    ".receptionist-action-btn"
                );


            if (!button) {
                return;
            }


            const id =
                button.dataset.id;

            const action =
                button.dataset.action;


            const receptionist =
                receptionists.find(
                    (item) => item.id === id
                );


            if (!receptionist) {
                return;
            }


            /* EDIT */

            if (action === "edit") {

                openModal(receptionist);

            }


            /* DELETE */

            if (action === "delete") {

                const confirmed =
                    confirm(
                        `Are you sure you want to delete ${receptionist.name}?`
                    );


                if (!confirmed) {
                    return;
                }


                receptionists =
                    receptionists.filter(
                        (item) => item.id !== id
                    );


                saveReceptionists();

                displayReceptionists();

            }

        }
    );


    /* =====================================================
       SEARCH
       ===================================================== */

    receptionistSearch.addEventListener(
        "input",
        () => {

            const searchValue =
                receptionistSearch.value
                    .trim()
                    .toLowerCase();


            if (!searchValue) {

                displayReceptionists();

                return;

            }


            const filtered =
                receptionists.filter(
                    (receptionist) => {

                        return (

                            receptionist.name
                                .toLowerCase()
                                .includes(searchValue)

                            ||

                            receptionist.email
                                .toLowerCase()
                                .includes(searchValue)

                            ||

                            receptionist.phone
                                .toLowerCase()
                                .includes(searchValue)

                            ||

                            receptionist.id
                                .toLowerCase()
                                .includes(searchValue)

                            ||

                            receptionist.status
                                .toLowerCase()
                                .includes(searchValue)

                        );

                    }
                );


            displayReceptionists(filtered);

        }
    );


    /* =====================================================
       OPEN BUTTON
       ===================================================== */

    if (openReceptionistForm) {

        openReceptionistForm.addEventListener(
            "click",
            () => {

                openModal();

            }
        );

    }


    /* =====================================================
       EMPTY STATE ADD BUTTON
       ===================================================== */

    if (emptyAddReceptionist) {

        emptyAddReceptionist.addEventListener(
            "click",
            () => {

                openModal();

            }
        );

    }


    /* =====================================================
       CLOSE BUTTON
       ===================================================== */

    if (closeReceptionistForm) {

        closeReceptionistForm.addEventListener(
            "click",
            closeModal
        );

    }


    /* =====================================================
       CANCEL BUTTON
       ===================================================== */

    if (cancelReceptionistForm) {

        cancelReceptionistForm.addEventListener(
            "click",
            closeModal
        );

    }


    /* =====================================================
       CLOSE WHEN CLICKING MODAL BACKGROUND
       ===================================================== */

    if (receptionistModal) {

        receptionistModal.addEventListener(
            "click",
            (event) => {

                if (
                    event.target ===
                    receptionistModal
                ) {

                    closeModal();

                }

            }
        );

    }


    /* =====================================================
       ESC KEY
       ===================================================== */

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Escape" &&
                receptionistModal.classList.contains("active")
            ) {

                closeModal();

            }

        }
    );


    /* =====================================================
       LOGOUT
       ===================================================== */

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            () => {

                const confirmed =
                    confirm(
                        "Are you sure you want to logout?"
                    );


                if (!confirmed) {
                    return;
                }


                /*
                 * Remove login information.
                 * Keep receptionist records for now.
                 */
                localStorage.removeItem("user");

                localStorage.removeItem("token");


                window.location.href =
                    "index.html";

            }
        );

    }


    /* =====================================================
       LOAD USER INFORMATION
       ===================================================== */

    function loadUserInformation() {

        const userData =
            localStorage.getItem("user");


        if (!userData) {
            return;
        }


        try {

            const user =
                JSON.parse(userData);


            const userName =
                document.getElementById(
                    "sidebarUserName"
                );

            const userRole =
                document.getElementById(
                    "sidebarUserRole"
                );


            if (userName && user.name) {

                userName.textContent =
                    user.name;

            }


            if (userRole && user.role) {

                userRole.textContent =
                    user.role;

            }

        } catch (error) {

            console.error(
                "Unable to read user information:",
                error
            );

        }

    }


    /* =====================================================
       INITIAL LOAD
       ===================================================== */

    loadUserInformation();

    displayReceptionists();

});