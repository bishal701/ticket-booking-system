// import {
//   useEffect,
//   useMemo,
//   useState,
// } from "react";

// import {
//   getEvents,
//   getShows,
//   getVenues,
//   getSeatCategories,
//   createEvent,
//   createShow,
//   getEventSummary,
// } from "./services/api";

// function formatDate(date) {
//   if (!date) return "—";

//   return new Date(date).toLocaleString(
//     "en-IN",
//     {
//       dateStyle: "medium",
//       timeStyle: "short",
//     }
//   );
// }

// export default function OrganiserDashboard({
//   user,
//   onLogout,
//   darkMode,
//   setDarkMode,
// }) {
//   const [events, setEvents] =
//     useState([]);

//   const [venues, setVenues] =
//     useState([]);

//   const [shows, setShows] =
//     useState([]);

//   const [categories, setCategories] =
//     useState([]);

//   /* ==========================================================
//      EVENT FORM
//      ========================================================== */

//   const [eventTitle, setEventTitle] =
//     useState("");

//   const [eventDescription, setEventDescription] =
//     useState("");

//   const [eventType, setEventType] =
//     useState("MOVIE");

//   /* ==========================================================
//      SHOW FORM
//      ========================================================== */

//   const [selectedEventId, setSelectedEventId] =
//     useState("");

//   const [selectedVenueId, setSelectedVenueId] =
//     useState("");

//   const [startAt, setStartAt] =
//     useState("");

//   const [endAt, setEndAt] =
//     useState("");

//   const [categoryPrices, setCategoryPrices] =
//     useState({});

//   /* ==========================================================
//      UI
//      ========================================================== */

//   const [loading, setLoading] =
//     useState(false);

//   const [loadingCategories, setLoadingCategories] =
//     useState(false);

//   const [error, setError] =
//     useState("");

//   const [success, setSuccess] =
//     useState("");

//   const [activeTab, setActiveTab] =
//     useState("overview");
//   const [analytics, setAnalytics] =
//   useState({});

//   /* ==========================================================
//      INITIAL LOAD
//      ========================================================== */

//   useEffect(() => {
//     loadDashboard();
//   }, []);

//   async function loadDashboard() {
//     try {
//       setLoading(true);
//       setError("");

//       const [
//         eventsResponse,
//         venuesResponse,
//         showsResponse,
//       ] = await Promise.all([
//         getEvents(),
//         getVenues(),
//         getShows(),
//       ]);

//       setEvents(
//         eventsResponse?.events || []
//       );

//       setVenues(
//         venuesResponse?.venues || []
//       );

//       setShows(
//         showsResponse?.shows || []
//       );
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to load organiser dashboard"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      VENUE CHANGE
//      ========================================================== */

//   async function handleVenueChange(
//     venueId
//   ) {
//     setSelectedVenueId(
//       venueId
//     );

//     setCategories([]);
//     setCategoryPrices({});

//     if (!venueId) {
//       return;
//     }

//     try {
//       setLoadingCategories(true);
//       setError("");

//       const result =
//         await getSeatCategories(
//           venueId
//         );

//       const loadedCategories =
//         result?.categories || [];

//       setCategories(
//         loadedCategories
//       );

//       const initialPrices = {};

//       loadedCategories.forEach(
//         (category) => {
//           initialPrices[
//             category._id
//           ] =
//             category.defaultPrice ??
//             "";
//         }
//       );

//       setCategoryPrices(
//         initialPrices
//       );
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to load seat categories"
//       );
//     } finally {
//       setLoadingCategories(false);
//     }
//   }

//   /* ==========================================================
//      CREATE EVENT
//      ========================================================== */

//   async function handleCreateEvent(
//     event
//   ) {
//     event.preventDefault();

//     if (!eventTitle.trim()) {
//       setError(
//         "Event title is required."
//       );
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");

//       const result =
//         await createEvent(
//           eventTitle.trim(),
//           eventDescription.trim(),
//           eventType
//         );

//       const newEvent =
//         result?.event;

//       setSuccess(
//         "Event created successfully."
//       );

//       setEventTitle("");
//       setEventDescription("");
//       setEventType("MOVIE");

//       await loadDashboard();

//       if (newEvent?._id) {
//         setSelectedEventId(
//           newEvent._id
//         );
//       }
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to create event"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      CREATE SHOW
//      ========================================================== */

//   async function handleCreateShow(
//     event
//   ) {
//     event.preventDefault();

//     if (!selectedEventId) {
//       setError(
//         "Select an event."
//       );
//       return;
//     }

//     if (!selectedVenueId) {
//       setError(
//         "Select a venue."
//       );
//       return;
//     }

//     if (!startAt || !endAt) {
//       setError(
//         "Start and end time are required."
//       );
//       return;
//     }

//     if (
//       new Date(startAt) >=
//       new Date(endAt)
//     ) {
//       setError(
//         "End time must be later than start time."
//       );
//       return;
//     }

//     if (categories.length === 0) {
//       setError(
//         "Selected venue has no seat categories."
//       );
//       return;
//     }

