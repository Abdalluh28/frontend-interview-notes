import NextAuth from "next-auth";
import Google from "next-auth/providers/google"
import { createGuest, getGuest } from "./data-service";


const authConfig = {
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET
        })
    ],
    callbacks: {
        authorized({ auth, request }) {
            return !!auth?.user;
            // !! this is a trick to convert value to boolean 
        },
        async signIn({ user, account, profile, credentials }) {
            try {
                const existingGuest = await getGuest(user.email);

                if (!existingGuest) {
                    await createGuest({
                        email: user.email,
                        fullName: user.name
                    })
                }

                return true;
            } catch (error) {
                console.log(error);
                return false;
            }
        },
        async session({ session, user }) {
            const guest = await getGuest(session.user.email);
            if (guest) {
                session.user.guestId = guest.id;
            }
            return session;
        }
    },
    pages: {
        signIn: '/login'
    }
}

export const {
    auth,
    handlers: { GET, POST },
    signIn,
    signOut
} = NextAuth(authConfig);