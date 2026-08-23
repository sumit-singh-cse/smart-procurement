const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

const PORT = process.env.PORT || 5000;


// =================================================
// MIDDLEWARE
// =================================================

app.use(cors());

app.use(express.json());


// =================================================
// MONGODB CONNECTION
// =================================================

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {

        console.log("MongoDB Atlas connected successfully");

    })
    .catch((error) => {

        console.error(
            "MongoDB connection failed:",
            error.message
        );

    });


// =================================================
// FARMER SCHEMA
// =================================================

const farmerSchema = new mongoose.Schema(
    {

        name: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        email: {
            type: String,
            default: "",
            trim: true
        },

        password: {
            type: String,
            required: true
        }

    },
    {
        timestamps: true
    }
);


const Farmer =
    mongoose.model(
        "Farmer",
        farmerSchema
    );


// =================================================
// BOOKING SCHEMA
// =================================================

const bookingSchema = new mongoose.Schema(
    {

        bookingId: {
            type: String,
            required: true,
            unique: true
        },

        farmerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Farmer",
            required: true
        },

        farmerName: {
            type: String,
            required: true
        },

        centre: {
            type: String,
            required: true
        },

        date: {
            type: String,
            required: true
        },

        time: {
            type: String,
            required: true
        },

        produce: {
            type: String,
            required: true
        },

        quantity: {
            type: Number,
            required: true
        },

        queuePosition: {
            type: Number,
            default: 0
        },

        status: {
            type: String,
            default: "Waiting in Queue"
        },

        paymentStatus: {
            type: String,
            default: "Pending"
        },

        paymentAmount: {
            type: Number,
            default: 0
        }

    },
    {
        timestamps: true
    }
);


const Booking =
    mongoose.model(
        "Booking",
        bookingSchema
    );


// =================================================
// HELPER FUNCTIONS
// =================================================

function generateFarmerId() {

    return (
        "F" +
        Math.floor(
            10000 +
            Math.random() * 90000
        )
    );

}


function generateBookingId() {

    return (
        "SP" +
        Math.floor(
            10000 +
            Math.random() * 90000
        )
    );

}


// =================================================
// HOME / TEST
// =================================================

app.get("/", (req, res) => {

    res.json({

        success: true,

        message:
            "Smart Procurement Backend is running",

        database:
            mongoose.connection.readyState === 1
                ? "Connected"
                : "Disconnected"

    });

});


// =================================================
// FARMER REGISTER
// =================================================

app.post(
    "/api/farmers/register",
    async (req, res) => {

        try {

            const {
                name,
                phone,
                email,
                password
            } = req.body;


            if (
                !name ||
                !phone ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Name, phone and password are required."

                });

            }


            if (!/^\d{10}$/.test(phone)) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Phone number must contain exactly 10 digits."

                });

            }


            const existingFarmer =
                await Farmer.findOne({
                    phone: phone
                });


            if (existingFarmer) {

                return res.status(409).json({

                    success: false,

                    message:
                        "Farmer with this phone number already exists."

                });

            }


            const farmer =
                await Farmer.create({

                    name:
                        name.trim(),

                    phone:
                        phone,

                    email:
                        email
                            ? email.trim()
                            : "",

                    password:
                        password

                });


            res.status(201).json({

                success: true,

                message:
                    "Farmer registered successfully.",

                farmer: {

                    id:
                        farmer._id,

                    name:
                        farmer.name,

                    phone:
                        farmer.phone,

                    email:
                        farmer.email

                }

            });

        }
        catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                message:
                    "Server error while registering farmer."

            });

        }

    }
);


// =================================================
// FARMER LOGIN
// =================================================

app.post(
    "/api/farmers/login",
    async (req, res) => {

        try {

            const {
                phone,
                password
            } = req.body;


            if (
                !phone ||
                !password
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Phone number and password are required."

                });

            }


            const farmer =
                await Farmer.findOne({
                    phone: phone
                });


            if (!farmer) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Farmer account not found."

                });

            }


            if (
                farmer.password !==
                password
            ) {

                return res.status(401).json({

                    success: false,

                    message:
                        "Invalid password."

                });

            }


            res.json({

                success: true,

                message:
                    "Login successful.",

                farmer: {

                    id:
                        farmer._id,

                    name:
                        farmer.name,

                    phone:
                        farmer.phone,

                    email:
                        farmer.email

                }

            });

        }
        catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                message:
                    "Server error during login."

            });

        }

    }
);


