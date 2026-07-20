import { createContext, useContext, useState, useEffect } from "react";
import bookingService from "./bookingService";
import { useAuth } from "../auth/AuthContext";
import { useLanguage } from "../../i18n/LanguageContext";

const BookingContext = createContext();

export function BookingProvider({ children }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchBookings = async () => {
    if (!user) {
      setBookings([]);
      return;
    }
    setIsLoading(true);
    try {
      const response = await bookingService.getBookings();
      if (response.status === "success") {
        setBookings(response.data);
      }
    } catch (err) {
      setError(t("booking.failedToLoad"));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const createBooking = async (bookingData) => {
    const response = await bookingService.createBooking(bookingData);
    if (response.status === "success") {
      setBookings((prev) => [response.data, ...prev]);
    }
    return response.data;
  };

  const deleteBooking = async (id) => {
    await bookingService.deleteBooking(id);
    setBookings((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        isLoading,
        error,
        createBooking,
        deleteBooking,
        fetchBookings,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const context = useContext(BookingContext);
  if (context === undefined)
    throw new Error("useBooking must be used within a BookingProvider");
  return context;
}
