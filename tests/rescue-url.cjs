// Run the original mission regression suite on the bonus trail.
const url = new URL(process.env.URL || "http://localhost:3000/");
url.searchParams.set("rescue", "1");
module.exports = url.href;
