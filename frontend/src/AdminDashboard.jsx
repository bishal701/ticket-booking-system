// import {
//   useEffect,
//   useState,
// } from "react";

//  import api from "./services/api";

// export default function AdminDashboard({
//   user,
//   onLogout,
//   darkMode,
//   setDarkMode,
// }) {
//   /* ==========================================================
//      VENUE FORM
//      ========================================================== */

//   const [venueName, setVenueName] =
//     useState("");

//   const [venueLocation, setVenueLocation] =
//     useState("");

//   const [venueDescription, setVenueDescription] =
//     useState("");

//   /* ==========================================================
//      VENUES
//      ========================================================== */

//   const [venues, setVenues] =
//     useState([]);

//   const [selectedVenueId, setSelectedVenueId] =
//     useState("");

//   /* ==========================================================
//      SEAT CATEGORIES
//      ========================================================== */

//   const [categories, setCategories] =
//     useState([
//       {
//         name: "Premium",
//         description: "Premium seating",
//         rows: "A,B",
//         seatsPerRow: 6,
//         defaultPrice: 450,
//       },
//       {
//         name: "Standard",
//         description: "Standard seating",
//         rows: "C,D,E",
//         seatsPerRow: 6,
//         defaultPrice: 250,
//       },
//     ]);

//   /* ==========================================================
//      UI
//      ========================================================== */

//   const [loading, setLoading] =
//     useState(false);

//   const [error, setError] =
//     useState("");

//   const [success, setSuccess] =
//     useState("");

//   const [activeTab, setActiveTab] =
//     useState("venues");

//   /* ==========================================================
//      LOAD VENUES
//      ========================================================== */

//   useEffect(() => {
//     applyAuth();
//     loadVenues();
//   }, []);

//   async function loadVenues() {
//     try {
//       setLoading(true);
//       setError("");

//       const { data } =
//         await api.get("/venues");

//       setVenues(
//         data?.venues || []
//       );
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to load venues"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      CREATE VENUE
//      ========================================================== */

//   async function handleCreateVenue(
//     event
//   ) {
//     event.preventDefault();

//     if (!venueName.trim()) {
//       setError(
//         "Venue name is required."
//       );
//       return;
//     }

//     if (!venueLocation.trim()) {
//       setError(
//         "Venue location is required."
//       );
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");

//       const { data } =
//         await api.post(
//           "/venues",
//           {
//             name:
//               venueName.trim(),

//             location:
//               venueLocation.trim(),

//             description:
//               venueDescription.trim(),
//           }
//         );

//       setSuccess(
//         data?.message ||
//           "Venue created successfully."
//       );

//       setVenueName("");
//       setVenueLocation("");
//       setVenueDescription("");

//       await loadVenues();

//       if (data?.venue?._id) {
//         setSelectedVenueId(
//           data.venue._id
//         );
//       }
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to create venue"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      UPDATE CATEGORY
//      ========================================================== */

//   function updateCategory(
//     index,
//     field,
//     value
//   ) {
//     setCategories(
//       (current) =>
//         current.map(
//           (category, i) =>
//             i === index
//               ? {
//                   ...category,
//                   [field]:
//                     field ===
//                       "seatsPerRow" ||
//                     field ===
//                       "defaultPrice"
//                       ? Number(value)
//                       : value,
//                 }
//               : category
//         )
//     );
//   }

//   /* ==========================================================
//      ADD CATEGORY
//      ========================================================== */

//   function addCategory() {
//     setCategories(
//       (current) => [
//         ...current,
//         {
//           name: "",
//           description: "",
//           rows: "",
//           seatsPerRow: 6,
//           defaultPrice: 0,
//         },
//       ]
//     );
//   }

//   /* ==========================================================
//      REMOVE CATEGORY
//      ========================================================== */

//   function removeCategory(
//     index
//   ) {
//     setCategories(
//       (current) =>
//         current.filter(
//           (_, i) =>
//             i !== index
//         )
//     );
//   }

//   /* ==========================================================
//      GENERATE SEAT LAYOUT
//      ========================================================== */

//   async function handleGenerateLayout(
//     event
//   ) {
//     event.preventDefault();

