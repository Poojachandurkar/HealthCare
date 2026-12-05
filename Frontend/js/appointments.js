/* =========================================================
   CARECONNECT - APPOINTMENTS PAGE
   File: Frontend/js/appointments.js
========================================================= */

window.API_BASE_URL =
    window.API_BASE_URL ||
    "http://localhost:5000/api";


/* =========================================================
   DOM ELEMENTS
========================================================= */

const appointmentModal =
    document.getElementById("appointmentModal");

const viewAppointmentModal =
    document.getElementById("viewAppointmentModal");

const deleteAppointmentModal =
    document.getElementById("deleteAppointmentModal");

const appointmentForm =
    document.getElementById("appointmentForm");

const appointmentsTableBody =
    document.getElementById("appointmentsTableBody");

const appointmentSearch =
    document.getElementById("appointmentSearch");

const appointmentStatusFilter =
    document.getElementById("appointmentStatusFilter");

const appointmentPatient =
    document.getElementById("appointmentPatient");

const appointmentDoctor =
    document.getElementById("appointmentDoctor");

const appointmentDate =
    document.getElementById("appointmentDate");

const appointmentTime =
    document.getElementById("appointmentTime");

const appointmentType =
    document.getElementById("appointmentType");

const appointmentStatus =
    document.getElementById("appointmentStatus");

const appointmentNotes =
    document.getElementById("appointmentNotes");

const appointmentId =
    document.getElementById("appointmentId");

const appointmentFormMessage =
    document.getElementById("appointmentFormMessage");

const appointmentModalTitle =
    document.getElementById("appointmentModalTitle");

const appointmentModalSubtitle =
    document.getElementById("appointmentModalSubtitle");

const saveAppointmentBtn =
    document.getElementById("saveAppointmentBtn");

const saveAppointmentBtnText =
    document.getElementById("saveAppointmentBtnText");

const bookAppointmentBtn =
    document.getElementById("bookAppointmentBtn");

const confirmDeleteAppointment =
    document.getElementById("confirmDeleteAppointment");


/* =========================================================
   GLOBAL DATA
========================================================= */

let allAppointments = [];
let allPatients = [];
let allDoctors = [];
let appointmentToDelete = null;


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    initializeAppointmentsPage();
});


async function initializeAppointmentsPage() {

    if (!checkLogin()) {
        return;
    }

    setupDateRestriction();
    setupModalEvents();
    setupSearchAndFilter();
    setupMobileMenu();
    setupLogout();
    loadSidebarUser();

    await loadPatients();
    await loadDoctors();
    await loadAppointments();
}


/* =========================================================
   AUTH
========================================================= */

function getToken() {

    return localStorage.getItem("token");
}


function getAuthHeaders() {

    const token = getToken();

    return {
        "Content-Type": "application/json",

        ...(token
            ? {
                "Authorization": `Bearer ${token}`
            }
            : {})
    };
}


function checkLogin() {

    const token =
        getToken();

    const isLoggedIn =
        localStorage.getItem("isLoggedIn");

    if (
        !token ||
        isLoggedIn !== "true"
    ) {

        window.location.href =
            "login.html";

        return false;
    }

    return true;
}


/* =========================================================
   SIDEBAR USER
========================================================= */

function loadSidebarUser() {

    const userData =
        localStorage.getItem("user");

    if (!userData) {
        return;
    }

    try {

        const user =
            JSON.parse(userData);

        const name =
            user.name || "User";

        const role =
            user.role || "Patient";

        const sidebarUserName =
            document.getElementById(
                "sidebarUserName"
            );

        const sidebarUserRole =
            document.getElementById(
                "sidebarUserRole"
            );

        const sidebarUserAvatar =
            document.getElementById(
                "sidebarUserAvatar"
            );


        if (sidebarUserName) {

            sidebarUserName.textContent =
                name;
        }


        if (sidebarUserRole) {

            sidebarUserRole.textContent =
                capitalizeFirstLetter(role);
        }


        if (sidebarUserAvatar) {

            sidebarUserAvatar.textContent =
                getInitial(name);
        }

    } catch (error) {

        console.error(
            "Error reading user data:",
            error
        );
    }
}


/* =========================================================
   LOAD PATIENTS
========================================================= */

