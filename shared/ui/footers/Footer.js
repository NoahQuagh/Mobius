/*
utilisation :
import { createFooter } from './footer.js';

const footer = createFooter({
    columns: [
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
    ],
    brandName: "Mobius",
    slogan: "Votre plateforme collaborative.",
    version: "1.0.0"
});

document.body.appendChild(footer);
*/

export function createFooter({
                                 columns = [],
                                 brandName = "Mobius",
                                 slogan = "Votre plateforme collaborative.",
                                 version = "1.0.0",
                                 logoSrc = "/shared/img/brand.png"
                             } = {}) {
    const footer = document.createElement('footer');

    const mainSection = document.createElement('section');
    mainSection.className = 'footerSection';

    columns.forEach((col) => {
        const colDiv = document.createElement('div');

        const title = document.createElement('h4');
        title.textContent = col.title;
        colDiv.appendChild(title);

        const ul = document.createElement('ul');
        col.links.forEach((link) => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = link.to;
            a.textContent = link.label;

            if (link.external) {
                a.target = '_blank';
                a.rel = 'noreferrer';
            }

            li.appendChild(a);
            ul.appendChild(li);
        });

        colDiv.appendChild(ul);
        mainSection.appendChild(colDiv);
    });

    const logoWrap = document.createElement('div');
    logoWrap.className = 'footer-logo-wrap';

    const img = document.createElement('img');
    img.src = logoSrc;
    img.alt = brandName;

    const flText = document.createElement('div');
    flText.className = 'fl-text';

    const h2 = document.createElement('h2');
    h2.textContent = brandName;

    const pSignature = document.createElement('p');
    pSignature.className = 'fl-signature';
    pSignature.textContent = slogan;

    flText.append(h2, pSignature);
    logoWrap.append(img, flText);
    mainSection.appendChild(logoWrap);

    const separator = document.createElement('div');
    separator.className = 'separator';

    const bottomSection = document.createElement('section');
    bottomSection.className = 'footerSection footerSection2';

    const pCopyright = document.createElement('p');
    const year = new Date().getFullYear();

    const privacyLink = document.createElement('a');
    privacyLink.href = '/doc?page=privacy';
    privacyLink.textContent = 'Politique de confidentialité';

    pCopyright.append(
        `Copyright © ${year} ${brandName} | `,
        privacyLink,
        ` | Version ${version}`
    );

    bottomSection.appendChild(pCopyright);

    footer.append(mainSection, separator, bottomSection);

    return footer;
}