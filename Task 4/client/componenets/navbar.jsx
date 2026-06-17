import { FileText, Menu, Package2, ShieldCheck, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.js";
        </button>
        <nav className={`nav-links ${open ? "is-open" : ""}`}>
          <NavLink to="/" onClick={close}>Home</NavLink>
          <NavLink to="/blog" onClick={close}><FileText size={17} /> Blog</NavLink>
          <NavLink to="/products" onClick={close}><Package2 size={17} /> Products</NavLink>
          {isAdmin && <NavLink to="/admin" onClick={close}><ShieldCheck size={17} /> Admin</NavLink>}
          {user ? (
            <>
              <NavLink to="/profile" onClick={close}><UserRound size={17} /> {user.name.split(" ")[0]}</NavLink>
              <Button variant="outline" onClick={() => { logout(); close(); }}>Log out</Button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <Link className="button button-primary" to="/register" onClick={close}>Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}