
import React, { useState } from "react";
import styles from "../CSS/SchoolAdminLogin.module.css";
import axios from "axios";
import { useNavigate } from "react-router";
import { useSchool } from "../context/SchoolContext";

const SchoolAdminLogin = () => {
  const [formData, setFormData] = useState({
    school_code: "",
    password: "",
  });
//   const[school,setSchool] = useState([])
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { loginSchool } = useSchool();
  const navigate = useNavigate()

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  
const handleSubmit = async (e) => {
  e.preventDefault();

  if (!formData.school_code.trim() || !formData.password) {
    setError("Please enter your school code and password.");
    return;
  }

  try {
    setLoading(true);
    setError("");

    const response = await axios.post(
      "http://localhost:5000/api/v1/admin/login",
      {
        code: formData.school_code,
        password: formData.password,
      },
      {
        withCredentials: true,
      }
    );

    const schoolData = response.data.data;

    // Store school details globally
    loginSchool(schoolData);

    // Navigate to dashboard
    navigate("/admin/dashboard");

  } catch (err) {
    setError(
      err?.response?.data?.message ||
      err?.message ||
      "Unable to login. Please try again."
    );
  } finally {
    setLoading(false);
  }
};


  return (
    <div className={styles.page}>

      {/* LEFT BRANDING SECTION */}
      <div className={styles.brand}>
        <div className={styles.brandContent}>

          <div className={styles.logo}>
            <span className={styles.logoSymbol}>A</span>
            <span>Academia</span>
          </div>

          <div className={styles.brandMessage}>
            <span className={styles.brandTag}>
              SCHOOL MANAGEMENT SYSTEM
            </span>

            <h1>
              Everything your
              <br />
              school needs,
              <br />
              <span>in one place.</span>
            </h1>

            <p>
              Manage your institution, empower your teachers,
              and create better learning experiences with
              a smarter school management platform.
            </p>
          </div>

          <div className={styles.brandFooter}>
            <span>SMARTER SCHOOLS. BETTER FUTURES.</span>
            <span>© 2026 Academia</span>
          </div>

        </div>
      </div>

      {/* RIGHT LOGIN SECTION */}
      <div className={styles.main}>

        <div className={styles.top}>
          <span>School Management Portal</span>

          <span className={styles.secureLabel}>
            <span className={styles.secureDot}></span>
            Secure Login
          </span>
        </div>

        <div className={styles.loginContainer}>

          <div className={styles.loginHeading}>

            <div className={styles.adminIcon}>
              <svg
                width="27"
                height="27"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 21h18" />
                <path d="M5 21V7l7-4 7 4v14" />
                <path d="M9 21v-5h6v5" />
                <path d="M9 10h.01M15 10h.01" />
              </svg>
            </div>

            <span className={styles.welcomeLabel}>
              WELCOME BACK
            </span>

            <h2>School Admin Login</h2>

            <p>
              Enter your school credentials to access
              your administration dashboard.
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            {/* SCHOOL CODE */}
            <div className={styles.field}>

              <label htmlFor="school_code">
                School Code
              </label>

              <div className={styles.inputWrapper}>

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 21h18M5 21V7l7-4 7 4v14" />
                  <path d="M9 10h.01M15 10h.01" />
                </svg>

                <input
                  type="text"
                  id="school_code"
                  name="school_code"
                  placeholder="Enter your school code"
                  value={formData.school_code}
                  onChange={handleChange}
                  autoComplete="organization"
                  required
                />

              </div>
            </div>

            {/* PASSWORD */}
            <div className={styles.field}>

              <label htmlFor="password">
                Password
              </label>

              <div className={styles.inputWrapper}>

                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect
                    x="4"
                    y="11"
                    width="16"
                    height="10"
                    rx="2"
                  />
                  <path d="M8 11V7a4 4 0 118 0v4" />
                </svg>

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className={styles.error} role="alert">
                {error}
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In to Dashboard"}

              {!loading && (
                <span className={styles.arrow}>→</span>
              )}
            </button>

          </form>

          {/* SUPPORT */}
          <div className={styles.loginBottom}>
            <span>
              Having trouble accessing your account?
            </span>

            <a href="mailto:support@academia.com">
              Contact Support
            </a>
          </div>

        </div>

        <div className={styles.copyright}>
          Secure access for authorized school administrators.
        </div>

      </div>

    </div>
  );
};

export default SchoolAdminLogin;
