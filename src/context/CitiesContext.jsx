import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";

const BASE_URL = "http://localhost:8000";

const CitiesContext = createContext();

// Creating the Reducer Function:
function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return {
        ...state,
        isLoading: action.payload,
      };
    // break

    case "cities/loaded":
      return {
        ...state,
        isLoading: false,
        cities: action.payload,
      };
    // break;

    case "city/loaded":
      return { ...state, isLoading: false, currentCity: action.payload };
    // break;

    case "city/created":
      return {
        ...state,
        isLoading: false,
        cities: [...state.cities, action.payload],
        currentCity: action.payload,
      };
    // break;

    case "city/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity: {},
      };
    // break;

    case "rejected":
      return { ...state, isLoading: false, error: action.payload };

    default:
      throw new Error("Unknown action type");
  }
}

// Creating Initial State, as always:
const initialState = {
  cities: [],
  isLoading: false,
  currentCity: {},
  error: "", //added error
};

function CitiesProvider({ children }) {
  // const [cities, setCities] = useState([]);
  // const [isLoading, setIsLoading] = useState(false);
  // const [currentCity, setCurrentCity] = useState({});

  const [{ cities, isLoading, currentCity, error }, dispatch] = useReducer(
    reducer,
    initialState,
  );

  useEffect(() => {
    async function fetchCities() {
      try {
        // Now let's use these
        dispatch({ type: "loading" });
        // setIsLoading(true);
        const res = await fetch(`${BASE_URL}/cities`);
        const data = await res.json();
        // setCities(data);
        dispatch({ type: "cities/loaded", payload: data });
      } catch {
        // alert("There was an error loading data..");
        dispatch({
          type: "rejected",
          payload: "There was an error loading cities..",
        });
      }
      // finally {
      //   setIsLoading(false);
      // }
    }
    fetchCities();
  }, []);

  async function getCity(id) {
    if (Number(id) === currentCity.id) return;
    try {
      // setIsLoading(true);
      dispatch({ type: "loading" });
      const res = await fetch(`${BASE_URL}/cities/${id}`);
      const data = await res.json();

      // setCurrentCity(data);
      dispatch({ type: "city/loaded", payload: data });
    } catch {
      // alert("There was an error loading data..");
      dispatch({
        type: "rejected",
        payload: "There was an error loading the city..",
      });
    }
    // finally {
    //   setIsLoading(false);
    // }
  }

  async function createCity(newCity) {
    try {
      // setIsLoading(true);
      dispatch({ type: "loading" });

      const res = await fetch(`${BASE_URL}/cities`, {
        method: "POST",
        body: JSON.stringify(newCity),
        headers: { "Content-Type": "application/json" },
      });
      // `data` here is the `newCity` basically
      const data = await res.json();
      console.log(data);
      // setCities((cities) => [...cities, data]);
      dispatch({ type: "city/created", payload: data });
    } catch {
      // alert("There was an error creating city.");
      dispatch({
        type: "rejected",
        payload: "There was an error creating the city..",
      });
    }
    // finally {
    //   setIsLoading(false);
    // }
  }

  async function deleteCity(id) {
    try {
      // setIsLoading(true);
      dispatch({ type: "loading" });

      // Deleting City with ID from the fake API:
      await fetch(`${BASE_URL}/cities/${id}`, {
        method: "DELETE",
      });

      // Deleting City with ID from State:
      dispatch({ type: "city/deleted", payload: id });
    } catch {
      // alert("There was an error deleting city.");
      dispatch({
        type: "rejected",
        payload: "There was an error deleting the city..",
      });
    }
    // finally {
    //   setIsLoading(false);
    // }
  }

  return (
    <CitiesContext.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        error,
        getCity,
        createCity,
        deleteCity,
      }}
    >
      {children}
    </CitiesContext.Provider>
  );
}

function useCities() {
  const value = useContext(CitiesContext);

  if (value === undefined) {
    throw new Error("CitiesContext was used outside the CitiesProvider");
  }
  return value;
}

export { CitiesProvider, useCities };
