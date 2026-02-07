import { useState } from "react";
import { useAppContext } from "./Context/Context";
import Login from "./components/Login/Login";
import Navbar from "./components/Navbar/Navbar";
import ItemList from "./components/ItemList/ItemList";
import Cart from "./components/Cart/Cart";
import OrderHistory from "./components/OrderHistory/OrderHistory";
import Toast from "./components/Toast/Toast";
import "./App.css";

const App = () => {
  const { token } = useAppContext();
  const [currentPage, setCurrentPage] = useState("items"); // items, cart, orders

  const handleCheckoutSuccess = () => {
    setCurrentPage("items");
  };

  const renderPage = () => {
    switch (currentPage) {
      case "cart":
        return (
          <Cart
            onBack={() => setCurrentPage("items")}
            onCheckoutSuccess={handleCheckoutSuccess}
          />
        );
      case "orders":
        return (
          <OrderHistory onBack={() => setCurrentPage("items")} />
        );
      default:
        return <ItemList />;
    }
  };

  return (
    <div className="app">
      {!token ? (
        <Login />
      ) : (
        <>
          <Navbar
            onNavigate={setCurrentPage}
            currentPage={currentPage}
          />
          <main className="main-content">
            {renderPage()}
          </main>
        </>
      )}
      <Toast />
    </div>
  );
};

export default App;