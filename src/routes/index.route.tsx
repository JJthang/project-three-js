import MainLayout from "@/layouts/MainLayout";
import { HomePage } from "@/pages/home";
import { createBrowserRouter } from "react-router";


const router = createBrowserRouter([
{
    path: "/",
    Component: MainLayout,
    children: [
      { index: true, Component: HomePage },
      // {
      //   path: "concerts",
      //   children: [
      //     { index: true, Component: ConcertsHome },
      //     { path: ":city", Component: ConcertsCity },
      //     { path: "trending", Component: ConcertsTrending },
      //   ],
      // },
    ],
  },
]);

export default router