//     if (!selectedVenueId) {
//       setError(
//         "Select a venue first."
//       );
//       return;
//     }

//     if (
//       categories.length ===
//       0
//     ) {
//       setError(
//         "Add at least one seat category."
//       );
//       return;
//     }

//     const payloadCategories =
//       categories.map(
//         (category) => ({
//           name:
//             category.name.trim(),

//           description:
//             category.description.trim(),

//           rows:
//             category.rows
//               .split(",")
//               .map(
//                 (row) =>
//                   row.trim()
//               )
//               .filter(Boolean),

//           seatsPerRow:
//             Number(
//               category.seatsPerRow
//             ),

//           defaultPrice:
//             Number(
//               category.defaultPrice
//             ),
//         })
//       );

//     const invalid =
//       payloadCategories.some(
//         (category) =>
//           !category.name ||
//           category.rows.length ===
//             0 ||
//           category.seatsPerRow <
//             1 ||
//           category.defaultPrice <
//             0
//       );

//     if (invalid) {
//       setError(
//         "Check every category's name, rows, seats per row and price."
//       );
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");

//       const { data } =
//         await api.post(
//           "/seats/layout",
//           {
//             venueId:
//               selectedVenueId,

//             categories:
//               payloadCategories,
//           }
//         );

//       setSuccess(
//         data?.message ||
//           "Seat layout generated successfully."
//       );

//       await loadVenues();
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to generate seat layout"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="organiser-shell">

//       {/* NAVBAR */}

//       <header className="organiser-navbar">

//         <div className="brand">

//           <div className="brand-mark">
//             ◈
//           </div>

//           <div>
//             <div className="brand-name">
//               TICKETOVA
//             </div>

//             <div className="brand-tagline">
//               admin studio
//             </div>
//           </div>

//         </div>

//         <div className="organiser-nav-actions">

//           <span className="role-pill">
//             {user?.role ||
//               "ADMIN"}
//           </span>

//           <button
//             className="icon-button"
//             onClick={() =>
//               setDarkMode(
//                 (value) =>
//                   !value
//               )
//             }
//           >
//             {darkMode
//               ? "☀"
//               : "☾"}
//           </button>

//           <button
//             className="profile-button"
//             onClick={onLogout}
//           >
//             <span className="profile-avatar">
//               {(
//                 user?.name ||
//                 "A"
//               )[0].toUpperCase()}
//             </span>

//             <span className="profile-text">
//               {user?.name ||
//                 "Admin"}
//             </span>
//           </button>

//         </div>

//       </header>

//       <main className="organiser-main">

//         {/* HERO */}

//         <section className="organiser-hero">

//           <div>

//             <div className="eyebrow">
//               <span className="live-dot" />
//               ADMIN CONTROL CENTER
//             </div>

//             <h1>
//               Shape the
//               <br />
//               <span>
//                 venue experience.
//               </span>
//             </h1>

//             <p>
//               Create venues and build the
//               seat layouts that power every
//               show in the system.
//             </p>

//           </div>

//           <div className="organiser-hero-card">

//             <span>
//               ACTIVE VENUES
//             </span>

//             <strong>
//               {venues.length}
//             </strong>

//             <small>
//               available in the system
//             </small>

//           </div>

//         </section>

//         {/* ALERTS */}

//         {error && (
//           <div className="alert error organiser-alert">
//             {error}
//           </div>
//         )}

//         {success && (
//           <div className="alert success organiser-alert">
//             {success}
//           </div>
//         )}

//         {/* TABS */}

//         <div className="organiser-tabs">

//           <button
//             className={
//               activeTab === "venues"
//                 ? "active"
//                 : ""
//             }
//             onClick={() =>
//               setActiveTab(
//                 "venues"
//               )
//             }
//           >
//             Venues
//           </button>

//           <button
//             className={
//               activeTab === "layout"
//                 ? "active"
//                 : ""
//             }
//             onClick={() =>
//               setActiveTab(
//                 "layout"
//               )
//             }
//           >
//             Seat Layout
//           </button>

//         </div>

//         {/* ====================================================
//             VENUE MANAGEMENT
//             ==================================================== */}

//         {activeTab === "venues" && (
//           <section className="organiser-form-section">

