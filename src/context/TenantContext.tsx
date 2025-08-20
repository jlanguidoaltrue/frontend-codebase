// src/context/TenantContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";

// Define a type for tenant theme
interface TenantTheme {
  primary: string;
  secondary: string;
  background: string;
}

// Define the Tenant data shape
interface Tenant {
  name: string;
  logo: string;
  theme: TenantTheme;
}

// Define Context shape
interface TenantContextType {
  tenant: Tenant;
  setTenant: (tenant: Tenant) => void;
}

// Default values
const defaultTenant: Tenant = {
  name: "Default Tenant",
  logo: "/logos/default.png",
  theme: {
    primary: "#1976d2",
    secondary: "#ff4081",
    background: "#f5f5f5",
  },
};

// Create Context
const TenantContext = createContext<TenantContextType>({
  tenant: defaultTenant,
  setTenant: () => {},
});

// Provider component
export const TenantProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tenant, setTenant] = useState<Tenant>(defaultTenant);

  return (
    <TenantContext.Provider value={{ tenant, setTenant }}>
      {children}
    </TenantContext.Provider>
  );
};

// Custom hook
export const useTenant = () => useContext(TenantContext);
