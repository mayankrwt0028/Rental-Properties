import express from "express"
import cors from "cors"
import "dotenv/config"
import authRoutes from "./routes/auth.routes.js"
import propertyRoutes from "./routes/property.routes.js"
import inquiryRoute from "./routes/inquiry.routes.js"
import bookingRoutes from './routes/booking.routes.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get("/", (_req, res)=>{
  res.status(200).json({
    success: true,
    mesaage : "Property Rental API is Running"
  })
})

app.use("/api/auth",authRoutes)

app.use("/api/properties", propertyRoutes);

app.use("/api/inquiries", inquiryRoute);

app.use("/api/bookings", bookingRoutes);

const PORT = Number(process.env.PORT)||5000;
app.listen(PORT, ()=>{
  console.log(`Server is running on ${PORT}`)
})


