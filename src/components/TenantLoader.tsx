// src/components/TenantLoader.tsx
import React, { useEffect } from "react";
import { useTenant } from "../context/TenantContext";
import Header from "./Header";

const TenantLoader: React.FC = () => {
  const { setTenant } = useTenant();

  useEffect(() => {
    // Simulate fetching tenant info
    const tenantFromAPI = {
      name: "ALTRUE Corp",
      logo: "/logos/testlogo.png",
      theme: {
        primary: "#0d47a1",
        secondary: "#ff6f00",
        background: "#fafafa",
      },
    };

    setTenant(tenantFromAPI);
  }, [setTenant]);

  return (
    <div>
      <Header />
      <p style={{ padding: "20px" }}>Welcome to the tenant-specific dashboard 🚀</p>
    </div>
  );
};

export default TenantLoader;
