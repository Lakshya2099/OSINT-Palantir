console.log("MONGODB_URI exists:", !!process.env.MONGODB_URI);
console.log("GOOGLE_API_KEY exists:", !!process.env.GOOGLE_API_KEY);
if (process.env.GOOGLE_API_KEY) {
  console.log("GOOGLE_API_KEY length:", process.env.GOOGLE_API_KEY.length);
}