//             <div className="organiser-section-heading">

//               <div>

//                 <div className="section-kicker">
//                   ADMIN · VENUES
//                 </div>

//                 <h2>
//                   Create a venue
//                 </h2>

//                 <p>
//                   Add the physical location where
//                   your shows will take place.
//                 </p>

//               </div>

//             </div>

//             <form
//               className="organiser-form-card"
//               onSubmit={
//                 handleCreateVenue
//               }
//             >

//               <div className="form-grid">

//                 <label>
//                   Venue name

//                   <input
//                     value={venueName}
//                     onChange={(event) =>
//                       setVenueName(
//                         event.target
//                           .value
//                       )
//                     }
//                     placeholder="VIT Grand Cinema Hall"
//                     required
//                   />
//                 </label>

//                 <label>
//                   Location

//                   <input
//                     value={
//                       venueLocation
//                     }
//                     onChange={(event) =>
//                       setVenueLocation(
//                         event.target
//                           .value
//                       )
//                     }
//                     placeholder="Vellore, Tamil Nadu"
//                     required
//                   />
//                 </label>

//               </div>

//               <label>
//                 Description

//                 <textarea
//                   value={
//                     venueDescription
//                   }
//                   onChange={(event) =>
//                     setVenueDescription(
//                       event.target
//                         .value
//                     )
//                   }
//                   rows={4}
//                   placeholder="Describe the venue..."
//                 />
//               </label>

//               <div className="form-submit-row">

//                 <span>
//                   Only administrators can
//                   create venues.
//                 </span>

//                 <button
//                   className="primary-button"
//                   type="submit"
//                   disabled={loading}
//                 >
//                   {loading
//                     ? "Creating..."
//                     : "Create Venue →"}
//                 </button>

//               </div>

//             </form>

//             {/* EXISTING VENUES */}

//             <div
//               className="organiser-section-heading"
//               style={{
//                 marginTop:
//                   "32px",
//               }}
//             >

//               <div>
//                 <div className="section-kicker">
//                   VENUE INVENTORY
//                 </div>

//                 <h2>
//                   Existing venues
//                 </h2>
//               </div>

//             </div>

//             <div className="organiser-event-grid">

//               {venues.map(
//                 (venue) => (
//                   <article
//                     className="organiser-event-card"
//                     key={venue._id}
//                   >

//                     <div className="event-card-top">

//                       <span className="event-type-pill">
//                         VENUE
//                       </span>

//                       <span className="live-badge">
//                         ACTIVE
//                       </span>

//                     </div>

//                     <h3>
//                       {venue.name}
//                     </h3>

//                     <p>
//                       {venue.location}
//                     </p>

//                     {venue.description && (
//                       <p>
//                         {
//                           venue.description
//                         }
//                       </p>
//                     )}

//                   </article>
//                 )
//               )}

//             </div>

//           </section>
//         )}

//         {/* ====================================================
//             SEAT LAYOUT
//             ==================================================== */}

//         {activeTab === "layout" && (
//           <section className="organiser-form-section">

//             <div className="organiser-section-heading">

//               <div>

//                 <div className="section-kicker">
//                   ADMIN · SEATING
//                 </div>

//                 <h2>
//                   Build seat layout
//                 </h2>

//                 <p>
//                   Create categories and generate
//                   physical seats for a venue.
//                 </p>

//               </div>

//             </div>

//             <form
//               className="organiser-form-card"
//               onSubmit={
//                 handleGenerateLayout
//               }
//             >

//               <label>
//                 Venue

//                 <select
//                   value={
//                     selectedVenueId
//                   }
//                   onChange={(event) =>
//                     setSelectedVenueId(
//                       event.target.value
//                     )
//                   }
//                   required
//                 >

//                   <option value="">
//                     Select venue
//                   </option>

//                   {venues.map(
//                     (venue) => (
//                       <option
//                         key={
//                           venue._id
//                         }
//                         value={
//                           venue._id
//                         }
//                       >
//                         {venue.name}
//                       </option>
//                     )
//                   )}

//                 </select>

//               </label>

//               <div className="pricing-heading">
//                 <div>

