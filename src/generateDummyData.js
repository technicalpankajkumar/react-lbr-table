export const generateDummyData=(count = 1000)=> {
  const firstNames = ["John", "Jane", "Alex", "Sam", "Chris", "Pankaj", "Ravi", "Priya", "Anita", "Raj"];
  const lastNames = ["Smith", "Doe", "Kumar", "Singh", "Verma", "Patel", "Sharma", "Gupta", "Nair", "Rao"];
  const roles = ["Developer", "Manager", "Designer", "QA", "DevOps"];
  const statuses = ["Active", "Inactive", "Pending"];

  const data = [];

  for (let i = 1; i <= count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const age = Math.floor(Math.random() * 30) + 20; // 20–50
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const role = roles[Math.floor(Math.random() * roles.length)];

    data.push({
      id: i,
      firstName,
      lastName,
      age,
      email,
      status,
      role,
    });
  }

  return data;
}