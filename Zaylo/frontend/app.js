
(function () {
    const $ = id => document.getElementById(id);

    const API_URL = "http://127.0.0.1:8000/api/accounts/";

    // LOGIN
    const login = $("loginForm");
    let codeMode = false;

    if (login) {
        $("toggleLoginMode").addEventListener("click", () => {
            codeMode = !codeMode;

            const field = $("loginSecret");
            field.type = codeMode ? "text" : "password";
            field.name = codeMode ? "verificationCode" : "password";
            field.placeholder = codeMode ? "Verification Code" : "Password";
            field.value = "";

            $("toggleLoginMode").textContent =
                codeMode ? "Use password instead" : "Use verification code instead";

            $("loginMessage").textContent = codeMode
                ? "OTP login is not connected yet."
                : "";
        });

        login.addEventListener("submit", async e => {
            e.preventDefault();

            const message = $("loginMessage");

            if (codeMode) {
                message.textContent = "OTP login is not connected yet.";
                message.className = "form-message error";
                return;
            }

            const data = new FormData(login);

            try {
                const response = await fetch(API_URL + "login/", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        identity: data.get("identity"),
                        password: data.get("password")
                    })
                });

                const result = await response.json();

                if (response.ok) {
                    sessionStorage.setItem("accessToken", result.access);
                    message.textContent = "Login successful!";
                    message.className = "form-message success";
                } else {
                    message.textContent =
                        result.message || "Login failed. Please check your details.";
                    message.className = "form-message error";
                }
            } catch (error) {
                message.textContent = "Unable to connect to the server.";
                message.className = "form-message error";
            }
        });

        // FORGOT PASSWORD
        $("forgotLink").addEventListener("click", e => {
            e.preventDefault();
            $("loginPanel").hidden = true;
            $("resetPanel").hidden = false;
        });

        $("backToLogin").addEventListener("click", e => {
            e.preventDefault();
            $("resetPanel").hidden = true;
            $("loginPanel").hidden = false;
        });

        $("resetForm").addEventListener("submit", e => {
            e.preventDefault();

            const data = new FormData(e.currentTarget);
            const message = $("resetMessage");

            if (data.get("newPassword") !== data.get("confirmNewPassword")) {
                message.textContent = "Passwords do not match.";
                message.className = "form-message error";
                return;
            }

            message.textContent = "Password reset service is not connected yet.";
            message.className = "form-message error";
        });

        // GOOGLE LOGIN
        $("googleLogin").addEventListener("click", () => {
            $("loginMessage").textContent =
                "Google login is not connected yet.";
            $("loginMessage").className = "form-message error";
        });
    }

    // REGISTRATION
    const signup = $("signupForm");

    if (signup) {
        signup.addEventListener("submit", async e => {
            e.preventDefault();

            const data = new FormData(signup);
            const message = $("signupMessage");

            if (data.get("password") !== data.get("confirmPassword")) {
                message.textContent = "Your passwords do not match.";
                message.className = "form-message error";
                return;
            }

            const gender = signup.querySelector(
                'input[name="gender"]:checked'
            );

            try {
                const response = await fetch(API_URL + "register/", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        fullname: data.get("fullname"),
                        phone: data.get("phone"),
                        gender: gender ? gender.value : "",
                        dob: data.get("dob"),
                        email: data.get("email"),
                        password: data.get("password"),
                        confirmPassword: data.get("confirmPassword")
                    })
                });

                const result = await response.json();

                if (response.ok) {
                    message.textContent = "Account created successfully!";
                    message.className = "form-message success";
                    signup.reset();
                } else {
                    message.textContent = Object.values(result)
                        .flat()
                        .join(" ");
                    message.className = "form-message error";
                }
            } catch (error) {
                message.textContent = "Unable to connect to the server.";
                message.className = "form-message error";
            }
        });
    }
})();
