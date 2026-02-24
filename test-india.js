async function test() {
  console.log("🚀 Testing India Scan...");
  const res = await fetch('http://localhost:3000/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ country: "India" })
  });
  const data = await res.json();
  console.log("Analysis Result:", JSON.stringify(data, null, 2));
}
test();
