import { Navigate } from "react-router";
import MainLayout from "../components/layout/MainLayout";
import Home from "../components/pages/Home";
import Conversations from "../components/pages/Conversations";
import Conversation from "../components/pages/Conversation";
import Contacts from "../components/pages/Contacts";
import Notifications from "../components/pages/Notifications";
import Profile from "../components/pages/Profile";
import Login from "../components/pages/Login";
import Register from "../components/pages/Register";
import ProtectedRoute from "./protectedroute";

const routes = [
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Home /> },
      { path: "home", element: <Home /> },
      { path: "home/conversations", element: <Conversations /> },
      { path: "home/conversation", element: <Conversation /> },
      { path: "home/conversation/:userId", element: <Conversation /> },
      { path: "home/conversations/:conversationId", element: <Conversation /> },
      { path: "home/contacts", element: <Contacts /> },
      { path: "home/notifications", element: <Notifications /> },
      { path: "home/profile", element: <Profile /> },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  {
    path: "*",
    element: <Navigate to="/home" replace />,
  },
];

export default routes;
