import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from 'bcryptjs'
import { connectMongoBD } from "@/app/lib/mongodb";
import User from "@/app/models/user";

// Shared NextAuth settings (used by the auth route and by server-side session checks).
export const authOptions = {
    providers: [
        CredentialsProvider({
            name: "credentials",
            credentials: {},
            async authorize(credentials) {
                const { email, password } = credentials || {};
                if (!email || !password) return null;
                try {
                    await connectMongoBD();
                    const user = await User.findOne({ email: String(email).trim() })
                    if (!user) return null;
                    const passwordMatch = await bcrypt.compare(String(password), user.password)
                    if (!passwordMatch) return null;
                    return user
                } catch (error) {
                    console.log("auth error:", error.message);
                    return null
                }
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                return {
                    ...token,
                    role: user.role,
                    acId: String(user._id),
                    ...(user.role !== 'superadmin' ? { school: user.school } : {}),
                    ...(user.standard ? { grade: user.standard } : {}),
                }
            }
            return token
        },
        async session({ session, token }) {
            await connectMongoBD()
            const userdata = await User.findById(token.acId).select('_id')
            return {
                ...session,
                user: {
                    ...session.user,
                    role: token.role,
                    acId: token.acId,
                    ...(token.school ? { school: token.school } : {}),
                    ...(token.grade ? { grade: token.grade } : {}),
                    // false once the account is deleted, so the client signs out
                    auth: userdata ? true : false,
                }
            }
        }
    },
    session: {
        strategy: "jwt",
        maxAge: 7 * 24 * 60 * 60, // a week
    },
    secret: process.env.NEXTAUTH_SECRET,
    pages: {
        signIn: "/signin"
    },
}
