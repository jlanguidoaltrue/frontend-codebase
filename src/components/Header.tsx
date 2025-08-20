// src/components/Header.tsx
import React from "react";
import { useTenant } from "../context/TenantContext";

const Header: React.FC = () => {
  const { tenant } = useTenant();

  return (
    <header
      style={{
        background: tenant.theme.primary,
        color: "#fff",
        padding: "10px",
      }}
    >
      <img src={tenant.logo} alt="Tenant Logo" height={40} />
      <h1>{tenant.name}</h1>
    </header>
  );
};

export default Header;
