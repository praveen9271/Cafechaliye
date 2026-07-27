/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import API from "../services/api.js";
import { fallbackMenu } from "../data/fallbackMenu.js";

const MenuContext = createContext(null);

export const MenuProvider = ({ children }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshMenu = async () => {
    setLoading(true);
    try {
      const response = await API.get("/menu");
      setMenuItems(response.data);
      setError("");
    } catch (requestError) {
      console.error(requestError);
      setMenuItems(fallbackMenu);
      setError("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    API.get("/menu")
      .then((response) => {
        if (!active) return;
        setMenuItems(response.data);
        setError("");
      })
      .catch((requestError) => {
        console.error(requestError);
        if (!active) return;
        setMenuItems(fallbackMenu);
        setError("");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const categories = useMemo(
    () => ["All", ...new Set(menuItems.map((item) => item.category))],
    [menuItems],
  );

  return (
    <MenuContext.Provider value={{ categories, error, loading, menuItems, refreshMenu }}>
      {children}
    </MenuContext.Provider>
  );
};

export const useMenu = () => useContext(MenuContext);
