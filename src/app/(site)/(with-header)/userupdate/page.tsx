import { permanentRedirect } from "next/navigation";

// The old profile edit page: editing now happens in the cabinet's own window (with photo upload).
export default function Page() {
  permanentRedirect("/user?edit=1");
}