async function loadPatients() {

    if (!appointmentPatient) {
        return;
    }

    try {

        appointmentPatient.innerHTML = `
            <option value="">
                Loading patients...
            </option>
        `;


        const response =
            await fetch(
                `${API_BASE_URL}/patients`,
                {
                    method: "GET",
                    headers: getAuthHeaders()
                }
            );


        if (response.status === 401) {

            handleUnauthorized();

            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load patients."
            );
        }


        allPatients =
            extractArray(
                data,
                "patients"
            );


        appointmentPatient.innerHTML = `
            <option value="">
                Select Patient
            </option>
        `;


        if (!allPatients.length) {

            appointmentPatient.innerHTML += `
                <option value="" disabled>
                    No patients found
                </option>
            `;

            return;
        }


        allPatients.forEach(patient => {

            /*
             * IMPORTANT:
             *
             * Appointment.patient references User.
             *
             * Therefore userId MUST be checked FIRST.
             *
             * patient._id is the Patient profile ID
             * and must NOT be sent to Appointment.
             */

            const patientId =
                getObjectId(
                    patient.userId ||
                    patient.user ||
                    patient._id ||
                    patient.id
                );


            if (
                !patientId ||
                !isValidMongoId(patientId)
            ) {

                console.warn(
                    "Skipping patient because User ID is missing:",
                    patient
                );

                return;
            }


            const option =
                document.createElement(
                    "option"
                );


            option.value =
                patientId;


            option.textContent =
                getPatientName(patient);


            option.dataset.patientId =
                patientId;


            option.dataset.userId =
                patientId;


            appointmentPatient.appendChild(
                option
            );
        });


    } catch (error) {

        console.error(
            "Load patients error:",
            error
        );


        appointmentPatient.innerHTML = `
            <option value="">
                Unable to load patients
            </option>
        `;
    }
}


/* =========================================================
   LOAD DOCTORS
========================================================= */

async function loadDoctors() {

    if (!appointmentDoctor) {
        return;
    }

    try {

        appointmentDoctor.innerHTML = `
            <option value="">
                Loading doctors...
            </option>
        `;


        const response =
            await fetch(
                `${API_BASE_URL}/doctors`,
                {
                    method: "GET",
                    headers: getAuthHeaders()
                }
            );


        if (response.status === 401) {

            handleUnauthorized();

            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load doctors."
            );
        }


        allDoctors =
            extractArray(
                data,
                "doctors"
            );


        appointmentDoctor.innerHTML = `
            <option value="">
                Select Doctor
            </option>
        `;


        if (!allDoctors.length) {

            appointmentDoctor.innerHTML += `
                <option value="" disabled>
                    No doctors found
                </option>
            `;

            return;
        }


        allDoctors.forEach(doctor => {

            /*
             * IMPORTANT:
             *
             * Appointment.doctor references User.
             *
             * Therefore userId MUST be checked FIRST.
             *
             * doctor._id is the Doctor profile ID
             * and must NOT be sent to Appointment.
             */

            const doctorId =
                getObjectId(
                    doctor.userId ||
                    doctor.user ||
                    doctor._id ||
                    doctor.id
                );


            if (
                !doctorId ||
                !isValidMongoId(doctorId)
            ) {

                console.warn(
                    "Skipping doctor because User ID is missing:",
                    doctor
                );

                return;
            }


            const option =
                document.createElement(
                    "option"
                );


            option.value =
                doctorId;


            option.textContent =
                getDoctorName(doctor);


            option.dataset.doctorId =
                doctorId;


            option.dataset.userId =
                doctorId;


            appointmentDoctor.appendChild(
                option
            );
        });


    } catch (error) {

        console.error(
            "Load doctors error:",
            error
        );


        appointmentDoctor.innerHTML = `
            <option value="">
                Unable to load doctors
            </option>
        `;
    }
}


/* =========================================================
   LOAD APPOINTMENTS
========================================================= */

async function loadAppointments() {

    if (!appointmentsTableBody) {
        return;
    }

    showLoadingRow();


    try {

        const response =
            await fetch(
                `${API_BASE_URL}/appointments`,
                {
                    method: "GET",
                    headers: getAuthHeaders()
                }
            );


        if (response.status === 401) {

            handleUnauthorized();

            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load appointments."
            );
        }


        allAppointments =
            extractArray(
                data,
                "appointments"
            );


        renderAppointments(
            allAppointments
        );


    } catch (error) {

        console.error(
            "Load appointments error:",
            error
        );


        showTableError(
            error.message ||
            "Unable to load appointments."
        );
    }
}


/* =========================================================
   RENDER APPOINTMENTS
========================================================= */

function renderAppointments(
    appointments
) {

    if (!appointmentsTableBody) {
        return;
    }


    appointmentsTableBody.innerHTML = "";


    if (!appointments.length) {

        showEmptyRow();

        return;
    }


    appointments.forEach(
        appointment => {

            appointmentsTableBody.appendChild(
                createAppointmentRow(
                    appointment
                )
            );
        }
    );


    setupAppointmentActions();

    applyAppointmentFilters();
}


/* =========================================================
   CREATE ROW
========================================================= */

