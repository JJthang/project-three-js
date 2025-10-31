import React from 'react'
import { Outlet } from 'react-router'

type Props = {
}

const MainLayout: React.FC<Props> = () => {

  return (
    <div className='w-full h-full'>
      <Outlet />
    </div>
  )
}

export default MainLayout