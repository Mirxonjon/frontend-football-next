"use client";

import { Link } from "@/lib/router-compat";
import PfMark from "./PfMark";

// eslint-disable-next-line react/prop-types
const Logo = (props) => (
  <Link
    to="/"
    {...props}
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      textDecoration: "none",
      color: "#0E3324",
    }}
    aria-label="Pro Football"
  >
    <PfMark />
    <span
      style={{
        fontSize: 18,
        fontWeight: 700,
        lineHeight: 1.1,
        color: "#000",
        whiteSpace: "nowrap",
      }}
    >
      Pro Football
    </span>
  </Link>
);
export default Logo;
