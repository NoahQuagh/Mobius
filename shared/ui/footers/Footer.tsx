import { Link } from 'react-router-dom';
import '@shared/style/footer.css';

export interface FooterLink {
    to: string;
    label: string;
    external?: boolean;
    raw?: boolean;
}

export interface FooterColumn {
    title: string;
    links: FooterLink[];
}

export interface FooterProps {
    columns?: FooterColumn[];
    brandName?: string;
    slogan?: string;
    version?: string;
}

export function Footer({
                           columns = [],
                           brandName = 'Mobius',
                           slogan = 'Votre plateforme collaborative.',
                           version = '1.0.0',
                       }: FooterProps): React.ReactElement {
    const currentYear = new Date().getFullYear();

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
                                        <a href={link.to} target="_blank" rel="noreferrer">
                                            {link.label}
                                        </a>
                                    ) : link.raw ? (
                                        <a href={link.to}>{link.label}</a>
                                    ) : (
                                        <Link to={link.to}>{link.label}</Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}

                <div className="footer-logo-wrap">
                    <img src="/shared/img/brand.png" alt={brandName} />

                    <div className="fl-text">
                        <h2>{brandName}</h2>
                        <p className="fl-signature">{slogan}</p>
                    </div>
                </div>
            </section>

            <div className="separator" />

            <section className="footerSection footerSection2">
                <p>
                    Copyright © {currentYear} {brandName} |{' '}
                    <a href="/doc?page=privacy">Politique de confidentialité</a> | Version {version}
                </p>
            </section>
        </footer>
    );
}