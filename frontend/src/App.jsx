// import {
//   useEffect,
//   useMemo,
//   useState,
// } from "react";

// import "./App.css";
// import OrganiserDashboard from "./OrganiserDashboard";
// import AdminDashboard from "./AdminDashboard";

// import {
//   login,
//   register,
//   getShows,
//   getShowSeats,
//   holdSeats,
//   confirmBooking,
//   getMyBookings,
//   getTicket,
//   cancelBooking,
//   joinWaitlist,
//   getWaitlist,
//   setAuthToken,
// } from "./services/api";

// import {
//   joinShow,
//   leaveShow,
//   onSeatUpdate,
//   offSeatUpdate,
// } from "./services/socket";

// /* ============================================================
//    HELPERS
//    ============================================================ */

// function getShowTitle(show) {
//   const title =
//     show?.eventId?.title ||
//     show?.event?.title ||
//     show?.title ||
//     "Untitled Show";

//   // Frontend display rename
//   if (
//     title.toLowerCase() ===
//     "avengers: secret wars"
//   ) {
//     return "Avengers: Doomsday";
//   }

//   return title;
// }

// function getVenueName(show) {
//   return (
//     show?.venueId?.name ||
//     show?.venue?.name ||
//     "VIT Grand Cinema Hall"
//   );
// }

// function formatDate(date) {
//   if (!date) {
//     return "Date unavailable";
//   }

//   return new Date(date).toLocaleString(
//     "en-IN",
//     {
//       dateStyle: "medium",
//       timeStyle: "short",
//     }
//   );
// }

// /* ============================================================
//    APP
//    ============================================================ */

// function App() {
//   /* ==========================================================
//      THEME
//      ========================================================== */

//   const [darkMode, setDarkMode] = useState(
//     () =>
//       localStorage.getItem(
//         "ticket-theme"
//       ) !== "light"
//   );

//   /* ==========================================================
//      AUTH
//      ========================================================== */

//   const [token, setToken] = useState(
//     () =>
//       localStorage.getItem(
//         "tb_token"
//       )
//   );

//   const [user, setUser] = useState(() => {
//     const savedUser =
//       localStorage.getItem("tb_user");

//     if (!savedUser) {
//       return null;
//     }

//     try {
//       return JSON.parse(savedUser);
//     } catch {
//       return null;
//     }
//   });

//   const [email, setEmail] = useState(
//     "bishal@example.com"
//   );

//   const [password, setPassword] = useState(
//     "123456"
//   );

//   const [name, setName] = useState("");

//   const [isRegisterMode, setIsRegisterMode] =
//     useState(false);

//   /* ==========================================================
//      SHOWS
//      ========================================================== */

//   const [shows, setShows] = useState([]);

//   const [selectedShow, setSelectedShow] =
//     useState(null);

//   /* ==========================================================
//      SEARCH / FILTERS
//      ========================================================== */

//   const [searchTerm, setSearchTerm] =
//     useState("");

//   const [eventTypeFilter, setEventTypeFilter] =
//     useState("ALL");

//   const [dateFilter, setDateFilter] =
//     useState("ALL");

//   /* ==========================================================
//      SEATS
//      ========================================================== */

//   const [seats, setSeats] = useState([]);

//   const [selectedSeatIds, setSelectedSeatIds] =
//     useState([]);

//   const [holdToken, setHoldToken] =
//     useState(null);

//   /* ==========================================================
//      BOOKINGS
//      ========================================================== */

//   const [bookings, setBookings] = useState([]);

//   const [selectedTicket, setSelectedTicket] =
//     useState(null);

//   /* ==========================================================
//      WAITLIST
//      ========================================================== */

//   const [waitlistData, setWaitlistData] =
//     useState({});

//   const [waitlistLoading, setWaitlistLoading] =
//     useState(false);

//   /* ==========================================================
//      UI
//      ========================================================== */

//   const [loading, setLoading] = useState(false);

//   const [error, setError] = useState("");

//   const [success, setSuccess] = useState("");

//   /* ==========================================================
//      THEME EFFECT
//      ========================================================== */

//   useEffect(() => {
//     document.documentElement.setAttribute(
//       "data-theme",
//       darkMode ? "dark" : "light"
//     );

//     localStorage.setItem(
//       "ticket-theme",
//       darkMode ? "dark" : "light"
//     );
//   }, [darkMode]);

//   /* ==========================================================
//      TOKEN EFFECT
//      ========================================================== */

//   useEffect(() => {
//     if (!token) {
//       return;
//     }

//     setAuthToken(token);

//     loadShows();
//     loadBookings();
//   }, [token]);

//   /* ==========================================================
//      REAL-TIME SEAT SOCKET
//      ========================================================== */

//   useEffect(() => {
//     if (!selectedShow?._id) {
//       return;
//     }

//     const showId = selectedShow._id;

//     loadSeats(showId);

//     joinShow(showId);

//     const handleSeatUpdate = (data) => {
//       if (data.showId !== showId) {
//         return;
//       }

//       setSeats((currentSeats) =>
//         currentSeats.map((seat) => {
//           const physicalSeatId =
//             seat?.seatId?._id;

//           if (
//             data.seatIds.includes(
//               physicalSeatId
//             )
//           ) {
//             return {
//               ...seat,
//               status: data.status,
//             };
//           }

//           return seat;
//         })
//       );

//       /*
//        * Important:
//        * Do not remove selectedSeatIds here.
//        * A successful hold must keep the
//        * customer's selection until confirmation.
//        */
//     };

//     onSeatUpdate(handleSeatUpdate);

//     return () => {
//       offSeatUpdate(handleSeatUpdate);
//       leaveShow(showId);
//     };
//   }, [selectedShow]);

//   /* ==========================================================
//      LOAD SHOWS
//      ========================================================== */

//   async function loadShows() {
//     try {
//       const result = await getShows();

//       setShows(result?.shows || []);
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to load shows"
//       );
//     }
//   }

//   /* ==========================================================
//      LOAD SEATS
//      ========================================================== */

//   async function loadSeats(showId) {
//     try {
//       setLoading(true);
//       setError("");

//       const result =
//         await getShowSeats(showId);

//       setSeats(result?.seats || []);
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to load seats"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      LOAD BOOKINGS
//      ========================================================== */

//   async function loadBookings() {
//     try {
//       const result =
//         await getMyBookings();

//       setBookings(
//         result?.bookings || []
//       );
//     } catch (err) {
//       console.error(
//         "Booking history error:",
//         err
//       );
//     }
//   }

//   /* ==========================================================
//      LOAD WAITLIST
//      ========================================================== */

//   async function loadWaitlist(
//     showId,
//     categoryId
//   ) {
//     try {
//       const result =
//         await getWaitlist(
//           showId,
//           categoryId
//         );

//       const key =
//         `${showId}-${categoryId}`;

//       setWaitlistData((current) => ({
//         ...current,
//         [key]: result,
//       }));

//       return result;
//     } catch (err) {
//       console.error(
//         "Waitlist error:",
//         err
//       );

//       return null;
//     }
//   }

//   /* ==========================================================
//      FILTERED SHOWS
//      ========================================================== */

//   const filteredShows = useMemo(() => {
//     return shows.filter((show) => {
//       const title = getShowTitle(show);

//       const type =
//         show?.eventId?.type ||
//         show?.event?.type ||
//         "SHOW";

//       const normalizedSearch =
//         searchTerm.trim().toLowerCase();

//       const matchesSearch =
//         normalizedSearch === "" ||
//         title
//           .toLowerCase()
//           .includes(normalizedSearch);

//       const matchesType =
//         eventTypeFilter === "ALL" ||
//         type === eventTypeFilter;

//       let matchesDate = true;

//       if (
//         dateFilter === "TODAY" &&
//         show?.startAt
//       ) {
//         const showDate =
//           new Date(show.startAt);