function createAppointmentRow(
    appointment
) {

    const row =
        document.createElement("tr");


    const patient =
        getAppointmentPatient(
            appointment
        );


    const doctor =
        getAppointmentDoctor(
            appointment
        );


    const patientName =
        getPatientName(patient);


    const doctorName =
        getDoctorName(doctor);


    row.dataset.appointmentId =
        getObjectId(
            appointment._id ||
            appointment.id
        );


    row.innerHTML = `

        <td>

            <div class="appointment-person">

                <div class="appointment-person-avatar">
                    ${escapeHtml(
                        getInitial(
                            patientName
                        )
                    )}
                </div>

                <span class="appointment-person-name">
                    ${escapeHtml(
                        patientName
                    )}
                </span>

            </div>

        </td>


        <td>

            <div class="appointment-person">

                <div class="appointment-person-avatar">
                    ${escapeHtml(
                        getInitial(
                            doctorName
                        )
                    )}
                </div>

                <span class="appointment-person-name">
                    ${escapeHtml(
                        doctorName
                    )}
                </span>

            </div>

        </td>


        <td>
            ${formatDate(
                appointment.date
            )}
        </td>


        <td>
            ${formatTime(
                appointment.time
            )}
        </td>


        <td>
            ${escapeHtml(
                appointment.type || "-"
            )}
        </td>


        <td>
            ${createStatusBadge(
                appointment.status
            )}
        </td>


        <td>

            <div class="appointment-actions">

                <button
                    type="button"
                    class="appointment-action-btn view-btn"
                    title="View Appointment"
                    data-id="${escapeHtml(
                        getObjectId(
                            appointment._id ||
                            appointment.id
                        )
                    )}">
                    <i class="fa-solid fa-eye"></i>
                </button>


                <button
                    type="button"
                    class="appointment-action-btn edit-btn"
                    title="Edit Appointment"
                    data-id="${escapeHtml(
                        getObjectId(
                            appointment._id ||
                            appointment.id
                        )
                    )}">
                    <i class="fa-solid fa-pen"></i>
                </button>


                <button
                    type="button"
                    class="appointment-action-btn delete-btn"
                    title="Cancel Appointment"
                    data-id="${escapeHtml(
                        getObjectId(
                            appointment._id ||
                            appointment.id
                        )
                    )}">
                    <i class="fa-solid fa-xmark"></i>
                </button>

            </div>

        </td>
    `;


    return row;
}


/* =========================================================
   ACTION BUTTONS
========================================================= */

function setupAppointmentActions() {

    document
        .querySelectorAll(".view-btn")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    viewAppointment(
                        button.dataset.id
                    );
                }
            );
        });


    document
        .querySelectorAll(".edit-btn")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    editAppointment(
                        button.dataset.id
                    );
                }
            );
        });


    document
        .querySelectorAll(".delete-btn")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    openDeleteModal(
                        button.dataset.id
                    );
                }
            );
        });
}


/* =========================================================
   SAVE APPOINTMENT
========================================================= */

if (appointmentForm) {

    appointmentForm.addEventListener(
        "submit",
        async event => {

            event.preventDefault();

            await saveAppointment();
        }
    );
}


async function saveAppointment() {

    clearFormMessage();


    if (
        !appointmentPatient ||
        !appointmentDoctor ||
        !appointmentDate ||
        !appointmentTime ||
        !appointmentType ||
        !appointmentStatus ||
        !appointmentNotes
    ) {

        showFormMessage(
            "Appointment form is incomplete.",
            "error"
        );

        return;
    }


    /*
     * The select value already contains
     * the MongoDB User._id.
     */

    const patientId =
        getObjectId(
            appointmentPatient.value
        );


    const doctorId =
        getObjectId(
            appointmentDoctor.value
        );


    const date =
        appointmentDate.value;


    const time =
        appointmentTime.value;


    const type =
        appointmentType.value;


    const status =
        appointmentStatus.value ||
        "Pending";


    const notes =
        appointmentNotes.value.trim();


    /* =====================================================
       REQUIRED FIELD VALIDATION
    ===================================================== */

    if (
        !patientId ||
        !doctorId ||
        !date ||
        !time ||
        !type
    ) {

        showFormMessage(
            "Please fill all required fields.",
            "error"
        );

        return;
    }


    /* =====================================================
       OBJECT ID VALIDATION
    ===================================================== */

    if (!isValidMongoId(patientId)) {

        showFormMessage(
            "Invalid patient selected. Please select the patient again.",
            "error"
        );

        return;
    }


    if (!isValidMongoId(doctorId)) {

        showFormMessage(
            "Invalid doctor selected. Please select the doctor again.",
            "error"
        );

        return;
    }


    /* =====================================================
       DATE VALIDATION
    ===================================================== */

    const today =
        new Date();


    today.setHours(
        0,
        0,
        0,
        0
    );


    const selectedDate =
        new Date(
            `${date}T00:00:00`
        );


    if (
        Number.isNaN(
            selectedDate.getTime()
        )
    ) {

        showFormMessage(
            "Please select a valid appointment date.",
            "error"
        );

        return;
    }


    if (
        selectedDate < today
    ) {

        showFormMessage(
            "Appointment date cannot be in the past.",
            "error"
        );

        return;
    }


    /* =====================================================
       BUTTON LOADING
    ===================================================== */

    const originalText =
        saveAppointmentBtnText
            ? saveAppointmentBtnText.textContent
            : "Save";


    if (saveAppointmentBtn) {

        saveAppointmentBtn.disabled =
            true;
    }


    if (saveAppointmentBtnText) {

        saveAppointmentBtnText.textContent =
            appointmentId.value
                ? "Updating..."
                : "Saving...";
    }


    try {

        /* =================================================
           APPOINTMENT REQUEST BODY

           These fields match Appointment.js:

           patient
           doctor
           date
           time
           type
           status
           notes
        ================================================= */

        const body = {

            patient:
                patientId,

            doctor:
                doctorId,

            date:
                date,

            time:
                time,

            type:
                type,

            status:
                status,

            notes:
                notes
        };


        console.log(
            "APPOINTMENT REQUEST:",
            body
        );


        const isEdit =
            Boolean(
                appointmentId.value
            );


        const currentAppointmentId =
            getObjectId(
                appointmentId.value
            );


        if (
            isEdit &&
            !isValidMongoId(
                currentAppointmentId
            )
        ) {

            throw new Error(
                "Invalid appointment ID."
            );
        }


        const url =
            isEdit
                ? `${API_BASE_URL}/appointments/${currentAppointmentId}`
                : `${API_BASE_URL}/appointments`;


        /*
         * IMPORTANT:
         *
         * Backend route:
         *
         * router.post("/", protect, addAppointment)
         * router.patch("/:id", protect, updateAppointment)
         *
         * Therefore UPDATE MUST use PATCH.
         */

        const method =
            isEdit
                ? "PATCH"
                : "POST";


        const response =
            await fetch(
                url,
                {
                    method:
                        method,

                    headers:
                        getAuthHeaders(),

                    body:
                        JSON.stringify(body)
                }
            );


        if (
            response.status === 401
        ) {

            handleUnauthorized();

            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Unable to save appointment."
            );
        }


        showFormMessage(
            isEdit
                ? "Appointment updated successfully."
                : "Appointment booked successfully.",
            "success"
        );


        await reloadAppointments();


        setTimeout(() => {

            closeAppointmentModal();

            resetAppointmentForm();

        }, 700);


    } catch (error) {

        console.error(
            "Save appointment error:",
            error
        );


        showFormMessage(
            error.message ||
            "Something went wrong.",
            "error"
        );


    } finally {

        if (saveAppointmentBtn) {

            saveAppointmentBtn.disabled =
                false;
        }


        if (saveAppointmentBtnText) {

            saveAppointmentBtnText.textContent =
                originalText;
        }
    }
}


