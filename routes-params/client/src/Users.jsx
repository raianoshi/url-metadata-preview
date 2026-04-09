import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Users({ role }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const url = role ? `/api/users?role=${role}` : "/api/users";

    fetch(url)
      .then(res => res.json())
      .then(data => setUsers(data));
  }, [role]);

  return (
    <div>
      <h1>{role ? "Admins" : "All Users"}</h1>

      {users.map(user => (
        <div key={user.id}>
          <Link to={`/user/${user.id}`}>
            {user.name} ({user.role})
          </Link>
        </div>
      ))}
    </div>
  );
}

export default Users;