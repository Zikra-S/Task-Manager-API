import app from "./app.js";
import { load } from "./db.js";

const PORT = process.env.PORT || 3000;

await load();

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server listening on port ${PORT}`);
});