//                   <div className="section-kicker">
//                     SEAT CATEGORIES
//                   </div>

//                   <h3>
//                     Layout definition
//                   </h3>

//                 </div>

//                 <button
//                   type="button"
//                   className="secondary-button"
//                   onClick={
//                     addCategory
//                   }
//                 >
//                   + Add category
//                 </button>

//               </div>

//               <div className="analytics-event-list">

//                 {categories.map(
//                   (
//                     category,
//                     index
//                   ) => (

//                     <div
//                       className="analytics-card"
//                       key={index}
//                     >

//                       <div className="form-grid">

//                         <label>
//                           Category name

//                           <input
//                             value={
//                               category.name
//                             }
//                             onChange={(
//                               event
//                             ) =>
//                               updateCategory(
//                                 index,
//                                 "name",
//                                 event
//                                   .target
//                                   .value
//                               )
//                             }
//                           />
//                         </label>

//                         <label>
//                           Description

//                           <input
//                             value={
//                               category.description
//                             }
//                             onChange={(
//                               event
//                             ) =>
//                               updateCategory(
//                                 index,
//                                 "description",
//                                 event
//                                   .target
//                                   .value
//                               )
//                             }
//                           />
//                         </label>

//                       </div>

//                       <div className="form-grid">

//                         <label>
//                           Rows

//                           <input
//                             value={
//                               category.rows
//                             }
//                             onChange={(
//                               event
//                             ) =>
//                               updateCategory(
//                                 index,
//                                 "rows",
//                                 event
//                                   .target
//                                   .value
//                               )
//                             }
//                             placeholder="A,B,C"
//                           />
//                         </label>

//                         <label>
//                           Seats per row

//                           <input
//                             type="number"
//                             min="1"
//                             value={
//                               category.seatsPerRow
//                             }
//                             onChange={(
//                               event
//                             ) =>
//                               updateCategory(
//                                 index,
//                                 "seatsPerRow",
//                                 event
//                                   .target
//                                   .value
//                               )
//                             }
//                           />
//                         </label>

//                       </div>

//                       <div className="form-submit-row">

//                         <label
//                           style={{
//                             flex: 1,
//                           }}
//                         >
//                           Default price

//                           <input
//                             type="number"
//                             min="0"
//                             value={
//                               category.defaultPrice
//                             }
//                             onChange={(
//                               event
//                             ) =>
//                               updateCategory(
//                                 index,
//                                 "defaultPrice",
//                                 event
//                                   .target
//                                   .value
//                               )
//                             }
//                           />
//                         </label>

//                         <button
//                           type="button"
//                           className="danger-button"
//                           onClick={() =>
//                             removeCategory(
//                               index
//                             )
//                           }
//                         >
//                           Remove
//                         </button>

//                       </div>

//                     </div>
//                   )
//                 )}

//               </div>

//               <div className="form-submit-row">

//                 <span>
//                   Example: rows A,B with 6 seats
//                   creates A1–A6 and B1–B6.
//                 </span>

//                 <button
//                   className="primary-button"
//                   type="submit"
//                   disabled={
//                     loading ||
//                     !selectedVenueId
//                   }
//                 >
//                   {loading
//                     ? "Generating..."
//                     : "Generate Layout →"}
//                 </button>

//               </div>

//             </form>

//           </section>
//         )}

//       </main>

//     </div>
//   );
// }
import {
  useEffect,
  useState,
} from "react";

import api from "./services/api";

