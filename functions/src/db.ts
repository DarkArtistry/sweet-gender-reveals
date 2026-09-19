import { getFirestore } from "firebase-admin/firestore";

// Emulator uses the default database; production uses the named one
const isEmulator = process.env.FUNCTIONS_EMULATOR === "true";
export const db = isEmulator ? getFirestore() : getFirestore("sweet-gender-reveals");