//     const formattedCategoryPrices =
//       categories.map(
//         (category) => ({
//           categoryId:
//             category._id,
//           price: Number(
//             categoryPrices[
//               category._id
//             ]
//           ),
//         })
//       );

//     const invalidPrice =
//       formattedCategoryPrices.some(
//         (item) =>
//           !Number.isFinite(
//             item.price
//           ) ||
//           item.price < 0
//       );

//     if (invalidPrice) {
//       setError(
//         "Every category needs a valid price."
//       );
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");

//       const result =
//         await createShow(
//           selectedEventId,
//           selectedVenueId,
//           new Date(
//             startAt
//           ).toISOString(),
//           new Date(
//             endAt
//           ).toISOString(),
//           formattedCategoryPrices
//         );

//       setSuccess(
//         result?.message ||
//           "Show created successfully."
//       );

//       setStartAt("");
//       setEndAt("");

//       await loadDashboard();
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to create show"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      DASHBOARD STATS
//      ========================================================== */

//   const totalEvents =
//     events.length;

//   const totalShows =
//     shows.length;

//   const activeShows =
//     shows.filter(
//       (show) =>
//         show.isActive
//     ).length;

//   const organiserEvents =
//     useMemo(() => {
//       if (
//         user?.role !==
//         "ORGANISER"
//       ) {
//         return events;
//       }

//       return events.filter(
//         (event) =>
//           event?.organiserId?._id ===
//             user?.id ||
//           event?.organiserId ===
//             user?.id
//       );
//     }, [
//       events,
//       user,
//     ]);

//   /* ==========================================================
//      RENDER
//      ========================================================== */

//   return (
//     <div className="organiser-shell">

//       {/* ======================================================
//           TOP NAV
//           ====================================================== */}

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
//               organiser studio
//             </div>
//           </div>

//         </div>

//         <div className="organiser-nav-actions">

//           <span className="role-pill">
//             {user?.role ||
//               "ORGANISER"}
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
//             onClick={
//               onLogout
//             }
//           >
//             <span className="profile-avatar">
//               {(
//                 user?.name ||
//                 "O"
//               )[0].toUpperCase()}
//             </span>

//             <span className="profile-text">
//               {user?.name ||
//                 "Organiser"}
//             </span>
//           </button>

//         </div>
//       </header>

//       {/* ======================================================
//           MAIN
//           ====================================================== */}

//       <main className="organiser-main">

//         {/* HERO */}

//         <section className="organiser-hero">

//           <div>

//             <div className="eyebrow">
//               <span className="live-dot" />
//               ORGANISER CONTROL CENTER
//             </div>

//             <h1>
//               Build the
//               <br />
//               <span>next big night.</span>
//             </h1>

//             <p>
//               Create events, schedule shows,
//               manage pricing and keep your
//               cinema inventory organised.
//             </p>

//           </div>

//           <div className="organiser-hero-card">

//             <span>
//               ACTIVE SHOWS
//             </span>

//             <strong>
//               {activeShows}
//             </strong>

//             <small>
//               currently published
//             </small>

//           </div>

//         </section>

//         {/* MESSAGES */}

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

//         {/* ====================================================
//             STATS
//             ==================================================== */}

//         <section className="organiser-stats">

//           <div className="organiser-stat-card">
//             <span>
//               EVENTS
//             </span>

//             <strong>
//               {totalEvents}
//             </strong>

//             <small>
//               listed in system
//             </small>
//           </div>

//           <div className="organiser-stat-card">
//             <span>
//               SHOWS
//             </span>

//             <strong>
//               {totalShows}
//             </strong>

//             <small>
//               scheduled sessions
//             </small>
//           </div>

//           <div className="organiser-stat-card">
//             <span>
//               VENUES
//             </span>

//             <strong>
//               {venues.length}
//             </strong>

//             <small>
//               available venues
//             </small>
//           </div>

//         </section>

//         {/* ====================================================
//             TABS
//             ==================================================== */}

//         <div className="organiser-tabs">

//           <button
//             className={
//               activeTab ===
//               "overview"
//                 ? "active"
//                 : ""
//             }
//             onClick={() =>
//               setActiveTab(
//                 "overview"
//               )
//             }
//           >
//             Overview
//           </button>

//           <button
//             className={
//               activeTab ===
//               "event"
//                 ? "active"
//                 : ""
//             }
//             onClick={() =>
//               setActiveTab(
//                 "event"
//               )
//             }
//           >
//             Create Event
//           </button>

//           <button
//             className={
//               activeTab ===
//               "show"
//                 ? "active"
//                 : ""
//             }
//             onClick={() =>
//               setActiveTab(
//                 "show"
//               )
//             }
//           >
//             Create Show
//           </button>

//         </div>

//         {/* ====================================================
//             OVERVIEW
//             ==================================================== */}

//         {activeTab ===
//           "overview" && (
//           <section>

//             <div className="organiser-section-heading">

//               <div>
//                 <div className="section-kicker">
//                   YOUR CONTENT
//                 </div>

//                 <h2>
//                   Events & shows
//                 </h2>
//               </div>

