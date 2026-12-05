/* =========================================================
   CARECONNECT - MEDICAL RECORDS
   File: Frontend/js/medical-records.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       VARIABLES
    ===================================================== */

    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    let currentUser = null;
    let editingRecordId = null;
    let medicalRecords = [];

    let patientsList = [];
    let doctorsList = [];
    let appointmentsList = [];


    /* =====================================================
       DOM ELEMENTS
    ===================================================== */

    const patientName =
        document.getElementById("patientName");

    const patientContact =
        document.getElementById("patientContact");

    const medicalMessage =
        document.getElementById("medicalMessage");

    const medicalLoading =
        document.getElementById("medicalLoading");

    const medicalEmpty =
        document.getElementById("medicalEmpty");

    const medicalRecordsContainer =
        document.getElementById("medicalRecordsContainer");

    const addMedicalRecordButton =
        document.getElementById("addMedicalRecordButton");

    const emptyAddButton =
        document.getElementById("emptyAddButton");

    const medicalRecordModal =
        document.getElementById("medicalRecordModal");

    const viewRecordModal =
        document.getElementById("viewRecordModal");

    const closeModalButton =
        document.getElementById("closeModalButton");

    const cancelModalButton =
        document.getElementById("cancelModalButton");

    const closeViewModalButton =
        document.getElementById("closeViewModalButton");

    const closeDetailsButton =
        document.getElementById("closeDetailsButton");

    const medicalRecordForm =
        document.getElementById("medicalRecordForm");

    const modalTitle =
        document.getElementById("modalTitle");

    const formMessage =
        document.getElementById("formMessage");

    const saveMedicalRecordButton =
        document.getElementById("saveMedicalRecordButton");

    const recordPatient =
        document.getElementById("recordPatient");

    const recordDoctor =
        document.getElementById("recordDoctor");

    const recordAppointment =
        document.getElementById("recordAppointment");

    const visitDate =
        document.getElementById("visitDate");

    const symptoms =
        document.getElementById("symptoms");

    const diagnosis =
        document.getElementById("diagnosis");

    const treatment =
        document.getElementById("treatment");

    const notes =
        document.getElementById("notes");

    const allergies =
        document.getElementById("allergies");

    const pastMedicalHistory =
        document.getElementById("pastMedicalHistory");

    const previousSurgeries =
        document.getElementById("previousSurgeries");

    const specialInstructions =
        document.getElementById("specialInstructions");

    const addMedicineButton =
        document.getElementById("addMedicineButton");

    const medicinesContainer =
        document.getElementById("medicinesContainer");

    const addLabReportButton =
        document.getElementById("addLabReportButton");

    const labReportsContainer =
        document.getElementById("labReportsContainer");

    const recordDetails =
        document.getElementById("recordDetails");


    /* =====================================================
       AUTHENTICATION
    ===================================================== */

    if (!token || !userData) {
        window.location.href = "login.html";
        return;
    }


    try {

        currentUser =
            JSON.parse(userData);

    } catch (error) {

        console.error(
            "Invalid user data:",
            error
        );

        localStorage.clear();

        window.location.href =
            "login.html";

        return;
    }


    /* =====================================================
       CHECK API CONFIG
    ===================================================== */

    if (
        typeof API_BASE_URL ===
        "undefined"
    ) {

        console.error(
            "API_BASE_URL is not defined. Make sure config.js is loaded before medical-records.js"
        );

        showBasicError(
            "API configuration is missing. Please check config.js."
        );

        return;
    }


    /* =====================================================
       API HELPER
    ===================================================== */

    async function apiRequest(
        url,
        options = {}
    ) {

        const headers = {

            "Content-Type":
                "application/json",

            "Authorization":
                `Bearer ${token}`,

            ...(options.headers || {})

        };


        const response =
            await fetch(
                `${API_BASE_URL}${url}`,
                {
                    ...options,
                    headers
                }
            );


        let data = {};

        try {

            data =
                await response.json();

        } catch (error) {

            data = {};

        }


        if (
            response.status ===
            401
        ) {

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

            throw new Error(
                "Session expired."
            );
        }


        if (!response.ok) {

            throw new Error(
                data.message ||
                `Request failed (${response.status})`
            );

        }


        return data;

    }


    /* =====================================================
       BASIC ERROR
    ===================================================== */

    function showBasicError(message) {

        if (
            medicalMessage
        ) {

            medicalMessage.innerHTML = `
                <div class="message-error">
                    ${escapeHTML(message)}
                </div>
            `;

        }

    }


    /* =====================================================
       MESSAGE
    ===================================================== */

    function showMessage(
        message,
        type = "success"
    ) {

        if (!medicalMessage)
            return;


        medicalMessage.innerHTML = `
            <div class="message-${type}">
                ${escapeHTML(message)}
            </div>
        `;


        setTimeout(() => {

            if (medicalMessage) {
                medicalMessage.innerHTML =
                    "";
            }

        }, 4000);

    }


    function showFormMessage(
        message,
        type = "error"
    ) {

        if (!formMessage)
            return;


        formMessage.innerHTML = `
            <div class="message-${type}">
                ${escapeHTML(message)}
            </div>
        `;

    }


    /* =====================================================
       ESCAPE HTML
    ===================================================== */

    function escapeHTML(value) {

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


    /* =====================================================
       GET MONGODB ID
    ===================================================== */

    function getId(value) {

        if (!value)
            return "";


        if (
            typeof value ===
            "string"
        ) {
            return value;
        }


        if (
            value._id &&
            typeof value._id ===
            "object" &&
            value._id.$oid
        ) {
            return value._id.$oid;
        }


        return String(
            value._id ||
            value.id ||
            value.userId ||
            value.user ||
            ""
        );

    }


    /* =====================================================
       GET USER ID
       IMPORTANT:
       Patient/Doctor profile may have
       separate _id and linked User _id.
    ===================================================== */

    function getUserId(value) {

        if (!value)
            return "";


        if (
            typeof value ===
            "string"
        ) {
            return value;
        }


        if (
            value.userId
        ) {
            return getId(
                value.userId
            );
        }


        if (
            value.user
        ) {
            return getId(
                value.user
            );
        }


        /*
         * For User objects, _id is the
         * correct User ID.
         */

        return getId(value);

    }


    /* =====================================================
       GET NAME
    ===================================================== */

    function getName(value) {

        if (!value) {
            return "Unknown";
        }


        if (
            typeof value ===
            "string"
        ) {

            /*
             * If only an ID was supplied,
             * try to find the actual person.
             */

            const patient =
                patientsList.find(
                    p =>
                        getUserId(p) ===
                        value
                );

            if (patient) {

                return (
                    patient.name ||
                    patient.email ||
                    "Patient"
                );

            }


            const doctor =
                doctorsList.find(
                    d =>
                        getUserId(d) ===
                        value
                );

            if (doctor) {

                return (
                    doctor.name ||
                    doctor.email ||
                    "Doctor"
                );

            }


            return value;

        }


        return (

            value.name ||

            `${value.firstName || ""} ${
                value.lastName || ""
            }`.trim() ||

            value.email ||

            "Unknown"

        );

    }


    /* =====================================================
       FORMAT DATE
    ===================================================== */

    function formatDate(
        dateValue
    ) {

        if (!dateValue)
            return "Not available";


        const date =
            new Date(dateValue);


        if (
            isNaN(
                date.getTime()
            )
        ) {
            return "Not available";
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


    /* =====================================================
       FORMAT DATE INPUT
    ===================================================== */

    function formatDateInput(
        dateValue
    ) {

        if (!dateValue)
            return "";


        const date =
            new Date(dateValue);


        if (
            isNaN(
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


    /* =====================================================
       CURRENT PATIENT INFORMATION
    ===================================================== */

    function loadCurrentPatientInformation() {

        if (!currentUser)
            return;


        if (patientName) {

            patientName.textContent =
                currentUser.name ||
                currentUser.fullName ||
                "Patient";

        }


        if (patientContact) {

            const phone =
                currentUser.phone ||
                "";

            const email =
                currentUser.email ||
                "";


            if (
                phone &&
                email
            ) {

                patientContact.textContent =
                    `${phone} • ${email}`;

            } else if (phone) {

                patientContact.textContent =
                    phone;

            } else if (email) {

                patientContact.textContent =
                    email;

            } else {

                patientContact.textContent =
                    "Patient information";

            }

        }

    }


    /* =====================================================
       LOAD PATIENTS
    ===================================================== */

    async function loadPatients() {

        if (!recordPatient)
            return;


        try {

            const data =
                await apiRequest(
                    "/patients"
                );


            patientsList =
                data.patients ||
                data.data ||
                data.users ||
                (Array.isArray(data)
                    ? data
                    : []);


            recordPatient.innerHTML = `
                <option value="">
                    Select Patient
                </option>
            `;


            patientsList.forEach(
                patient => {

                    const userId =
                        getUserId(
                            patient
                        );


                    /*
                     * IMPORTANT:
                     * Appointment uses User._id.
                     * Therefore option.value MUST
                     * be the linked User ID.
                     */

                    if (!userId)
                        return;


                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        userId;


                    option.textContent =
                        patient.name ||
                        patient.fullName ||
                        patient.email ||
                        "Patient";


                    recordPatient.appendChild(
                        option
                    );

                }
            );


            /*
             * Automatically select current
             * patient when logged in as patient.
             */

            if (
                currentUser.role ===
                "patient" &&
                currentUser._id
            ) {

                recordPatient.value =
                    String(
                        currentUser._id
                    );


                recordPatient.disabled =
                    true;

            }


            if (
                recordPatient.options.length <=
                1
            ) {

                console.warn(
                    "No patient records available."
                );

            }


        } catch (error) {

            console.error(
                "LOAD PATIENTS ERROR:",
                error
            );


            recordPatient.innerHTML = `
                <option value="">
                    Unable to load patients
                </option>
            `;

            showFormMessage(
                `Unable to load patients: ${error.message}`
            );

        }

    }


    /* =====================================================
       LOAD DOCTORS
    ===================================================== */

    async function loadDoctors() {

        if (!recordDoctor)
            return;


        try {

            const data =
                await apiRequest(
                    "/doctors"
                );


            doctorsList =
                data.doctors ||
                data.data ||
                data.users ||
                (Array.isArray(data)
                    ? data
                    : []);


            recordDoctor.innerHTML = `
                <option value="">
                    Select Doctor
                </option>
            `;


            doctorsList.forEach(
                doctor => {

                    const userId =
                        getUserId(
                            doctor
                        );


                    /*
                     * Appointment model uses
                     * User._id for doctor.
                     */

                    if (!userId)
                        return;


                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        userId;


                    option.textContent =
                        doctor.name ||
                        doctor.fullName ||
                        doctor.email ||
                        "Doctor";


                    recordDoctor.appendChild(
                        option
                    );

                }
            );


            if (
                recordDoctor.options.length <=
                1
            ) {

                console.warn(
                    "No doctor records available."
                );

            }


        } catch (error) {

            console.error(
                "LOAD DOCTORS ERROR:",
                error
            );


            recordDoctor.innerHTML = `
                <option value="">
                    Unable to load doctors
                </option>
            `;

            showFormMessage(
                `Unable to load doctors: ${error.message}`
            );

        }

    }


    /* =====================================================
       GET PATIENT ID FROM APPOINTMENT
    ===================================================== */

    function getAppointmentPatientId(
        appointment
    ) {

        if (!appointment)
            return "";


        return getId(
            appointment.patient
        );

    }


    /* =====================================================
       GET DOCTOR ID FROM APPOINTMENT
    ===================================================== */

    function getAppointmentDoctorId(
        appointment
    ) {

        if (!appointment)
            return "";


        return getId(
            appointment.doctor
        );

    }


    /* =====================================================
       LOAD APPOINTMENTS
    ===================================================== */

    async function loadAppointments(
        patientId = ""
    ) {

        if (!recordAppointment)
            return;


        try {

            const data =
                await apiRequest(
                    "/appointments"
                );


            appointmentsList =
                data.appointments ||
                data.data ||
                (Array.isArray(data)
                    ? data
                    : []);


            console.log(
                "Appointments received:",
                appointmentsList
            );


            /*
             * Filter appointments by selected
             * patient only when a patient is selected.
             */

            let filteredAppointments =
                appointmentsList;


            if (patientId) {

                filteredAppointments =
                    appointmentsList.filter(
                        appointment => {

                            const appointmentPatientId =
                                getAppointmentPatientId(
                                    appointment
                                );


                            return String(
                                appointmentPatientId
                            ) === String(
                                patientId
                            );

                        }
                    );

            }


            recordAppointment.innerHTML = `
                <option value="">
                    Select Appointment
                </option>
            `;


            filteredAppointments.forEach(
                appointment => {

                    if (!appointment._id)
                        return;


                    const option =
                        document.createElement(
                            "option"
                        );


                    option.value =
                        appointment._id;


                    const appointmentPatient =
                        getName(
                            appointment.patient
                        );


                    const appointmentDoctor =
                        getName(
                            appointment.doctor
                        );


                    const date =
                        formatDate(
                            appointment.date
                        );


                    const time =
                        appointment.time ||
                        "Time not available";


                    const type =
                        appointment.type ||
                        "Consultation";


                    const status =
                        appointment.status ||
                        "Pending";


                    option.textContent =
                        `${date} | ${time} | ${appointmentPatient} → ${appointmentDoctor} | ${type} | ${status}`;


                    /*
                     * Store useful information on
                     * the option for automatic selection.
                     */

                    option.dataset.patient =
                        getAppointmentPatientId(
                            appointment
                        );

                    option.dataset.doctor =
                        getAppointmentDoctorId(
                            appointment
                        );

                    option.dataset.date =
                        formatDateInput(
                            appointment.date
                        );


                    recordAppointment.appendChild(
                        option
                    );

                }
            );


            if (
                filteredAppointments.length ===
                0
            ) {

                recordAppointment.innerHTML = `
                    <option value="">
                        No appointments available
                    </option>
                `;

            }


        } catch (error) {

            console.error(
                "LOAD APPOINTMENTS ERROR:",
                error
            );


            recordAppointment.innerHTML = `
                <option value="">
                    Unable to load appointments
                </option>
            `;


            showFormMessage(
                `Unable to load appointments: ${error.message}`
            );

        }

    }


    /* =====================================================
       APPOINTMENT SELECTED
       Automatically select patient,
       doctor and visit date.
    ===================================================== */

    function handleAppointmentChange() {

        if (!recordAppointment)
            return;


        const appointmentId =
            recordAppointment.value;


        if (!appointmentId)
            return;


        const appointment =
            appointmentsList.find(
                item =>
                    String(item._id) ===
                    String(appointmentId)
            );


        if (!appointment)
            return;


        const patientId =
            getAppointmentPatientId(
                appointment
            );


        const doctorId =
            getAppointmentDoctorId(
                appointment
            );


        /*
         * Automatically select patient.
         */

        if (
            recordPatient &&
            patientId
        ) {

            recordPatient.value =
                patientId;

        }


        /*
         * Automatically select doctor.
         */

        if (
            recordDoctor &&
            doctorId
        ) {

            recordDoctor.value =
                doctorId;

        }


        /*
         * Automatically set visit date
         * from appointment date.
         */

        if (
            visitDate &&
            appointment.date
        ) {

            visitDate.value =
                formatDateInput(
                    appointment.date
                );

        }


        console.log(
            "Selected appointment:",
            {
                appointmentId,
                patientId,
                doctorId,
                date:
                    appointment.date,
                time:
                    appointment.time,
                type:
                    appointment.type,
                status:
                    appointment.status
            }
        );

    }


    /* =====================================================
       LOAD ALL RELATED DATA
    ===================================================== */

    async function loadRelatedData() {

        console.log(
            "Loading patients, doctors and appointments..."
        );


        await Promise.allSettled([
            loadPatients(),
            loadDoctors(),
            loadAppointments()
        ]);


        console.log(
            "Patients:",
            patientsList
        );

        console.log(
            "Doctors:",
            doctorsList
        );

        console.log(
            "Appointments:",
            appointmentsList
        );

    }


    /* =====================================================
       LOAD MEDICAL RECORDS
    ===================================================== */

    async function loadMedicalRecords() {

        if (medicalLoading) {

            medicalLoading.style.display =
                "flex";

        }


        if (medicalEmpty) {

            medicalEmpty.style.display =
                "none";

        }


        if (medicalRecordsContainer) {

            medicalRecordsContainer.innerHTML =
                "";

        }


        try {

            const data =
                await apiRequest(
                    "/medical-records"
                );


            medicalRecords =
                data.medicalRecords ||
                data.records ||
                data.data ||
                [];


            if (
                Array.isArray(data)
            ) {

                medicalRecords =
                    data;

            }


            /*
             * Patient sees only own records.
             */

            if (
                currentUser.role ===
                "patient" &&
                currentUser._id
            ) {

                medicalRecords =
                    medicalRecords.filter(
                        record => {

                            const patientId =
                                getId(
                                    record.patient
                                );


                            return String(
                                patientId
                            ) === String(
                                currentUser._id
                            );

                        }
                    );

            }


            renderMedicalRecords();


        } catch (error) {

            console.error(
                "LOAD MEDICAL RECORDS ERROR:",
                error
            );


            showMessage(
                error.message ||
                "Unable to load medical records.",
                "error"
            );


            if (
                medicalRecordsContainer
            ) {

                medicalRecordsContainer.innerHTML = `
                    <div class="medical-empty">

                        <div class="empty-icon">
                            <i class="fa-solid fa-triangle-exclamation"></i>
                        </div>

                        <h2>
                            Unable to Load Records
                        </h2>

                        <p>
                            ${escapeHTML(
                                error.message ||
                                "Please check your backend server."
                            )}
                        </p>

                        <button
                            class="primary-button"
                            onclick="location.reload()">

                            <i class="fa-solid fa-rotate"></i>
                            Try Again

                        </button>

                    </div>
                `;

            }

        } finally {

            if (medicalLoading) {

                medicalLoading.style.display =
                    "none";

            }

        }

    }


    /* =====================================================
       RENDER MEDICAL RECORDS
    ===================================================== */

    function renderMedicalRecords() {

        if (
            !medicalRecordsContainer
        )
            return;


        if (
            !medicalRecords.length
        ) {

            medicalRecordsContainer.innerHTML =
                "";


            if (medicalEmpty) {

                medicalEmpty.style.display =
                    "block";

            }

            return;

        }


        if (medicalEmpty) {

            medicalEmpty.style.display =
                "none";

        }


        medicalRecordsContainer.innerHTML =
            medicalRecords
                .map(
                    record =>
                        createRecordCard(
                            record
                        )
                )
                .join("");

    }


    /* =====================================================
       CREATE RECORD CARD
    ===================================================== */

    function createRecordCard(
        record
    ) {

        const patient =
            getName(
                record.patient
            );

        const doctor =
            getName(
                record.doctor
            );


        const appointment =
            record.appointment;


        const prescription =
            record.prescription ||
            {};


        const medicines =
            prescription.medicines ||
            [];


        const labReports =
            record.labReports ||
            [];


        return `
            <article
                class="medical-record-card"
                data-record-id="${escapeHTML(
                    record._id
                )}">

                <div class="record-card-header">

                    <div class="record-date">

                        <div class="record-date-icon">
                            <i class="fa-solid fa-calendar-days"></i>
                        </div>

                        <div>

                            <h3>
                                Medical Visit
                            </h3>

                            <span>
                                ${formatDate(
                                    record.visitDate
                                )}
                            </span>

                        </div>

                    </div>

                </div>


                <div class="record-card-body">

                    <div class="record-info-grid">

                        <div class="record-info-item">

                            <label>
                                Patient
                            </label>

                            <p>
                                ${escapeHTML(
                                    patient
                                )}
                            </p>

                        </div>


                        <div class="record-info-item">

                            <label>
                                Doctor
                            </label>

                            <p class="doctor-name">
                                ${escapeHTML(
                                    doctor
                                )}
                            </p>

                        </div>


                        <div class="record-info-item">

                            <label>
                                Appointment
                            </label>

                            <p>
                                ${
                                    appointment
                                        ? getAppointmentSummary(
                                            appointment
                                        )
                                        : "No appointment linked"
                                }
                            </p>

                        </div>


                        <div class="record-info-item">

                            <label>
                                Symptoms
                            </label>

                            <p>
                                ${escapeHTML(
                                    record.symptoms ||
                                    "No symptoms recorded."
                                )}
                            </p>

                        </div>


                        <div class="record-info-item">

                            <label>
                                Diagnosis
                            </label>

                            <p>
                                ${escapeHTML(
                                    record.diagnosis ||
                                    "No diagnosis recorded."
                                )}
                            </p>

                        </div>


                        <div class="record-info-item">

                            <label>
                                Treatment
                            </label>

                            <p>
                                ${escapeHTML(
                                    record.treatment ||
                                    "No treatment recorded."
                                )}
                            </p>

                        </div>

                    </div>


                    ${
                        medicines.length
                            ? createPrescriptionPreview(
                                prescription
                            )
                            : ""
                    }


                    ${
                        labReports.length
                            ? createLabPreview(
                                labReports
                            )
                            : ""
                    }

                </div>


                <div class="record-card-footer">

                    <button
                        type="button"
                        class="action-button view-button"
                        data-action="view"
                        data-id="${escapeHTML(
                            record._id
                        )}">

                        <i class="fa-solid fa-eye"></i>
                        View

                    </button>


                    <button
                        type="button"
                        class="action-button edit-button"
                        data-action="edit"
                        data-id="${escapeHTML(
                            record._id
                        )}">

                        <i class="fa-solid fa-pen"></i>
                        Edit

                    </button>


                    <button
                        type="button"
                        class="action-button delete-button"
                        data-action="delete"
                        data-id="${escapeHTML(
                            record._id
                        )}">

                        <i class="fa-solid fa-trash"></i>
                        Delete

                    </button>

                </div>

            </article>
        `;

    }


    /* =====================================================
       APPOINTMENT SUMMARY
    ===================================================== */

    function getAppointmentSummary(
        appointment
    ) {

        if (
            typeof appointment ===
            "string"
        ) {

            const found =
                appointmentsList.find(
                    item =>
                        String(
                            item._id
                        ) ===
                        String(
                            appointment
                        )
                );


            if (found) {
                appointment =
                    found;
            }

        }


        if (!appointment)
            return "Not linked";


        const date =
            formatDate(
                appointment.date
            );


        const time =
            appointment.time ||
            "";


        const type =
            appointment.type ||
            "";


        return escapeHTML(
            `${date} ${time} ${type}`
                .trim()
        );

    }


    /* =====================================================
       PRESCRIPTION PREVIEW
    ===================================================== */

    function createPrescriptionPreview(
        prescription
    ) {

        const medicines =
            prescription.medicines ||
            [];


        return `
            <div class="record-subsection">

                <h3 class="record-subsection-title">

                    <i class="fa-solid fa-prescription-bottle-medical"></i>

                    Prescription

                </h3>


                <div class="prescription-preview">

                    ${medicines.map(
                        medicine => `

                        <div class="medicine-row">

                            <strong>
                                ${escapeHTML(
                                    medicine.name
                                )}
                            </strong>

                            <span>
                                ${escapeHTML(
                                    medicine.dosage ||
                                    "-"
                                )}
                            </span>

                            <span>
                                ${escapeHTML(
                                    medicine.frequency ||
                                    "-"
                                )}
                            </span>

                            <span>
                                ${escapeHTML(
                                    medicine.duration ||
                                    "-"
                                )}
                            </span>

                        </div>

                    `
                    ).join("")}

                </div>


                ${
                    prescription.specialInstructions
                        ? `
                            <p
                                style="
                                    margin:12px 0 0;
                                    color:#667;
                                    font-size:12px;
                                "
                            >

                                <strong>
                                    Instructions:
                                </strong>

                                ${escapeHTML(
                                    prescription.specialInstructions
                                )}

                            </p>
                        `
                        : ""
                }

            </div>
        `;

    }


    /* =====================================================
       LAB REPORT PREVIEW
    ===================================================== */

    function createLabPreview(
        labReports
    ) {

        return `
            <div class="record-subsection">

                <h3 class="record-subsection-title">

                    <i class="fa-solid fa-flask"></i>

                    Lab Reports

                </h3>


                <div class="lab-report-preview">

                    ${labReports.map(
                        report => `

                        <div class="lab-report-item">

                            <strong>
                                ${escapeHTML(
                                    report.testName
                                )}
                            </strong>

                            <span>
                                Test Date:
                                ${formatDate(
                                    report.testDate
                                )}
                            </span>

                            <br>

                            <span>
                                Result:
                                ${escapeHTML(
                                    report.result ||
                                    "Not available"
                                )}
                            </span>

                            <br>

                            <span>
                                Status:
                                <span class="
                                    status-badge
                                    ${getStatusClass(
                                        report.status
                                    )}
                                ">
                                    ${escapeHTML(
                                        report.status ||
                                        "Pending"
                                    )}
                                </span>
                            </span>

                        </div>

                    `
                    ).join("")}

                </div>

            </div>
        `;

    }


    /* =====================================================
       STATUS CLASS
    ===================================================== */

    function getStatusClass(
        status
    ) {

        switch (status) {

            case "Normal":
                return "status-normal";

            case "Abnormal":
                return "status-abnormal";

            case "Critical":
                return "status-critical";

            default:
                return "status-pending";

        }

    }


    /* =====================================================
       OPEN ADD MODAL
    ===================================================== */

    async function openAddModal() {

        editingRecordId =
            null;


        modalTitle.textContent =
            "Add Medical Record";


        saveMedicalRecordButton.innerHTML = `
            <i class="fa-solid fa-save"></i>
            Save Medical Record
        `;


        medicalRecordForm.reset();


        if (recordPatient) {

            recordPatient.disabled =
                false;

        }


        clearDynamicFields();


        addMedicineRow();


        /*
         * Reload related data when opening
         * the form to ensure latest data.
         */

        await loadPatients();

        await loadDoctors();

        await loadAppointments();


        /*
         * Patient role:
         * automatically select current user.
         */

        if (
            currentUser.role ===
            "patient" &&
            currentUser._id
        ) {

            recordPatient.value =
                String(
                    currentUser._id
                );

            recordPatient.disabled =
                true;


            await loadAppointments(
                currentUser._id
            );

        }


        setDefaultVisitDate();


        if (formMessage) {

            formMessage.innerHTML =
                "";

        }


        medicalRecordModal.style.display =
            "flex";

        document.body.style.overflow =
            "hidden";

    }


    /* =====================================================
       SET DEFAULT DATE
    ===================================================== */

    function setDefaultVisitDate() {

        if (!visitDate)
            return;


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


        visitDate.value =
            `${year}-${month}-${day}`;

    }


    /* =====================================================
       CLOSE MODAL
    ===================================================== */

    function closeModal() {

        if (
            medicalRecordModal
        ) {

            medicalRecordModal.style.display =
                "none";

        }


        document.body.style.overflow =
            "";


        editingRecordId =
            null;

    }


    /* =====================================================
       CLEAR DYNAMIC FIELDS
    ===================================================== */

    function clearDynamicFields() {

        if (
            medicinesContainer
        ) {

            medicinesContainer.innerHTML =
                "";

        }


        if (
            labReportsContainer
        ) {

            labReportsContainer.innerHTML =
                "";

        }

    }


    /* =====================================================
       ADD MEDICINE ROW
    ===================================================== */

    function addMedicineRow(
        medicine = {}
    ) {

        if (!medicinesContainer)
            return;


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "medicine-form-card";


        card.innerHTML = `

            <button
                type="button"
                class="medicine-remove-button"
                title="Remove Medicine">

                <i class="fa-solid fa-trash"></i>

            </button>


            <div class="medicine-form-grid">

                <div class="form-group">

                    <label>
                        Medicine Name
                        <span>*</span>
                    </label>

                    <input
                        type="text"
                        class="medicine-name"
                        placeholder="Medicine name"
                        value="${escapeHTML(
                            medicine.name ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Dosage
                    </label>

                    <input
                        type="text"
                        class="medicine-dosage"
                        placeholder="e.g. 500mg"
                        value="${escapeHTML(
                            medicine.dosage ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Frequency
                    </label>

                    <input
                        type="text"
                        class="medicine-frequency"
                        placeholder="e.g. Twice daily"
                        value="${escapeHTML(
                            medicine.frequency ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Duration
                    </label>

                    <input
                        type="text"
                        class="medicine-duration"
                        placeholder="e.g. 5 days"
                        value="${escapeHTML(
                            medicine.duration ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Food Instruction
                    </label>

                    <input
                        type="text"
                        class="medicine-food"
                        placeholder="After food"
                        value="${escapeHTML(
                            medicine.foodInstruction ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Instructions
                    </label>

                    <input
                        type="text"
                        class="medicine-instructions"
                        placeholder="Medicine instructions"
                        value="${escapeHTML(
                            medicine.instructions ||
                            ""
                        )}">

                </div>

            </div>
        `;


        card.querySelector(
            ".medicine-remove-button"
        ).addEventListener(
            "click",
            () => card.remove()
        );


        medicinesContainer.appendChild(
            card
        );

    }


    /* =====================================================
       ADD LAB REPORT ROW
    ===================================================== */

    function addLabReportRow(
        report = {}
    ) {

        if (!labReportsContainer)
            return;


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "lab-form-card";


        card.innerHTML = `

            <button
                type="button"
                class="lab-remove-button"
                title="Remove Lab Report">

                <i class="fa-solid fa-trash"></i>

            </button>


            <div class="lab-form-grid">

                <div class="form-group">

                    <label>
                        Test Name
                        <span>*</span>
                    </label>

                    <input
                        type="text"
                        class="lab-test-name"
                        placeholder="e.g. CBC"
                        value="${escapeHTML(
                            report.testName ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Test Date
                    </label>

                    <input
                        type="date"
                        class="lab-test-date"
                        value="${formatDateInput(
                            report.testDate
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Laboratory Name
                    </label>

                    <input
                        type="text"
                        class="lab-laboratory"
                        placeholder="Laboratory name"
                        value="${escapeHTML(
                            report.laboratoryName ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Result
                    </label>

                    <input
                        type="text"
                        class="lab-result"
                        placeholder="Test result"
                        value="${escapeHTML(
                            report.result ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Reference Range
                    </label>

                    <input
                        type="text"
                        class="lab-reference"
                        placeholder="Reference range"
                        value="${escapeHTML(
                            report.referenceRange ||
                            ""
                        )}">

                </div>


                <div class="form-group">

                    <label>
                        Status
                    </label>

                    <select class="lab-status">

                        <option value="Pending">
                            Pending
                        </option>

                        <option value="Normal">
                            Normal
                        </option>

                        <option value="Abnormal">
                            Abnormal
                        </option>

                        <option value="Critical">
                            Critical
                        </option>

                    </select>

                </div>


                <div class="form-group">

                    <label>
                        Notes
                    </label>

                    <textarea
                        class="lab-notes"
                        rows="2"
                        placeholder="Lab report notes">${escapeHTML(
                            report.notes ||
                            ""
                        )}</textarea>

                </div>

            </div>
        `;


        const status =
            card.querySelector(
                ".lab-status"
            );


        status.value =
            report.status ||
            "Pending";


        card.querySelector(
            ".lab-remove-button"
        ).addEventListener(
            "click",
            () => card.remove()
        );


        labReportsContainer.appendChild(
            card
        );

    }


    /* =====================================================
       GET MEDICINES
    ===================================================== */

    function getMedicinesFromForm() {

        if (!medicinesContainer)
            return [];


        const rows =
            medicinesContainer.querySelectorAll(
                ".medicine-form-card"
            );


        const medicines = [];


        rows.forEach(
            row => {

                const name =
                    row.querySelector(
                        ".medicine-name"
                    ).value.trim();


                if (!name)
                    return;


                medicines.push({

                    name,

                    dosage:
                        row.querySelector(
                            ".medicine-dosage"
                        ).value.trim(),

                    frequency:
                        row.querySelector(
                            ".medicine-frequency"
                        ).value.trim(),

                    duration:
                        row.querySelector(
                            ".medicine-duration"
                        ).value.trim(),

                    foodInstruction:
                        row.querySelector(
                            ".medicine-food"
                        ).value.trim(),

                    instructions:
                        row.querySelector(
                            ".medicine-instructions"
                        ).value.trim()

                });

            }
        );


        return medicines;

    }


    /* =====================================================
       GET LAB REPORTS
    ===================================================== */

    function getLabReportsFromForm() {

        if (!labReportsContainer)
            return [];


        const rows =
            labReportsContainer.querySelectorAll(
                ".lab-form-card"
            );


        const reports = [];


        rows.forEach(
            row => {

                const testName =
                    row.querySelector(
                        ".lab-test-name"
                    ).value.trim();


                if (!testName)
                    return;


                reports.push({

                    testName,

                    testDate:
                        row.querySelector(
                            ".lab-test-date"
                        ).value ||
                        null,

                    laboratoryName:
                        row.querySelector(
                            ".lab-laboratory"
                        ).value.trim(),

                    result:
                        row.querySelector(
                            ".lab-result"
                        ).value.trim(),

                    referenceRange:
                        row.querySelector(
                            ".lab-reference"
                        ).value.trim(),

                    status:
                        row.querySelector(
                            ".lab-status"
                        ).value,

                    notes:
                        row.querySelector(
                            ".lab-notes"
                        ).value.trim()

                });

            }
        );


        return reports;

    }


    /* =====================================================
       CREATE FORM DATA
    ===================================================== */

    function getFormData() {

        return {

            patient:
                recordPatient.value,

            doctor:
                recordDoctor.value,

            appointment:
                recordAppointment.value ||
                null,

            visitDate:
                visitDate.value,

            symptoms:
                symptoms.value.trim(),

            diagnosis:
                diagnosis.value.trim(),

            treatment:
                treatment.value.trim(),

            notes:
                notes.value.trim(),

            allergies:
                allergies.value.trim(),

            pastMedicalHistory:
                pastMedicalHistory.value.trim(),

            previousSurgeries:
                previousSurgeries.value.trim(),

            prescription: {

                prescriptionDate:
                    new Date().toISOString(),

                medicines:
                    getMedicinesFromForm(),

                specialInstructions:
                    specialInstructions.value.trim(),

                document: {

                    name: "",
                    url: ""

                }

            },

            labReports:
                getLabReportsFromForm()

        };

    }


    /* =====================================================
       SAVE MEDICAL RECORD
    ===================================================== */

    async function saveMedicalRecord(
        event
    ) {

        event.preventDefault();


        showFormMessage("");


        const patientId =
            recordPatient.value;


        const doctorId =
            recordDoctor.value;


        if (!patientId) {

            showFormMessage(
                "Please select a patient."
            );

            return;

        }


        if (!doctorId) {

            showFormMessage(
                "Please select a doctor."
            );

            return;

        }


        if (!visitDate.value) {

            showFormMessage(
                "Please select visit date."
            );

            return;

        }


        const data =
            getFormData();


        console.log(
            "Medical record data:",
            data
        );


        try {

            saveMedicalRecordButton.disabled =
                true;


            saveMedicalRecordButton.innerHTML = `
                <i class="fa-solid fa-spinner fa-spin"></i>
                Saving...
            `;


            let response;


            if (editingRecordId) {

                response =
                    await apiRequest(
                        `/medical-records/${editingRecordId}`,
                        {
                            method: "PUT",
                            body:
                                JSON.stringify(
                                    data
                                )
                        }
                    );

            } else {

                response =
                    await apiRequest(
                        "/medical-records",
                        {
                            method: "POST",
                            body:
                                JSON.stringify(
                                    data
                                )
                        }
                    );

            }


            showMessage(
                response.message ||
                "Medical record saved successfully.",
                "success"
            );


            closeModal();


            await loadMedicalRecords();


        } catch (error) {

            console.error(
                "SAVE MEDICAL RECORD ERROR:",
                error
            );


            showFormMessage(
                error.message ||
                "Unable to save medical record."
            );

        } finally {

            saveMedicalRecordButton.disabled =
                false;


            saveMedicalRecordButton.innerHTML = `
                <i class="fa-solid fa-save"></i>
                ${
                    editingRecordId
                        ? "Update Medical Record"
                        : "Save Medical Record"
                }
            `;

        }

    }


    /* =====================================================
       OPEN EDIT MODAL
    ===================================================== */

    async function openEditModal(
        recordId
    ) {

        const record =
            medicalRecords.find(
                item =>
                    String(
                        item._id
                    ) ===
                    String(
                        recordId
                    )
            );


        if (!record) {

            showMessage(
                "Medical record not found.",
                "error"
            );

            return;

        }


        editingRecordId =
            recordId;


        modalTitle.textContent =
            "Edit Medical Record";


        saveMedicalRecordButton.innerHTML = `
            <i class="fa-solid fa-save"></i>
            Update Medical Record
        `;


        clearDynamicFields();


        await loadPatients();

        await loadDoctors();

        await loadAppointments();


        const patientId =
            getId(
                record.patient
            );


        const doctorId =
            getId(
                record.doctor
            );


        const appointmentId =
            getId(
                record.appointment
            );


        if (recordPatient) {

            recordPatient.disabled =
                currentUser.role ===
                "patient";

            recordPatient.value =
                patientId;

        }


        if (recordDoctor) {

            recordDoctor.value =
                doctorId;

        }


        if (recordAppointment) {

            recordAppointment.value =
                appointmentId;

        }


        visitDate.value =
            formatDateInput(
                record.visitDate
            );


        symptoms.value =
            record.symptoms ||
            "";

        diagnosis.value =
            record.diagnosis ||
            "";

        treatment.value =
            record.treatment ||
            "";

        notes.value =
            record.notes ||
            "";

        allergies.value =
            record.allergies ||
            "";

        pastMedicalHistory.value =
            record.pastMedicalHistory ||
            "";

        previousSurgeries.value =
            record.previousSurgeries ||
            "";


        const prescription =
            record.prescription ||
            {};


        specialInstructions.value =
            prescription.specialInstructions ||
            "";


        const medicines =
            prescription.medicines ||
            [];


        if (medicines.length) {

            medicines.forEach(
                medicine =>
                    addMedicineRow(
                        medicine
                    )
            );

        } else {

            addMedicineRow();

        }


        const labReports =
            record.labReports ||
            [];


        labReports.forEach(
            report =>
                addLabReportRow(
                    report
                )
        );


        formMessage.innerHTML =
            "";


        medicalRecordModal.style.display =
            "flex";

        document.body.style.overflow =
            "hidden";

    }


    /* =====================================================
       VIEW RECORD
    ===================================================== */

    async function viewMedicalRecord(
        recordId
    ) {

        let record =
            medicalRecords.find(
                item =>
                    String(
                        item._id
                    ) ===
                    String(
                        recordId
                    )
            );


        try {

            const data =
                await apiRequest(
                    `/medical-records/${recordId}`
                );


            record =
                data.medicalRecord ||
                data.record ||
                data.data ||
                record;


        } catch (error) {

            console.warn(
                "Could not fetch full record:",
                error
            );

        }


        if (!record) {

            showMessage(
                "Medical record not found.",
                "error"
            );

            return;

        }


        renderRecordDetails(
            record
        );


        viewRecordModal.style.display =
            "flex";

        document.body.style.overflow =
            "hidden";

    }


    /* =====================================================
       RENDER RECORD DETAILS
    ===================================================== */

    function renderRecordDetails(
        record
    ) {

        const patient =
            getName(
                record.patient
            );


        const doctor =
            getName(
                record.doctor
            );


        const appointment =
            record.appointment;


        const prescription =
            record.prescription ||
            {};


        const medicines =
            prescription.medicines ||
            [];


        const labReports =
            record.labReports ||
            [];


        let appointmentText =
            "Not linked";


        if (appointment) {

            appointmentText =
                getAppointmentSummary(
                    appointment
                );

        }


        recordDetails.innerHTML = `

            <div class="details-section">

                <h3 class="details-section-title">
                    Patient & Visit Information
                </h3>


                <div class="details-grid">

                    ${detailItem(
                        "Patient",
                        patient
                    )}

                    ${detailItem(
                        "Doctor",
                        doctor
                    )}

                    ${detailItem(
                        "Appointment",
                        appointmentText
                    )}

                    ${detailItem(
                        "Visit Date",
                        formatDate(
                            record.visitDate
                        )
                    )}

                </div>

            </div>


            <div class="details-section">

                <h3 class="details-section-title">
                    Medical Details
                </h3>


                <div class="details-grid">

                    ${detailItem(
                        "Symptoms",
                        record.symptoms
                    )}

                    ${detailItem(
                        "Diagnosis",
                        record.diagnosis
                    )}

                    ${detailItem(
                        "Treatment",
                        record.treatment
                    )}

                    ${detailItem(
                        "Doctor's Notes",
                        record.notes
                    )}

                </div>

            </div>


            <div class="details-section">

                <h3 class="details-section-title">
                    Medical History
                </h3>


                <div class="details-grid">

                    ${detailItem(
                        "Allergies",
                        record.allergies
                    )}

                    ${detailItem(
                        "Past Medical History",
                        record.pastMedicalHistory
                    )}

                    ${detailItem(
                        "Previous Surgeries",
                        record.previousSurgeries
                    )}

                </div>

            </div>


            <div class="details-section">

                <h3 class="details-section-title">
                    Prescription
                </h3>


                ${
                    medicines.length
                        ? `
                            <div class="prescription-preview">

                                ${medicines.map(
                                    medicine => `

                                    <div class="medicine-row">

                                        <strong>
                                            ${escapeHTML(
                                                medicine.name
                                            )}
                                        </strong>

                                        <span>
                                            Dosage:
                                            ${escapeHTML(
                                                medicine.dosage ||
                                                "-"
                                            )}
                                        </span>

                                        <span>
                                            Frequency:
                                            ${escapeHTML(
                                                medicine.frequency ||
                                                "-"
                                            )}
                                        </span>

                                        <span>
                                            Duration:
                                            ${escapeHTML(
                                                medicine.duration ||
                                                "-"
                                            )}
                                        </span>

                                    </div>

                                `
                                ).join("")}

                            </div>
                        `
                        : `
                            <p>
                                No medicines prescribed.
                            </p>
                        `
                }


                ${
                    prescription.specialInstructions
                        ? `
                            <div
                                class="details-item"
                                style="margin-top:15px;"
                            >

                                <label>
                                    Special Instructions
                                </label>

                                <p>
                                    ${escapeHTML(
                                        prescription.specialInstructions
                                    )}
                                </p>

                            </div>
                        `
                        : ""
                }

            </div>


            <div class="details-section">

                <h3 class="details-section-title">
                    Lab Reports
                </h3>


                ${
                    labReports.length
                        ? `
                            <div class="lab-report-preview">

                                ${labReports.map(
                                    report => `

                                    <div class="lab-report-item">

                                        <strong>
                                            ${escapeHTML(
                                                report.testName
                                            )}
                                        </strong>

                                        <span>
                                            Date:
                                            ${formatDate(
                                                report.testDate
                                            )}
                                        </span>

                                        <br>

                                        <span>
                                            Laboratory:
                                            ${escapeHTML(
                                                report.laboratoryName ||
                                                "-"
                                            )}
                                        </span>

                                        <br>

                                        <span>
                                            Result:
                                            ${escapeHTML(
                                                report.result ||
                                                "-"
                                            )}
                                        </span>

                                        <br>

                                        <span>
                                            Reference:
                                            ${escapeHTML(
                                                report.referenceRange ||
                                                "-"
                                            )}
                                        </span>

                                        <br><br>

                                        <span class="
                                            status-badge
                                            ${getStatusClass(
                                                report.status
                                            )}
                                        ">
                                            ${escapeHTML(
                                                report.status ||
                                                "Pending"
                                            )}
                                        </span>

                                    </div>

                                `
                                ).join("")}

                            </div>
                        `
                        : `
                            <p>
                                No lab reports available.
                            </p>
                        `
                }

            </div>

        `;

    }


    /* =====================================================
       DETAIL ITEM
    ===================================================== */

    function detailItem(
        label,
        value
    ) {

        return `
            <div class="details-item">

                <label>
                    ${escapeHTML(
                        label
                    )}
                </label>

                <p>
                    ${escapeHTML(
                        value ||
                        "Not available"
                    )}
                </p>

            </div>
        `;

    }


    /* =====================================================
       DELETE RECORD
    ===================================================== */

    async function deleteMedicalRecord(
        recordId
    ) {

        if (
            !window.confirm(
                "Are you sure you want to delete this medical record?"
            )
        ) {
            return;
        }


        try {

            const data =
                await apiRequest(
                    `/medical-records/${recordId}`,
                    {
                        method:
                            "DELETE"
                    }
                );


            showMessage(
                data.message ||
                "Medical record deleted successfully.",
                "success"
            );


            await loadMedicalRecords();


        } catch (error) {

            console.error(
                "DELETE MEDICAL RECORD ERROR:",
                error
            );


            showMessage(
                error.message ||
                "Unable to delete medical record.",
                "error"
            );

        }

    }


    /* =====================================================
       PATIENT CHANGE
    ===================================================== */

    if (recordPatient) {

        recordPatient.addEventListener(
            "change",
            async () => {

                const patientId =
                    recordPatient.value;


                await loadAppointments(
                    patientId
                );

            }
        );

    }


    /* =====================================================
       APPOINTMENT CHANGE
    ===================================================== */

    if (recordAppointment) {

        recordAppointment.addEventListener(
            "change",
            handleAppointmentChange
        );

    }


    /* =====================================================
       ADD MEDICINE
    ===================================================== */

    if (addMedicineButton) {

        addMedicineButton.addEventListener(
            "click",
            () => {

                addMedicineRow();

            }
        );

    }


    /* =====================================================
       ADD LAB REPORT
    ===================================================== */

    if (addLabReportButton) {

        addLabReportButton.addEventListener(
            "click",
            () => {

                addLabReportRow();

            }
        );

    }


    /* =====================================================
       ADD BUTTON
    ===================================================== */

    if (addMedicalRecordButton) {

        addMedicalRecordButton.addEventListener(
            "click",
            openAddModal
        );

    }


    if (emptyAddButton) {

        emptyAddButton.addEventListener(
            "click",
            openAddModal
        );

    }


    /* =====================================================
       FORM SUBMIT
    ===================================================== */

    if (medicalRecordForm) {

        medicalRecordForm.addEventListener(
            "submit",
            saveMedicalRecord
        );

    }


    /* =====================================================
       CLOSE MODALS
    ===================================================== */

    if (closeModalButton) {

        closeModalButton.addEventListener(
            "click",
            closeModal
        );

    }


    if (cancelModalButton) {

        cancelModalButton.addEventListener(
            "click",
            closeModal
        );

    }


    if (closeViewModalButton) {

        closeViewModalButton.addEventListener(
            "click",
            () => {

                viewRecordModal.style.display =
                    "none";

                document.body.style.overflow =
                    "";

            }
        );

    }


    if (closeDetailsButton) {

        closeDetailsButton.addEventListener(
            "click",
            () => {

                viewRecordModal.style.display =
                    "none";

                document.body.style.overflow =
                    "";

            }
        );

    }


    /* =====================================================
       BACKDROP CLOSE
    ===================================================== */

    if (medicalRecordModal) {

        medicalRecordModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    medicalRecordModal
                ) {

                    closeModal();

                }

            }
        );

    }


    if (viewRecordModal) {

        viewRecordModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    viewRecordModal
                ) {

                    viewRecordModal.style.display =
                        "none";

                    document.body.style.overflow =
                        "";

                }

            }
        );

    }


    /* =====================================================
       RECORD ACTIONS
    ===================================================== */

    if (
        medicalRecordsContainer
    ) {

        medicalRecordsContainer.addEventListener(
            "click",
            event => {

                const button =
                    event.target.closest(
                        "[data-action]"
                    );


                if (!button)
                    return;


                const action =
                    button.dataset.action;


                const recordId =
                    button.dataset.id;


                if (
                    action ===
                    "view"
                ) {

                    viewMedicalRecord(
                        recordId
                    );

                }


                if (
                    action ===
                    "edit"
                ) {

                    openEditModal(
                        recordId
                    );

                }


                if (
                    action ===
                    "delete"
                ) {

                    deleteMedicalRecord(
                        recordId
                    );

                }

            }
        );

    }


    /* =====================================================
       LOGOUT
    ===================================================== */

    const logoutButton =
        document.getElementById(
            "logoutButton"
        );


    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            () => {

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


    /* =====================================================
       INITIALIZE
    ===================================================== */

    loadCurrentPatientInformation();

    /*
     * Load all related data immediately.
     * This allows the page to have the latest
     * patient, doctor and appointment information.
     */

    loadRelatedData();

    loadMedicalRecords();

});