//         const today = new Date();

//         matchesDate =
//           showDate.toDateString() ===
//           today.toDateString();
//       }

//       if (
//         dateFilter === "UPCOMING" &&
//         show?.startAt
//       ) {
//         const showDate =
//           new Date(show.startAt);

//         matchesDate =
//           showDate > new Date();
//       }

//       return (
//         matchesSearch &&
//         matchesType &&
//         matchesDate
//       );
//     });
//   }, [
//     shows,
//     searchTerm,
//     eventTypeFilter,
//     dateFilter,
//   ]);

//   /* ==========================================================
//      AUTH
//      ========================================================== */

//   async function handleAuth(event) {
//     event.preventDefault();

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");

//       let result;

//       if (isRegisterMode) {
//         result = await register(
//           name,
//           email,
//           password
//         );

//         if (!result?.token) {
//           result = await login(
//             email,
//             password
//           );
//         }
//       } else {
//         result = await login(
//           email,
//           password
//         );
//       }

//       if (!result?.token) {
//         throw new Error(
//           "Authentication token not received"
//         );
//       }

//       const loggedUser =
//         result.user || null;

//       localStorage.setItem(
//         "tb_token",
//         result.token
//       );

//       if (loggedUser) {
//         localStorage.setItem(
//           "tb_user",
//           JSON.stringify(loggedUser)
//         );
//       }

//       setAuthToken(result.token);
//       setToken(result.token);
//       setUser(loggedUser);

//       setSuccess(
//         isRegisterMode
//           ? "Account created successfully."
//           : "Welcome back."
//       );
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Authentication failed"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      LOGOUT
//      ========================================================== */

//   function logout() {
//     localStorage.removeItem("tb_token");
//     localStorage.removeItem("tb_user");

//     setAuthToken(null);

//     setToken(null);
//     setUser(null);

//     setShows([]);
//     setSeats([]);
//     setBookings([]);

//     setSelectedShow(null);
//     setSelectedSeatIds([]);
//     setHoldToken(null);

//     setWaitlistData({});

//     setError("");
//     setSuccess("");
//   }

//   /* ==========================================================
//      SELECT SEAT
//      ========================================================== */

//   function selectSeat(seat) {
//     if (
//       seat.status !==
//       "AVAILABLE"
//     ) {
//       return;
//     }

//     const physicalSeatId =
//       seat?.seatId?._id;

//     if (!physicalSeatId) {
//       return;
//     }

//     setSelectedSeatIds((current) => {
//       if (
//         current.includes(
//           physicalSeatId
//         )
//       ) {
//         return current.filter(
//           (id) =>
//             id !==
//             physicalSeatId
//         );
//       }

//       return [
//         ...current,
//         physicalSeatId,
//       ];
//     });

//     // A new selection requires a fresh hold.
//     setHoldToken(null);
//   }

//   /* ==========================================================
//      HOLD SEATS
//      ========================================================== */

//   async function handleHold() {
//     if (!selectedShow) {
//       return;
//     }

//     if (
//       selectedSeatIds.length ===
//       0
//     ) {
//       setError(
//         "Select at least one available seat."
//       );
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");

//       const result =
//         await holdSeats(
//           selectedShow._id,
//           selectedSeatIds
//         );

//       const newHoldToken =
//         result?.hold?.holdToken;

//       if (!newHoldToken) {
//         throw new Error(
//           "Hold token was not returned."
//         );
//       }

//       setHoldToken(newHoldToken);

//       setSuccess(
//         "Seats held successfully for 10 minutes."
//       );

//       await loadSeats(
//         selectedShow._id
//       );
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Unable to hold seats"
//       );

//       await loadSeats(
//         selectedShow._id
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      CONFIRM BOOKING
//      ========================================================== */

//   async function handleBooking() {
//     if (!selectedShow) {
//       return;
//     }

//     if (
//       selectedSeatIds.length ===
//       0
//     ) {
//       setError(
//         "Select seats first."
//       );
//       return;
//     }

//     if (!holdToken) {
//       setError(
//         "Hold the selected seats before confirming."
//       );
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");

//       const result =
//         await confirmBooking(
//           selectedShow._id,
//           selectedSeatIds,
//           holdToken
//         );

//       const booking =
//         result?.booking;

//       setSuccess(
//         `Booking confirmed: ${
//           booking?.bookingReference ||
//           "Success"
//         }`
//       );

//       setSelectedSeatIds([]);
//       setHoldToken(null);

//       await loadSeats(
//         selectedShow._id
//       );

//       await loadBookings();
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           err?.message ||
//           "Booking failed"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      CANCEL BOOKING
//      ========================================================== */

//   async function handleCancelBooking(
//     bookingId
//   ) {
//     const confirmed =
//       window.confirm(
//         "Are you sure you want to cancel this booking?"
//       );

//     if (!confirmed) {
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");
//       setSuccess("");

//       const result =
//         await cancelBooking(
//           bookingId
//         );

//       setSuccess(
//         result?.message ||
//           "Booking cancelled successfully."
//       );

//       await loadBookings();

//       if (selectedShow?._id) {
//         await loadSeats(
//           selectedShow._id
//         );
//       }
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to cancel booking"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      JOIN WAITLIST
//      ========================================================== */

//   async function handleJoinWaitlist(
//     categoryId
//   ) {
//     if (!selectedShow) {
//       setError(
//         "Select a show first."
//       );
//       return;
//     }

//     try {
//       setWaitlistLoading(true);
//       setError("");
//       setSuccess("");

//       const result =
//         await joinWaitlist(
//           selectedShow._id,
//           categoryId
//         );

//       setSuccess(
//         result?.message ||
//           "Joined waitlist successfully."
//       );

//       await loadWaitlist(
//         selectedShow._id,
//         categoryId
//       );
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to join waitlist"
//       );
//     } finally {
//       setWaitlistLoading(false);
//     }
//   }

//   /* ==========================================================
//      SHOW TICKET
//      ========================================================== */

//   async function showTicket(bookingId) {
//     try {
//       setLoading(true);
//       setError("");

//       const result =
//         await getTicket(
//           bookingId
//         );

//       setSelectedTicket(
//         result?.ticket || null
//       );
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//           "Unable to generate ticket"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* ==========================================================
//      COUNTS
//      ========================================================== */

//   const availableCount =
//     useMemo(
//       () =>
//         seats.filter(
//           (seat) =>
//             seat.status ===
//             "AVAILABLE"
//         ).length,
//       [seats]
//     );

//   const heldCount =
//     useMemo(
//       () =>
//         seats.filter(
//           (seat) =>
//             seat.status ===
//             "HELD"
//         ).length,
//       [seats]
//     );

//   const bookedCount =
//     useMemo(
//       () =>
//         seats.filter(
//           (seat) =>
//             seat.status ===
//             "BOOKED"
//         ).length,
//       [seats]
//     );

//   /* ==========================================================
//      CATEGORY DATA
//      ========================================================== */

//   const categories =
//     useMemo(() => {
//       const map = new Map();

//       seats.forEach((seat) => {
//         const category =
//           seat?.categoryId;

//         if (!category?._id) {
//           return;
//         }

//         if (
//           !map.has(
//             category._id
//           )
//         ) {
//           map.set(
//             category._id,
//             {
//               id: category._id,
//               name: category.name,
//               available: 0,
//               total: 0,
//             }
//           );
//         }

//         const current =
//           map.get(
//             category._id
//           );

//         current.total += 1;

//         if (
//           seat.status ===
//           "AVAILABLE"
//         ) {
//           current.available += 1;
//         }
//       });

//       return Array.from(
//         map.values()
//       );
//     }, [seats]);

//   /* ==========================================================
//      LOGIN SCREEN
//      ========================================================== */

