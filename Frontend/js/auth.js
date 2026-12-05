// ======================================================
// CARECONNECT - AUTHENTICATION
// LOGIN + REGISTER
// ======================================================

const API_BASE_URL = "http://localhost:5000/api";


// ======================================================
// PASSWORD SHOW / HIDE
// Works on both Login and Register pages
// ======================================================

document.querySelectorAll(".password-toggle").forEach(function (button) {

    button.addEventListener("click", function () {

        const targetId = this.dataset.target;

        const input = document.getElementById(targetId);

        if (!input) {
            return;
        }

        const icon = this.querySelector("i");

        if (input.type === "password") {

            input.type = "text";

            if (icon) {
                icon.classList.remove("fa-eye");
                icon.classList.add("fa-eye-slash");
            }

            this.setAttribute(
                "aria-label",
                "Hide password"
            );

        } else {

            input.type = "password";

            if (icon) {
                icon.classList.remove("fa-eye-slash");
                icon.classList.add("fa-eye");
            }

            this.setAttribute(
                "aria-label",
                "Show password"
            );
        }
    });
});


// ======================================================
// LOGIN
// ======================================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();


        // --------------------------------------------------
        // GET ELEMENTS
        // --------------------------------------------------

        const emailInput =
            document.getElementById("loginEmail");

        const passwordInput =
            document.getElementById("loginPassword");

        const rememberMe =
            document.getElementById("rememberMe");

        const emailError =
            document.getElementById("loginEmailError");

        const passwordError =
            document.getElementById("loginPasswordError");

        const message =
            document.getElementById("loginMessage");

        const loginButton =
            document.getElementById("loginButton");


        // --------------------------------------------------
        // GET VALUES
        // --------------------------------------------------

        const email =
            emailInput.value.trim().toLowerCase();

        const password =
            passwordInput.value;


        // --------------------------------------------------
        // CLEAR OLD ERRORS
        // --------------------------------------------------

        emailError.textContent = "";
        passwordError.textContent = "";

        emailInput.classList.remove("input-error");
        passwordInput.classList.remove("input-error");

        message.textContent = "";
        message.className = "form-message";


        // --------------------------------------------------
        // VALIDATION
        // --------------------------------------------------

        let isValid = true;


        // Email

        if (email === "") {

            emailError.textContent =
                "Please enter your email address.";

            emailInput.classList.add("input-error");

            isValid = false;

        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ) {

            emailError.textContent =
                "Please enter a valid email address.";

            emailInput.classList.add("input-error");

            isValid = false;
        }


        // Password

        if (password === "") {

            passwordError.textContent =
                "Please enter your password.";

            passwordInput.classList.add("input-error");

            isValid = false;

        } else if (password.length < 6) {

            passwordError.textContent =
                "Password must contain at least 6 characters.";

            passwordInput.classList.add("input-error");

            isValid = false;
        }


        if (!isValid) {
            return;
        }


        // --------------------------------------------------
        // LOADING
        // --------------------------------------------------

        loginButton.disabled = true;

        loginButton.classList.add("loading");

        const buttonText =
            loginButton.querySelector(".button-text");

        if (buttonText) {
            buttonText.textContent = "Logging in...";
        }

        message.textContent =
            "Checking your account...";

        message.className =
            "form-message success";


        // --------------------------------------------------
        // SEND LOGIN REQUEST
        // --------------------------------------------------

        try {

            const response = await fetch(
                `${API_BASE_URL}/auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );


            // --------------------------------------------------
            // READ RESPONSE
            // --------------------------------------------------

            const data = await response.json();


            // --------------------------------------------------
            // LOGIN FAILED
            // --------------------------------------------------

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Invalid email or password."
                );
            }


            // --------------------------------------------------
            // CHECK TOKEN
            // --------------------------------------------------

            if (!data.token) {

                throw new Error(
                    "Login successful, but authentication token was not received."
                );
            }


            // --------------------------------------------------
            // CHECK USER
            // --------------------------------------------------

            if (!data.user) {

                throw new Error(
                    "Login successful, but user information was not received."
                );
            }


            // --------------------------------------------------
            // SAVE LOGIN INFORMATION
            // --------------------------------------------------

            localStorage.setItem(
                "token",
                data.token
            );

            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

            localStorage.setItem(
                "isLoggedIn",
                "true"
            );


            // --------------------------------------------------
            // REMEMBER EMAIL
            // --------------------------------------------------

            if (rememberMe.checked) {

                localStorage.setItem(
                    "rememberedEmail",
                    email
                );

            } else {

                localStorage.removeItem(
                    "rememberedEmail"
                );
            }


            // --------------------------------------------------
            // SUCCESS
            // --------------------------------------------------

            message.textContent =
                "Login successful! Redirecting...";

            message.className =
                "form-message success";


            // --------------------------------------------------
            // REDIRECT
            // --------------------------------------------------

            setTimeout(function () {

                window.location.href =
                    "dashboard.html";

            }, 800);


        } catch (error) {

            console.error(
                "Login Error:",
                error
            );

            message.textContent =
                error.message ||
                "Unable to connect to the server.";

            message.className =
                "form-message error";


        } finally {

            loginButton.disabled = false;

            loginButton.classList.remove("loading");

            if (buttonText) {
                buttonText.textContent = "Login";
            }
        }
    });
}


// ======================================================
// REMEMBERED EMAIL
// ======================================================

window.addEventListener(
    "DOMContentLoaded",
    function () {

        const rememberedEmail =
            localStorage.getItem("rememberedEmail");

        const emailInput =
            document.getElementById("loginEmail");

        const rememberMe =
            document.getElementById("rememberMe");


        if (
            rememberedEmail &&
            emailInput
        ) {

            emailInput.value =
                rememberedEmail;

            if (rememberMe) {
                rememberMe.checked = true;
            }
        }
    }
);


// ======================================================
// FORGOT PASSWORD
// ======================================================

const forgotPassword =
    document.getElementById("forgotPassword");

if (forgotPassword) {

    forgotPassword.addEventListener(
        "click",
        function (event) {

            event.preventDefault();

            const message =
                document.getElementById(
                    "loginMessage"
                );

            if (message) {

                message.textContent =
                    "Forgot password functionality will be connected to the backend later.";

                message.className =
                    "form-message error";
            }
        }
    );
}


// ======================================================
// REGISTER
// ======================================================

const registerForm =
    document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            // --------------------------------------------------
            // GET ELEMENTS
            // --------------------------------------------------

            const nameInput =
                document.getElementById("registerName");

            const phoneInput =
                document.getElementById("registerPhone");

            const emailInput =
                document.getElementById("registerEmail");

            const passwordInput =
                document.getElementById("registerPassword");

            const confirmPasswordInput =
                document.getElementById("confirmPassword");

            const roleInput =
                document.getElementById("registerRole");

            const termsInput =
                document.getElementById("terms");

            const message =
                document.getElementById("registerMessage");

            const button =
                document.getElementById("registerButton");


            // --------------------------------------------------
            // GET VALUES
            // --------------------------------------------------

            const name =
                nameInput.value.trim();

            const phone =
                phoneInput.value.trim();

            const email =
                emailInput.value.trim().toLowerCase();

            const password =
                passwordInput.value;

            const confirmPassword =
                confirmPasswordInput.value;

            const role =
                roleInput.value;

            const terms =
                termsInput.checked;


            // --------------------------------------------------
            // CLEAR ERRORS
            // --------------------------------------------------

            clearRegisterErrors();


            // --------------------------------------------------
            // VALIDATION
            // --------------------------------------------------

            let isValid = true;


            // Name

            if (!name) {

                showFieldError(
                    "registerNameError",
                    "Please enter your full name."
                );

                nameInput.classList.add("input-error");

                isValid = false;

            } else if (name.length < 2) {

                showFieldError(
                    "registerNameError",
                    "Name must contain at least 2 characters."
                );

                nameInput.classList.add("input-error");

                isValid = false;
            }


            // Phone

            if (!phone) {

                showFieldError(
                    "registerPhoneError",
                    "Please enter your phone number."
                );

                phoneInput.classList.add("input-error");

                isValid = false;

            } else if (!/^[0-9]{10}$/.test(phone)) {

                showFieldError(
                    "registerPhoneError",
                    "Please enter a valid 10-digit phone number."
                );

                phoneInput.classList.add("input-error");

                isValid = false;
            }


            // Email

            if (!email) {

                showFieldError(
                    "registerEmailError",
                    "Please enter your email address."
                );

                emailInput.classList.add("input-error");

                isValid = false;

            } else if (
                !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            ) {

                showFieldError(
                    "registerEmailError",
                    "Please enter a valid email address."
                );

                emailInput.classList.add("input-error");

                isValid = false;
            }


            // Password

            if (!password) {

                showFieldError(
                    "registerPasswordError",
                    "Please create a password."
                );

                passwordInput.classList.add("input-error");

                isValid = false;

            } else if (password.length < 6) {

                showFieldError(
                    "registerPasswordError",
                    "Password must contain at least 6 characters."
                );

                passwordInput.classList.add("input-error");

                isValid = false;
            }


            // Confirm Password

            if (!confirmPassword) {

                showFieldError(
                    "confirmPasswordError",
                    "Please confirm your password."
                );

                confirmPasswordInput.classList.add(
                    "input-error"
                );

                isValid = false;

            } else if (password !== confirmPassword) {

                showFieldError(
                    "confirmPasswordError",
                    "Passwords do not match."
                );

                confirmPasswordInput.classList.add(
                    "input-error"
                );

                isValid = false;
            }


            // Role

            if (!role) {

                showFieldError(
                    "registerRoleError",
                    "Please select an account type."
                );

                roleInput.classList.add("input-error");

                isValid = false;
            }


            // Terms

            if (!terms) {

                showRegisterMessage(
                    "Please accept the Terms & Conditions.",
                    "error"
                );

                isValid = false;
            }


            // Stop if invalid

            if (!isValid) {
                return;
            }


            // --------------------------------------------------
            // LOADING
            // --------------------------------------------------

            button.disabled = true;

            button.classList.add("loading");

            const buttonText =
                button.querySelector(".button-text");

            if (buttonText) {
                buttonText.textContent =
                    "Creating Account...";
            }


            showRegisterMessage(
                "Creating your account...",
                "success"
            );


            // --------------------------------------------------
            // SEND REGISTER REQUEST
            // --------------------------------------------------

            try {

                const response = await fetch(
                    `${API_BASE_URL}/auth/register`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            name: name,
                            phone: phone,
                            email: email,
                            password: password,
                            role: role
                        })
                    }
                );


                // --------------------------------------------------
                // READ RESPONSE
                // --------------------------------------------------

                const data =
                    await response.json();


                // --------------------------------------------------
                // REGISTRATION FAILED
                // --------------------------------------------------

                if (!response.ok) {

                    throw new Error(
                        data.message ||
                        "Registration failed."
                    );
                }


                // --------------------------------------------------
                // SAVE TOKEN
                // --------------------------------------------------

                if (data.token) {

                    localStorage.setItem(
                        "token",
                        data.token
                    );
                }


                // --------------------------------------------------
                // SAVE USER
                // --------------------------------------------------

                if (data.user) {

                    localStorage.setItem(
                        "user",
                        JSON.stringify(data.user)
                    );
                }


                // --------------------------------------------------
                // SAVE LOGIN STATUS
                // --------------------------------------------------

                localStorage.setItem(
                    "isLoggedIn",
                    "true"
                );


                // --------------------------------------------------
                // SUCCESS
                // --------------------------------------------------

                showRegisterMessage(
                    "Account created successfully! Redirecting...",
                    "success"
                );


                // --------------------------------------------------
                // REDIRECT
                // --------------------------------------------------

                setTimeout(function () {

                    window.location.href =
                        "dashboard.html";

                }, 1000);


            } catch (error) {

                console.error(
                    "Registration Error:",
                    error
                );

                showRegisterMessage(
                    error.message ||
                    "Unable to connect to the server.",
                    "error"
                );


            } finally {

                button.disabled = false;

                button.classList.remove("loading");

                if (buttonText) {
                    buttonText.textContent =
                        "Create Account";
                }
            }
        }
    );
}


// ======================================================
// REGISTER FIELD ERROR
// ======================================================

function showFieldError(
    elementId,
    message
) {

    const element =
        document.getElementById(elementId);

    if (element) {
        element.textContent = message;
    }
}


// ======================================================
// REGISTER MESSAGE
// ======================================================

function showRegisterMessage(
    message,
    type
) {

    const element =
        document.getElementById(
            "registerMessage"
        );

    if (!element) {
        return;
    }

    element.textContent = message;

    element.className =
        "form-message " + type;
}


// ======================================================
// CLEAR REGISTER ERRORS
// ======================================================

function clearRegisterErrors() {

    const errorElements = [

        "registerNameError",
        "registerPhoneError",
        "registerEmailError",
        "registerPasswordError",
        "confirmPasswordError",
        "registerRoleError"

    ];


    errorElements.forEach(function (id) {

        const element =
            document.getElementById(id);

        if (element) {
            element.textContent = "";
        }
    });


    document.querySelectorAll(
        ".input-error"
    ).forEach(function (element) {

        element.classList.remove(
            "input-error"
        );
    });


    const message =
        document.getElementById(
            "registerMessage"
        );

    if (message) {

        message.textContent = "";

        message.className =
            "form-message";
    }
}