/* =========================================================
   OPEN ADD MODAL
========================================================= */

function openAddAppointmentModal() {

    resetAppointmentForm();


    if (appointmentModalTitle) {

        appointmentModalTitle.textContent =
            "Add New Appointment";
    }


    if (appointmentModalSubtitle) {

        appointmentModalSubtitle.textContent =
            "Enter appointment information below";
    }


    if (saveAppointmentBtnText) {

        saveAppointmentBtnText.textContent =
            "Add Appointment";
    }


    if (appointmentModal) {

        appointmentModal.classList.add(
            "show"
        );
    }


    document.body.style.overflow =
        "hidden";
}


if (bookAppointmentBtn) {

    bookAppointmentBtn.addEventListener(
        "click",
        openAddAppointmentModal
    );
}


/* =========================================================
   EDIT APPOINTMENT
========================================================= */

async function editAppointment(id) {

    const appointment =
        allAppointments.find(
            item =>
                getObjectId(
                    item._id ||
                    item.id
                ) ===
                getObjectId(id)
        );


    if (!appointment) {

        alert(
            "Appointment details not found."
        );

        return;
    }


    resetAppointmentForm();


    appointmentId.value =
        getObjectId(
            appointment._id ||
            appointment.id
        );


    const patient =
        getAppointmentPatient(
            appointment
        );


    const doctor =
        getAppointmentDoctor(
            appointment
        );


    /*
     * If appointment.patient is populated,
     * getObjectId(patient) gives User._id.
     *
     * If it is a string, it is already User._id.
     */

    const patientId =
        getObjectId(patient);


    const doctorId =
        getObjectId(doctor);


    if (
        patientId &&
        isValidMongoId(patientId)
    ) {

        appointmentPatient.value =
            patientId;
    }


    if (
        doctorId &&
        isValidMongoId(doctorId)
    ) {

        appointmentDoctor.value =
            doctorId;
    }


    appointmentDate.value =
        formatInputDate(
            appointment.date
        );


    appointmentTime.value =
        appointment.time || "";


    appointmentType.value =
        appointment.type || "";


    appointmentStatus.value =
        appointment.status ||
        "Pending";


    appointmentNotes.value =
        appointment.notes ||
        "";


    if (appointmentModalTitle) {

        appointmentModalTitle.textContent =
            "Edit Appointment";
    }


    if (appointmentModalSubtitle) {

        appointmentModalSubtitle.textContent =
            "Update appointment information";
    }


    if (saveAppointmentBtnText) {

        saveAppointmentBtnText.textContent =
            "Update Appointment";
    }


    if (appointmentModal) {

        appointmentModal.classList.add(
            "show"
        );
    }


    document.body.style.overflow =
        "hidden";
}


/* =========================================================
   VIEW APPOINTMENT
========================================================= */

