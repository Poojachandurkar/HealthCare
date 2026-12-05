/* =========================================================
   CARECONNECT - PATIENTS PAGE
   File: Frontend/js/patients.js
========================================================= */


/* =========================================================
   DOM ELEMENTS
========================================================= */

const patientModal =
    document.getElementById("patientModal");

const openPatientForm =
    document.getElementById("openPatientForm");

const closePatientForm =
    document.getElementById("closePatientForm");

const cancelPatientForm =
    document.getElementById("cancelPatientForm");

const patientForm =
    document.getElementById("patientForm");

const patientFormMessage =
    document.getElementById("patientFormMessage");

const patientsTableBody =
    document.getElementById("patientsTableBody");

const patientSearch =
    document.getElementById("patientSearch");


/* =========================================================
   PATIENT DATA
========================================================= */

let allPatients = [];


/* =========================================================
   OPEN ADD PATIENT MODAL
========================================================= */

function openPatientModal() {

    if (!patientModal) {
        return;
    }

    clearFormMessage();

    patientModal.classList.add("active");

    document.body.classList.add("modal-open");

    const nameInput =
        document.getElementById("patientName");

    if (nameInput) {

        setTimeout(function () {
            nameInput.focus();
        }, 200);

    }

}


/* =========================================================
   CLOSE ADD PATIENT MODAL
========================================================= */

function closePatientModal() {

    if (!patientModal) {
        return;
    }

    patientModal.classList.remove("active");

    document.body.classList.remove("modal-open");

    clearFormMessage();

}


/* =========================================================
   ADD PATIENT BUTTON
========================================================= */

if (openPatientForm) {

    openPatientForm.addEventListener(
        "click",
        openPatientModal
    );

}


/* =========================================================
   CLOSE BUTTON
========================================================= */

if (closePatientForm) {

    closePatientForm.addEventListener(
        "click",
        closePatientModal
    );

}


/* =========================================================
   CANCEL BUTTON
========================================================= */

if (cancelPatientForm) {

    cancelPatientForm.addEventListener(
        "click",
        closePatientModal
    );

}


/* =========================================================
   CLICK OUTSIDE MODAL
========================================================= */

if (patientModal) {

    patientModal.addEventListener(
        "click",
        function (event) {

            if (event.target === patientModal) {
                closePatientModal();
            }

        }
    );

}


/* =========================================================
   ESC KEY
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key === "Escape" &&
            patientModal &&
            patientModal.classList.contains("active")
        ) {

            closePatientModal();

        }

    }
);


/* =========================================================
   LOAD PATIENTS
========================================================= */

