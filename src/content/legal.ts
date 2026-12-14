import { site } from "@/lib/site";

/**
 * Contenus juridiques — mentions légales et politique de confidentialité.
 *
 * Rédigés à partir des seules informations confirmées à ce jour. Les
 * mentions `[À COMPLÉTER]` / `[TO BE COMPLETED]` doivent être renseignées
 * par le client (hébergeur, directeur de publication, autorité de contrôle,
 * durées de conservation) puis relues avant la mise en ligne. Tant que ces
 * champs restent ouverts, les pages affichent un bandeau « version de
 * travail ».
 */

export type Locale = "fr" | "en";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

export type LegalDocument = {
  title: string;
  updated: string;
  draft: boolean;
  sections: LegalSection[];
};

const UPDATED = {
  fr: "14 décembre 2026",
  en: "14 December 2026",
} as const;

const PUBLISHER = `${site.name}`;
const ADDRESS = `${site.contact.address.line1}, ${site.contact.address.line2}, ${site.contact.address.city}, ${site.contact.address.country}`;
const PHONE = site.contact.phones[0] ?? "";
const EMAIL = site.contact.email;
const NIU = site.legalId;

export function legalNotice(locale: Locale): LegalDocument {
  const fr = locale === "fr";

  return {
    title: fr ? "Mentions légales" : "Legal notice",
    updated: UPDATED[locale],
    draft: true,
    sections: [
      {
        heading: fr ? "1. Éditeur du site" : "1. Site publisher",
        paragraphs: fr
          ? [
              `Le présent site est édité par ${PUBLISHER}, société de droit congolais immatriculée sous le numéro d'identification unique (NIU) ${NIU}.`,
              `Siège social : ${ADDRESS}.`,
              `Téléphone : ${PHONE} — E-mail : ${EMAIL}.`,
              `Directeur de la publication : [À COMPLÉTER : nom et fonction du responsable légal].`,
            ]
          : [
              `This website is published by ${PUBLISHER}, a company incorporated under Congolese law, registered under unique identification number (NIU) ${NIU}.`,
              `Registered office: ${ADDRESS}.`,
              `Phone: ${PHONE} — Email: ${EMAIL}.`,
              `Publication director: [TO BE COMPLETED: name and role of the legal representative].`,
            ],
      },
      {
        heading: fr ? "2. Hébergement" : "2. Hosting",
        paragraphs: fr
          ? [
              `Le site est hébergé par [À COMPLÉTER : raison sociale, adresse et téléphone de l'hébergeur retenu — offre O'dellya à confirmer].`,
              `Contact du support : [À COMPLÉTER].`,
            ]
          : [
              `The website is hosted by [TO BE COMPLETED: company name, address and phone number of the selected host — O'dellya offer to be confirmed].`,
              `Support contact: [TO BE COMPLETED].`,
            ],
      },
      {
        heading: fr ? "3. Propriété intellectuelle" : "3. Intellectual property",
        paragraphs: fr
          ? [
              "L'ensemble des contenus du site (textes, logo, photographies, illustrations, vidéos, bases de données, code) est protégé par le droit de la propriété intellectuelle et demeure la propriété exclusive de HOSANA GROUP ENGINEERING ou de ses partenaires.",
              "Toute reproduction, représentation, adaptation ou exploitation, totale ou partielle, sans autorisation écrite préalable est interdite, à l'exception des courtes citations avec mention de la source.",
              "Crédits photographiques : [À COMPLÉTER : noms des photographes et ayants droit, le cas échéant].",
            ]
          : [
              "All content on this website (text, logo, photographs, illustrations, videos, databases, code) is protected by intellectual property law and remains the exclusive property of HOSANA GROUP ENGINEERING or its partners.",
              "Any reproduction, representation, adaptation or use, in whole or in part, without prior written permission is prohibited, except for short quotations with attribution.",
              "Photo credits: [TO BE COMPLETED: photographers and rights holders, if any].",
            ],
      },
      {
        heading: fr ? "4. Responsabilité" : "4. Liability",
        paragraphs: fr
          ? [
              "Les informations publiées sont fournies à titre indicatif et peuvent évoluer. HOSANA GROUP ENGINEERING s'efforce d'en assurer l'exactitude mais ne peut garantir l'absence d'erreur ou d'omission.",
              "Le site peut contenir des liens vers des sites tiers dont le contenu n'est pas contrôlé par l'éditeur ; sa responsabilité ne saurait être engagée à ce titre.",
              "L'éditeur ne peut être tenu responsable d'un dommage résultant d'une indisponibilité du site, d'une intrusion ou d'un usage non conforme, sauf faute lourde ou intentionnelle.",
            ]
          : [
              "The information published is provided for guidance only and may change. HOSANA GROUP ENGINEERING strives to keep it accurate but cannot guarantee that it is free of errors or omissions.",
              "This website may contain links to third-party sites whose content is not controlled by the publisher; the publisher cannot be held liable for them.",
              "The publisher cannot be held liable for damage resulting from unavailability of the site, intrusion or misuse, except in cases of gross negligence or wilful misconduct.",
            ],
      },
      {
        heading: fr ? "5. Liens hypertextes" : "5. Hyperlinks",
        paragraphs: fr
          ? [
              "La mise en place d'un lien vers ce site nécessite l'accord écrit préalable de HOSANA GROUP ENGINEERING. Les liens sortants sont fournis pour information et n'impliquent aucune approbation de leur contenu.",
            ]
          : [
              "Creating a link to this website requires the prior written consent of HOSANA GROUP ENGINEERING. Outbound links are provided for information only and do not imply approval of their content.",
            ],
      },
      {
        heading: fr ? "6. Données personnelles" : "6. Personal data",
        paragraphs: fr
          ? [
              `Les traitements de données à caractère personnel réalisés via le site sont décrits dans la politique de confidentialité. Pour toute question ou pour exercer vos droits : ${EMAIL}.`,
            ]
          : [
              `Personal data processing carried out through this website is described in the privacy policy. For any question or to exercise your rights: ${EMAIL}.`,
            ],
      },
      {
        heading: fr ? "7. Droit applicable" : "7. Governing law",
        paragraphs: fr
          ? [
              "Le présent site et ses mentions légales sont soumis au droit congolais. Tout litige relève, sauf disposition légale impérative contraire, des tribunaux compétents de Pointe-Noire.",
            ]
          : [
              "This website and its legal notice are governed by Congolese law. Any dispute shall fall, unless mandatory law provides otherwise, within the jurisdiction of the competent courts of Pointe-Noire.",
            ],
      },
    ],
  };
}

