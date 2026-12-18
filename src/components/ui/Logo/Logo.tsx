"use client";

import { Link } from "@/lib/router-compat";
import img from "./../../../assets/img/logoNew.png";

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
      color: "inherit",
    }}
    aria-label="Pro Football"
  >
    <img width={40} height={40} src={(img as any).src ?? img} alt="Pro Football" />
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