// =================================================
// GET FARMER PROFILE
// =================================================

app.get(
    "/api/farmers/:farmerId",
    async (req, res) => {

        try {

            const farmer =
                await Farmer.findById(
                    req.params.farmerId
                ).select("-password");


            if (!farmer) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Farmer not found."

                });

            }


            res.json({

                success: true,

                farmer:
                    farmer

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// BOOK SLOT
// =================================================

app.post(
    "/api/bookings",
    async (req, res) => {

        try {

            const {
                farmerId,
                centre,
                date,
                time,
                produce,
                quantity
            } = req.body;


            if (
                !farmerId ||
                !centre ||
                !date ||
                !time ||
                !produce ||
                !quantity
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "All booking details are required."

                });

            }


            const farmer =
                await Farmer.findById(
                    farmerId
                );


            if (!farmer) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Farmer not found."

                });

            }


            const totalBookings =
                await Booking.countDocuments();


            const booking =
                await Booking.create({

                    bookingId:
                        generateBookingId(),

                    farmerId:
                        farmer._id,

                    farmerName:
                        farmer.name,

                    centre:
                        centre,

                    date:
                        date,

                    time:
                        time,

                    produce:
                        produce,

                    quantity:
                        Number(quantity),

                    queuePosition:
                        totalBookings + 1,

                    status:
                        "Waiting in Queue",

                    paymentStatus:
                        "Pending",

                    paymentAmount:
                        0

                });


            res.status(201).json({

                success: true,

                message:
                    "Slot booked successfully.",

                booking:
                    booking

            });

        }
        catch (error) {

            console.error(error);

            res.status(500).json({

                success: false,

                message:
                    "Server error while booking slot."

            });

        }

    }
);


// =================================================
// GET ALL BOOKINGS
// =================================================

