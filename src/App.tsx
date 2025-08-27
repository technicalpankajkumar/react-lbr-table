
import { useState } from 'react';
import './App.css'
import DynamicTable from './Table'

function App() {
    const [tableData, setTableData] = useState([
        {
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          age: 28,
          email: 'john.doe@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 2,
          firstName: 'Jane',
          lastName: 'Smith',
          age: 34,
          email: 'jane.smith@example.com',
          status: 'Inactive',
          role: 'Designer',
        },
        {
          id: 3,
          firstName: 'Michael',
          lastName: 'Johnson',
          age: 41,
          email: 'michael.j@example.com',
          status: 'Active',
          role: 'Manager',
        },
        {
          id: 4,
          firstName: 'Emily',
          lastName: 'Brown',
          age: 26,
          email: 'emily.brown@example.com',
          status: 'Pending',
          role: 'QA',
        },
        {
          id: 5,
          firstName: 'Daniel',
          lastName: 'Williams',
          age: 38,
          email: 'daniel.w@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 6,
          firstName: 'Sophia',
          lastName: 'Davis',
          age: 29,
          email: 'sophia.d@example.com',
          status: 'Inactive',
          role: 'Support',
        },
        {
          id: 7,
          firstName: 'David',
          lastName: 'Miller',
          age: 32,
          email: 'david.m@example.com',
          status: 'Active',
          role: 'Designer',
        },
        {
          id: 8,
          firstName: 'Olivia',
          lastName: 'Wilson',
          age: 30,
          email: 'olivia.w@example.com',
          status: 'Active',
          role: 'HR',
        },
        {
          id: 9,
          firstName: 'James',
          lastName: 'Taylor',
          age: 45,
          email: 'james.t@example.com',
          status: 'Pending',
          role: 'CTO',
        },
        {
          id: 10,
          firstName: 'Isabella',
          lastName: 'Anderson',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 11,
          firstName: 'Isabella',
          lastName: 'Anderson',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 12,
          firstName: 'Isabella',
          lastName: 'Anderson',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 13,
          firstName: 'Isabella',
          lastName: 'Anderson',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 14,
          firstName: 'Isabella',
          lastName: 'Anderson',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 15,
          firstName: 'Isabella',
          lastName: 'Anderson',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 16,
          firstName: 'Isabella',
          lastName: 'Anderson',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 17,
          firstName: 'Isabella',
          lastName: 'Anderson',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 18,
          firstName: 'kek',
          lastName: 'raj',
          age: 27,
          email: 'isabella.a@example.com',
          status: 'Active',
          role: 'Developer',
        },
        {
          id: 19,
          firstName: 'sionoo',
          lastName: 'meko',
          age: 27,
          email: 'isabella.a@gmail.com',
          status: 'Active',
          role: 'Engineer',
        },
        {
          id: 20,
          firstName: 'REkmo',
          lastName: 'grkuo',
          age: 27,
          email: 'ksls.a@jio.com',
          status: 'Active',
          role: 'Developer',
        },
      ]);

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