//               <button
//                 className="primary-button"
//                 onClick={() =>
//                   setActiveTab(
//                     "event"
//                   )
//                 }
//               >
//                 New Event →
//               </button>

//             </div>

//             <div className="organiser-event-grid">

//               {organiserEvents.map(
//                 (event) => {

//                   const eventShows =
//                     shows.filter(
//                       (show) =>
//                         show?.eventId?._id ===
//                         event._id ||
//                         show?.eventId ===
//                         event._id
//                     );

//                   return (
//                     <article
//                       className="organiser-event-card"
//                       key={
//                         event._id
//                       }
//                     >

//                       <div className="event-card-top">

//                         <span className="event-type-pill">
//                           {event.type}
//                         </span>

//                         <span className="live-badge">
//                           {event.isActive
//                             ? "ACTIVE"
//                             : "INACTIVE"}
//                         </span>

//                       </div>

//                       <h3>
//                         {event.title}
//                       </h3>

//                       <p>
//                         {event.description ||
//                           "No description provided."}
//                       </p>

//                       <div className="event-card-meta">
//                         <span>
//                           {eventShows.length}
//                         </span>

//                         <small>
//                           show
//                           {eventShows.length !==
//                           1
//                             ? "s"
//                             : ""}
//                         </small>
//                       </div>

//                       {eventShows.length >
//                         0 && (
//                         <div className="event-show-list">

//                           {eventShows
//                             .slice(
//                               0,
//                               3
//                             )
//                             .map(
//                               (
//                                 show
//                               ) => (
//                                 <div
//                                   key={
//                                     show._id
//                                   }
//                                   className="event-show-row"
//                                 >
//                                   <div>
//                                     <strong>
//                                       {show?.venueId?.name ||
//                                         "Venue"}
//                                     </strong>

//                                     <span>
//                                       {formatDate(
//                                         show.startAt
//                                       )}
//                                     </span>
//                                   </div>

//                                   <span className="show-status">
//                                     LIVE
//                                   </span>
//                                 </div>
//                               )
//                             )}

//                         </div>
//                       )}

//                     </article>
//                   );
//                 }
//               )}

//               {organiserEvents.length ===
//                 0 && (
//                 <div className="empty-state">
//                   No events created yet.
//                 </div>
//               )}

//             </div>

//           </section>
//         )}

//         {/* ====================================================
//             CREATE EVENT
//             ==================================================== */}

//         {activeTab ===
//           "event" && (
//           <section className="organiser-form-section">

//             <div className="organiser-section-heading">

//               <div>
//                 <div className="section-kicker">
//                   STEP 01
//                 </div>

//                 <h2>
//                   Create an event
//                 </h2>

//                 <p>
//                   Add the movie or concert
//                   that customers will book.
//                 </p>
//               </div>

//             </div>

//             <form
//               className="organiser-form-card"
//               onSubmit={
//                 handleCreateEvent
//               }
//             >

//               <div className="form-grid">

//                 <label>
//                   Event title

//                   <input
//                     value={
//                       eventTitle
//                     }
//                     onChange={(event) =>
//                       setEventTitle(
//                         event.target
//                           .value
//                       )
//                     }
//                     placeholder="e.g. Avengers: Doomsday"
//                     required
//                   />
//                 </label>

//                 <label>
//                   Event type

//                   <select
//                     value={
//                       eventType
//                     }
//                     onChange={(event) =>
//                       setEventType(
//                         event.target
//                           .value
//                       )
//                     }
//                   >
//                     <option value="MOVIE">
//                       Movie
//                     </option>

//                     <option value="CONCERT">
//                       Concert
//                     </option>

//                     <option value="EVENT">
//                       Event
//                     </option>
//                   </select>
//                 </label>

//               </div>

//               <label>
//                 Description

//                 <textarea
//                   value={
//                     eventDescription
//                   }
//                   onChange={(event) =>
//                     setEventDescription(
//                       event.target
//                         .value
//                     )
//                   }
//                   placeholder="Tell customers what makes this event special..."
//                   rows={5}
//                 />
//               </label>

//               <div className="form-submit-row">

//                 <span>
//                   Event creator:
//                   {" "}
//                   <strong>
//                     {user?.name ||
//                       "Organiser"}
//                   </strong>
//                 </span>

//                 <button
//                   className="primary-button"
//                   disabled={
//                     loading
//                   }
//                   type="submit"
//                 >
//                   {loading
//                     ? "Creating..."
//                     : "Create Event →"}
//                 </button>

//               </div>

//             </form>

//           </section>
//         )}

//         {/* ====================================================
//             CREATE SHOW
//             ==================================================== */}

//         {activeTab ===
//           "show" && (
//           <section className="organiser-form-section">

//             <div className="organiser-section-heading">

//               <div>
//                 <div className="section-kicker">
//                   STEP 02
//                 </div>

//                 <h2>
//                   Schedule a show
//                 </h2>

//                 <p>
//                   Choose an event, venue,
//                   time and category pricing.
//                 </p>
//               </div>

//             </div>