//   if (!token) {
//     return (
//       <div className="app-shell auth-shell">

//         <div className="ambient ambient-one" />
//         <div className="ambient ambient-two" />

//         <div className="auth-card">

//           <div className="brand auth-brand">

//             <div className="brand-mark">
//               ◈
//             </div>

//             <div>
//               <div className="brand-name">
//                 TICKETOVA
//               </div>

//               <div className="brand-tagline">
//                 premium ticketing
//               </div>
//             </div>

//           </div>

//           <div className="auth-heading">

//             <div className="section-kicker">
//               {isRegisterMode
//                 ? "CREATE ACCOUNT"
//                 : "WELCOME BACK"}
//             </div>

//             <h1>
//               {isRegisterMode
//                 ? "Your next night out starts here."
//                 : "Welcome back."}
//             </h1>

//             <p>
//               Book premium seats with live
//               availability and instant tickets.
//             </p>

//           </div>

//           <form
//             className="auth-form"
//             onSubmit={handleAuth}
//           >

//             {isRegisterMode && (
//               <label>
//                 Name

//                 <input
//                   value={name}
//                   onChange={(event) =>
//                     setName(
//                       event.target.value
//                     )
//                   }
//                   placeholder="Your name"
//                   required
//                 />
//               </label>
//             )}

//             <label>
//               Email

//               <input
//                 type="email"
//                 value={email}
//                 onChange={(event) =>
//                   setEmail(
//                     event.target.value
//                   )
//                 }
//                 placeholder="you@example.com"
//                 required
//               />
//             </label>

//             <label>
//               Password

//               <input
//                 type="password"
//                 value={password}
//                 onChange={(event) =>
//                   setPassword(
//                     event.target.value
//                   )
//                 }
//                 placeholder="••••••••"
//                 required
//               />
//             </label>

//             {error && (
//               <div className="alert error">
//                 {error}
//               </div>
//             )}

//             {success && (
//               <div className="alert success">
//                 {success}
//               </div>
//             )}

//             <button
//               className="primary-button full-width"
//               disabled={loading}
//               type="submit"
//             >
//               {loading
//                 ? "Please wait..."
//                 : isRegisterMode
//                 ? "Create account →"
//                 : "Sign in →"}
//             </button>

//           </form>

//           <button
//             className="auth-switch"
//             onClick={() => {
//               setIsRegisterMode(
//                 (value) =>
//                   !value
//               );

//               setError("");
//               setSuccess("");
//             }}
//           >
//             {isRegisterMode
//               ? "Already have an account? Sign in"
//               : "New here? Create an account"}
//           </button>

//           <button
//             className="theme-switch"
//             onClick={() =>
//               setDarkMode(
//                 (value) =>
//                   !value
//               )
//             }
//           >
//             {darkMode
//               ? "☀ Light mode"
//               : "☾ Dark mode"}
//           </button>

//         </div>
//       </div>
//     );
//   }

//   /* ==========================================================
//      ROLE ROUTING
//      ========================================================== */

//   if (
//     user?.role ===
//       "ORGANISER" ||
//     user?.role ===
//       "ADMIN"
//   ) {
//     return (
//       <OrganiserDashboard
//         user={user}
//         onLogout={logout}
//         darkMode={darkMode}
//         setDarkMode={
//           setDarkMode
//         }
//       />
//     );
//   }

//   /* ==========================================================
//      CUSTOMER APP
//      ========================================================== */

//   return (
//     <div className="app-shell">

//       <div className="ambient ambient-one" />
//       <div className="ambient ambient-two" />

//       {/* NAVBAR */}

//       <header className="navbar">

//         <div className="brand">

//           <div className="brand-mark">
//             ◈
//           </div>

//           <div>
//             <div className="brand-name">
//               TICKETOVA
//             </div>

//             <div className="brand-tagline">
//               premium ticketing
//             </div>
//           </div>

//         </div>

//         <div className="nav-actions">

//           <button
//             className="icon-button"
//             onClick={() =>
//               setDarkMode(
//                 (value) =>
//                   !value
//               )
//             }
//             aria-label="Toggle theme"
//           >
//             {darkMode
//               ? "☀"
//               : "☾"}
//           </button>

//           <button
//             className="profile-button"
//             onClick={logout}
//           >
//             <span className="profile-avatar">
//               {(
//                 user?.name ||
//                 email ||
//                 "B"
//               )[0].toUpperCase()}
//             </span>

//             <span className="profile-text">
//               {user?.name ||
//                 "Bishal"}
//             </span>
//           </button>

//         </div>

//       </header>

//       <main className="dashboard-main">

//         {/* HERO */}

//         <section className="dashboard-hero">

//           <div>

//             <div className="eyebrow">
//               <span className="live-dot" />
//               LIVE BOOKING PLATFORM
//             </div>

//             <h1>
//               Your seat.
//               <br />
//               <span>
//                 Set in stone.
//               </span>
//             </h1>

//             <p className="hero-description">
//               Browse live shows, lock your
//               seat and get your ticket instantly.
//             </p>

//           </div>

//           <div className="hero-status-card">

//             <span>
//               LIVE INVENTORY
//             </span>

//             <strong>
//               {availableCount}
//             </strong>

//             <small>
//               seats currently available
//             </small>

//           </div>

//         </section>

//         {/* MESSAGES */}

//         {error && (
//           <div className="alert error global-alert">
//             {error}
//           </div>
//         )}

//         {success && (
//           <div className="alert success global-alert">
//             {success}
//           </div>
//         )}

//         {/* SHOWS */}

//         <section className="section-block">

//           <div className="section-heading">

//             <div>

//               <div className="section-kicker">
//                 REAL SHOWS
//               </div>

//               <h2>
//                 What's playing
//               </h2>

//             </div>

//           </div>

//           {/* SEARCH */}

//           <div className="show-filters">

//             <div className="search-box">

//               <span>
//                 ⌕
//               </span>

//               <input
//                 type="text"
//                 placeholder="Search movies or events..."
//                 value={searchTerm}
//                 onChange={(event) =>
//                   setSearchTerm(
//                     event.target.value
//                   )
//                 }
//               />

//             </div>

//             <select
//               value={
//                 eventTypeFilter
//               }
//               onChange={(event) =>
//                 setEventTypeFilter(
//                   event.target.value
//                 )
//               }
//             >
//               <option value="ALL">
//                 All types
//               </option>

//               <option value="MOVIE">
//                 Movies
//               </option>

//               <option value="CONCERT">
//                 Concerts
//               </option>

//               <option value="EVENT">
//                 Events
//               </option>
//             </select>

//             <select
//               value={dateFilter}
//               onChange={(event) =>
//                 setDateFilter(
//                   event.target.value
//                 )
//               }
//             >
//               <option value="ALL">
//                 All dates
//               </option>

//               <option value="TODAY">
//                 Today
//               </option>

//               <option value="UPCOMING">
//                 Upcoming
//               </option>
//             </select>

//           </div>

//           <div className="movie-grid">

//             {filteredShows.map(
//               (show) => (

//                 <article
//                   className={`movie-card ${
//                     selectedShow?._id ===
//                     show._id
//                       ? "selected-show"
//                       : ""
//                   }`}
//                   key={show._id}
//                 >

//                   <div className="movie-image-wrap">

//                     <img
//                       src={
//                         getShowTitle(
//                           show
//                         )
//                           .toLowerCase()
//                           .includes(
//                             "doomsday"
//                           )
//                           ? "https://i.abcnewsfe.com/a/0c097b14-4cb4-4ca8-ba88-e770a1d3d4dd/avengers-poster_1766515462943_hpEmbed_2x3.jpg"
//                           : "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=700&q=80"
//                       }
//                       alt={getShowTitle(
//                         show
//                       )}
//                       className="movie-image"
//                     />

//                     <div className="movie-image-shade" />