function viewAppointment(id) {

    const appointment =
        allAppointments.find(
            item =>
                getObjectId(
                    item._id ||
                    item.id
                ) ===
                getObjectId(id)
        );


    if (!appointment) {

        alert(
            "Appointment details not found."
        );

        return;
    }


    const patient =
        getAppointmentPatient(
            appointment
        );


    const doctor =
        getAppointmentDoctor(
            appointment
        );


    const patientElement =
        document.getElementById(
            "viewAppointmentPatient"
        );


    const doctorElement =
        document.getElementById(
            "viewAppointmentDoctor"
        );


    const dateElement =
        document.getElementById(
            "viewAppointmentDate"
        );


    const timeElement =
        document.getElementById(
            "viewAppointmentTime"
        );


    const typeElement =
        document.getElementById(
            "viewAppointmentType"
        );


    const statusElement =
        document.getElementById(
            "viewAppointmentStatus"
        );


    const notesElement =
        document.getElementById(
            "viewAppointmentNotes"
        );


    if (patientElement) {

        patientElement.textContent =
            getPatientName(patient);
    }


    if (doctorElement) {

        doctorElement.textContent =
            getDoctorName(doctor);
    }


    if (dateElement) {

        dateElement.textContent =
            formatDate(
                appointment.date
            );
    }


    if (timeElement) {

        timeElement.textContent =
            formatTime(
                appointment.time
            );
    }


    if (typeElement) {

        typeElement.textContent =
            appointment.type ||
            "-";
    }


    if (statusElement) {

        statusElement.innerHTML =
            createStatusBadge(
                appointment.status
            );
    }


    if (notesElement) {

        notesElement.textContent =
            appointment.notes ||
            "No notes available.";
    }


    if (viewAppointmentModal) {

        viewAppointmentModal.classList.add(
            "show"
        );
    }


    document.body.style.overflow =
        "hidden";
}


/* =========================================================
   DELETE / CANCEL
========================================================= */

function openDeleteModal(id) {

    appointmentToDelete =
        getObjectId(id);


    const appointment =
        allAppointments.find(
            item =>
                getObjectId(
                    item._id ||
                    item.id
                ) ===
                appointmentToDelete
        );


    const patient =
        appointment
            ? getAppointmentPatient(
                appointment
            )
            : null;


    const patientName =
        appointment
            ? getPatientName(patient)
            : "this patient";


    const message =
        document.getElementById(
            "deleteAppointmentMessage"
        );


    if (message) {

        message.textContent =
            `Are you sure you want to cancel the appointment for ${patientName}?`;
    }


    if (deleteAppointmentModal) {

        deleteAppointmentModal.classList.add(
            "show"
        );
    }


    document.body.style.overflow =
        "hidden";
}


if (confirmDeleteAppointment) {

    confirmDeleteAppointment.addEventListener(
        "click",
        async () => {

            if (
                !appointmentToDelete
            ) {
                return;
            }


            confirmDeleteAppointment.disabled =
                true;


            try {

                const response =
                    await fetch(
                        `${API_BASE_URL}/appointments/${appointmentToDelete}`,
                        {
                            method:
                                "DELETE",

                            headers:
                                getAuthHeaders()
                        }
                    );


                if (
                    response.status ===
                    401
                ) {

                    handleUnauthorized();

                    return;
                }


                const data =
                    await response.json();


                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Unable to cancel appointment."
                    );
                }


                closeDeleteModal();


                await reloadAppointments();


                alert(
                    "Appointment cancelled successfully."
                );


            } catch (error) {

                console.error(
                    "Delete appointment error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to cancel appointment."
                );


            } finally {

                confirmDeleteAppointment.disabled =
                    false;

                appointmentToDelete =
                    null;
            }
        }
    );
}


/* =========================================================
   MODAL EVENTS
========================================================= */

function setupModalEvents() {

    const closeAppointmentForm =
        document.getElementById(
            "closeAppointmentForm"
        );


    const cancelAppointmentForm =
        document.getElementById(
            "cancelAppointmentForm"
        );


    const closeViewAppointment =
        document.getElementById(
            "closeViewAppointment"
        );


    const closeViewAppointmentBtn =
        document.getElementById(
            "closeViewAppointmentBtn"
        );


    const cancelDeleteAppointment =
        document.getElementById(
            "cancelDeleteAppointment"
        );


    if (closeAppointmentForm) {

        closeAppointmentForm.addEventListener(
            "click",
            closeAppointmentModal
        );
    }


    if (cancelAppointmentForm) {

        cancelAppointmentForm.addEventListener(
            "click",
            closeAppointmentModal
        );
    }


    if (closeViewAppointment) {

        closeViewAppointment.addEventListener(
            "click",
            closeViewModal
        );
    }


    if (closeViewAppointmentBtn) {

        closeViewAppointmentBtn.addEventListener(
            "click",
            closeViewModal
        );
    }


    if (cancelDeleteAppointment) {

        cancelDeleteAppointment.addEventListener(
            "click",
            closeDeleteModal
        );
    }


    if (appointmentModal) {

        appointmentModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    appointmentModal
                ) {

                    closeAppointmentModal();
                }
            }
        );
    }


    if (viewAppointmentModal) {

        viewAppointmentModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    viewAppointmentModal
                ) {

                    closeViewModal();
                }
            }
        );
    }


    if (deleteAppointmentModal) {

        deleteAppointmentModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    deleteAppointmentModal
                ) {

                    closeDeleteModal();
                }
            }
        );
    }


    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key !==
                "Escape"
            ) {
                return;
            }


            closeAppointmentModal();

            closeViewModal();

            closeDeleteModal();
        }
    );
}


