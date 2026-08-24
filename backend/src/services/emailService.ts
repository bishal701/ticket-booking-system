
import dotenv from "dotenv";
import nodemailer from "nodemailer";
dotenv.config();
// const smtpPort = Number(
//     process.env.SMTP_PORT || 587
// );
console.log("SMTP CONFIG:", {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT, 
    user: process.env.SMTP_USER,
});
// 
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});



export interface TicketEmailData {
    to: string;
    customerName: string;
    bookingReference: string;
    eventTitle: string;
    venueName: string;
    venueLocation: string;
    startAt: Date;
    endAt: Date;
    seats: {
        seatNumber: string;
        category: string;
        price: number;
    }[];
    totalAmount: number;
    qrDataUrl: string;
}

export const sendTicketEmail = async (
    data: TicketEmailData
): Promise<void> => {
    const base64Data = data.qrDataUrl.replace(
        /^data:image\/png;base64,/,
        ""
    );

    const qrBuffer = Buffer.from(
        base64Data,
        "base64"
    );

    const seatRows = data.seats
        .map(
            (seat) => `
                <tr>
                    <td>${seat.seatNumber}</td>
                    <td>${seat.category}</td>
                    <td>₹${seat.price}</td>
                </tr>
            `
        )
        .join("");

    await transporter.sendMail({
        from: `"Ticket Booking System" <${process.env.SMTP_USER}>`,
        to: data.to,
        subject: `Your Ticket - ${data.bookingReference}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 700px; margin: auto;">
                <h2>Booking Confirmed 🎉</h2>

                <p>Hello ${data.customerName},</p>

                <p>
                    Your booking has been confirmed successfully.
                </p>

                <h3>Booking Details</h3>

                <p>
                    <strong>Booking Reference:</strong>
                    ${data.bookingReference}
                </p>

                <p>
                    <strong>Event:</strong>
                    ${data.eventTitle}
                </p>

                <p>
                    <strong>Venue:</strong>
                    ${data.venueName}
                </p>

                <p>
                    <strong>Location:</strong>
                    ${data.venueLocation}
                </p>

                <p>
                    <strong>Start:</strong>
                    ${data.startAt.toISOString()}
                </p>

                <p>
                    <strong>End:</strong>
                    ${data.endAt.toISOString()}
                </p>

                <h3>Seats</h3>

                <table
                    border="1"
                    cellpadding="8"
                    cellspacing="0"
                    style="border-collapse: collapse; width: 100%;"
                >
                    <thead>
                        <tr>
                            <th>Seat</th>
                            <th>Category</th>
                            <th>Price</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${seatRows}
                    </tbody>
                </table>

                <h3>
                    Total: ₹${data.totalAmount}
                </h3>

                <p>
                    Your QR ticket is attached to this email.
                </p>

                <p>
                    Please present the QR code at the venue.
                </p>

                <p>
                    Regards,<br>
                    Ticket Booking System
                </p>
            </div>
        `,
        attachments: [
            {
                filename: `${data.bookingReference}.png`,
                content: qrBuffer,
                contentType: "image/png",
                cid: "ticketQr",
            },
        ],
    });
};
export const verifyEmailConnection =
    async (): Promise<void> => {
        try {
            await transporter.verify();

            console.log(
                "SMTP connection successful ✅"
            );
        } catch (error) {
            console.error(
                "SMTP connection failed ❌",
                error
            );
        }
    };