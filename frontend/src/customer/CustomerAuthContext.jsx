import { createContext, useContext, useEffect, useState } from "react";
import { api, getCustomerToken, setCustomerToken } from "../api";

const CustomerAuthContext = createContext(null);

export function CustomerAuthProvider({ children }) {
  const [customer, setCustomer] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = getCustomerToken();
    if (!token) {
      setReady(true);
      return;
    }
    api.customerMe()
      .then((data) => setCustomer(data.customer))
      .catch(() => setCustomerToken(null))
      .finally(() => setReady(true));
  }, []);

  const signup = async (name, email, password) => {
    const data = await api.customerSignup({ name, email, password });
    setCustomerToken(data.token);
    setCustomer(data.customer);
    return data.customer;
  };

  const login = async (email, password) => {
    const data = await api.customerLogin({ email, password });
    setCustomerToken(data.token);
    setCustomer(data.customer);
    return data.customer;
  };

  const logout = () => {
    setCustomerToken(null);
    setCustomer(null);
  };

  return (
    <CustomerAuthContext.Provider value={{ customer, ready, signup, login, logout }}>
      {children}
    </CustomerAuthContext.Provider>
  );
}

export function useCustomerAuth() {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error("useCustomerAuth must be used within CustomerAuthProvider");
  return ctx;
}
