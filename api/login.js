import { login } from "../lib/handlers.js";
export default { fetch(request) { return login(request); } };
