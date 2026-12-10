
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import {
    Search,
    CirclePlus,
    UserRound,
    UserRoundCog,
    UserRoundMinus,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import AddSchoolModal from "../components/AddSchoolModal";
import styles from "../CSS/Schoollist.module.css";

import { toast } from "react-toastify";
import axios from "axios";

const API_URL = "http://localhost:5000/api/v1/superadmin/";

const ITEMS_PER_PAGE = 14;


// Status class
function getStatusClass(status, styles) {
    const currentStatus = String(status || "").toLowerCase();

    if (currentStatus === "suspended") return styles.suspended;
    if (currentStatus === "pending") return styles.pending;

    return styles.active;
}


// Text truncate
function truncateText(text, max) {
    const value = String(text || "");

    return value.length > max
        ? `${value.slice(0, max).trimEnd()}...`
        : value;
}


// Email truncate
function truncateEmail(email, max) {
    const value = String(email || "");

    const [local = "", domain] = value.split("@");

    if (domain === undefined) {
        return truncateText(value, max);
    }

    const keep = max - 4;

    return local.length > keep
        ? `${local.slice(0, keep).trimEnd()}...@...`
        : `${local}@${domain}`;
}


// Format date
function formatTableDate(date) {
    if (!date) return "N/A";

    const formattedDate = new Date(date);

    if (Number.isNaN(formattedDate.getTime())) {
        return "N/A";
    }

    return formattedDate.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}


// School actions
function SchoolActions({ school, navigate, styles }) {

    return (
        <div className={styles.actionButtons}>

            <button
                type="button"
                className={styles.actionButton}
                title="View school"
                aria-label={`View ${school.name}`}
                onClick={() => console.log("View school", school.school_id)}
            >
                <UserRound size={19} />
            </button>


            <button
                type="button"
                className={styles.actionButton}
                title="Manage users"
                aria-label={`Manage users of ${school.name}`}
                onClick={() =>
                    navigate("/superadmin/users", {
                        state: { schoolId: school.school_id }
                    })
                }
            >
                <UserRoundCog size={19} />
            </button>


            <button
                type="button"
                className={styles.actionButton}
                title="Suspend school"
                aria-label={`Suspend ${school.name}`}
                onClick={() =>
                    console.log("Suspend school", school.school_id)
                }
            >
                <UserRoundMinus size={19} />
            </button>

        </div>
    );
}


export default function Schoollist() {

    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const [search, setSearch] = useState("");

    const [addSchoolOpen, setAddSchoolOpen] = useState(false);

    const [currentPage, setCurrentPage] = useState(1);

    const [schools, setSchools] = useState([]);

    const [loading, setLoading] = useState(false);

    // Used to refresh the list after adding a school
    const [refreshKey, setRefreshKey] = useState(0);


    // Fetch all schools
    useEffect(() => {

        let isMounted = true;

        const fetchSchools = async () => {

            try {

                setLoading(true);

                const response = await axios.get(
                    `${API_URL}getschools`,
                    {
                        withCredentials: true
                    }
                );

                // Supports both response.data.data and response.data.message
                const responseSchools =
                    response.data?.message;

                if (isMounted) {

                    setSchools(
                        Array.isArray(responseSchools)
                            ? responseSchools
                            : []
                    );

                }
                console.log(responseSchools)

            } catch (error) {

                console.error("Error fetching schools:", error);

                toast.error(
                    error.response?.data?.message ||
                    "Failed to fetch schools"
                );

            } finally {

                if (isMounted) {
                    setLoading(false);
                }

            }
        };

        fetchSchools();

        return () => {
            isMounted = false;
        };

    }, [refreshKey]);


    // Filter schools based on search
    const filteredSchools = useMemo(() => {

        const query = search.trim().toLowerCase();

        if (!query) {
            return schools;
        }

        return schools.filter((school) => {

            const name = String(school.name || "").toLowerCase();

            const schoolCode = String(
                school.school_code || ""
            ).toLowerCase();

            const email = String(
                school.email || ""
            ).toLowerCase();

            const adminName = String(
                school.admin_name || ""
            ).toLowerCase();

            return (
                name.includes(query) ||
                schoolCode.includes(query) ||
                email.includes(query) ||
                adminName.includes(query)
            );

        });

    }, [search, schools]);


    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredSchools.length / ITEMS_PER_PAGE)
    );


    const visibleSchools = filteredSchools.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );


    // Search handler
    const handleSearch = (e) => {

        setSearch(e.target.value);

        setCurrentPage(1);

    };


    // Page change
    const goToPage = (page) => {

        setCurrentPage(
            Math.min(
                Math.max(page, 1),
                totalPages
            )
        );

    };


    // School added successfully
    const handleSchoolAdded = () => {

        setAddSchoolOpen(false);

        setCurrentPage(1);

        // This will trigger the useEffect and fetch updated schools
        setRefreshKey((prev) => prev + 1);

    };


    return (

        <div className={styles.shell}>

            <Sidebar
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
            />


            <main className={styles.page}>

                <Topbar
                    title="School Management"
                    subtitle="Academic Year 2025 - 26"
                    onMenuClick={() => setMenuOpen(true)}
                />


                <section className={styles.schoolCard}>

                    {/* Header */}

                    <div className={styles.cardHeader}>

                        <h2 className={styles.cardTitle}>
                            All Schools
                        </h2>


                        <div className={styles.headerActions}>

                            {/* Search */}

                            <div className={styles.searchBox}>

                                <input
                                    type="text"
                                    placeholder="Search school by name"
                                    value={search}
                                    onChange={handleSearch}
                                    aria-label="Search school by name"
                                />

                                <Search
                                    size={26}
                                    className={styles.searchIcon}
                                    aria-hidden="true"
                                />

                            </div>


                            {/* Add School */}

                            <button
                                type="button"
                                className={styles.addButton}
                                onClick={() => setAddSchoolOpen(true)}
                            >
                                <span>Add school</span>
                                <CirclePlus size={20} />
                            </button>

                        </div>

                    </div>


                    {/* Desktop Table */}

                    <div className={styles.desktopTable}>

                        <div className={styles.tableWrapper}>

                            <table className={styles.table}>

                                <thead>

                                    <tr>
                                        <th>School Name</th>
                                        <th>School ID</th>
                                        <th>Email</th>
                                        <th>Admin</th>
                                        <th>Plan</th>
                                        <th>Students</th>
                                        <th>Status</th>
                                        <th>Joined</th>
                                        <th>Actions</th>
                                    </tr>

                                </thead>


                                <tbody>

                                    {loading ? (

                                        <tr>
                                            <td colSpan={9}>
                                                Loading schools...
                                            </td>
                                        </tr>

                                    ) : visibleSchools.length > 0 ? (

                                        visibleSchools.map((school) => (

                                            <tr key={school.school_id}>

                                                <td>

                                                    <span
                                                        className={styles.tableSchoolName}
                                                        title={school.name}
                                                    >
                                                        {truncateText(school.name, 20)}
                                                    </span>

                                                </td>


                                                <td>
                                                    {school.school_code || "N/A"}
                                                </td>


                                                <td>

                                                    <span
                                                        className={styles.tableEmail}
                                                        title={school.email}
                                                    >
                                                        {truncateEmail(school.email, 20)}
                                                    </span>

                                                </td>


                                                <td>
                                                    {school.admin_name || "N/A"}
                                                </td>


                                                <td>
                                                    {school.school_plan || "N/A"}
                                                </td>


                                                <td>
                                                    {school.students ?? 0}
                                                </td>


                                                <td>

                                                    <span
                                                        className={`${styles.status} ${getStatusClass(
                                                            school.status,
                                                            styles
                                                        )}`}
                                                    >
                                                        {school.status || "Active"}
                                                    </span>

                                                </td>


                                                <td>
                                                    {formatTableDate(school.created_at)}
                                                </td>


                                                <td>

                                                    <SchoolActions
                                                        school={school}
                                                        navigate={navigate}
                                                        styles={styles}
                                                    />

                                                </td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td
                                                colSpan={9}
                                                className={styles.mobileNoResults}
                                            >
                                                No schools found
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>


                    {/* Mobile / Tablet Cards */}

                    <div className={styles.mobileSchools}>

                        {loading ? (

                            <div className={styles.mobileNoResults}>
                                Loading schools...
                            </div>

                        ) : visibleSchools.length > 0 ? (

                            visibleSchools.map((school) => (

                                <article
                                    className={styles.schoolItem}
                                    key={school.school_id}
                                >

                                    <div className={styles.schoolInfo}>

                                        <h3
                                            className={styles.mobileSchoolName}
                                            title={school.name}
                                        >
                                            {truncateText(school.name, 28)}
                                        </h3>


                                        <div className={styles.mobileDetails}>

                                            <span>
                                                {school.school_code || "N/A"}
                                            </span>

                                            <span className={styles.dot}>•</span>

                                            <span className={styles.mobileAdmin}>
                                                {school.admin_name || "N/A"}
                                            </span>

                                            <span className={styles.dot}>•</span>

                                            <span>
                                                Students - {school.students ?? 0}
                                            </span>

                                        </div>


                                        <div className={styles.mobileDetails}>

                                            <span
                                                className={styles.mobileEmail}
                                                title={school.email}
                                            >
                                                {truncateEmail(school.email, 22)}
                                            </span>

                                            <span className={styles.dot}>•</span>

                                            <span>
                                                {formatTableDate(school.created_at)}
                                            </span>

                                        </div>


                                        <div className={styles.badges}>

                                            <span className={styles.planBadge}>
                                                {school.school_plan || "N/A"}
                                            </span>


                                            <span
                                                className={`${styles.statusBadge} ${getStatusClass(
                                                    school.status,
                                                    styles
                                                )}`}
                                            >
                                                {school.status || "Active"}
                                            </span>

                                        </div>

                                    </div>


                                    <SchoolActions
                                        school={school}
                                        navigate={navigate}
                                        styles={styles}
                                    />

                                </article>

                            ))

                        ) : (

                            <div className={styles.mobileNoResults}>
                                No schools found
                            </div>

                        )}

                    </div>


                    {/* Pagination */}

                    <div className={styles.pagination}>

                        <p className={styles.showingText}>

                            Showing{" "}

                            {filteredSchools.length === 0
                                ? 0
                                : Math.min(
                                    currentPage * ITEMS_PER_PAGE,
                                    filteredSchools.length
                                )}

                            {" "}of {filteredSchools.length} schools

                        </p>


                        <div className={styles.pageControls}>

                            {/* Previous */}

                            <button
                                type="button"
                                className={styles.pageArrow}
                                disabled={currentPage === 1}
                                onClick={() => goToPage(currentPage - 1)}
                                aria-label="Previous page"
                            >
                                <ChevronLeft size={25} />
                            </button>


                            {/* Page Numbers */}

                            {Array.from(
                                { length: totalPages },
                                (_, i) => i + 1
                            ).map((page) => (

                                <button
                                    type="button"
                                    key={page}
                                    className={`${styles.pageNumber} ${
                                        currentPage === page
                                            ? styles.currentPage
                                            : ""
                                    }`}
                                    onClick={() => goToPage(page)}
                                >
                                    {page}
                                </button>

                            ))}


                            {/* Next */}

                            <button
                                type="button"
                                className={styles.pageArrow}
                                disabled={currentPage === totalPages}
                                onClick={() => goToPage(currentPage + 1)}
                                aria-label="Next page"
                            >
                                <ChevronRight size={25} />
                            </button>

                        </div>

                    </div>

                </section>

            </main>


            {/* Add School Modal */}

            <AddSchoolModal
                open={addSchoolOpen}
                onClose={() => setAddSchoolOpen(false)}
                onSubmit={handleSchoolAdded}
            />

        </div>

    );

}