/* =========================================================
   CLOSE MODALS
========================================================= */

function closeAppointmentModal() {

    if (appointmentModal) {

        appointmentModal.classList.remove(
            "show"
        );
    }


    document.body.style.overflow =
        "";
}


function closeViewModal() {

    if (viewAppointmentModal) {

        viewAppointmentModal.classList.remove(
            "show"
        );
    }


    document.body.style.overflow =
        "";
}


function closeDeleteModal() {

    if (deleteAppointmentModal) {

        deleteAppointmentModal.classList.remove(
            "show"
        );
    }


    appointmentToDelete =
        null;


    document.body.style.overflow =
        "";
}


/* =========================================================
   RESET FORM
========================================================= */

function resetAppointmentForm() {

    if (!appointmentForm) {
        return;
    }


    appointmentForm.reset();


    if (appointmentId) {

        appointmentId.value =
            "";
    }


    if (appointmentStatus) {

        appointmentStatus.value =
            "Pending";
    }


    clearFormMessage();

    setupDateRestriction();
}


/* =========================================================
   DATE RESTRICTION
========================================================= */

function setupDateRestriction() {

    if (!appointmentDate) {
        return;
    }


    const today =
        new Date();


    const year =
        today.getFullYear();


    const month =
        String(
            today.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            today.getDate()
        ).padStart(
            2,
            "0"
        );


    appointmentDate.min =
        `${year}-${month}-${day}`;
}


/* =========================================================
   SEARCH + FILTER
========================================================= */

function setupSearchAndFilter() {

    if (appointmentSearch) {

        appointmentSearch.addEventListener(
            "input",
            applyAppointmentFilters
        );
    }


    if (appointmentStatusFilter) {

        appointmentStatusFilter.addEventListener(
            "change",
            applyAppointmentFilters
        );
    }
}


function applyAppointmentFilters() {

    if (!appointmentsTableBody) {
        return;
    }


    const search =
        appointmentSearch
            ? appointmentSearch.value
                .trim()
                .toLowerCase()
            : "";


    const status =
        appointmentStatusFilter
            ? appointmentStatusFilter.value
            : "";


    const rows =
        appointmentsTableBody.querySelectorAll(
            "tr[data-appointment-id]"
        );


    let visibleCount =
        0;


    rows.forEach(row => {

        const appointment =
            allAppointments.find(
                item =>
                    getObjectId(
                        item._id ||
                        item.id
                    ) ===
                    row.dataset.appointmentId
            );


        if (!appointment) {
            return;
        }


        const patient =
            getAppointmentPatient(
                appointment
            );


        const doctor =
            getAppointmentDoctor(
                appointment
            );


        const searchableText = [

            getPatientName(patient),

            getDoctorName(doctor),

            appointment.type ||
                "",

            appointment.status ||
                "",

            appointment.time ||
                "",

            appointment.notes ||
                "",

            formatDate(
                appointment.date
            )

        ]
            .join(" ")
            .toLowerCase();


        const matchesSearch =
            !search ||
            searchableText.includes(
                search
            );


        const matchesStatus =
            !status ||
            appointment.status ===
            status;


        const visible =
            matchesSearch &&
            matchesStatus;


        row.style.display =
            visible
                ? ""
                : "none";


        if (visible) {

            visibleCount++;
        }
    });


    removeFilterEmptyRow();


    if (
        rows.length &&
        visibleCount === 0
    ) {

        showFilterEmptyRow();
    }
}


/* =========================================================
   FILTER EMPTY ROW
========================================================= */

function showFilterEmptyRow() {

    if (
        document.getElementById(
            "appointmentFilterEmptyRow"
        )
    ) {
        return;
    }


    const row =
        document.createElement(
            "tr"
        );


    row.id =
        "appointmentFilterEmptyRow";


    row.innerHTML = `

        <td
            colspan="7"
            class="table-empty">

            <i class="fa-solid fa-magnifying-glass"></i>

            No appointments match your search.

        </td>
    `;


    appointmentsTableBody.appendChild(
        row
    );
}


function removeFilterEmptyRow() {

    const row =
        document.getElementById(
            "appointmentFilterEmptyRow"
        );


    if (row) {

        row.remove();
    }
}


/* =========================================================
   RELOAD APPOINTMENTS
========================================================= */

async function reloadAppointments() {

    if (!appointmentsTableBody) {
        return;
    }


    showLoadingRow();


    try {

        const response =
            await fetch(
                `${API_BASE_URL}/appointments`,
                {
                    method:
                        "GET",

                    headers:
                        getAuthHeaders()
                }
            );


        if (
            response.status ===
            401
        ) {

            handleUnauthorized();

            return;
        }


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load appointments."
            );
        }


        allAppointments =
            extractArray(
                data,
                "appointments"
            );


        renderAppointments(
            allAppointments
        );


    } catch (error) {

        console.error(
            "Reload appointments error:",
            error
        );


        showTableError(
            error.message ||
            "Unable to load appointments."
        );
    }
}


