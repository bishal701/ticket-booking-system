import QRCode from "qrcode";
import Booking from "../models/Booking";

export const generateBookingTicket = async (
    bookingId: string
) => {
    const booking = await Booking.findById(bookingId)
        .populate({
            path: "showId",
            populate: [
                {
                    path: "eventId",
                    select: "title type",
                },
                {
                    path: "venueId",
                    select: "name location",
                },
            ],
        })
        .populate(
            "seats.categoryId",
            "name description"
        )
        .lean();

    if (!booking) {
        throw new Error("Booking not found");
    }

    if (booking.status !== "CONFIRMED") {
        throw new Error(
            "Only confirmed bookings can generate tickets"
        );
    }

    const show = booking.showId as any;

    const payload = {
        bookingId: booking._id.toString(),
        bookingReference: booking.bookingReference,

        event: {
            id: show.eventId._id.toString(),
            title: show.eventId.title,
            type: show.eventId.type,
        },

        venue: {
            id: show.venueId._id.toString(),
            name: show.venueId.name,
            location: show.venueId.location,
        },

        show: {
            id: show._id.toString(),
            startAt: show.startAt,
            endAt: show.endAt,
        },

        seats: booking.seats.map((seat: any) => ({
            seatId: seat.seatId.toString(),
            showSeatId: seat.showSeatId.toString(),
            seatNumber: seat.seatNumber,
            categoryId:
                seat.categoryId._id.toString(),
            category:
                seat.categoryId.name,
            price: seat.price,
        })),

        totalAmount: booking.totalAmount,
    };

    const qrData = JSON.stringify(payload);

    const qrDataUrl = await QRCode.toDataURL(
        qrData,
        {
            errorCorrectionLevel: "M",
            margin: 2,
            width: 500,
        }
    );

    return {
        bookingId: booking._id.toString(),
        bookingReference:
            booking.bookingReference,

        status: booking.status,

        payload,

        qrDataUrl,
    };
};