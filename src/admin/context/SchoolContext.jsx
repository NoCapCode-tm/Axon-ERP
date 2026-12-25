
import React, {
  createContext,
  useContext,
  useState,
} from "react";

const SchoolContext = createContext(null);

export const SchoolProvider = ({ children }) => {
  const [school, setSchool] = useState(null);

  const loginSchool = (schoolData) => {
    setSchool(schoolData);
  };

  const logoutSchool = () => {
    setSchool(null);
  };

  return (
    <SchoolContext.Provider
      value={{
        school,
        setSchool,
        loginSchool,
        logoutSchool,
      }}
    >
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);

  if (!context) {
    throw new Error(
      "useSchool must be used inside SchoolProvider"
    );
  }

  return context;
};
