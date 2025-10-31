import { RouterProvider } from 'react-router'
import router from './routes/index.route'
import { Theme } from "@radix-ui/themes";
import "@radix-ui/themes/styles.css";
import './App.css'

function App() {

  return (
    <>
    	<Theme>
        <RouterProvider router={router} />,
      </Theme>
    </>
  )
}

export default App
