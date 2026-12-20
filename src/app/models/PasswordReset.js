import mongoose, { Schema } from "mongoose";

// One pending password-reset code per email. The code itself is stored hashed.
const passwordResetSchema = new Schema({
    email: { type: String, required: true, unique: true },
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    // MongoDB removes the record automatically once it expires
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { timestamps: true })

const PasswordReset = mongoose.models.PasswordReset || mongoose.model('PasswordReset', passwordResetSchema)

export default PasswordReset