//                     <div className="movie-top-meta">

//                       <span>
//                         {show.eventId?.type ||
//                           show.event?.type ||
//                           "SHOW"}
//                       </span>

//                       <span>
//                         LIVE
//                       </span>

//                     </div>

//                   </div>

//                   <div className="movie-content">

//                     <h3>
//                       {getShowTitle(
//                         show
//                       )}
//                     </h3>

//                     <p>
//                       {getVenueName(
//                         show
//                       )}
//                     </p>

//                     <div className="movie-footer">

//                       <span>
//                         {formatDate(
//                           show.startAt
//                         )}
//                       </span>

//                       <button
//                         onClick={() => {
//                           setSelectedShow(
//                             show
//                           );

//                           setSelectedSeatIds(
//                             []
//                           );

//                           setHoldToken(null);

//                           setWaitlistData(
//                             {}
//                           );

//                           window.scrollTo({
//                             top:
//                               document.getElementById(
//                                 "seat-map"
//                               )?.offsetTop ||
//                               600,
//                             behavior:
//                               "smooth",
//                           });
//                         }}
//                       >
//                         Select →
//                       </button>

//                     </div>

//                   </div>

//                 </article>
//               )
//             )}

//           </div>

//           {filteredShows.length ===
//             0 && (
//             <div className="empty-state">
//               {shows.length === 0
//                 ? "No shows available right now."
//                 : "No shows match your filters."}
//             </div>
//           )}

//         </section>

//         {/* SEAT MAP */}

//         {selectedShow && (
//           <section
//             id="seat-map"
//             className="seat-section"
//           >

//             <div className="seat-panel">

//               <div className="seat-header">

//                 <div>

//                   <div className="section-kicker">
//                     LIVE SEAT MAP
//                   </div>

//                   <h2>
//                     {getShowTitle(
//                       selectedShow
//                     )}
//                   </h2>

//                   <p className="seat-subtitle">
//                     {getVenueName(
//                       selectedShow
//                     )}
//                   </p>

//                 </div>

//                 <div className="seat-live">
//                   <span className="live-dot" />
//                   LIVE
//                 </div>

//               </div>

//               <div className="screen">
//                 <span>
//                   SCREEN
//                 </span>
//               </div>

//               <div className="seat-grid">

//                 {seats.map(
//                   (seat) => {
//                     const physicalSeatId =
//                       seat?.seatId?._id;

//                     const isSelected =
//                       selectedSeatIds.includes(
//                         physicalSeatId
//                       );

//                     return (
//                       <button
//                         key={seat._id}
//                         disabled={
//                           seat.status !==
//                           "AVAILABLE"
//                         }
//                         onClick={() =>
//                           selectSeat(
//                             seat
//                           )
//                         }
//                         className={`seat ${
//                           seat.status ===
//                           "AVAILABLE"
//                             ? "seat-available"
//                             : seat.status ===
//                               "HELD"
//                             ? "seat-held"
//                             : "seat-booked"
//                         } ${
//                           isSelected
//                             ? "seat-selected"
//                             : ""
//                         }`}
//                         title={`${seat?.seatId?.seatNumber || "Seat"} · ${seat?.categoryId?.name || ""}`}
//                       >
//                         {seat?.seatId
//                           ?.seatNumber ||
//                           "?"}
//                       </button>
//                     );
//                   }
//                 )}

//               </div>

//               <div className="seat-legend">

//                 <div>
//                   <span className="legend-seat available" />
//                   Available
//                 </div>

//                 <div>
//                   <span className="legend-seat held" />
//                   Held
//                 </div>

//                 <div>
//                   <span className="legend-seat booked" />
//                   Booked
//                 </div>

//               </div>

//               <div className="booking-actions">

//                 <button
//                   className="secondary-button"
//                   onClick={handleHold}
//                   disabled={
//                     loading ||
//                     selectedSeatIds.length ===
//                       0 ||
//                     Boolean(
//                       holdToken
//                     )
//                   }
//                 >
//                   {holdToken
//                     ? "Seats held ✓"
//                     : selectedSeatIds.length ===
//                       0
//                     ? "Select seats first"
//                     : `Hold ${selectedSeatIds.length} seat${
//                         selectedSeatIds.length >
//                         1
//                           ? "s"
//                           : ""
//                       }`}
//                 </button>

//                 <button
//                   className="primary-button"
//                   onClick={
//                     handleBooking
//                   }
//                   disabled={
//                     loading ||
//                     selectedSeatIds.length ===
//                       0 ||
//                     !holdToken
//                   }
//                 >
//                   {!holdToken
//                     ? "Hold seats to continue"
//                     : "Confirm booking →"}
//                 </button>

//               </div>

//               {loading && (
//                 <div className="loading-line">
//                   Processing...
//                 </div>
//               )}

//             </div>

//             {/* INVENTORY / WAITLIST */}

//             <div className="seat-info-card">

//               <div className="mini-badge">
//                 LIVE INVENTORY
//               </div>

//               <h3>
//                 Pick your
//                 <br />
//                 perfect seat.
//               </h3>

//               <p>
//                 Select an available seat,
//                 hold it for 10 minutes,
//                 then confirm your booking.
//               </p>

//               <div className="seat-stat">

//                 <span>
//                   AVAILABLE
//                 </span>

//                 <strong>
//                   {availableCount}
//                 </strong>

//               </div>

//               <div className="seat-stat">

//                 <span>
//                   HELD
//                 </span>

//                 <strong>
//                   {heldCount}
//                 </strong>

//               </div>

//               <div className="seat-stat">

//                 <span>
//                   BOOKED
//                 </span>

//                 <strong>
//                   {bookedCount}
//                 </strong>

//               </div>

//               <div className="selection-summary">

//                 <span>
//                   Selected
//                 </span>

//                 <strong>
//                   {
//                     selectedSeatIds.length
//                   }
//                 </strong>

//               </div>

//               <div className="waitlist-box">

//                 <div className="section-kicker">
//                   SOLD-OUT PROTECTION
//                 </div>

//                 <h3>
//                   Need a seat that isn't available?
//                 </h3>

//                 <p>
//                   Join a category waitlist.
//                   When a seat opens, the
//                   next customer receives
//                   the offer.
//                 </p>

//                 <div className="waitlist-category-list">

//                   {categories.map(
//                     (category) => {
//                       const key =
//                         `${selectedShow._id}-${category.id}`;

//                       const categoryWaitlist =
//                         waitlistData[key];

//                       return (
//                         <div
//                           className="waitlist-category"
//                           key={
//                             category.id
//                           }
//                         >

//                           <div>

//                             <strong>
//                               {category.name}
//                             </strong>

//                             <span>
//                               {category.available >
//                               0
//                                 ? `${category.available} available`
//                                 : "Sold out"}
//                             </span>

//                             {categoryWaitlist && (
//                               <small
//                                 style={{
//                                   display:
//                                     "block",
//                                   marginTop:
//                                     "5px",
//                                   color:
//                                     "var(--accent)",
//                                 }}
//                               >
//                                 You joined this waitlist
//                               </small>
//                             )}

//                           </div>

//                           <button
//                             className="secondary-button"
//                             disabled={
//                               waitlistLoading ||
//                               category.available >
//                                 0 ||
//                               Boolean(
//                                 categoryWaitlist
//                               )
//                             }
//                             onClick={() =>
//                               handleJoinWaitlist(
//                                 category.id
//                               )
//                             }
//                           >
//                             {categoryWaitlist
//                               ? "Joined ✓"
//                               : category.available >
//                                 0
//                               ? "Available"
//                               : "Join waitlist"}
//                           </button>

//                         </div>
//                       );
//                     }
//                   )}

//                 </div>

//               </div>

//             </div>

//           </section>
//         )}

//         {/* BOOKING HISTORY */}

