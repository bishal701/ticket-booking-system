// import axios from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:5000/api",
//   headers: {
//     "Content-Type": "application/json",
//   },
// });

// export const setAuthToken = (token) => {
//   if (token) {
//     api.defaults.headers.common.Authorization =
//       `Bearer ${token}`;
//   } else {
//     delete api.defaults.headers.common.Authorization;
//   }
// };

// export const login = async (email, password) => {
//   const { data } = await api.post("/auth/login", {
//     email,
//     password,
//   });

//   return data;
// };

// export const register = async (
//   name,
//   email,
//   password
// ) => {
//   const { data } = await api.post("/auth/register", {
//     name,
//     email,
//     password,
//   });

//   return data;
// };

// export const getShows = async () => {
//   const { data } = await api.get("/shows");
//   return data;
// };

// export const getShowSeats = async (showId) => {
//   const { data } = await api.get(
//     `/show-seats/${showId}`
//   );

//   return data;
// };

// export const holdSeats = async (
//   showId,
//   seatIds
// ) => {
//   const { data } = await api.post(
//     "/seat-holds/multi",
//     {
//       showId,
//       seatIds,
//     }
//   );

//   return data;
// };

// export const confirmBooking = async (
//   showId,
//   seatIds,
//   holdToken
// ) => {
//   const { data } = await api.post(
//     "/bookings/confirm",
//     {
//       showId,
//       seatIds,
//       holdToken,
//     }
//   );

//   return data;
// };

// export const getMyBookings = async () => {
//   const { data } = await api.get(
//     "/bookings/my"
//   );

//   return data;
// };

// export const getTicket = async (bookingId) => {
//   const { data } = await api.get(
//     `/bookings/${bookingId}/ticket`
//   );

//   return data;
// };
// export const cancelBooking = async (
//   bookingId
// ) => {
//   const { data } = await api.post(
//     `/bookings/${bookingId}/cancel`
//   );

//   return data;
// };

// export const joinWaitlist = async (
//   showId,
//   categoryId
// ) => {
//   const { data } = await api.post(
//     "/waitlist/join",
//     {
//       showId,
//       categoryId,
//     }
//   );

//   return data;
// };

// export const getWaitlist = async (
//   showId,
//   categoryId
// ) => {
//   const { data } = await api.get(
//     `/waitlist/${showId}/${categoryId}`
//   );

//   return data;
// };

// export const acceptWaitlistOffer =
//   async (
//     waitlistId,
//     offerToken
//   ) => {
//     const { data } = await api.post(
//       `/waitlist/${waitlistId}/accept`,
//       {
//         offerToken,
//       }
//     );

//     return data;
//   };

// export default api;
// export const getEvents = async () => {
//   const { data } = await api.get("/events");
//   return data;
// };

// export const getVenues = async () => {
//   const { data } = await api.get("/venues");
//   return data;
// };

// export const getSeatCategories = async (venueId) => {
//   const { data } = await api.get(
//     `/seats/categories/${venueId}`
//   );
//   return data;
// };

// export const createEvent = async (
//   title,
//   description,
//   type
// ) => {
//   const { data } = await api.post(
//     "/events",
//     {
//       title,
//       description,
//       type,
//     }
//   );

//   return data;
// };

// export const createShow = async (
//   eventId,
//   venueId,
//   startAt,
//   endAt,
//   categoryPrices
// ) => {
//   const { data } = await api.post(
//     "/shows",
//     {
//       eventId,
//       venueId,
//       startAt,
//       endAt,
//       categoryPrices,
//     }
//   );

//   return data;
// };
import axios from "axios";

const api = axios.create({
  baseURL: "https://ticket1-bju1.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

/* ============================================================
   AUTH TOKEN
   ============================================================ */

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common.Authorization =
      `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
};

/* ============================================================
   AUTH
   ============================================================ */

export const login = async (
  email,
  password
) => {
  const { data } = await api.post(
    "/auth/login",
    {
      email,
      password,
    }
  );

  return data;
};

export const register = async (
  name,
  email,
  password
) => {
  const { data } = await api.post(
    "/auth/register",
    {
      name,
      email,
      password,
    }
  );

  return data;
};

/* ============================================================
   EVENTS
   ============================================================ */

export const getEvents = async () => {
  const { data } =
    await api.get("/events");

  return data;
};

export const createEvent = async (
  title,
  description,
  type
) => {
  const { data } =
    await api.post(
      "/events",
      {
        title,
        description,
        type,
      }
    );

  return data;
};

/* ============================================================
   VENUES
   ============================================================ */

export const getVenues = async () => {
  const { data } =
    await api.get("/venues");

  return data;
};

/* ============================================================
   SEAT CATEGORIES
   ============================================================ */

export const getSeatCategories =
  async (venueId) => {
    const { data } =
      await api.get(
        `/seats/categories/${venueId}`
      );

    return data;
  };

/* ============================================================
   SHOWS
   ============================================================ */

export const getShows = async () => {
  const { data } =
    await api.get("/shows");

  return data;
};

export const createShow = async (
  eventId,
  venueId,
  startAt,
  endAt,
  categoryPrices
) => {
  const { data } =
    await api.post(
      "/shows",
      {
        eventId,
        venueId,
        startAt,
        endAt,
        categoryPrices,
      }
    );

  return data;
};
export const getEventSummary = async (
  eventId
) => {
  const { data } = await api.get(
    `/organiser/events/${eventId}/summary`
  );

  return data;
};

export const getShowSeats =
  async (showId) => {
    const { data } =
      await api.get(
        `/show-seats/${showId}`
      );

    return data;
  };

/* ============================================================
   SEAT HOLDS
   ============================================================ */

export const holdSeats = async (
  showId,
  seatIds
) => {
  const { data } =
    await api.post(
      "/seat-holds/multi",
      {
        showId,
        seatIds,
      }
    );

  return data;
};

/* ============================================================
   BOOKINGS
   ============================================================ */

export const confirmBooking =
  async (
    showId,
    seatIds,
    holdToken
  ) => {
    const { data } =
      await api.post(
        "/bookings/confirm",
        {
          showId,
          seatIds,
          holdToken,
        }
      );

    return data;
  };

export const getMyBookings =
  async () => {
    const { data } =
      await api.get(
        "/bookings/my"
      );

    return data;
  };

export const getTicket =
  async (bookingId) => {
    const { data } =
      await api.get(
        `/bookings/${bookingId}/ticket`
      );

    return data;
  };

export const cancelBooking =
  async (bookingId) => {
    const { data } =
      await api.post(
        `/bookings/${bookingId}/cancel`
      );

    return data;
  };

/* ============================================================
   WAITLIST
   ============================================================ */

export const joinWaitlist =
  async (
    showId,
    categoryId
  ) => {
    const { data } =
      await api.post(
        "/waitlist/join",
        {
          showId,
          categoryId,
        }
      );

    return data;
  };

export const getWaitlist =
  async (
    showId,
    categoryId
  ) => {
    const { data } =
      await api.get(
        `/waitlist/${showId}/${categoryId}`
      );

    return data;
  };

export const acceptWaitlistOffer =
  async (
    waitlistId,
    offerToken
  ) => {
    const { data } =
      await api.post(
        `/waitlist/${waitlistId}/accept`,
        {
          offerToken,
        }
      );

    return data;
  };

/* ============================================================
   DEFAULT EXPORT
   ============================================================ */

export default api;