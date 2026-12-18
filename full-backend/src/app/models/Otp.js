import mongoose from "mongoose";

const Otpschema = new mongoose.Schema(
    {
        email:{
            type: String,
            required: true,
            lowercase: true,
            trim: true,
        },
        code:{
            type: String,
            required: true,
        },
        expiresAt:{
            type: Date,
            required: true,
            index: { expires: 0 },
        },
    },
{ timestamps: true }
)
export default mongoose.models.Otp || mongoose.model("Otp", Otpschema)