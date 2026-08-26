import "./App.css";
import { Route, Routes } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import BlogPost from "./pages/BlogPost";

function App() {
  return (
    <div>
      <Routes>
        <Route element={<Home />} path="/" />
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
      <ScrollToTop />
    </div>
  );
}

export default App;