export function privacyPolicy(locale: Locale): LegalDocument {
  const fr = locale === "fr";

  return {
    title: fr ? "Politique de confidentialité" : "Privacy policy",
    updated: UPDATED[locale],
    draft: true,
    sections: [
      {
        heading: fr ? "1. Responsable du traitement" : "1. Data controller",
        paragraphs: fr
          ? [
              `Le responsable du traitement est ${PUBLISHER}, dont le siège est situé ${ADDRESS}.`,
              `Contact pour toute question relative à vos données : ${EMAIL} — ${PHONE}.`,
            ]
          : [
              `The data controller is ${PUBLISHER}, whose registered office is located at ${ADDRESS}.`,
              `Contact for any question about your data: ${EMAIL} — ${PHONE}.`,
            ],
      },
      {
        heading: fr ? "2. Données collectées" : "2. Data collected",
        paragraphs: fr
          ? [
              "Formulaire de contact : nom ou société, nom du responsable, adresse e-mail, téléphone, pays et ville, message, consentement.",
              "Formulaire de devis : les mêmes informations, complétées par la fonction, le type de projet, le volume estimatif, la profondeur, la date de démarrage souhaitée, la description du besoin et les éventuelles pièces jointes (PDF, images, Word, Excel, DWG).",
              "Données techniques : adresse IP, date et heure de l'envoi et langue du site, utilisées pour la sécurité, la prévention du spam et la traçabilité des demandes. Aucun profil publicitaire n'est constitué.",
              "Merci de ne pas transmettre de données sensibles (santé, opinions politiques, religion, etc.) dans les champs libres ou les pièces jointes.",
            ]
          : [
              "Contact form: name or company, contact person, email address, phone, country and city, message, consent.",
              "Quote form: the same information, plus role, project type, estimated volume, depth, desired start date, project description and any attachments (PDF, images, Word, Excel, DWG).",
              "Technical data: IP address, date and time of submission and site language, used for security, spam prevention and request traceability. No advertising profile is created.",
              "Please do not send sensitive data (health, political opinions, religion, etc.) in free-text fields or attachments.",
            ],
      },
      {
        heading: fr ? "3. Finalités et bases légales" : "3. Purposes and legal bases",
        paragraphs: fr
          ? ["Les données sont traitées pour les finalités suivantes :"]
          : ["Data is processed for the following purposes:"],
        items: fr
          ? [
              "répondre à votre demande et établir un devis : mesures précontractuelles prises à votre demande, et consentement exprimé lors de l'envoi ;",
              "sécuriser le site, limiter les envois abusifs et conserver une trace des demandes : intérêt légitime du responsable ;",
              "gérer la relation commerciale et respecter nos obligations comptables ou légales : intérêt légitime et obligations légales ;",
              "vous adresser un accusé de réception : exécution de votre demande.",
            ]
          : [
              "responding to your request and preparing a quote: pre-contractual steps taken at your request, and the consent given when submitting;",
              "securing the site, limiting abusive submissions and keeping a record of requests: the controller's legitimate interest;",
              "managing the business relationship and meeting our accounting or legal obligations: legitimate interest and legal obligations;",
              "sending you an acknowledgement of receipt: performance of your request.",
            ],
      },
      {
        heading: fr ? "4. Destinataires" : "4. Recipients",
        paragraphs: fr
          ? [
              "Les données sont accessibles aux seuls membres habilités de l'équipe commerciale et technique de HOSANA GROUP ENGINEERING.",
              "Elles peuvent être traitées par les sous-traitants suivants, pour les seuls besoins du service : Supabase (base de données et stockage des pièces jointes), Resend (envoi des e-mails transactionnels), l'hébergeur du site [À COMPLÉTER], et Cloudflare Turnstile pour la vérification anti-robot lorsqu'elle est activée.",
              "Aucune donnée n'est vendue, louée ou cédée à des fins publicitaires.",
            ]
          : [
              "Data is accessible only to authorised members of HOSANA GROUP ENGINEERING's sales and technical team.",
              "It may be processed by the following processors, strictly for service purposes: Supabase (database and attachment storage), Resend (transactional email delivery), the site host [TO BE COMPLETED], and Cloudflare Turnstile for anti-bot verification when enabled.",
              "No data is sold, rented or transferred for advertising purposes.",
            ],
      },
      {
        heading: fr ? "5. Transferts hors du Congo" : "5. Transfers outside Congo",
        paragraphs: fr
          ? [
              "Certains prestataires peuvent héberger ou traiter des données en dehors de la République du Congo, notamment dans l'Union européenne. Ces transferts sont encadrés par des garanties contractuelles et techniques appropriées (clauses contractuelles types, chiffrement en transit, accès restreint).",
              "[À COMPLÉTER : localisation retenue pour l'hébergement Supabase et les serveurs Resend].",
            ]
          : [
              "Some providers may host or process data outside the Republic of Congo, in particular in the European Union. Such transfers are governed by appropriate contractual and technical safeguards (standard contractual clauses, encryption in transit, restricted access).",
              "[TO BE COMPLETED: selected location for Supabase hosting and Resend servers].",
            ],
      },
      {
        heading: fr ? "6. Durée de conservation" : "6. Retention period",
        paragraphs: fr
          ? [
              "Demandes de contact et de devis, y compris les pièces jointes : trois ans à compter du dernier échange, sauf obligation légale de conservation plus longue ou relation contractuelle en cours.",
              "Journaux techniques et de sécurité : douze mois.",
              "[À VALIDER avec le client : ces durées doivent être confirmées au regard des obligations comptables et commerciales applicables].",
            ]
          : [
              "Contact and quote requests, including attachments: three years from the last exchange, unless a longer legal retention period applies or a contractual relationship is ongoing.",
              "Technical and security logs: twelve months.",
              "[TO BE CONFIRMED with the client: these periods must be checked against applicable accounting and commercial obligations].",
            ],
      },
      {
        heading: fr ? "7. Sécurité" : "7. Security",
        paragraphs: fr
          ? [
              "Le site utilise le chiffrement HTTPS. L'accès aux demandes est restreint aux personnes habilitées, protégé par authentification et par des règles de sécurité au niveau de la base de données. Les pièces jointes sont stockées dans un espace privé.",
              "Des mesures raisonnables sont mises en œuvre pour protéger les données contre la perte, l'altération et l'accès non autorisé. Aucun échange par e-mail ou via Internet ne peut toutefois être garanti comme totalement sûr.",
            ]
          : [
              "The website uses HTTPS encryption. Access to requests is restricted to authorised staff and protected by authentication and database-level security rules. Attachments are stored in a private space.",
              "Reasonable measures are taken to protect data against loss, alteration and unauthorised access. However, no email or Internet transmission can be guaranteed to be completely secure.",
            ],
      },
      {
        heading: fr ? "8. Vos droits" : "8. Your rights",
        paragraphs: fr
          ? [
              "Vous disposez d'un droit d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité de vos données, ainsi que du droit de retirer votre consentement à tout moment.",
              `Pour exercer ces droits, écrivez à ${EMAIL}. Une réponse vous sera apportée dans un délai d'un mois. Un justificatif d'identité peut être demandé en cas de doute raisonnable sur votre identité.`,
              "Si vous estimez que vos droits ne sont pas respectés, vous pouvez introduire une réclamation auprès de l'autorité de contrôle compétente. [À COMPLÉTER : autorité de protection des données compétente en République du Congo].",
            ]
          : [
              "You have the right to access, rectify, erase, restrict, object to and port your data, and to withdraw your consent at any time.",
              `To exercise these rights, write to ${EMAIL}. You will receive a reply within one month. Proof of identity may be requested where there is reasonable doubt about your identity.`,
              "If you believe your rights are not respected, you may lodge a complaint with the competent supervisory authority. [TO BE COMPLETED: competent data protection authority in the Republic of Congo].",
            ],
      },
      {
        heading: fr ? "9. Cookies et traceurs" : "9. Cookies and trackers",
        paragraphs: fr
          ? [
              "À ce jour, le site n'utilise ni cookie publicitaire ni outil de mesure d'audience. Seuls des traceurs strictement nécessaires au fonctionnement et à la sécurité peuvent être déposés : préférence de langue, protection des formulaires et, lorsque la vérification anti-robot Cloudflare Turnstile est activée, cookies ou stockage local de Cloudflare.",
              "Si un outil de mesure d'audience ou un service tiers non nécessaire est ajouté, votre consentement sera recueilli au préalable.",
            ]
          : [
              "As of today, the website uses no advertising cookies and no audience measurement tool. Only trackers strictly necessary for operation and security may be stored: language preference, form protection and, when Cloudflare Turnstile anti-bot verification is enabled, Cloudflare cookies or local storage.",
              "If an audience measurement tool or any non-essential third-party service is added, your consent will be obtained beforehand.",
            ],
      },
      {
        heading: fr ? "10. Modifications" : "10. Changes",
        paragraphs: fr
          ? [
              "Cette politique peut être mise à jour pour tenir compte de l'évolution des services ou de la réglementation. La date de dernière mise à jour figure en tête de page. Nous vous invitons à la consulter régulièrement.",
            ]
          : [
              "This policy may be updated to reflect changes in the services or applicable regulations. The last update date appears at the top of the page. We invite you to review it regularly.",
            ],
      },
    ],
  };
}
