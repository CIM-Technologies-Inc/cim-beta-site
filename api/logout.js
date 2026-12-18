import { logout } from "../lib/handlers.js";
export default { fetch(request) { return logout(request); } };