export default function AdminDashboard({
  user,
  onLogout,
  darkMode,
  setDarkMode,
}) {
  /* ==========================================================
     AUTH HEADER
     ========================================================== */

  function applyAuth() {
    const token =
      localStorage.getItem("tb_token");

    if (token) {
      api.defaults.headers.common.Authorization =
        `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common.Authorization;
    }
  }

  /* ==========================================================
     VENUE FORM
     ========================================================== */

  const [venueName, setVenueName] =
    useState("");

  const [venueLocation, setVenueLocation] =
    useState("");

  const [venueDescription, setVenueDescription] =
    useState("");

  /* ==========================================================
     VENUES
     ========================================================== */

  const [venues, setVenues] =
    useState([]);

  const [selectedVenueId, setSelectedVenueId] =
    useState("");

  /* ==========================================================
     SEAT CATEGORIES
     ========================================================== */

  const [categories, setCategories] =
    useState([
      {
        name: "Premium",
        description: "Premium seating",
        rows: "A,B",
        seatsPerRow: 6,
        defaultPrice: 450,
      },
      {
        name: "Standard",
        description: "Standard seating",
        rows: "C,D,E",
        seatsPerRow: 6,
        defaultPrice: 250,
      },
    ]);

  /* ==========================================================
     UI
     ========================================================== */

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [activeTab, setActiveTab] =
    useState("venues");

  /* ==========================================================
     LOAD VENUES
     ========================================================== */

  useEffect(() => {
    applyAuth();
    loadVenues();
  }, []);

  async function loadVenues() {
    try {
      setLoading(true);
      setError("");

      applyAuth();

      const { data } =
        await api.get("/venues");

      setVenues(
        data?.venues || []
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load venues"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     CREATE VENUE
     ========================================================== */

  async function handleCreateVenue(
    event
  ) {
    event.preventDefault();

    if (!venueName.trim()) {
      setError(
        "Venue name is required."
      );
      return;
    }

    if (!venueLocation.trim()) {
      setError(
        "Venue location is required."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      applyAuth();

      const { data } =
        await api.post(
          "/venues",
          {
            name:
              venueName.trim(),

            location:
              venueLocation.trim(),

            description:
              venueDescription.trim(),
          }
        );

      setSuccess(
        data?.message ||
          "Venue created successfully."
      );

      setVenueName("");
      setVenueLocation("");
      setVenueDescription("");

      await loadVenues();

      if (data?.venue?._id) {
        setSelectedVenueId(
          data.venue._id
        );
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to create venue"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     UPDATE CATEGORY
     ========================================================== */

  function updateCategory(
    index,
    field,
    value
  ) {
    setCategories(
      (current) =>
        current.map(
          (category, i) =>
            i === index
              ? {
                  ...category,
                  [field]:
                    field ===
                      "seatsPerRow" ||
                    field ===
                      "defaultPrice"
                      ? Number(value)
                      : value,
                }
              : category
        )
    );
  }

  /* ==========================================================
     ADD CATEGORY
     ========================================================== */

  function addCategory() {
    setCategories(
      (current) => [
        ...current,
        {
          name: "",
          description: "",
          rows: "",
          seatsPerRow: 6,
          defaultPrice: 0,
        },
      ]
    );
  }

  /* ==========================================================
     REMOVE CATEGORY
     ========================================================== */

  function removeCategory(
    index
  ) {
    setCategories(
      (current) =>
        current.filter(
          (_, i) =>
            i !== index
        )
    );
  }

  /* ==========================================================
     GENERATE SEAT LAYOUT
     ========================================================== */

  async function handleGenerateLayout(
    event
  ) {
    event.preventDefault();

    if (!selectedVenueId) {
      setError(
        "Select a venue first."
      );
      return;
    }

    if (
      categories.length ===
      0
    ) {
      setError(
        "Add at least one seat category."
      );
      return;
    }

    const payloadCategories =
      categories.map(
        (category) => ({
          name:
            category.name.trim(),

          description:
            category.description.trim(),

          rows:
            category.rows
              .split(",")
              .map(
                (row) =>
                  row.trim()
              )
              .filter(Boolean),

          seatsPerRow:
            Number(
              category.seatsPerRow
            ),

          defaultPrice:
            Number(
              category.defaultPrice
            ),
        })
      );

    const invalid =
      payloadCategories.some(
        (category) =>
          !category.name ||
          category.rows.length ===
            0 ||
          category.seatsPerRow <
            1 ||
          category.defaultPrice <
            0
      );

    if (invalid) {
      setError(
        "Check every category's name, rows, seats per row and price."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      applyAuth();

      const { data } =
        await api.post(
          "/seats/layout",
          {
            venueId:
              selectedVenueId,

            categories:
              payloadCategories,
          }
        );

      setSuccess(
        data?.message ||
          "Seat layout generated successfully."
      );

      await loadVenues();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to generate seat layout"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="organiser-shell">

      {/* NAVBAR */}

      <header className="organiser-navbar">

        <div className="brand">

          <div className="brand-mark">
            ◈
          </div>

          <div>
            <div className="brand-name">
              TICKETOVA
            </div>

            <div className="brand-tagline">
              admin studio
            </div>
          </div>

        </div>

        <div className="organiser-nav-actions">

          <span className="role-pill">
            {user?.role ||
              "ADMIN"}
          </span>

          <button
            className="icon-button"
            onClick={() =>
              setDarkMode(
                (value) =>
                  !value
              )
            }
          >
            {darkMode
              ? "☀"
              : "☾"}
          </button>

          <button
            className="profile-button"
            onClick={onLogout}
          >
            <span className="profile-avatar">
              {(
                user?.name ||
                "A"
              )[0].toUpperCase()}
            </span>

            <span className="profile-text">
              {user?.name ||
                "Admin"}
            </span>
          </button>

        </div>

      </header>

      <main className="organiser-main">

        {/* HERO */}

        <section className="organiser-hero">

          <div>

            <div className="eyebrow">
              <span className="live-dot" />
              ADMIN CONTROL CENTER
            </div>

            <h1>
              Shape the
              <br />
              <span>
                venue experience.
              </span>
            </h1>

            <p>
              Create venues and build the
              seat layouts that power every
              show in the system.
            </p>

          </div>

          <div className="organiser-hero-card">

            <span>
              ACTIVE VENUES
            </span>

            <strong>
              {venues.length}
            </strong>

            <small>
              available in the system
            </small>

          </div>

        </section>

        {/* ALERTS */}

        {error && (
          <div className="alert error organiser-alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert success organiser-alert">
            {success}
          </div>
        )}

        {/* TABS */}

        <div className="organiser-tabs">

          <button
            className={
              activeTab === "venues"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveTab(
                "venues"
              )
            }
          >
            Venues
          </button>

          <button
            className={
              activeTab === "layout"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveTab(
                "layout"
              )
            }
          >
            Seat Layout
          </button>

        </div>

        {/* ====================================================
            VENUE MANAGEMENT
            ==================================================== */}

        {activeTab === "venues" && (
          <section className="organiser-form-section">

            <div className="organiser-section-heading">

              <div>

                <div className="section-kicker">
                  ADMIN · VENUES
                </div>

                <h2>
                  Create a venue
                </h2>

                <p>
                  Add the physical location where
                  your shows will take place.
                </p>

              </div>

            </div>

            <form
              className="organiser-form-card"
              onSubmit={
                handleCreateVenue
              }
            >

              <div className="form-grid">

                <label>
                  Venue name

                  <input
                    value={venueName}
                    onChange={(event) =>
                      setVenueName(
                        event.target
                          .value
                      )
                    }
                    placeholder="VIT Grand Cinema Hall"
                    required
                  />
                </label>

                <label>
                  Location

                  <input
                    value={
                      venueLocation
                    }
                    onChange={(event) =>
                      setVenueLocation(
                        event.target
                          .value
                      )
                    }
                    placeholder="Vellore, Tamil Nadu"
                    required
                  />
                </label>

              </div>

              <label>
                Description

                <textarea
                  value={
                    venueDescription
                  }
                  onChange={(event) =>
                    setVenueDescription(
                      event.target
                        .value
                    )
                  }
                  rows={4}
                  placeholder="Describe the venue..."
                />
              </label>

              <div className="form-submit-row">

                <span>
                  Only administrators can
                  create venues.
                </span>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Creating..."
                    : "Create Venue →"}
                </button>

              </div>

            </form>

            {/* EXISTING VENUES */}

            <div
              className="organiser-section-heading"
              style={{
                marginTop:
                  "32px",
              }}
            >

              <div>
                <div className="section-kicker">
                  VENUE INVENTORY
                </div>

                <h2>
                  Existing venues
                </h2>
              </div>

            </div>

            <div className="organiser-event-grid">

              {venues.map(
                (venue) => (
                  <article
                    className="organiser-event-card"
                    key={venue._id}
                  >

                    <div className="event-card-top">

                      <span className="event-type-pill">
                        VENUE
                      </span>

                      <span className="live-badge">
                        ACTIVE
                      </span>

                    </div>

                    <h3>
                      {venue.name}
                    </h3>

                    <p>
                      {venue.location}
                    </p>

                    {venue.description && (
                      <p>
                        {
                          venue.description
                        }
                      </p>
                    )}

                  </article>
                )
              )}

            </div>

          </section>
        )}

        {/* ====================================================
            SEAT LAYOUT
            ==================================================== */}

        {activeTab === "layout" && (
          <section className="organiser-form-section">

            <div className="organiser-section-heading">

              <div>

                <div className="section-kicker">
                  ADMIN · SEATING
                </div>

                <h2>
                  Build seat layout
                </h2>

                <p>
                  Create categories and generate
                  physical seats for a venue.
                </p>

              </div>

            </div>

            <form
              className="organiser-form-card"
              onSubmit={
                handleGenerateLayout
              }
            >

              <label>
                Venue

                <select
                  value={
                    selectedVenueId
                  }
                  onChange={(event) =>
                    setSelectedVenueId(
                      event.target.value
                    )
                  }
                  required
                >

                  <option value="">
                    Select venue
                  </option>

                  {venues.map(
                    (venue) => (
                      <option
                        key={
                          venue._id
                        }
                        value={
                          venue._id
                        }
                      >
                        {venue.name}
                      </option>
                    )
                  )}

                </select>

              </label>

              <div className="pricing-heading">
                <div>

                  <div className="section-kicker">
                    SEAT CATEGORIES
                  </div>

                  <h3>
                    Layout definition
                  </h3>

                </div>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={
                    addCategory
                  }
                >
                  + Add category
                </button>

              </div>

              <div className="analytics-event-list">

                {categories.map(
                  (
                    category,
                    index
                  ) => (

                    <div
                      className="analytics-card"
                      key={index}
                    >

                      <div className="form-grid">

                        <label>
                          Category name

                          <input
                            value={
                              category.name
                            }
                            onChange={(
                              event
                            ) =>
                              updateCategory(
                                index,
                                "name",
                                event
                                  .target
                                  .value
                              )
                            }
                          />
                        </label>

                        <label>
                          Description

                          <input
                            value={
                              category.description
                            }
                            onChange={(
                              event
                            ) =>
                              updateCategory(
                                index,
                                "description",
                                event
                                  .target
                                  .value
                              )
                            }
                          />
                        </label>

                      </div>

                      <div className="form-grid">

                        <label>
                          Rows

                          <input
                            value={
                              category.rows
                            }
                            onChange={(
                              event
                            ) =>
                              updateCategory(
                                index,
                                "rows",
                                event
                                  .target
                                  .value
                              )
                            }
                            placeholder="A,B,C"
                          />
                        </label>

                        <label>
                          Seats per row

                          <input
                            type="number"
                            min="1"
                            value={
                              category.seatsPerRow
                            }
                            onChange={(
                              event
                            ) =>
                              updateCategory(
                                index,
                                "seatsPerRow",
                                event
                                  .target
                                  .value
                              )
                            }
                          />
                        </label>

                      </div>

                      <div className="form-submit-row">

                        <label
                          style={{
                            flex: 1,
                          }}
                        >
                          Default price

                          <input
                            type="number"
                            min="0"
                            value={
                              category.defaultPrice
                            }
                            onChange={(
                              event
                            ) =>
                              updateCategory(
                                index,
                                "defaultPrice",
                                event
                                  .target
                                  .value
                              )
                            }
                          />
                        </label>

                        <button
                          type="button"
                          className="danger-button"
                          onClick={() =>
                            removeCategory(
                              index
                            )
                          }
                        >
                          Remove
                        </button>

                      </div>

                    </div>
                  )
                )}

              </div>

              <div className="form-submit-row">

                <span>
                  Example: rows A,B with 6 seats
                  creates A1–A6 and B1–B6.
                </span>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={
                    loading ||
                    !selectedVenueId
                  }
                >
                  {loading
                    ? "Generating..."
                    : "Generate Layout →"}
                </button>

              </div>

            </form>

          </section>
        )}

      </main>

    </div>
  );
}