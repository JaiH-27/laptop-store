import PocketBase from "pocketbase";

// one PocketBase client shared by all the API routes
const pb = new PocketBase(process.env.POCKETBASE_URL || "http://127.0.0.1:8090");

// stop the SDK cancelling requests when two run at the same time
pb.autoCancellation(false);

// log in as the superuser so the API routes can read/write the products collection
export async function authenticate() {
  if (pb.authStore.isValid) return;

  await pb
    .collection("_superusers")
    .authWithPassword(process.env.PB_ADMIN_EMAIL as string, process.env.PB_ADMIN_PASSWORD as string);
}

export default pb;
