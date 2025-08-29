
import { useState } from 'react';
import './App.css'
import DynamicTable from './Table'
import {generateDummyData} from './generateDummyData.js'
function App() {
  const [tableData, setTableData] = useState(generateDummyData());

  return (
    <>
      <DynamicTable
        isLoading={false}
      columns={[
          {
            accessorKey: 'id',
            header: 'ID',
            meta: {
              filterOperators: ['=', '!=', '>', '<'], // only numeric ops
              // dataType: 'number' // optional hint for you/use in UI if needed
            }
          },
          {
            accessorKey: 'status',
            header: 'Status',
            meta: {
              filterOperators: ['=', '!=', 'in'],
              filterOptions: ['Active', 'Inactive', 'Pending'] // renders multi-select
            }
          },
          {
            accessorKey: 'firstName',
            header: 'First Name',
            meta: {
              filterOperators: ['like', '=', '!='], // string operators
            }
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
            accessorKey: 'role',
            header: 'Role',
          },
        ]}
        data={tableData}
        onRowOrderChange={(newOrder) => setTableData(newOrder)} // <-- update parent state
        pinnedColumns={{ left: ['select', 'id', 'firstName'], right: ['status'] }}
        enableColumnPinning
        enableColumnPinningUI={true}
        enableAdvancedFilterUI={true}
      />
    </>
  )
}

export default App
