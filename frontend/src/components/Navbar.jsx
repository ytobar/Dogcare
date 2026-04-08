import { Link } from "react-router-dom";

const Navbar = () => {
    return (
        <nav className="navbar navbar-dark bg-dark">
            <span className="navbar-brand">DogCare</span>
            <Link to="/dashboard" className="btn btn-light">Inicio</Link>
        </nav>
    );
};

export default Navbar;