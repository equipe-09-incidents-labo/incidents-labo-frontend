import { Link } from "react-router-dom";

export default function CarteLien({ to, titre, children }) {
  return (
    <li className="carte">
      <Link to={to}>
        <h2>{titre}</h2>
        {children}
      </Link>
    </li>
  );
}
