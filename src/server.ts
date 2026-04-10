import app from "./app";
import { config } from "./config/env";

// this is the only place we actually start the server
app.listen(config.port, () => {
  console.log(`Server running on port ${config.port}`);
});