//         <section
//           id="tickets"
//           className="section-block"
//         >

//           <div className="section-heading">

//             <div>

//               <div className="section-kicker">
//                 YOUR BOOKINGS
//               </div>

//               <h2>
//                 Ticket history
//               </h2>

//             </div>

//           </div>

//           <div className="history-grid">

//             {bookings.map(
//               (booking) => (

//                 <div
//                   className="history-card"
//                   key={booking._id}
//                 >

//                   <div>

//                     <span className="booking-ref">
//                       {
//                         booking.bookingReference
//                       }
//                     </span>

//                     <h3>
//                       {getShowTitle(
//                         booking.showId
//                       )}
//                     </h3>

//                     <p>
//                       ₹
//                       {
//                         booking.totalAmount
//                       }
//                       {" · "}
//                       {booking.status}
//                     </p>

//                   </div>

//                   <div className="history-actions">

//                     <button
//                       className="secondary-button"
//                       disabled={
//                         booking.status !==
//                         "CONFIRMED"
//                       }
//                       onClick={() =>
//                         showTicket(
//                           booking._id
//                         )
//                       }
//                     >
//                       QR Ticket
//                     </button>

//                     <button
//                       className="danger-button"
//                       disabled={
//                         booking.status !==
//                           "CONFIRMED" ||
//                         loading
//                       }
//                       onClick={() =>
//                         handleCancelBooking(
//                           booking._id
//                         )
//                       }
//                     >
//                       {booking.status ===
//                       "CONFIRMED"
//                         ? "Cancel"
//                         : "Cancelled"}
//                     </button>

//                   </div>

//                 </div>
//               )
//             )}

//             {bookings.length ===
//               0 && (
//               <div className="empty-state">
//                 No bookings yet.
//               </div>
//             )}

//           </div>

//         </section>

//       </main>

//       {/* QR MODAL */}

//       {selectedTicket && (
//         <div
//           className="modal-backdrop"
//           onClick={() =>
//             setSelectedTicket(
//               null
//             )
//           }
//         >

//           <div
//             className="ticket-modal"
//             onClick={(event) =>
//               event.stopPropagation()
//             }
//           >

//             <button
//               className="modal-close"
//               onClick={() =>
//                 setSelectedTicket(
//                   null
//                 )
//               }
//             >
//               ×
//             </button>

//             <div className="section-kicker">
//               DIGITAL TICKET
//             </div>

//             <h2>
//               {
//                 selectedTicket.bookingReference
//               }
//             </h2>

//             <img
//               src={
//                 selectedTicket.qrDataUrl
//               }
//               alt="Booking QR code"
//               className="qr-image"
//             />

//             <p>
//               Scan this QR code at the venue.
//             </p>

//           </div>

//         </div>
//       )}

//     </div>
//   );
// }

// export default App;
import {
  useEffect,
  useMemo,
  useState,
} from "react";

import "./App.css";
import OrganiserDashboard from "./OrganiserDashboard";
import AdminDashboard from "./AdminDashboard";

import {
  login,
  register,
  getShows,
  getShowSeats,
  holdSeats,
  confirmBooking,
  getMyBookings,
  getTicket,
  cancelBooking,
  joinWaitlist,
  getWaitlist,
  setAuthToken,
} from "./services/api";

import {
  joinShow,
  leaveShow,
  onSeatUpdate,
  offSeatUpdate,
} from "./services/socket";

/* ============================================================
   HELPERS
   ============================================================ */

function getShowTitle(show) {
  const title =
    show?.eventId?.title ||
    show?.event?.title ||
    show?.title ||
    "Untitled Show";

  // Frontend display rename
  if (
    title.toLowerCase() ===
    "avengers: secret wars"
  ) {
    return "Avengers: Doomsday";
  }

  return title;
}

function getVenueName(show) {
  return (
    show?.venueId?.name ||
    show?.venue?.name ||
    "VIT Grand Cinema Hall"
  );
}

