
import { useState } from 'react';
import './App.css'
import DynamicTable from './Table'
import {generateDummyData} from './generateDummyData.js'
function App() {
    const [tableData, setTableData] = useState(generateDummyData());

  return (
    <>
      <DynamicTable
      columns={[
        {
          accessorKey: 'id',
          header: 'ID',
        },
        {
          accessorKey: 'firstName',
          header: 'First Name',
        },
        {
          accessorKey: 'lastName',
          header: 'Last Name',
        },
        {
          accessorKey: 'age',
          header: 'Age',
        },
        {
          accessorKey: 'email',
          header: 'Email',
        },
        {
          accessorKey: 'status',
          header: 'Status',
        },
        {
          accessorKey: 'role',
          header: 'Role',
        },
      ]}
      data={tableData}
      onRowOrderChange={(newOrder) => setTableData(newOrder)} // <-- update parent state
    />
    </>
  )
}

export default App
