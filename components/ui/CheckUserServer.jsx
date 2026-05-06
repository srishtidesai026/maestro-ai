// components/CheckUserServer.jsx
import { checkUser } from "@/lib/checkUser";

export default async function CheckUserServer() {
    await checkUser();
    return null;
}