function formatDate(date) {
  if (!date) {
    return "Date unavailable";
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
   APP
   ============================================================ */

function App() {
  /* ==========================================================
     THEME
     ========================================================== */

  const [darkMode, setDarkMode] = useState(
    () =>
      localStorage.getItem(
        "ticket-theme"
      ) !== "light"
  );

  /* ==========================================================
     AUTH
     ========================================================== */

  const [token, setToken] = useState(
    () =>
      localStorage.getItem(
        "tb_token"
      )
  );

  const [user, setUser] = useState(() => {
    const savedUser =
      localStorage.getItem("tb_user");

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

  const [email, setEmail] = useState(
    "bishal@example.com"
  );

  const [password, setPassword] = useState(
    "123456"
  );

  const [name, setName] = useState("");

  const [isRegisterMode, setIsRegisterMode] =
    useState(false);

  /* ==========================================================
     SHOWS
     ========================================================== */

  const [shows, setShows] = useState([]);

  const [selectedShow, setSelectedShow] =
    useState(null);

  /* ==========================================================
     SEARCH / FILTERS
     ========================================================== */

  const [searchTerm, setSearchTerm] =
    useState("");

  const [eventTypeFilter, setEventTypeFilter] =
    useState("ALL");

  const [dateFilter, setDateFilter] =
    useState("ALL");

  /* ==========================================================
     SEATS
     ========================================================== */

  const [seats, setSeats] = useState([]);

  const [selectedSeatIds, setSelectedSeatIds] =
    useState([]);

  const [holdToken, setHoldToken] =
    useState(null);

  /* ==========================================================
     BOOKINGS
     ========================================================== */

  const [bookings, setBookings] = useState([]);

  const [selectedTicket, setSelectedTicket] =
    useState(null);

  /* ==========================================================
     WAITLIST
     ========================================================== */

  const [waitlistData, setWaitlistData] =
    useState({});

  const [waitlistLoading, setWaitlistLoading] =
    useState(false);

  /* ==========================================================
     UI
     ========================================================== */

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  /* ==========================================================
     THEME EFFECT
     ========================================================== */

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );

    localStorage.setItem(
      "ticket-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  /* ==========================================================
     TOKEN EFFECT
     ========================================================== */

  useEffect(() => {
    if (!token) {
      return;
    }

    setAuthToken(token);

    loadShows();
    loadBookings();
  }, [token]);

  /* ==========================================================
     REAL-TIME SEAT SOCKET
     ========================================================== */

  useEffect(() => {
    if (!selectedShow?._id) {
      return;
    }

    const showId = selectedShow._id;

    loadSeats(showId);

    joinShow(showId);

    const handleSeatUpdate = (data) => {
      if (data.showId !== showId) {
        return;
      }

      setSeats((currentSeats) =>
        currentSeats.map((seat) => {
          const physicalSeatId =
            seat?.seatId?._id;

          if (
            data.seatIds.includes(
              physicalSeatId
            )
          ) {
            return {
              ...seat,
              status: data.status,
            };
          }

          return seat;
        })
      );

      /*
       * Important:
       * Do not remove selectedSeatIds here.
       * A successful hold must keep the
       * customer's selection until confirmation.
       */
    };

    onSeatUpdate(handleSeatUpdate);

    return () => {
      offSeatUpdate(handleSeatUpdate);
      leaveShow(showId);
    };
  }, [selectedShow]);

  /* ==========================================================
     LOAD SHOWS
     ========================================================== */

  async function loadShows() {
    try {
      const result = await getShows();

      setShows(result?.shows || []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load shows"
      );
    }
  }

  /* ==========================================================
     LOAD SEATS
     ========================================================== */

  async function loadSeats(showId) {
    try {
      setLoading(true);
      setError("");

      const result =
        await getShowSeats(showId);

      setSeats(result?.seats || []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to load seats"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     LOAD BOOKINGS
     ========================================================== */

  async function loadBookings() {
    try {
      const result =
        await getMyBookings();

      setBookings(
        result?.bookings || []
      );
    } catch (err) {
      console.error(
        "Booking history error:",
        err
      );
    }
  }

  /* ==========================================================
     LOAD WAITLIST
     ========================================================== */

  async function loadWaitlist(
    showId,
    categoryId
  ) {
    try {
      const result =
        await getWaitlist(
          showId,
          categoryId
        );

      const key =
        `${showId}-${categoryId}`;

      setWaitlistData((current) => ({
        ...current,
        [key]: result,
      }));

      return result;
    } catch (err) {
      console.error(
        "Waitlist error:",
        err
      );

      return null;
    }
  }

  /* ==========================================================
     FILTERED SHOWS
     ========================================================== */

  const filteredShows = useMemo(() => {
    return shows.filter((show) => {
      const title = getShowTitle(show);

      const type =
        show?.eventId?.type ||
        show?.event?.type ||
        "SHOW";

      const normalizedSearch =
        searchTerm.trim().toLowerCase();

      const matchesSearch =
        normalizedSearch === "" ||
        title
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesType =
        eventTypeFilter === "ALL" ||
        type === eventTypeFilter;

      let matchesDate = true;

      if (
        dateFilter === "TODAY" &&
        show?.startAt
      ) {
        const showDate =
          new Date(show.startAt);

        const today = new Date();

        matchesDate =
          showDate.toDateString() ===
          today.toDateString();
      }

      if (
        dateFilter === "UPCOMING" &&
        show?.startAt
      ) {
        const showDate =
          new Date(show.startAt);

        matchesDate =
          showDate > new Date();
      }

      return (
        matchesSearch &&
        matchesType &&
        matchesDate
      );
    });
  }, [
    shows,
    searchTerm,
    eventTypeFilter,
    dateFilter,
  ]);

  /* ==========================================================
     AUTH
     ========================================================== */

  async function handleAuth(event) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      let result;

      if (isRegisterMode) {
        result = await register(
          name,
          email,
          password
        );

        if (!result?.token) {
          result = await login(
            email,
            password
          );
        }
      } else {
        result = await login(
          email,
          password
        );
      }

      if (!result?.token) {
        throw new Error(
          "Authentication token not received"
        );
      }

      const loggedUser =
        result.user || null;

      localStorage.setItem(
        "tb_token",
        result.token
      );

      if (loggedUser) {
        localStorage.setItem(
          "tb_user",
          JSON.stringify(loggedUser)
        );
      }

      setAuthToken(result.token);
      setToken(result.token);
      setUser(loggedUser);

      setSuccess(
        isRegisterMode
          ? "Account created successfully."
          : "Welcome back."
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Authentication failed"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     LOGOUT
     ========================================================== */

  function logout() {
    localStorage.removeItem("tb_token");
    localStorage.removeItem("tb_user");

    setAuthToken(null);

    setToken(null);
    setUser(null);

    setShows([]);
    setSeats([]);
    setBookings([]);

    setSelectedShow(null);
    setSelectedSeatIds([]);
    setHoldToken(null);

    setWaitlistData({});

    setError("");
    setSuccess("");
  }

  /* ==========================================================
     SELECT SEAT
     ========================================================== */

  function selectSeat(seat) {
    if (
      seat.status !==
      "AVAILABLE"
    ) {
      return;
    }

    const physicalSeatId =
      seat?.seatId?._id;

    if (!physicalSeatId) {
      return;
    }

    setSelectedSeatIds((current) => {
      if (
        current.includes(
          physicalSeatId
        )
      ) {
        return current.filter(
          (id) =>
            id !==
            physicalSeatId
        );
      }

      return [
        ...current,
        physicalSeatId,
      ];
    });

    // A new selection requires a fresh hold.
    setHoldToken(null);
  }

  /* ==========================================================
     HOLD SEATS
     ========================================================== */

  async function handleHold() {
    if (!selectedShow) {
      return;
    }

    if (
      selectedSeatIds.length ===
      0
    ) {
      setError(
        "Select at least one available seat."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const result =
        await holdSeats(
          selectedShow._id,
          selectedSeatIds
        );

      const newHoldToken =
        result?.hold?.holdToken;

      if (!newHoldToken) {
        throw new Error(
          "Hold token was not returned."
        );
      }

      setHoldToken(newHoldToken);

      setSuccess(
        "Seats held successfully for 10 minutes."
      );

      await loadSeats(
        selectedShow._id
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to hold seats"
      );

      await loadSeats(
        selectedShow._id
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     CONFIRM BOOKING
     ========================================================== */

  async function handleBooking() {
    if (!selectedShow) {
      return;
    }

    if (
      selectedSeatIds.length ===
      0
    ) {
      setError(
        "Select seats first."
      );
      return;
    }

    if (!holdToken) {
      setError(
        "Hold the selected seats before confirming."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const result =
        await confirmBooking(
          selectedShow._id,
          selectedSeatIds,
          holdToken
        );

      const booking =
        result?.booking;

      setSuccess(
        `Booking confirmed: ${
          booking?.bookingReference ||
          "Success"
        }`
      );

      setSelectedSeatIds([]);
      setHoldToken(null);

      await loadSeats(
        selectedShow._id
      );

      await loadBookings();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Booking failed"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     CANCEL BOOKING
     ========================================================== */

  async function handleCancelBooking(
    bookingId
  ) {
    const confirmed =
      window.confirm(
        "Are you sure you want to cancel this booking?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const result =
        await cancelBooking(
          bookingId
        );

      setSuccess(
        result?.message ||
          "Booking cancelled successfully."
      );

      await loadBookings();

      if (selectedShow?._id) {
        await loadSeats(
          selectedShow._id
        );
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to cancel booking"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     JOIN WAITLIST
     ========================================================== */

  async function handleJoinWaitlist(
    categoryId
  ) {
    if (!selectedShow) {
      setError(
        "Select a show first."
      );
      return;
    }

    try {
      setWaitlistLoading(true);
      setError("");
      setSuccess("");

      const result =
        await joinWaitlist(
          selectedShow._id,
          categoryId
        );

      setSuccess(
        result?.message ||
          "Joined waitlist successfully."
      );

      await loadWaitlist(
        selectedShow._id,
        categoryId
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to join waitlist"
      );
    } finally {
      setWaitlistLoading(false);
    }
  }

  /* ==========================================================
     SHOW TICKET
     ========================================================== */

  async function showTicket(bookingId) {
    try {
      setLoading(true);
      setError("");

      const result =
        await getTicket(
          bookingId
        );

      setSelectedTicket(
        result?.ticket || null
      );
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to generate ticket"
      );
    } finally {
      setLoading(false);
    }
  }

  /* ==========================================================
     COUNTS
     ========================================================== */

  const availableCount =
    useMemo(
      () =>
        seats.filter(
          (seat) =>
            seat.status ===
            "AVAILABLE"
        ).length,
      [seats]
    );

  const heldCount =
    useMemo(
      () =>
        seats.filter(
          (seat) =>
            seat.status ===
            "HELD"
        ).length,
      [seats]
    );

  const bookedCount =
    useMemo(
      () =>
        seats.filter(
          (seat) =>
            seat.status ===
            "BOOKED"
        ).length,
      [seats]
    );

  /* ==========================================================
     CATEGORY DATA
     ========================================================== */

  const categories =
    useMemo(() => {
      const map = new Map();

      seats.forEach((seat) => {
        const category =
          seat?.categoryId;

        if (!category?._id) {
          return;
        }

        if (
          !map.has(
            category._id
          )
        ) {
          map.set(
            category._id,
            {
              id: category._id,
              name: category.name,
              available: 0,
              total: 0,
            }
          );
        }

        const current =
          map.get(
            category._id
          );

        current.total += 1;

        if (
          seat.status ===
          "AVAILABLE"
        ) {
          current.available += 1;
        }
      });

      return Array.from(
        map.values()
      );
    }, [seats]);

  /* ==========================================================
     LOGIN SCREEN
     ========================================================== */

  if (!token) {
    return (
      <div className="app-shell auth-shell">

        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />

        <div className="auth-card">

          <div className="brand auth-brand">

            <div className="brand-mark">
              ◈
            </div>

            <div>
              <div className="brand-name">
                TICKETOVA
              </div>

              <div className="brand-tagline">
                premium ticketing
              </div>
            </div>

          </div>

          <div className="auth-heading">

            <div className="section-kicker">
              {isRegisterMode
                ? "CREATE ACCOUNT"
                : "WELCOME BACK"}
            </div>

            <h1>
              {isRegisterMode
                ? "Your next night out starts here."
                : "Welcome back."}
            </h1>

            <p>
              Book premium seats with live
              availability and instant tickets.
            </p>

          </div>

          <form
            className="auth-form"
            onSubmit={handleAuth}
          >

            {isRegisterMode && (
              <label>
                Name

                <input
                  value={name}
                  onChange={(event) =>
                    setName(
                      event.target.value
                    )
                  }
                  placeholder="Your name"
                  required
                />
              </label>
            )}

            <label>
              Email

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(
                    event.target.value
                  )
                }
                placeholder="you@example.com"
                required
              />
            </label>

            <label>
              Password

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value
                  )
                }
                placeholder="••••••••"
                required
              />
            </label>

            {error && (
              <div className="alert error">
                {error}
              </div>
            )}

            {success && (
              <div className="alert success">
                {success}
              </div>
            )}

            <button
              className="primary-button full-width"
              disabled={loading}
              type="submit"
            >
              {loading
                ? "Please wait..."
                : isRegisterMode
                ? "Create account →"
                : "Sign in →"}
            </button>

          </form>

          <button
            className="auth-switch"
            onClick={() => {
              setIsRegisterMode(
                (value) =>
                  !value
              );

              setError("");
              setSuccess("");
            }}
          >
            {isRegisterMode
              ? "Already have an account? Sign in"
              : "New here? Create an account"}
          </button>

          <button
            className="theme-switch"
            onClick={() =>
              setDarkMode(
                (value) =>
                  !value
              )
            }
          >
            {darkMode
              ? "☀ Light mode"
              : "☾ Dark mode"}
          </button>

        </div>
      </div>
    );
  }

  /* ==========================================================
     ROLE ROUTING
     ========================================================== */

  if (user?.role === "ADMIN") {
    return (
      <AdminDashboard
        user={user}
        onLogout={logout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
    );
  }

  if (user?.role === "ORGANISER") {
    return (
      <OrganiserDashboard
        user={user}
        onLogout={logout}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />
    );
  }

  /* ==========================================================
     CUSTOMER APP
     ========================================================== */

  return (
    <div className="app-shell">

      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      {/* NAVBAR */}

      <header className="navbar">

        <div className="brand">

          <div className="brand-mark">
            ◈
          </div>

          <div>
            <div className="brand-name">
              TICKETOVA
            </div>

            <div className="brand-tagline">
              premium ticketing
            </div>
          </div>

        </div>

        <div className="nav-actions">

          <button
            className="icon-button"
            onClick={() =>
              setDarkMode(
                (value) =>
                  !value
              )
            }
            aria-label="Toggle theme"
          >
            {darkMode
              ? "☀"
              : "☾"}
          </button>

          <button
            className="profile-button"
            onClick={logout}
          >
            <span className="profile-avatar">
              {(
                user?.name ||
                email ||
                "B"
              )[0].toUpperCase()}
            </span>

            <span className="profile-text">
              {user?.name ||
                "Bishal"}
            </span>
          </button>

        </div>

      </header>

      <main className="dashboard-main">

        {/* HERO */}

        <section className="dashboard-hero">

          <div>

            <div className="eyebrow">
              <span className="live-dot" />
              LIVE BOOKING PLATFORM
            </div>

            <h1>
              Your seat.
              <br />
              <span>
                Set in stone.
              </span>
            </h1>

            <p className="hero-description">
              Browse live shows, lock your
              seat and get your ticket instantly.
            </p>

          </div>

          <div className="hero-status-card">

            <span>
              LIVE INVENTORY
            </span>

            <strong>
              {availableCount}
            </strong>

            <small>
              seats currently available
            </small>

          </div>

        </section>

        {/* MESSAGES */}

        {error && (
          <div className="alert error global-alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert success global-alert">
            {success}
          </div>
        )}

        {/* SHOWS */}

        <section className="section-block">

          <div className="section-heading">

            <div>

              <div className="section-kicker">
                REAL SHOWS
              </div>

              <h2>
                What's playing
              </h2>

            </div>

          </div>

          {/* SEARCH */}

          <div className="show-filters">

            <div className="search-box">

              <span>
                ⌕
              </span>

              <input
                type="text"
                placeholder="Search movies or events..."
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(
                    event.target.value
                  )
                }
              />

            </div>

            <select
              value={
                eventTypeFilter
              }
              onChange={(event) =>
                setEventTypeFilter(
                  event.target.value
                )
              }
            >
              <option value="ALL">
                All types
              </option>

              <option value="MOVIE">
                Movies
              </option>

              <option value="CONCERT">
                Concerts
              </option>

              <option value="EVENT">
                Events
              </option>
            </select>

            <select
              value={dateFilter}
              onChange={(event) =>
                setDateFilter(
                  event.target.value
                )
              }
            >
              <option value="ALL">
                All dates
              </option>

              <option value="TODAY">
                Today
              </option>

              <option value="UPCOMING">
                Upcoming
              </option>
            </select>

          </div>

          <div className="movie-grid">

            {filteredShows.map(
              (show) => (

                <article
                  className={`movie-card ${
                    selectedShow?._id ===
                    show._id
                      ? "selected-show"
                      : ""
                  }`}
                  key={show._id}
                >

                  <div className="movie-image-wrap">

                    <img
                      src={
                        getShowTitle(
                          show
                        )
                          .toLowerCase()
                          .includes(
                            "doomsday"
                          )
                          ? "https://i.abcnewsfe.com/a/0c097b14-4cb4-4ca8-ba88-e770a1d3d4dd/avengers-poster_1766515462943_hpEmbed_2x3.jpg"
                          : "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=700&q=80"
                      }
                      alt={getShowTitle(
                        show
                      )}
                      className="movie-image"
                    />

                    <div className="movie-image-shade" />

                    <div className="movie-top-meta">

                      <span>
                        {show.eventId?.type ||
                          show.event?.type ||
                          "SHOW"}
                      </span>

                      <span>
                        LIVE
                      </span>

                    </div>

                  </div>

                  <div className="movie-content">

                    <h3>
                      {getShowTitle(
                        show
                      )}
                    </h3>

                    <p>
                      {getVenueName(
                        show
                      )}
                    </p>

                    <div className="movie-footer">

                      <span>
                        {formatDate(
                          show.startAt
                        )}
                      </span>

                      <button
                        onClick={() => {
                          setSelectedShow(
                            show
                          );

                          setSelectedSeatIds(
                            []
                          );

                          setHoldToken(null);

                          setWaitlistData(
                            {}
                          );

                          window.scrollTo({
                            top:
                              document.getElementById(
                                "seat-map"
                              )?.offsetTop ||
                              600,
                            behavior:
                              "smooth",
                          });
                        }}
                      >
                        Select →
                      </button>

                    </div>

                  </div>

                </article>
              )
            )}

          </div>

          {filteredShows.length ===
            0 && (
            <div className="empty-state">
              {shows.length === 0
                ? "No shows available right now."
                : "No shows match your filters."}
            </div>
          )}

        </section>

        {/* SEAT MAP */}

        {selectedShow && (
          <section
            id="seat-map"
            className="seat-section"
          >

            <div className="seat-panel">

              <div className="seat-header">

                <div>

                  <div className="section-kicker">
                    LIVE SEAT MAP
                  </div>

                  <h2>
                    {getShowTitle(
                      selectedShow
                    )}
                  </h2>

                  <p className="seat-subtitle">
                    {getVenueName(
                      selectedShow
                    )}
                  </p>

                </div>

                <div className="seat-live">
                  <span className="live-dot" />
                  LIVE
                </div>

              </div>

              <div className="screen">
                <span>
                  SCREEN
                </span>
              </div>

              <div className="seat-grid">

                {seats.map(
                  (seat) => {
                    const physicalSeatId =
                      seat?.seatId?._id;

                    const isSelected =
                      selectedSeatIds.includes(
                        physicalSeatId
                      );

                    return (
                      <button
                        key={seat._id}
                        disabled={
                          seat.status !==
                          "AVAILABLE"
                        }
                        onClick={() =>
                          selectSeat(
                            seat
                          )
                        }
                        className={`seat ${
                          seat.status ===
                          "AVAILABLE"
                            ? "seat-available"
                            : seat.status ===
                              "HELD"
                            ? "seat-held"
                            : "seat-booked"
                        } ${
                          isSelected
                            ? "seat-selected"
                            : ""
                        }`}
                        title={`${seat?.seatId?.seatNumber || "Seat"} · ${seat?.categoryId?.name || ""}`}
                      >
                        {seat?.seatId
                          ?.seatNumber ||
                          "?"}
                      </button>
                    );
                  }
                )}

              </div>

              <div className="seat-legend">

                <div>
                  <span className="legend-seat available" />
                  Available
                </div>

                <div>
                  <span className="legend-seat held" />
                  Held
                </div>

                <div>
                  <span className="legend-seat booked" />
                  Booked
                </div>

              </div>

              <div className="booking-actions">

                <button
                  className="secondary-button"
                  onClick={handleHold}
                  disabled={
                    loading ||
                    selectedSeatIds.length ===
                      0 ||
                    Boolean(
                      holdToken
                    )
                  }
                >
                  {holdToken
                    ? "Seats held ✓"
                    : selectedSeatIds.length ===
                      0
                    ? "Select seats first"
                    : `Hold ${selectedSeatIds.length} seat${
                        selectedSeatIds.length >
                        1
                          ? "s"
                          : ""
                      }`}
                </button>

                <button
                  className="primary-button"
                  onClick={
                    handleBooking
                  }
                  disabled={
                    loading ||
                    selectedSeatIds.length ===
                      0 ||
                    !holdToken
                  }
                >
                  {!holdToken
                    ? "Hold seats to continue"
                    : "Confirm booking →"}
                </button>

              </div>

              {loading && (
                <div className="loading-line">
                  Processing...
                </div>
              )}

            </div>

            {/* INVENTORY / WAITLIST */}

            <div className="seat-info-card">

              <div className="mini-badge">
                LIVE INVENTORY
              </div>

              <h3>
                Pick your
                <br />
                perfect seat.
              </h3>

              <p>
                Select an available seat,
                hold it for 10 minutes,
                then confirm your booking.
              </p>

              <div className="seat-stat">

                <span>
                  AVAILABLE
                </span>

                <strong>
                  {availableCount}
                </strong>

              </div>

              <div className="seat-stat">

                <span>
                  HELD
                </span>

                <strong>
                  {heldCount}
                </strong>

              </div>

              <div className="seat-stat">

                <span>
                  BOOKED
                </span>

                <strong>
                  {bookedCount}
                </strong>

              </div>

              <div className="selection-summary">

                <span>
                  Selected
                </span>

                <strong>
                  {
                    selectedSeatIds.length
                  }
                </strong>

              </div>

              <div className="waitlist-box">

                <div className="section-kicker">
                  SOLD-OUT PROTECTION
                </div>

                <h3>
                  Need a seat that isn't available?
                </h3>

                <p>
                  Join a category waitlist.
                  When a seat opens, the
                  next customer receives
                  the offer.
                </p>

                <div className="waitlist-category-list">

                  {categories.map(
                    (category) => {
                      const key =
                        `${selectedShow._id}-${category.id}`;

                      const categoryWaitlist =
                        waitlistData[key];

                      return (
                        <div
                          className="waitlist-category"
                          key={
                            category.id
                          }
                        >

                          <div>

                            <strong>
                              {category.name}
                            </strong>

                            <span>
                              {category.available >
                              0
                                ? `${category.available} available`
                                : "Sold out"}
                            </span>

                            {categoryWaitlist && (
                              <small
                                style={{
                                  display:
                                    "block",
                                  marginTop:
                                    "5px",
                                  color:
                                    "var(--accent)",
                                }}
                              >
                                You joined this waitlist
                              </small>
                            )}

                          </div>

                          <button
                            className="secondary-button"
                            disabled={
                              waitlistLoading ||
                              category.available >
                                0 ||
                              Boolean(
                                categoryWaitlist
                              )
                            }
                            onClick={() =>
                              handleJoinWaitlist(
                                category.id
                              )
                            }
                          >
                            {categoryWaitlist
                              ? "Joined ✓"
                              : category.available >
                                0
                              ? "Available"
                              : "Join waitlist"}
                          </button>

                        </div>
                      );
                    }
                  )}

                </div>

              </div>

            </div>

          </section>
        )}

        {/* BOOKING HISTORY */}

        <section
          id="tickets"
          className="section-block"
        >

          <div className="section-heading">

            <div>

              <div className="section-kicker">
                YOUR BOOKINGS
              </div>

              <h2>
                Ticket history
              </h2>

            </div>

          </div>

          <div className="history-grid">

            {bookings.map(
              (booking) => (

                <div
                  className="history-card"
                  key={booking._id}
                >

                  <div>

                    <span className="booking-ref">
                      {
                        booking.bookingReference
                      }
                    </span>

                    <h3>
                      {getShowTitle(
                        booking.showId
                      )}
                    </h3>

                    <p>
                      ₹
                      {
                        booking.totalAmount
                      }
                      {" · "}
                      {booking.status}
                    </p>

                  </div>

                  <div className="history-actions">

                    <button
                      className="secondary-button"
                      disabled={
                        booking.status !==
                        "CONFIRMED"
                      }
                      onClick={() =>
                        showTicket(
                          booking._id
                        )
                      }
                    >
                      QR Ticket
                    </button>

                    <button
                      className="danger-button"
                      disabled={
                        booking.status !==
                          "CONFIRMED" ||
                        loading
                      }
                      onClick={() =>
                        handleCancelBooking(
                          booking._id
                        )
                      }
                    >
                      {booking.status ===
                      "CONFIRMED"
                        ? "Cancel"
                        : "Cancelled"}
                    </button>

                  </div>

                </div>
              )
            )}

            {bookings.length ===
              0 && (
              <div className="empty-state">
                No bookings yet.
              </div>
            )}

          </div>

        </section>

      </main>

      {/* QR MODAL */}

      {selectedTicket && (
        <div
          className="modal-backdrop"
          onClick={() =>
            setSelectedTicket(
              null
            )
          }
        >

          <div
            className="ticket-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <button
              className="modal-close"
              onClick={() =>
                setSelectedTicket(
                  null
                )
              }
            >
              ×
            </button>

            <div className="section-kicker">
              DIGITAL TICKET
            </div>

            <h2>
              {
                selectedTicket.bookingReference
              }
            </h2>

            <img
              src={
                selectedTicket.qrDataUrl
              }
              alt="Booking QR code"
              className="qr-image"
            />

            <p>
              Scan this QR code at the venue.
            </p>

          </div>

        </div>
      )}

    </div>
  );
}

export default App;