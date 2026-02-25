import * as admin from "firebase-admin";

// Initialize Firebase Admin
admin.initializeApp();

// Export all Cloud Functions
export { createCupcake } from "./createCupcake";
export { stripeWebhook } from "./stripeWebhook";
export { getCupcake } from "./getCupcake";
export { revealCupcake } from "./revealCupcake";
export { getUserCupcakes } from "./getUserCupcakes";
export { updateCupcake } from "./updateCupcake";
