import React from 'react';
import { Link } from 'react-router-dom';
import '../../shared/style/project/navigation/footer.css';

{/*
{
    title: "Raccourcis rapides",
    links: [
        { to: "/dashboard", label: "Accueil" },
        { to: "/notifications", label: "Notifications" },
        { to: "/calendar", label: "Calendrier" },
        { to: "/stats", label: "Statistiques" },
        { to: "/reports", label: "Rapports" },
        { to: "/settings", label: "Paramètres" },
    ],
},
*/}

export function Footer({
                           columns = [],
                           brandName = "Mobius",
                           slogan = "Votre plateforme collaborative.",
                           version = "1.0.0"
                       }) {
    return (
        <footer>
            <section className="footerSection">
                {columns.map((col, idx) => (
                    <div key={idx}>
                        <h4>{col.title}</h4>
                        <ul>
                            {col.links.map((link, linkIdx) => (
                                <li key={linkIdx}>
                                    {link.external ? (
                                        <a href={link.to} target="_blank" rel="noreferrer">{link.label}</a>
                                    ) : (
                                        <Link to={link.to}>{link.label}</Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}

                <div className="footer-logo-wrap">
                    <img src={"@/shared/img/brand.png"}/>

                    <div className="fl-text">
                        <h2>{brandName}</h2>
                        <p className="fl-signature">{slogan}</p>
                    </div>
                </div>
            </section>

            <div className="separator" />

            <section className="footerSection footerSection2">
                <p>
                    Copyright © {new Date().getFullYear()} {brandName} | <Link to="/privacy">Politique de confidentialité</Link> | Version {version}
                </p>
            </section>
        </footer>
    );
}