//             <form
//               className="organiser-form-card"
//               onSubmit={
//                 handleCreateShow
//               }
//             >

//               <div className="form-grid">

//                 {/* EVENT */}

//                 <label>
//                   Event

//                   <select
//                     value={
//                       selectedEventId
//                     }
//                     onChange={(
//                       event
//                     ) =>
//                       setSelectedEventId(
//                         event.target
//                           .value
//                       )
//                     }
//                     required
//                   >

//                     <option value="">
//                       Select event
//                     </option>

//                     {events.map(
//                       (event) => (
//                         <option
//                           key={
//                             event._id
//                           }
//                           value={
//                             event._id
//                           }
//                         >
//                           {event.title}
//                         </option>
//                       )
//                     )}

//                   </select>
//                 </label>

//                 {/* VENUE */}

//                 <label>
//                   Venue

//                   <select
//                     value={
//                       selectedVenueId
//                     }
//                     onChange={(
//                       event
//                     ) =>
//                       handleVenueChange(
//                         event.target
//                           .value
//                       )
//                     }
//                     required
//                   >

//                     <option value="">
//                       Select venue
//                     </option>

//                     {venues.map(
//                       (venue) => (
//                         <option
//                           key={
//                             venue._id
//                           }
//                           value={
//                             venue._id
//                           }
//                         >
//                           {venue.name}
//                         </option>
//                       )
//                     )}

//                   </select>
//                 </label>

//               </div>

//               {/* DATE / TIME */}

//               <div className="form-grid">

//                 <label>
//                   Start date & time

//                   <input
//                     type="datetime-local"
//                     value={
//                       startAt
//                     }
//                     onChange={(event) =>
//                       setStartAt(
//                         event.target
//                           .value
//                       )
//                     }
//                     required
//                   />
//                 </label>

//                 <label>
//                   End date & time

//                   <input
//                     type="datetime-local"
//                     value={
//                       endAt
//                     }
//                     onChange={(event) =>
//                       setEndAt(
//                         event.target
//                           .value
//                       )
//                     }
//                     required
//                   />
//                 </label>

//               </div>

//               {/* CATEGORIES */}

//               <div className="pricing-section">

//                 <div className="pricing-heading">

//                   <div>
//                     <div className="section-kicker">
//                       CATEGORY PRICING
//                     </div>

//                     <h3>
//                       Ticket prices
//                     </h3>
//                   </div>

//                   {loadingCategories && (
//                     <span>
//                       Loading categories...
//                     </span>
//                   )}

//                 </div>

//                 {categories.length ===
//                   0 &&
//                   !loadingCategories && (
//                     <div className="empty-state compact">
//                       Choose a venue to load
//                       its seat categories.
//                     </div>
//                   )}

//                 <div className="pricing-grid">

//                   {categories.map(
//                     (category) => (

//                       <label
//                         className="price-card"
//                         key={
//                           category._id
//                         }
//                       >

//                         <span>
//                           {
//                             category.name
//                           }
//                         </span>

//                         <small>
//                           Default ₹
//                           {
//                             category.defaultPrice ??
//                             0
//                           }
//                         </small>

//                         <div className="price-input">

//                           <span>
//                             ₹
//                           </span>

//                           <input
//                             type="number"
//                             min="0"
//                             step="1"
//                             value={
//                               categoryPrices[
//                                 category
//                                   ._id
//                               ] ??
//                               ""
//                             }
//                             onChange={(
//                               event
//                             ) =>
//                               setCategoryPrices(
//                                 (current) => ({
//                                   ...current,
//                                   [category._id]:
//                                     event
//                                       .target
//                                       .value,
//                                 })
//                               )
//                             }
//                             required
//                           />

//                         </div>

//                       </label>

//                     )
//                   )}

//                 </div>

//               </div>

//               <div className="form-submit-row">

//                 <span>
//                   Show will use the venue's
//                   existing seat layout.
//                 </span>

//                 <button
//                   className="primary-button"
//                   disabled={
//                     loading ||
//                     loadingCategories
//                   }
//                   type="submit"
//                 >
//                   {loading
//                     ? "Creating..."
//                     : "Publish Show →"}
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
  useMemo,
  useState,
} from "react";

import {
  getEvents,
  getShows,
  getVenues,
  getSeatCategories,
  createEvent,
  createShow,
  getEventSummary,
  setAuthToken,
} from "./services/api";

/* ============================================================
   HELPERS
   ============================================================ */

function formatDate(date) {
  if (!date) {
    return "—";
  }

  return new Date(date).toLocaleString(
    "en-IN",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  );
}

/* ============================================================
   ORGANISER DASHBOARD
   ============================================================ */