/* =========================================================
   TABLE STATES
========================================================= */

function showLoadingRow() {

    if (!appointmentsTableBody) {
        return;
    }


    appointmentsTableBody.innerHTML = `

        <tr id="appointmentsLoadingRow">

            <td
                colspan="7"
                class="table-loading">

                <i class="fa-solid fa-spinner fa-spin"></i>

                Loading appointments...

            </td>

        </tr>
    `;
}


function showEmptyRow() {

    if (!appointmentsTableBody) {
        return;
    }


    appointmentsTableBody.innerHTML = `

        <tr>

            <td
                colspan="7"
                class="table-empty">

                <i class="fa-solid fa-calendar-xmark"></i>

                No appointments found.

            </td>

        </tr>
    `;
}


function showTableError(message) {

    if (!appointmentsTableBody) {
        return;
    }


    appointmentsTableBody.innerHTML = `

        <tr>

            <td
                colspan="7"
                class="table-empty">

                <i class="fa-solid fa-circle-exclamation"></i>

                ${escapeHtml(message)}

            </td>

        </tr>
    `;
}


/* =========================================================
   FORM MESSAGE
========================================================= */

function showFormMessage(
    message,
    type
) {

    if (!appointmentFormMessage) {
        return;
    }


    appointmentFormMessage.textContent =
        message;


    appointmentFormMessage.className =
        `appointment-form-message ${type}`;
}


function clearFormMessage() {

    if (!appointmentFormMessage) {
        return;
    }


    appointmentFormMessage.textContent =
        "";


    appointmentFormMessage.className =
        "appointment-form-message";
}


/* =========================================================
   STATUS BADGE
========================================================= */

function createStatusBadge(status) {

    const cleanStatus =
        status ||
        "Pending";


    const statusClass =
        cleanStatus
            .toLowerCase()
            .replace(
                /\s+/g,
                "-"
            );


    return `
        <span
            class="appointment-status status-${escapeHtml(
                statusClass
            )}">

            ${escapeHtml(
                cleanStatus
            )}

        </span>
    `;
}


/* =========================================================
   PATIENT NAME
========================================================= */

function getPatientName(patient) {

    if (!patient) {

        return "Unknown Patient";
    }


    if (
        typeof patient ===
        "string"
    ) {

        const patientId =
            getObjectId(patient);


        const found =
            allPatients.find(
                item => {

                    const userId =
                        getObjectId(
                            item.userId ||
                            item.user ||
                            item._id ||
                            item.id
                        );

                    return userId ===
                        patientId;
                }
            );


        if (found) {

            return getPatientName(
                found
            );
        }


        return patient;
    }


    if (patient.name) {

        return patient.name;
    }


    if (patient.fullName) {

        return patient.fullName;
    }


    const combinedName =
        `${patient.firstName || ""} ${patient.lastName || ""}`
            .trim();


    if (combinedName) {

        return combinedName;
    }


    if (patient.email) {

        return patient.email;
    }


    return "Unknown Patient";
}


/* =========================================================
   DOCTOR NAME
========================================================= */

function getDoctorName(doctor) {

    if (!doctor) {

        return "Unknown Doctor";
    }


    if (
        typeof doctor ===
        "string"
    ) {

        const doctorId =
            getObjectId(doctor);


        const found =
            allDoctors.find(
                item => {

                    const userId =
                        getObjectId(
                            item.userId ||
                            item.user ||
                            item._id ||
                            item.id
                        );

                    return userId ===
                        doctorId;
                }
            );


        if (found) {

            return getDoctorName(
                found
            );
        }


        return doctor;
    }


    if (doctor.name) {

        return doctor.name;
    }


    if (doctor.fullName) {

        return doctor.fullName;
    }


    const combinedName =
        `${doctor.firstName || ""} ${doctor.lastName || ""}`
            .trim();


    if (combinedName) {

        return combinedName;
    }


    if (doctor.email) {

        return doctor.email;
    }


    return "Unknown Doctor";
}


/* =========================================================
   GET APPOINTMENT PATIENT
========================================================= */

function getAppointmentPatient(
    appointment
) {

    if (!appointment) {

        return null;
    }


    const patient =
        appointment.patient ||
        appointment.patientId ||
        null;


    if (!patient) {

        return null;
    }


    if (
        typeof patient ===
        "object"
    ) {

        return patient;
    }


    const patientId =
        getObjectId(patient);


    const found =
        allPatients.find(
            item => {

                const userId =
                    getObjectId(
                        item.userId ||
                        item.user ||
                        item._id ||
                        item.id
                    );

                return userId ===
                    patientId;
            }
        );


    return found ||
        patient;
}


/* =========================================================
   GET APPOINTMENT DOCTOR
========================================================= */

