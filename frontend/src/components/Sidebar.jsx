import { Link } from "react-router-dom";

const Sidebar = () => {
    return (
        <div className="bg-light p-3" style={{ height: "100vh" }}>
            <Link to="/pets">Mascotas</Link><br />
            <Link to="/appointments">Citas</Link><br />
            <Link to="/products">Productos</Link><br />
            <Link to="/orders">Compras</Link><br />
            <Link to="/notifications">Notificaciones</Link>
        </div>
    );
};

export default Sidebar;