export default function OrganiserDashboard({
  user,
  onLogout,
  darkMode,
  setDarkMode,
}) {
      useEffect(() => {
    const token =
      localStorage.getItem("tb_token");

    if (token) {
      setAuthToken(token);
    }
  }, []);
  /* ==========================================================
     DATA
     ========================================================== */

  const [events, setEvents] = useState([]);
  const [venues, setVenues] = useState([]);
  const [shows, setShows] = useState([]);
  const [categories, setCategories] = useState([]);

  /* ==========================================================
     EVENT FORM
     ========================================================== */

  const [eventTitle, setEventTitle] =
    useState("");

  const [eventDescription, setEventDescription] =
    useState("");

  const [eventType, setEventType] =
    useState("MOVIE");

  /* ==========================================================
     SHOW FORM
     ========================================================== */

  const [selectedEventId, setSelectedEventId] =
    useState("");

  const [selectedVenueId, setSelectedVenueId] =
    useState("");

  const [startAt, setStartAt] =
    useState("");

  const [endAt, setEndAt] =
    useState("");

  const [categoryPrices, setCategoryPrices] =
    useState({});

  /* ==========================================================
     ANALYTICS
     ========================================================== */

  const [analytics, setAnalytics] =
    useState({});

  /* ==========================================================
     UI STATE
     ========================================================== */

  const [loading, setLoading] =
    useState(false);

  const [loadingCategories, setLoadingCategories] =
    useState(false);

  const [analyticsLoading, setAnalyticsLoading] =
    useState({});

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const [activeTab, setActiveTab] =
    useState("overview");

  /* ==========================================================
     INITIAL LOAD
     ========================================================== */

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [
        eventsResponse,
        venuesResponse,
        showsResponse,
      ] = await Promise.all([
        getEvents(),
        getVenues(),
        getShows(),
      ]);

      setEvents(
        eventsResponse?.events || []
      );

      setVenues(
        venuesResponse?.venues || []
      );

      setShows(
        showsResponse?.shows || []
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load organiser dashboard"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     LOAD ANALYTICS
     ========================================================== */

  async function loadAnalytics(eventId) {
    if (!eventId) {
      return;
    }

    try {
      setError("");
      const token =
      localStorage.getItem("tb_token");

    if (token) {
      setAuthToken(token);
    }

      setAnalyticsLoading(
        (current) => ({
          ...current,
          [eventId]: true,
        })
      );

      const result =
        await getEventSummary(
          eventId
        );

      setAnalytics(
        (current) => ({
          ...current,
          [eventId]: result,
        })
      );
    } catch (err) {
        console.error(
      "Analytics error:",
      err
    ); 
      setError(
        err?.response?.data?.message ||
          "Unable to load event analytics"
      );
    } finally {
      setAnalyticsLoading(
        (current) => ({
          ...current,
          [eventId]: false,
        })
      );
    }
  }

  /* ==========================================================
     LOAD SEAT CATEGORIES WHEN VENUE CHANGES
     ========================================================== */

  async function handleVenueChange(
    venueId
  ) {
    setSelectedVenueId(
      venueId
    );

    setCategories([]);
    setCategoryPrices({});

    if (!venueId) {
      return;
    }

    try {
      setLoadingCategories(true);
      setError("");

      const result =
        await getSeatCategories(
          venueId
        );

      const loadedCategories =
        result?.categories || [];

      setCategories(
        loadedCategories
      );

      const initialPrices = {};

      loadedCategories.forEach(
        (category) => {
          initialPrices[
            category._id
          ] =
            category.defaultPrice ??
            "";
        }
      );

      setCategoryPrices(
        initialPrices
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load seat categories"
      );
    } finally {
      setLoadingCategories(false);
    }
  }

  /* ==========================================================
     CREATE EVENT
     ========================================================== */

  async function handleCreateEvent(
    event
  ) {
    event.preventDefault();

    if (!eventTitle.trim()) {
      setError(
        "Event title is required."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const result =
        await createEvent(
          eventTitle.trim(),
          eventDescription.trim(),
          eventType
        );

      const newEvent =
        result?.event;

      setSuccess(
        "Event created successfully."
      );

      setEventTitle("");
      setEventDescription("");
      setEventType("MOVIE");

      await loadDashboard();

      if (newEvent?._id) {
        setSelectedEventId(
          newEvent._id
        );
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to create event"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     CREATE SHOW
     ========================================================== */

  async function handleCreateShow(
    event
  ) {
    event.preventDefault();

    if (!selectedEventId) {
      setError(
        "Select an event."
      );
      return;
    }

    if (!selectedVenueId) {
      setError(
        "Select a venue."
      );
      return;
    }

    if (!startAt || !endAt) {
      setError(
        "Start and end time are required."
      );
      return;
    }

    if (
      new Date(startAt) >=
      new Date(endAt)
    ) {
      setError(
        "End time must be later than start time."
      );
      return;
    }

    if (categories.length === 0) {
      setError(
        "Selected venue has no seat categories."
      );
      return;
    }

    const formattedCategoryPrices =
      categories.map(
        (category) => ({
          categoryId:
            category._id,

          price: Number(
            categoryPrices[
              category._id
            ]
          ),
        })
      );

    const invalidPrice =
      formattedCategoryPrices.some(
        (item) =>
          !Number.isFinite(
            item.price
          ) ||
          item.price < 0
      );

    if (invalidPrice) {
      setError(
        "Every category needs a valid price."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const result =
        await createShow(
          selectedEventId,
          selectedVenueId,
          new Date(
            startAt
          ).toISOString(),
          new Date(
            endAt
          ).toISOString(),
          formattedCategoryPrices
        );

      setSuccess(
        result?.message ||
          "Show created successfully."
      );

      setStartAt("");
      setEndAt("");

      await loadDashboard();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to create show"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     STATS
     ========================================================== */

  const totalEvents =
    events.length;

  const totalShows =
    shows.length;

  const activeShows =
    shows.filter(
      (show) =>
        show?.isActive
    ).length;

  /* ==========================================================
     ORGANISER'S EVENTS
     ========================================================== */

  const organiserEvents =
    useMemo(() => {
      /*
       * ADMIN is allowed to manage all events.
       *
       * ORGANISER should ideally see only their
       * own events.
       */
      if (
        user?.role !==
        "ORGANISER"
      ) {
        return events;
      }

      return events.filter(
        (event) =>
          event?.organiserId?._id ===
            user?.id ||
          event?.organiserId ===
            user?.id
      );
    }, [
      events,
      user,
    ]);

  /* ==========================================================
     RENDER
     ========================================================== */

  return (
    <div className="organiser-shell">

      {/* ======================================================
          NAVBAR
          ====================================================== */}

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
              organiser studio
            </div>
          </div>

        </div>

        <div className="organiser-nav-actions">

          <span className="role-pill">
            {user?.role ||
              "ORGANISER"}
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
            onClick={
              onLogout
            }
          >
            <span className="profile-avatar">
              {(
                user?.name ||
                "O"
              )[0].toUpperCase()}
            </span>

            <span className="profile-text">
              {user?.name ||
                "Organiser"}
            </span>
          </button>

        </div>

      </header>

      {/* ======================================================
          MAIN
          ====================================================== */}

      <main className="organiser-main">

        {/* ====================================================
            HERO
            ==================================================== */}

        <section className="organiser-hero">

          <div>

            <div className="eyebrow">
              <span className="live-dot" />
              ORGANISER CONTROL CENTER
            </div>

            <h1>
              Build the
              <br />
              <span>
                next big night.
              </span>
            </h1>

            <p>
              Create events, schedule shows,
              manage pricing and keep your
              cinema inventory organised.
            </p>

          </div>

          <div className="organiser-hero-card">

            <span>
              ACTIVE SHOWS
            </span>

            <strong>
              {activeShows}
            </strong>

            <small>
              currently published
            </small>

          </div>

        </section>

        {/* ====================================================
            ALERTS
            ==================================================== */}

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

        {/* ====================================================
            STATS
            ==================================================== */}

        <section className="organiser-stats">

          <div className="organiser-stat-card">
            <span>
              EVENTS
            </span>

            <strong>
              {totalEvents}
            </strong>

            <small>
              listed in system
            </small>
          </div>

          <div className="organiser-stat-card">
            <span>
              SHOWS
            </span>

            <strong>
              {totalShows}
            </strong>

            <small>
              scheduled sessions
            </small>
          </div>

          <div className="organiser-stat-card">
            <span>
              VENUES
            </span>

            <strong>
              {venues.length}
            </strong>

            <small>
              available venues
            </small>
          </div>

        </section>

        {/* ====================================================
            TABS
            ==================================================== */}

        <div className="organiser-tabs">

          <button
            className={
              activeTab === "overview"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveTab(
                "overview"
              )
            }
          >
            Overview
          </button>

          <button
            className={
              activeTab === "event"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveTab(
                "event"
              )
            }
          >
            Create Event
          </button>

          <button
            className={
              activeTab === "show"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveTab(
                "show"
              )
            }
          >
            Create Show
          </button>

          <button
            className={
              activeTab === "analytics"
                ? "active"
                : ""
            }
            onClick={() =>
              setActiveTab(
                "analytics"
              )
            }
          >
            Analytics
          </button>

        </div>

        {/* ====================================================
            OVERVIEW
            ==================================================== */}

        {activeTab ===
          "overview" && (
          <section>

            <div className="organiser-section-heading">

              <div>
                <div className="section-kicker">
                  YOUR CONTENT
                </div>

                <h2>
                  Events & shows
                </h2>
              </div>

              <button
                className="primary-button"
                onClick={() =>
                  setActiveTab(
                    "event"
                  )
                }
              >
                New Event →
              </button>

            </div>

            <div className="organiser-event-grid">

              {organiserEvents.map(
                (event) => {

                  const eventShows =
                    shows.filter(
                      (show) =>
                        show?.eventId?._id ===
                          event._id ||
                        show?.eventId ===
                          event._id
                    );

                  return (
                    <article
                      className="organiser-event-card"
                      key={
                        event._id
                      }
                    >

                      <div className="event-card-top">

                        <span className="event-type-pill">
                          {event.type}
                        </span>

                        <span className="live-badge">
                          {event.isActive
                            ? "ACTIVE"
                            : "INACTIVE"}
                        </span>

                      </div>

                      <h3>
                        {event.title}
                      </h3>

                      <p>
                        {event.description ||
                          "No description provided."}
                      </p>

                      <div className="event-card-meta">

                        <span>
                          {eventShows.length}
                        </span>

                        <small>
                          show
                          {eventShows.length !==
                          1
                            ? "s"
                            : ""}
                        </small>

                      </div>

                      {eventShows.length >
                        0 && (
                        <div className="event-show-list">

                          {eventShows
                            .slice(
                              0,
                              3
                            )
                            .map(
                              (
                                show
                              ) => (
                                <div
                                  key={
                                    show._id
                                  }
                                  className="event-show-row"
                                >

                                  <div>

                                    <strong>
                                      {show?.venueId?.name ||
                                        "Venue"}
                                    </strong>

                                    <span>
                                      {formatDate(
                                        show.startAt
                                      )}
                                    </span>

                                  </div>

                                  <span className="show-status">
                                    LIVE
                                  </span>

                                </div>
                              )
                            )}

                        </div>
                      )}

                    </article>
                  );
                }
              )}

              {organiserEvents.length ===
                0 && (
                <div className="empty-state">
                  No events created yet.
                </div>
              )}

            </div>

          </section>
        )}

        {/* ====================================================
            CREATE EVENT
            ==================================================== */}

        {activeTab ===
          "event" && (
          <section className="organiser-form-section">

            <div className="organiser-section-heading">

              <div>

                <div className="section-kicker">
                  STEP 01
                </div>

                <h2>
                  Create an event
                </h2>

                <p>
                  Add the movie or concert
                  that customers will book.
                </p>

              </div>

            </div>

            <form
              className="organiser-form-card"
              onSubmit={
                handleCreateEvent
              }
            >

              <div className="form-grid">

                <label>
                  Event title

                  <input
                    value={
                      eventTitle
                    }
                    onChange={(event) =>
                      setEventTitle(
                        event.target.value
                      )
                    }
                    placeholder="e.g. Avengers: Doomsday"
                    required
                  />
                </label>

                <label>
                  Event type

                  <select
                    value={
                      eventType
                    }
                    onChange={(event) =>
                      setEventType(
                        event.target.value
                      )
                    }
                  >
                    <option value="MOVIE">
                      Movie
                    </option>

                    <option value="CONCERT">
                      Concert
                    </option>

                    <option value="EVENT">
                      Event
                    </option>

                  </select>

                </label>

              </div>

              <label>
                Description

                <textarea
                  value={
                    eventDescription
                  }
                  onChange={(event) =>
                    setEventDescription(
                      event.target.value
                    )
                  }
                  placeholder="Tell customers what makes this event special..."
                  rows={5}
                />
              </label>

              <div className="form-submit-row">

                <span>
                  Event creator:{" "}
                  <strong>
                    {user?.name ||
                      "Organiser"}
                  </strong>
                </span>

                <button
                  className="primary-button"
                  disabled={
                    loading
                  }
                  type="submit"
                >
                  {loading
                    ? "Creating..."
                    : "Create Event →"}
                </button>

              </div>

            </form>

          </section>
        )}

        {/* ====================================================
            CREATE SHOW
            ==================================================== */}

        {activeTab ===
          "show" && (
          <section className="organiser-form-section">

            <div className="organiser-section-heading">

              <div>

                <div className="section-kicker">
                  STEP 02
                </div>

                <h2>
                  Schedule a show
                </h2>

                <p>
                  Choose an event, venue,
                  time and category pricing.
                </p>

              </div>

            </div>

            <form
              className="organiser-form-card"
              onSubmit={
                handleCreateShow
              }
            >

              <div className="form-grid">

                <label>
                  Event

                  <select
                    value={
                      selectedEventId
                    }
                    onChange={(event) =>
                      setSelectedEventId(
                        event.target.value
                      )
                    }
                    required
                  >

                    <option value="">
                      Select event
                    </option>

                    {events.map(
                      (event) => (
                        <option
                          key={
                            event._id
                          }
                          value={
                            event._id
                          }
                        >
                          {event.title}
                        </option>
                      )
                    )}

                  </select>

                </label>

                <label>
                  Venue

                  <select
                    value={
                      selectedVenueId
                    }
                    onChange={(event) =>
                      handleVenueChange(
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

              </div>

              <div className="form-grid">

                <label>
                  Start date & time

                  <input
                    type="datetime-local"
                    value={
                      startAt
                    }
                    onChange={(event) =>
                      setStartAt(
                        event.target.value
                      )
                    }
                    required
                  />
                </label>

                <label>
                  End date & time

                  <input
                    type="datetime-local"
                    value={
                      endAt
                    }
                    onChange={(event) =>
                      setEndAt(
                        event.target.value
                      )
                    }
                    required
                  />
                </label>

              </div>

              <div className="pricing-section">

                <div className="pricing-heading">

                  <div>

                    <div className="section-kicker">
                      CATEGORY PRICING
                    </div>

                    <h3>
                      Ticket prices
                    </h3>

                  </div>

                  {loadingCategories && (
                    <span>
                      Loading categories...
                    </span>
                  )}

                </div>

                {categories.length ===
                  0 &&
                  !loadingCategories && (
                  <div className="empty-state compact">
                    Choose a venue to load
                    its seat categories.
                  </div>
                )}

                <div className="pricing-grid">

                  {categories.map(
                    (category) => (

                      <label
                        className="price-card"
                        key={
                          category._id
                        }
                      >

                        <span>
                          {
                            category.name
                          }
                        </span>

                        <small>
                          Default ₹
                          {
                            category.defaultPrice ??
                            0
                          }
                        </small>

                        <div className="price-input">

                          <span>
                            ₹
                          </span>

                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={
                              categoryPrices[
                                category._id
                              ] ??
                              ""
                            }
                            onChange={(event) =>
                              setCategoryPrices(
                                (current) => ({
                                  ...current,
                                  [category._id]:
                                    event.target.value,
                                })
                              )
                            }
                            required
                          />

                        </div>

                      </label>

                    )
                  )}

                </div>

              </div>

              <div className="form-submit-row">

                <span>
                  Show will use the venue's
                  existing seat layout.
                </span>

                <button
                  className="primary-button"
                  disabled={
                    loading ||
                    loadingCategories
                  }
                  type="submit"
                >
                  {loading
                    ? "Creating..."
                    : "Publish Show →"}
                </button>

              </div>

            </form>

          </section>
        )}

        {/* ====================================================
            ANALYTICS
            ==================================================== */}

        {activeTab ===
          "analytics" && (
          <section className="organiser-form-section">

            <div className="organiser-section-heading">

              <div>

                <div className="section-kicker">
                  BUSINESS INSIGHTS
                </div>

                <h2>
                  Event analytics
                </h2>

                <p>
                  Track bookings, tickets sold,
                  and revenue for every event.
                </p>

              </div>

            </div>

            <div className="analytics-event-list">

              {organiserEvents.map(
                (event) => {

                  const data =
                    analytics[
                      event._id
                    ];

                  const summary =
                    data?.summary;

                  const isLoading =
                    analyticsLoading[
                      event._id
                    ];

                  return (
                    <article
                      className="analytics-card"
                      key={
                        event._id
                      }
                    >

                      <div className="analytics-card-header">

                        <div>

                          <div className="event-type-pill">
                            {event.type}
                          </div>

                          <h3>
                            {event.title}
                          </h3>

                        </div>

                        <button
                          className="secondary-button"
                          disabled={
                            isLoading
                          }
                          onClick={() =>
                            loadAnalytics(
                              event._id
                            )
                          }
                        >
                          {isLoading
                            ? "Loading..."
                            : data
                            ? "Refresh"
                            : "View analytics"}
                        </button>

                      </div>

                      {!data ? (

                        <div className="analytics-empty">
                          Click "View analytics"
                          to load the latest performance.
                        </div>

                      ) : (

                        <>
                          <div className="analytics-metrics">

                            <div>
                              <span>
                                BOOKINGS
                              </span>

                              <strong>
                                {
                                  summary?.totalBookings ??
                                  0
                                }
                              </strong>
                            </div>

                            <div>
                              <span>
                                TICKETS SOLD
                              </span>

                              <strong>
                                {
                                  summary?.totalTicketsSold ??
                                  0
                                }
                              </strong>
                            </div>

                            <div>
                              <span>
                                REVENUE
                              </span>

                              <strong>
                                ₹
                                {
                                  summary?.totalRevenue ??
                                  0
                                }
                              </strong>
                            </div>

                            <div>
                              <span>
                                SHOWS
                              </span>

                              <strong>
                                {
                                  summary?.totalShows ??
                                  0
                                }
                              </strong>
                            </div>

                          </div>

                          <div className="analytics-show-list">

                            {data.shows?.map(
                              (show) => (

                                <div
                                  className="analytics-show-row"
                                  key={
                                    show.showId
                                  }
                                >

                                  <div>

                                    <strong>
                                      {
                                        show?.venue
                                          ?.name ||
                                        "Venue"
                                      }
                                    </strong>

                                    <span>
                                      {formatDate(
                                        show.startAt
                                      )}
                                    </span>

                                  </div>

                                  <div className="analytics-show-numbers">

                                    <span>
                                      {
                                        show.bookingCount ??
                                        0
                                      }{" "}
                                      bookings
                                    </span>

                                    <span>
                                      {
                                        show.ticketsSold ??
                                        0
                                      }{" "}
                                      tickets
                                    </span>

                                    <strong>
                                      ₹
                                      {
                                        show.revenue ??
                                        0
                                      }
                                    </strong>

                                  </div>

                                </div>
                              )
                            )}

                            {(!data.shows ||
                              data.shows.length ===
                                0) && (
                              <div className="analytics-empty">
                                No shows found for this event.
                              </div>
                            )}

                          </div>

                        </>

                      )}

                    </article>
                  );
                }
              )}

              {organiserEvents.length ===
                0 && (
                <div className="empty-state">
                  No events available.
                </div>
              )}

            </div>

          </section>
        )}

      </main>
    </div>
  );
}