app.get(
    "/api/bookings",
    async (req, res) => {

        try {

            const bookings =
                await Booking.find()
                    .sort({
                        createdAt: -1
                    });


            res.json({

                success: true,

                count:
                    bookings.length,

                bookings:
                    bookings

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// GET FARMER BOOKINGS
// =================================================

app.get(
    "/api/farmers/:farmerId/bookings",
    async (req, res) => {

        try {

            const bookings =
                await Booking.find({

                    farmerId:
                        req.params.farmerId

                }).sort({
                    createdAt: -1
                });


            res.json({

                success: true,

                count:
                    bookings.length,

                bookings:
                    bookings

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// GET BOOKING BY ID
// =================================================

app.get(
    "/api/bookings/:bookingId",
    async (req, res) => {

        try {

            const booking =
                await Booking.findOne({

                    bookingId:
                        req.params.bookingId

                });


            if (!booking) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Booking not found."

                });

            }


            res.json({

                success: true,

                booking:
                    booking

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// LIVE QUEUE
// =================================================

app.get(
    "/api/queue/:bookingId",
    async (req, res) => {

        try {

            const booking =
                await Booking.findOne({

                    bookingId:
                        req.params.bookingId

                });


            if (!booking) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Booking not found."

                });

            }


            const activeBookings =
                await Booking.find({

                    status:
                        "Waiting in Queue",

                    centre:
                        booking.centre,

                    date:
                        booking.date

                }).sort({
                    createdAt: 1
                });


            const index =
                activeBookings.findIndex(
                    item =>
                        item.bookingId ===
                        booking.bookingId
                );


            const position =
                index >= 0
                    ? index + 1
                    : 0;


            const waitingTime =
                position * 5;


            res.json({

                success: true,

                queue: {

                    bookingId:
                        booking.bookingId,

                    position:
                        position,

                    estimatedWaitingTime:
                        waitingTime,

                    status:
                        booking.status

                }

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// TRACK STATUS
// =================================================

app.get(
    "/api/status/:bookingId",
    async (req, res) => {

        try {

            const booking =
                await Booking.findOne({

                    bookingId:
                        req.params.bookingId

                });


            if (!booking) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Booking not found."

                });

            }


            res.json({

                success: true,

                status: {

                    bookingId:
                        booking.bookingId,

                    centre:
                        booking.centre,

                    date:
                        booking.date,

                    time:
                        booking.time,

                    produce:
                        booking.produce,

                    quantity:
                        booking.quantity,

                    procurementStatus:
                        booking.status,

                    paymentStatus:
                        booking.paymentStatus,

                    paymentAmount:
                        booking.paymentAmount

                }

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// ADMIN LOGIN
// =================================================

app.post(
    "/api/admin/login",
    (req, res) => {

        const {
            adminId,
            password
        } = req.body;


        if (
            adminId === "admin" &&
            password === "admin123"
        ) {

            return res.json({

                success: true,

                message:
                    "Admin login successful."

            });

        }


        res.status(401).json({

            success: false,

            message:
                "Invalid Admin ID or Password."

        });

    }
);


// =================================================
// ADMIN DASHBOARD
// =================================================

app.get(
    "/api/admin/dashboard",
    async (req, res) => {

        try {

            const totalFarmers =
                await Farmer.countDocuments();


            const totalBookings =
                await Booking.countDocuments();


            const activeQueue =
                await Booking.countDocuments({

                    status:
                        "Waiting in Queue"

                });


            const completedProcurement =
                await Booking.countDocuments({

                    status:
                        "Completed"

                });


            const recentBookings =
                await Booking.find()
                    .sort({
                        createdAt: -1
                    })
                    .limit(10);


            res.json({

                success: true,

                dashboard: {

                    totalFarmers:
                        totalFarmers,

                    totalBookings:
                        totalBookings,

                    activeQueue:
                        activeQueue,

                    completedProcurement:
                        completedProcurement

                },

                recentBookings:
                    recentBookings

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// ADMIN - GET FARMERS
// =================================================

app.get(
    "/api/admin/farmers",
    async (req, res) => {

        try {

            const farmers =
                await Farmer.find()
                    .select("-password")
                    .sort({
                        createdAt: -1
                    });


            res.json({

                success: true,

                count:
                    farmers.length,

                farmers:
                    farmers

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// ADMIN - UPDATE PROCUREMENT STATUS
// =================================================

app.patch(
    "/api/admin/bookings/:bookingId/status",
    async (req, res) => {

        try {

            const {
                status
            } = req.body;


            const allowedStatuses = [

                "Waiting in Queue",

                "In Procurement",

                "Procurement Completed",

                "Completed",

                "Cancelled"

            ];


            if (
                !allowedStatuses.includes(
                    status
                )
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid procurement status."

                });

            }


            const booking =
                await Booking.findOneAndUpdate(

                    {
                        bookingId:
                            req.params.bookingId
                    },

                    {
                        status:
                            status
                    },

                    {
                        new: true
                    }

                );


            if (!booking) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Booking not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Procurement status updated successfully.",

                booking:
                    booking

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// ADMIN - UPDATE PAYMENT
// =================================================

app.patch(
    "/api/admin/bookings/:bookingId/payment",
    async (req, res) => {

        try {

            const {
                paymentStatus,
                paymentAmount
            } = req.body;


            if (
                paymentStatus !== "Pending" &&
                paymentStatus !== "Paid"
            ) {

                return res.status(400).json({

                    success: false,

                    message:
                        "Invalid payment status."

                });

            }


            const booking =
                await Booking.findOneAndUpdate(

                    {
                        bookingId:
                            req.params.bookingId
                    },

                    {

                        paymentStatus:
                            paymentStatus,

                        paymentAmount:
                            paymentAmount !== undefined
                                ? Number(paymentAmount)
                                : 0

                    },

                    {
                        new: true
                    }

                );


            if (!booking) {

                return res.status(404).json({

                    success: false,

                    message:
                        "Booking not found."

                });

            }


            res.json({

                success: true,

                message:
                    "Payment information updated successfully.",

                booking:
                    booking

            });

        }
        catch (error) {

            res.status(500).json({

                success: false,

                message:
                    "Server error."

            });

        }

    }
);


// =================================================
// SERVER
// =================================================

app.listen(PORT, () => {

    console.log(
        `Smart Procurement Backend running at http://localhost:${PORT}`
    );

});