async function loadPatients() {

    if (!patientsTableBody) {
        return;
    }

    patientsTableBody.innerHTML = `
        <tr>
            <td colspan="8" class="patient-empty-state">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <span>Loading patients...</span>
            </td>
        </tr>
    `;


    const data =
        await apiRequest("/patients");


    if (!data || data.success === false) {

        const message =
            data?.message ||
            "Unable to load patients.";

        patientsTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="patient-empty-state">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <span>${escapeHtml(message)}</span>
                </td>
            </tr>
        `;

        return;

    }


    allPatients =
        Array.isArray(data.patients)
            ? data.patients
            : [];


    displayPatients(allPatients);

}


/* =========================================================
   DISPLAY PATIENTS
========================================================= */

function displayPatients(patients) {

    if (!patientsTableBody) {
        return;
    }


    if (
        !Array.isArray(patients) ||
        patients.length === 0
    ) {

        patientsTableBody.innerHTML = `
            <tr>
                <td colspan="8" class="patient-empty-state">
                    <i class="fa-solid fa-hospital-user"></i>
                    <span>No patients found.</span>
                </td>
            </tr>
        `;

        return;

    }


    patientsTableBody.innerHTML =
        patients
            .map(function (patient, index) {

                const patientId =
                    patient._id ||
                    patient.id ||
                    "";


                const shortId =
                    patientId
                        ? String(patientId)
                            .slice(-6)
                            .toUpperCase()
                        : index + 1;


                const doctorName =
                    patient.doctor?.name ||
                    patient.doctorName ||
                    "Not Assigned";


                return `
                    <tr>

                        <!-- ID -->
                        <td>
                            #${escapeHtml(shortId)}
                        </td>


                        <!-- Name -->
                        <td>
                            ${escapeHtml(
                                patient.name || "N/A"
                            )}
                        </td>


                        <!-- Age -->
                        <td>
                            ${escapeHtml(
                                patient.age ?? "N/A"
                            )}
                        </td>


                        <!-- Gender -->
                        <td>
                            ${escapeHtml(
                                patient.gender || "N/A"
                            )}
                        </td>


                        <!-- Phone -->
                        <td>
                            ${escapeHtml(
                                patient.phone || "N/A"
                            )}
                        </td>


                        <!-- Blood Group -->
                        <td>
                            ${escapeHtml(
                                patient.bloodGroup || "N/A"
                            )}
                        </td>


                        <!-- Doctor -->
                        <td>
                            ${escapeHtml(doctorName)}
                        </td>


                        <!-- Action -->
                        <td>
                            <button
                                type="button"
                                class="patient-delete-btn"
                                data-id="${escapeHtml(patientId)}"
                                title="Delete Patient"
                            >
                                <i class="fa-solid fa-trash"></i>
                            </button>
                        </td>

                    </tr>
                `;

            })
            .join("");

}


/* =========================================================
   DELETE BUTTON EVENT
========================================================= */

if (patientsTableBody) {

    patientsTableBody.addEventListener(
        "click",
        function (event) {

            const deleteButton =
                event.target.closest(
                    ".patient-delete-btn"
                );


            if (!deleteButton) {
                return;
            }


            const patientId =
                deleteButton.dataset.id;


            deletePatient(patientId);

        }
    );

}


/* =========================================================
   ADD PATIENT FORM
========================================================= */

if (patientForm) {

    patientForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            clearFormMessage();


            /* -----------------------------------------
               GET INPUT ELEMENTS
            ----------------------------------------- */

            const nameInput =
                document.getElementById("patientName");

            const ageInput =
                document.getElementById("patientAge");

            const genderInput =
                document.getElementById("patientGender");

            const phoneInput =
                document.getElementById("patientPhone");

            const emailInput =
                document.getElementById("patientEmail");

            const bloodGroupInput =
                document.getElementById("bloodGroup");

            const addressInput =
                document.getElementById("patientAddress");


            /* -----------------------------------------
               SAFETY CHECK
            ----------------------------------------- */

            if (
                !nameInput ||
                !ageInput ||
                !genderInput ||
                !phoneInput
            ) {

                showFormMessage(
                    "Patient form fields are missing.",
                    "error"
                );

                return;

            }


            /* -----------------------------------------
               GET VALUES
            ----------------------------------------- */

            const name =
                nameInput.value.trim();

            const age =
                ageInput.value;

            const gender =
                genderInput.value;

            const phone =
                phoneInput.value.trim();

            const email =
                emailInput
                    ? emailInput.value.trim().toLowerCase()
                    : "";

            const bloodGroup =
                bloodGroupInput
                    ? bloodGroupInput.value
                    : "";

            const address =
                addressInput
                    ? addressInput.value.trim()
                    : "";


            /* -----------------------------------------
               REQUIRED FIELD VALIDATION
            ----------------------------------------- */

            if (
                !name ||
                age === "" ||
                !gender ||
                !phone
            ) {

                showFormMessage(
                    "Please fill all required fields.",
                    "error"
                );

                return;

            }


            /* -----------------------------------------
               AGE VALIDATION
            ----------------------------------------- */

            const numericAge =
                Number(age);


            if (
                !Number.isInteger(numericAge) ||
                numericAge < 0 ||
                numericAge > 120
            ) {

                showFormMessage(
                    "Please enter a valid age between 0 and 120.",
                    "error"
                );

                return;

            }


            /* -----------------------------------------
               PHONE VALIDATION
            ----------------------------------------- */

            const phonePattern =
                /^[0-9]{10}$/;


            if (!phonePattern.test(phone)) {

                showFormMessage(
                    "Please enter a valid 10-digit phone number.",
                    "error"
                );

                return;

            }


            /* -----------------------------------------
               EMAIL VALIDATION
            ----------------------------------------- */

            if (email) {

                const emailPattern =
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


                if (!emailPattern.test(email)) {

                    showFormMessage(
                        "Please enter a valid email address.",
                        "error"
                    );

                    return;

                }

            }


            /* -----------------------------------------
               SUBMIT BUTTON
            ----------------------------------------- */

            const submitButton =
                patientForm.querySelector(
                    'button[type="submit"]'
                );


            if (submitButton) {

                submitButton.disabled = true;

                submitButton.innerHTML = `
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    Saving...
                `;

            }


            /* -----------------------------------------
               PATIENT DATA
            ----------------------------------------- */

            const patientData = {

                name,

                age: numericAge,

                gender,

                phone,

                email,

                bloodGroup,

                address

            };


            /* -----------------------------------------
               SEND TO BACKEND
            ----------------------------------------- */

            let data;

            try {

                data =
                    await apiRequest(
                        "/patients",
                        {
                            method: "POST",

                            body:
                                JSON.stringify(
                                    patientData
                                )
                        }
                    );

            } catch (error) {

                console.error(
                    "ADD PATIENT ERROR:",
                    error
                );

                data = {
                    success: false,
                    message:
                        "Unable to connect to server."
                };

            }


            /* -----------------------------------------
               RESTORE BUTTON
            ----------------------------------------- */

            if (submitButton) {

                submitButton.disabled = false;

                submitButton.innerHTML = `
                    <i class="fa-solid fa-save"></i>
                    Save Patient
                `;

            }


            /* -----------------------------------------
               ERROR
            ----------------------------------------- */

            if (
                !data ||
                data.success === false
            ) {

                showFormMessage(
                    data?.message ||
                    "Unable to save patient.",
                    "error"
                );

                return;

            }


            /* -----------------------------------------
               SUCCESS
            ----------------------------------------- */

            showFormMessage(
                "Patient added successfully.",
                "success"
            );


            patientForm.reset();


            /* Reload table */
            await loadPatients();


            /* Close modal */
            setTimeout(
                function () {
                    closePatientModal();
                },
                700
            );

        }
    );

}


/* =========================================================
   SEARCH PATIENTS
========================================================= */

if (patientSearch) {

    patientSearch.addEventListener(
        "input",
        function () {

            const searchValue =
                this.value
                    .trim()
                    .toLowerCase();


            if (!searchValue) {

                displayPatients(allPatients);

                return;

            }


            const filteredPatients =
                allPatients.filter(
                    function (patient) {

                        const name =
                            String(
                                patient.name || ""
                            ).toLowerCase();


                        const phone =
                            String(
                                patient.phone || ""
                            ).toLowerCase();


                        const email =
                            String(
                                patient.email || ""
                            ).toLowerCase();


                        const bloodGroup =
                            String(
                                patient.bloodGroup || ""
                            ).toLowerCase();


                        return (
                            name.includes(searchValue) ||
                            phone.includes(searchValue) ||
                            email.includes(searchValue) ||
                            bloodGroup.includes(searchValue)
                        );

                    }
                );


            displayPatients(filteredPatients);

        }
    );

}


/* =========================================================
   DELETE PATIENT
========================================================= */

async function deletePatient(patientId) {

    if (!patientId) {

        alert("Patient ID is missing.");

        return;

    }


    const confirmDelete =
        confirm(
            "Are you sure you want to delete this patient?"
        );


    if (!confirmDelete) {
        return;
    }


    const deleteButton =
        document.querySelector(
            `.patient-delete-btn[data-id="${patientId}"]`
        );


    if (deleteButton) {

        deleteButton.disabled = true;

    }


    let data;

    try {

        data =
            await apiRequest(
                `/patients/${patientId}`,
                {
                    method: "DELETE"
                }
            );

    } catch (error) {

        console.error(
            "DELETE PATIENT ERROR:",
            error
        );

        data = {
            success: false,
            message:
                "Unable to connect to server."
        };

    }


    if (
        !data ||
        data.success === false
    ) {

        alert(
            data?.message ||
            "Unable to delete patient."
        );


        if (deleteButton) {
            deleteButton.disabled = false;
        }

        return;

    }


    alert(
        "Patient deleted successfully."
    );


    await loadPatients();

}


/* =========================================================
   FORM MESSAGE
========================================================= */

function showFormMessage(
    message,
    type = "success"
) {

    if (!patientFormMessage) {
        return;
    }


    patientFormMessage.textContent =
        message;


    patientFormMessage.className =
        `patient-form-message ${type}`;

}


/* =========================================================
   CLEAR FORM MESSAGE
========================================================= */

function clearFormMessage() {

    if (!patientFormMessage) {
        return;
    }


    patientFormMessage.textContent = "";

    patientFormMessage.className =
        "patient-form-message";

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

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


/* =========================================================
   PAGE INITIALIZATION
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadPatients();

    }
);
