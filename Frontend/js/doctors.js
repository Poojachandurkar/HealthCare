/* =========================================================
   DOCTORS PAGE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    const doctorModal =
        document.getElementById("doctorModal");

    const openDoctorForm =
        document.getElementById("openDoctorForm");

    const closeDoctorForm =
        document.getElementById("closeDoctorForm");

    const cancelDoctorForm =
        document.getElementById("cancelDoctorForm");

    const doctorForm =
        document.getElementById("doctorForm");

    const doctorFormMessage =
        document.getElementById("doctorFormMessage");

    const doctorsTableBody =
        document.getElementById("doctorsTableBody");

    const doctorSearch =
        document.getElementById("doctorSearch");


    let allDoctors = [];


    /* =====================================================
       OPEN MODAL
    ===================================================== */

    function openModal() {

        doctorModal.classList.add("active");

        document.body.classList.add("modal-open");

        clearMessage();

        setTimeout(() => {

            document.getElementById(
                "doctorName"
            )?.focus();

        }, 100);

    }


    /* =====================================================
       CLOSE MODAL
    ===================================================== */

    function closeModal() {

        doctorModal.classList.remove("active");

        document.body.classList.remove("modal-open");

        doctorForm.reset();

        clearMessage();

    }


    /* =====================================================
       MESSAGE
    ===================================================== */

    function showMessage(message, type) {

        doctorFormMessage.textContent =
            message;

        doctorFormMessage.className =
            "doctor-form-message " + type;

    }


    function clearMessage() {

        doctorFormMessage.textContent = "";

        doctorFormMessage.className =
            "doctor-form-message";

    }


    /* =====================================================
       OPEN / CLOSE EVENTS
    ===================================================== */

    openDoctorForm?.addEventListener(
        "click",
        openModal
    );

    closeDoctorForm?.addEventListener(
        "click",
        closeModal
    );

    cancelDoctorForm?.addEventListener(
        "click",
        closeModal
    );


    /* =====================================================
       CLICK OUTSIDE MODAL
    ===================================================== */

    doctorModal?.addEventListener(
        "click",
        (event) => {

            if (
                event.target === doctorModal
            ) {

                closeModal();

            }

        }
    );


    /* =====================================================
       ESCAPE KEY
    ===================================================== */

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Escape" &&
                doctorModal.classList.contains("active")
            ) {

                closeModal();

            }

        }
    );


    /* =====================================================
       LOAD DOCTORS
    ===================================================== */

    async function loadDoctors() {

        doctorsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    Loading doctors...
                </td>
            </tr>
        `;


        const result =
            await apiRequest("/doctors");


        if (!result || !result.success) {

            doctorsTableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        ${escapeHtml(
                            result?.message ||
                            "Unable to load doctors."
                        )}
                    </td>
                </tr>
            `;

            return;

        }


        allDoctors =
            Array.isArray(result.doctors)
                ? result.doctors
                : [];


        displayDoctors(allDoctors);

    }


    /* =====================================================
       DISPLAY DOCTORS
    ===================================================== */

    function displayDoctors(doctors) {

        if (!doctors.length) {

            doctorsTableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-user-doctor"></i>
                        <span>
                            No doctors found.
                        </span>
                    </td>
                </tr>
            `;

            return;

        }


        doctorsTableBody.innerHTML =
            doctors.map((doctor, index) => {

                /*
                   Doctor ID now comes from
                   Doctor collection.
                */

                const doctorId =
                    doctor._id
                        ? doctor._id.slice(-6).toUpperCase()
                        : `DOC${index + 1}`;


                return `
                    <tr>

                        <td>
                            DOC-${escapeHtml(doctorId)}
                        </td>

                        <td>
                            ${escapeHtml(
                                doctor.name || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHtml(
                                doctor.specialization || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHtml(
                                doctor.phone || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHtml(
                                doctor.email || "-"
                            )}
                        </td>

                        <td>
                            ${escapeHtml(
                                String(
                                    doctor.experience ?? 0
                                )
                            )} years
                        </td>

                        <td>
                            <button
                                type="button"
                                class="doctor-delete-btn"
                                data-id="${escapeHtml(
                                    doctor._id
                                )}"
                                title="Delete Doctor">

                                <i class="fa-solid fa-trash"></i>

                            </button>
                        </td>

                    </tr>
                `;

            }).join("");

    }


    /* =====================================================
       ADD DOCTOR
    ===================================================== */

    doctorForm?.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();

            clearMessage();


            const name =
                document.getElementById(
                    "doctorName"
                ).value.trim();


            const specialization =
                document.getElementById(
                    "specialization"
                ).value.trim();


            const phone =
                document.getElementById(
                    "doctorPhone"
                ).value.trim();


            const email =
                document.getElementById(
                    "doctorEmail"
                ).value.trim();


            const experience =
                document.getElementById(
                    "doctorExperience"
                ).value;


            const fee =
                document.getElementById(
                    "doctorFee"
                ).value;


            const about =
                document.getElementById(
                    "doctorAbout"
                ).value.trim();


            /* ---------------------------------------------
               REQUIRED VALIDATION
            --------------------------------------------- */

            if (
                !name ||
                !specialization ||
                !phone ||
                !email ||
                experience === ""
            ) {

                showMessage(
                    "Please fill all required fields.",
                    "error"
                );

                return;

            }


            /* ---------------------------------------------
               PHONE VALIDATION
            --------------------------------------------- */

            const phonePattern =
                /^[0-9]{10}$/;


            if (!phonePattern.test(phone)) {

                showMessage(
                    "Please enter a valid 10-digit phone number.",
                    "error"
                );

                return;

            }


            /* ---------------------------------------------
               EMAIL VALIDATION
            --------------------------------------------- */

            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


            if (!emailPattern.test(email)) {

                showMessage(
                    "Please enter a valid email address.",
                    "error"
                );

                return;

            }


            /* ---------------------------------------------
               EXPERIENCE VALIDATION
            --------------------------------------------- */

            const experienceNumber =
                Number(experience);


            if (
                !Number.isInteger(
                    experienceNumber
                ) ||
                experienceNumber < 0
            ) {

                showMessage(
                    "Experience must be a valid number of years.",
                    "error"
                );

                return;

            }


            /* ---------------------------------------------
               FEE
            --------------------------------------------- */

            const feeNumber =
                fee === ""
                    ? 0
                    : Number(fee);


            if (
                Number.isNaN(feeNumber) ||
                feeNumber < 0
            ) {

                showMessage(
                    "Consultation fee must be a valid amount.",
                    "error"
                );

                return;

            }


            /* ---------------------------------------------
               SEND TO BACKEND
            --------------------------------------------- */

            const result =
                await apiRequest(
                    "/doctors",
                    {
                        method: "POST",

                        body: JSON.stringify({

                            name,

                            specialization,

                            phone,

                            email,

                            experience:
                                experienceNumber,

                            fee:
                                feeNumber,

                            about

                        })
                    }
                );


            if (!result || !result.success) {

                showMessage(
                    result?.message ||
                    "Unable to add doctor.",
                    "error"
                );

                return;

            }


            /* ---------------------------------------------
               SUCCESS
            --------------------------------------------- */

            showMessage(
                "Doctor added successfully.",
                "success"
            );


            doctorForm.reset();


            await loadDoctors();


            setTimeout(() => {

                closeModal();

            }, 700);

        }
    );


    /* =====================================================
       DELETE DOCTOR
    ===================================================== */

    doctorsTableBody?.addEventListener(
        "click",
        async (event) => {

            const deleteButton =
                event.target.closest(
                    ".doctor-delete-btn"
                );


            if (!deleteButton) {
                return;
            }


            const doctorId =
                deleteButton.dataset.id;


            if (!doctorId) {
                return;
            }


            const confirmed =
                window.confirm(
                    "Are you sure you want to delete this doctor?"
                );


            if (!confirmed) {
                return;
            }


            const result =
                await apiRequest(
                    `/doctors/${doctorId}`,
                    {
                        method: "DELETE"
                    }
                );


            if (!result || !result.success) {

                alert(
                    result?.message ||
                    "Unable to delete doctor."
                );

                return;

            }


            await loadDoctors();

        }
    );


    /* =====================================================
       SEARCH
    ===================================================== */

    doctorSearch?.addEventListener(
        "input",
        () => {

            const searchTerm =
                doctorSearch.value
                    .trim()
                    .toLowerCase();


            if (!searchTerm) {

                displayDoctors(allDoctors);

                return;

            }


            const filteredDoctors =
                allDoctors.filter(
                    (doctor) => {

                        return (

                            String(
                                doctor.name || ""
                            )
                                .toLowerCase()
                                .includes(searchTerm)

                            ||

                            String(
                                doctor.specialization || ""
                            )
                                .toLowerCase()
                                .includes(searchTerm)

                            ||

                            String(
                                doctor.phone || ""
                            )
                                .toLowerCase()
                                .includes(searchTerm)

                            ||

                            String(
                                doctor.email || ""
                            )
                                .toLowerCase()
                                .includes(searchTerm)

                        );

                    }
                );


            displayDoctors(
                filteredDoctors
            );

        }
    );


    /* =====================================================
       ESCAPE HTML
    ===================================================== */

    function escapeHtml(value) {

        return String(value ?? "")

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


    /* =====================================================
       INITIAL LOAD
    ===================================================== */

    loadDoctors();

});
