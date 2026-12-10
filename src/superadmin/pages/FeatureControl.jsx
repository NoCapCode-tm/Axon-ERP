
import { useEffect, useMemo, useState } from 'react';
import { Search, SquarePen, Check, CirclePlus } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import styles from '../CSS/FeatureControl.module.css';
import AddFeatureModal from '../components/AddFeatureModal';
import axios from 'axios';
import { toast } from 'react-toastify';

const API_URL = "http://localhost:5000/api/v1/superadmin";


// Get array from API response
function getArrayData(response) {

    if (Array.isArray(response.data?.data)) {
        return response.data.data;
    }

    if (Array.isArray(response.data?.message)) {
        return response.data.message;
    }

    return [];
}


// One dot in the plan matrix
function PlanDot({ on, editing, label, onToggle }) {

    const cls = `${styles.dot} ${on ? styles.dotOn : styles.dotOff}`;

    if (!editing) {
        return (
            <span
                className={cls}
                role="img"
                aria-label={`${label}: ${on ? 'included' : 'not included'}`}
            />
        );
    }

    return (
        <button
            type="button"
            className={`${cls} ${styles.dotBtn}`}
            aria-pressed={on}
            aria-label={label}
            onClick={onToggle}
        />
    );
}


export default function FeatureControl() {

    const [menuOpen, setMenuOpen] = useState(false);

    const [features, setFeatures] = useState([]);

    const [plans, setPlans] = useState([]);

    const [query, setQuery] = useState('');

    const [editingId, setEditingId] = useState(null);

    const [selectedPlanIds, setSelectedPlanIds] = useState([]);

    const [loading, setLoading] = useState(false);

    const [saving, setSaving] = useState(false);

    const [AddFeatureOpen, setAddFeatureOpen] = useState(false);

    const [refreshKey, setRefreshKey] = useState(0);


    // Fetch plans and features
    useEffect(() => {

        const fetchData = async () => {

            try {

                setLoading(true);

                const [featureResponse, planResponse] = await Promise.all([

                    axios.get(
                        `${API_URL}/getfeatures`,
                        { withCredentials: true }
                    ),

                    axios.get(
                        `${API_URL}/getplans`,
                        { withCredentials: true }
                    )

                ]);


                // Get feature records
                const featureData = getArrayData(featureResponse);

                // Get plan records
                const planData = getArrayData(planResponse);


                // Convert enabled plan IDs into strings
                const formattedFeatures = featureData.map((feature) => ({

                    ...feature,

                    enabled_plan_ids: Array.isArray(feature.enabled_plan_ids)
                        ? feature.enabled_plan_ids.map(String)
                        : []

                }));


                setFeatures(formattedFeatures);

                setPlans(planData);

            } catch (error) {

                console.error("Error fetching feature data:", error);

                toast.error(
                    error.response?.data?.data ||
                    "Failed to fetch features and plans"
                );

            } finally {

                setLoading(false);

            }
        };

        fetchData();

    }, [refreshKey]);


    // Search features
    const visible = useMemo(() => {

        const q = query.trim().toLowerCase();

        if (!q) {
            return features;
        }

        return features.filter((f) =>

            String(f.feature_name || "").toLowerCase().includes(q) ||

            String(f.description || "").toLowerCase().includes(q)

        );

    }, [features, query]);


    // Toggle a plan locally
    const togglePlan = (planId) => {

        setSelectedPlanIds((prev) => {

            if (prev.includes(planId)) {

                return prev.filter((id) => id !== planId);

            }

            return [...prev, planId];

        });

    };


    // Edit or save feature
    const handleAction = async (feature) => {

        const featureId = String(feature.feature_id);


        // Enter edit mode
        if (editingId !== featureId) {

            setEditingId(featureId);

            setSelectedPlanIds(
                feature.enabled_plan_ids.map(String)
            );

            return;
        }


        // Save changes to database
        try {

            setSaving(true);

            const response = await axios.patch(

                `${API_URL}/features/${featureId}/plans`,

                {
                    planIds: selectedPlanIds
                },

                {
                    withCredentials: true
                }

            );


            // Update feature in local state
            setFeatures((prev) =>

                prev.map((f) =>

                    String(f.feature_id) === featureId

                        ? {
                            ...f,
                            enabled_plan_ids: [...selectedPlanIds]
                        }

                        : f

                )

            );


            setEditingId(null);

            setSelectedPlanIds([]);

            toast.success(
                response.data?.message ||
                "Feature plans updated successfully"
            );

        } catch (error) {

            console.error("Error updating feature plans:", error);

            toast.error(
                error.response?.data?.message ||
                "Failed to update feature plans"
            );

        } finally {

            setSaving(false);

        }

    };


    // Handle adding a new feature
    const handleFeatureAdded = () => {

        setAddFeatureOpen(false);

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
                    title="Feature Control"
                    subtitle="Academic Year 2025 - 26"
                    onMenuClick={() => setMenuOpen(true)}
                />


                <section className={styles.card}>

                    {/* Header */}

                    <header className={styles.cardHeader}>

                        <h2 className={styles.cardTitle}>
                            Feature Matrix
                        </h2>


                        {/* Search */}

                        <label className={styles.search}>

                            <span className={styles.srOnly}>
                                Search features
                            </span>

                            <input
                                type="search"
                                placeholder="Search features"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />

                            <Search size={26} aria-hidden="true" />

                        </label>


                        {/* Add Feature */}

                        <button
                            type="button"
                            className={styles.addButton}
                            onClick={() => setAddFeatureOpen(true)}
                        >
                            <span>Add features</span>
                            <CirclePlus size={20} />
                        </button>

                    </header>


                    {/* Feature Matrix */}

                    <div className={styles.tableWrap}>

                        <table className={styles.table}>

                            <colgroup>

                                <col className={styles.colFeature} />

                                <col className={styles.colDesc} />

                                {plans.map((p) => (

                                    <col
                                        key={p.plan_id}
                                        className={styles.colPlan}
                                    />

                                ))}

                                <col className={styles.colAction} />

                            </colgroup>


                            <thead>

                                <tr>

                                    <th scope="col">Feature</th>

                                    <th scope="col">Description</th>

                                    {plans.map((p) => (

                                        <th key={p.plan_id} scope="col">
                                            {p.plan_name}
                                        </th>

                                    ))}

                                    <th scope="col">Action</th>

                                </tr>

                            </thead>


                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td colSpan={plans.length + 3}>
                                            Loading features...
                                        </td>
                                    </tr>

                                ) : visible.length > 0 ? (

                                    visible.map((f) => {

                                        const featureId = String(f.feature_id);

                                        const editing = editingId === featureId;

                                        return (

                                            <tr
                                                key={featureId}
                                                className={
                                                    editing
                                                        ? styles.editingRow
                                                        : ''
                                                }
                                            >

                                                <th
                                                    scope="row"
                                                    className={styles.featureName}
                                                >
                                                    {f.feature_name}
                                                </th>


                                                <td className={styles.desc}>
                                                    {f.description}
                                                </td>


                                                {/* Plan Columns */}

                                                {plans.map((p) => {

                                                    const planId = String(p.plan_id);

                                                    const enabled = editing

                                                        ? selectedPlanIds.includes(planId)

                                                        : f.enabled_plan_ids.includes(planId);


                                                    return (

                                                        <td key={planId}>

                                                            <PlanDot

                                                                on={enabled}

                                                                editing={editing}

                                                                label={`${f.feature_name} on ${p.plan_name}`}

                                                                onToggle={() =>
                                                                    togglePlan(planId)
                                                                }

                                                            />

                                                        </td>

                                                    );

                                                })}


                                                {/* Edit / Save */}

                                                <td>

                                                    <button

                                                        type="button"

                                                        className={styles.editBtn}

                                                        disabled={saving}

                                                        onClick={() => handleAction(f)}

                                                        aria-label={`${editing ? 'Save' : 'Edit'} ${f.feature_name}`}

                                                    >

                                                        {editing

                                                            ? <Check size={18} aria-hidden="true" />

                                                            : <SquarePen size={18} aria-hidden="true" />

                                                        }

                                                        <span className={styles.editText}>

                                                            {saving && editing
                                                                ? 'Saving...'
                                                                : editing
                                                                    ? 'Save'
                                                                    : 'Edit'}

                                                        </span>

                                                    </button>

                                                </td>

                                            </tr>

                                        );

                                    })

                                ) : (

                                    <tr>

                                        <td
                                            colSpan={plans.length + 3}
                                            className={styles.empty}
                                        >
                                            No features found.
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>


                        {query && visible.length === 0 && !loading && (

                            <p className={styles.empty}>
                                No features match "{query}".
                            </p>

                        )}

                    </div>

                </section>

            </main>


            {/* Add Feature Modal */}

            <AddFeatureModal

                open={AddFeatureOpen}

                onClose={() => setAddFeatureOpen(false)}

                onSubmit={handleFeatureAdded}

            />

        </div>

    );

}