function getAppointmentDoctor(
    appointment
) {

    if (!appointment) {

        return null;
    }


    const doctor =
        appointment.doctor ||
        appointment.doctorId ||
        null;


    if (!doctor) {

        return null;
    }


    if (
        typeof doctor ===
        "object"
    ) {

        return doctor;
    }


    const doctorId =
        getObjectId(doctor);


    const found =
        allDoctors.find(
            item => {

                const userId =
                    getObjectId(
                        item.userId ||
                        item.user ||
                        item._id ||
                        item.id
                    );

                return userId ===
                    doctorId;
            }
        );


    return found ||
        doctor;
}


/* =========================================================
   GET OBJECT ID
========================================================= */

function getObjectId(value) {

    if (!value) {

        return "";
    }


    if (
        typeof value ===
        "object" &&
        value._id
    ) {

        return String(
            value._id
        );
    }


    if (
        typeof value ===
        "object" &&
        value.$oid
    ) {

        return String(
            value.$oid
        );
    }


    if (
        typeof value ===
        "object" &&
        value.id
    ) {

        return String(
            value.id
        );
    }


    return String(
        value
    ).trim();
}


/* =========================================================
   MONGODB OBJECT ID CHECK
========================================================= */

function isValidMongoId(value) {

    return /^[a-fA-F0-9]{24}$/.test(
        String(value || "")
    );
}


/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(dateValue) {

    if (!dateValue) {

        return "-";
    }


    const date =
        new Date(dateValue);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "-";
    }


    return date.toLocaleDateString(
        "en-IN",
        {
            day:
                "2-digit",

            month:
                "short",

            year:
                "numeric"
        }
    );
}


/* =========================================================
   INPUT DATE
========================================================= */

function formatInputDate(
    dateValue
) {

    if (!dateValue) {

        return "";
    }


    const date =
        new Date(dateValue);


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "";
    }


    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${year}-${month}-${day}`;
}


/* =========================================================
   TIME FORMAT
========================================================= */

function formatTime(
    timeValue
) {

    if (!timeValue) {

        return "-";
    }


    const parts =
        String(
            timeValue
        ).split(":");


    if (
        parts.length < 2
    ) {

        return timeValue;
    }


    let hours =
        parseInt(
            parts[0],
            10
        );


    const minutes =
        parts[1];


    if (
        Number.isNaN(hours)
    ) {

        return timeValue;
    }


    const period =
        hours >= 12
            ? "PM"
            : "AM";


    hours =
        hours % 12 || 12;


    return `${hours}:${minutes} ${period}`;
}


/* =========================================================
   INITIAL
========================================================= */

function getInitial(name) {

    if (!name) {

        return "U";
    }


    return String(name)
        .trim()
        .charAt(0)
        .toUpperCase();
}


/* =========================================================
   CAPITALIZE
========================================================= */

function capitalizeFirstLetter(
    value
) {

    if (!value) {

        return "";
    }


    return value
        .charAt(0)
        .toUpperCase() +
        value.slice(1);
}


/* =========================================================
   EXTRACT ARRAY
========================================================= */

function extractArray(
    data,
    key
) {

    if (
        Array.isArray(data)
    ) {

        return data;
    }


    if (
        data &&
        Array.isArray(
            data[key]
        )
    ) {

        return data[key];
    }


    if (
        data &&
        data.data &&
        Array.isArray(
            data.data
        )
    ) {

        return data.data;
    }


    if (
        data &&
        data.data &&
        Array.isArray(
            data.data[key]
        )
    ) {

        return data.data[key];
    }


    return [];
}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHtml(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";
    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );
}


/* =========================================================
   UNAUTHORIZED
========================================================= */

function handleUnauthorized() {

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


/* =========================================================
   LOGOUT
========================================================= */

function setupLogout() {

    const logoutButton =
        document.getElementById(
            "pageLogoutBtn"
        );


    if (!logoutButton) {

        return;
    }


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


            localStorage.removeItem(
                "token"
            );


            localStorage.removeItem(
                "user"
            );


            localStorage.removeItem(
                "isLoggedIn"
            );


            localStorage.removeItem(
                "rememberedEmail"
            );


            window.location.href =
                "login.html";
        }
    );
}


/* =========================================================
   MOBILE MENU
========================================================= */

function setupMobileMenu() {

    const menuButton =
        document.getElementById(
            "pageMenuBtn"
        );


    const sidebar =
        document.getElementById(
            "pageSidebar"
        );


    const overlay =
        document.getElementById(
            "pageOverlay"
        );


    if (
        !menuButton ||
        !sidebar ||
        !overlay
    ) {

        return;
    }


    menuButton.addEventListener(
        "click",
        () => {

            sidebar.classList.toggle(
                "open"
            );


            overlay.classList.toggle(
                "show"
            );
        }
    );


    overlay.addEventListener(
        "click",
        closeMobileMenu
    );


    document
        .querySelectorAll(
            ".sidebar-nav .nav-link"
        )
        .forEach(link => {

            link.addEventListener(
                "click",
                closeMobileMenu
            );
        });


    function closeMobileMenu() {

        sidebar.classList.remove(
            "open"
        );


        overlay.classList.remove(
            "show"
        );
    }
}