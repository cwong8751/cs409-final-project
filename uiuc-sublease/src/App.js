import logo from './logo.svg';
import './App.css';
import PostListingPage from './PostListing';
import TopBar from './TopBar';
import { BrowserRouter, Routes, Route } from "react-router-dom"
import PostSuccessPage from './PostSuccess';
import ListingDetailPage from './ListingDetail';

function App() {
  return (
    <BrowserRouter>
      <TopBar />
      <Routes>
          <Route path="/post" element={<PostListingPage />} />
          <Route path="/postsuccess" element={<PostSuccessPage />} />
          <Route path="/listingdetail/:id" element={<ListingDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
