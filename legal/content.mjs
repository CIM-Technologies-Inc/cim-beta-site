// Single source of truth for the Beta Confidentiality Agreement and Terms of Use.
// Used by: accept.html (modal), terms.html (printable page) and the Word document.
// Style: plain US English, no em dashes. Bump VERSION whenever the text changes:
// everyone is asked to accept again.

export const VERSION = "2026-12-v1";
export const TITLE = "Beta Confidentiality Agreement and Terms of Use";

export const KEY_POINTS = [
  "Everything on this site and in the beta (pages, manual, software, screenshots, features, roadmap, pricing) is confidential.",
  "Use it only to evaluate the product and give us feedback. Do not share the link, your invite code or anything you see here.",
  "Do not copy, reverse engineer, scrape, or build a similar product using what you learn.",
  "The software is pre-release and provided as is. Keep backups and do not rely on it for production work.",
  "Your feedback may be used by CIM freely. CIM keeps all ownership of the product.",
  "We record who accepted this agreement, when, and from which address. Philippine law applies.",
];

// Each section: [heading, [paragraphs]]. Paragraph text may start with "(a) " etc.
export const SECTIONS = [
  ["1. Who this agreement is between", [
    "This agreement is between CIM Technologies Inc. (\"CIM\", \"we\", \"us\") and the company named on your invitation (the \"Participant\", \"you\"). The person who accepts it confirms that they are authorized to bind the Participant.",
    "It covers the CIM Revit Plugin, the FusionEdge palette and catalog features made available for testing, and this invitation-only website (together, the \"Beta Program\").",
  ]],
  ["2. Purpose", [
    "CIM is inviting you to evaluate the Beta Program and give honest feedback. We will share non-public information with you for that purpose only (the \"Purpose\").",
  ]],
  ["3. What is confidential", [
    "\"Confidential Information\" means everything you see, receive or learn through the Beta Program that is not public, in any form. This includes, for example:",
    "(a) the content of this website and the user manual;",
    "(b) the plugin software, installers, builds, files, parameters and behavior;",
    "(c) features, workflows, designs, screens, screenshots, methods, data formats and know-how;",
    "(d) product plans, roadmaps, pricing, plan structures, partner and supplier information;",
    "(e) non-public parts of the FusionEdge catalog, product data and attributes;",
    "(f) your invite code, login details, diagnostic logs and bug reports;",
    "(g) the existence and terms of the Beta Program; and",
    "(h) anything we mark or describe as confidential, or that a reasonable person would understand to be confidential.",
    "Information that CIM or FusionEdge already makes public on its public websites, such as the public catalog listing, is not confidential.",
  ]],
  ["4. What you must do", [
    "(a) Keep the Confidential Information secret, with at least the care you use for your own confidential information and never less than reasonable care.",
    "(b) Use it only for the Purpose.",
    "(c) Share it only with your own employees who need it for the Purpose and who are bound by confidentiality duties at least as strict as these. You are responsible for anything they do.",
    "(d) Keep your invite code private. Do not share it, post it, or let people outside your team use it. Tell us at once if you think it has leaked.",
    "(e) Tell us promptly if you learn of any unauthorized use or disclosure.",
  ]],
  ["5. What you must not do", [
    "(a) Copy, photograph, screenshot, record, download, scrape, archive or republish the website, manual or software, except for reasonable internal notes and bug reports sent to CIM.",
    "(b) Post, publish, present or describe the Beta Program, its features or screenshots on social media, forums, articles, tenders, proposals or to any third party.",
    "(c) Reverse engineer, decompile, disassemble, or try to extract source code, algorithms, keys, data formats or the license checks, or bypass, disable or test the security or license controls.",
    "(d) Use the Confidential Information to build, improve, train or help build a competing or similar product or service, or to help anyone else do so.",
    "(e) Modify, sublicense, rent, sell or distribute the software, or use it for anyone other than the Participant.",
    "(f) Publish benchmarks or comparisons of the software.",
    "(g) Use automated tools to access the site or the catalog in bulk.",
  ]],
  ["6. Exceptions", [
    "Your duties in sections 4 and 5 do not apply to information that you can show: (a) is or becomes public without your fault; (b) you already lawfully knew before receiving it from us; (c) you lawfully received from someone else who had the right to share it; or (d) you developed independently without using our Confidential Information.",
    "If the law or a court or government authority requires you to disclose Confidential Information, tell us first if the law allows, disclose only what is required, and help us seek protection.",
  ]],
  ["7. Ownership and feedback", [
    "CIM and its licensors own all rights in the Beta Program, the software, the FusionEdge platform and all related intellectual property. Nothing in this agreement transfers any ownership or gives you any license other than a limited, revocable, non-transferable right to use the Beta Program for the Purpose during the beta.",
    "You may give us comments, ideas, suggestions, bug reports and test results (\"Feedback\"). You give CIM a free, worldwide, perpetual, irrevocable right to use and build on Feedback for any purpose without credit or payment. You must not include anything in Feedback that you are not allowed to share, such as your clients' confidential drawings.",
  ]],
  ["8. Beta software terms", [
    "The Beta Program is pre-release. It may contain errors, change or be withdrawn at any time, and is provided \"as is\" without warranties of any kind, to the fullest extent the law allows.",
    "Keep backups. Test on copies or non-critical areas. Do not rely on the software or its quantities as your only source for production, tender, procurement or safety decisions, and check results yourself.",
    "To the fullest extent the law allows, CIM is not liable for indirect, special, incidental or consequential loss, lost profits, or lost data arising from the Beta Program, and CIM's total liability for any claim is limited to the amount you paid CIM for the Beta Program, which may be zero.",
    "Autodesk Revit is a product of Autodesk, Inc., and you must hold the licenses you need for it. CIM may suspend or end your access at any time.",
  ]],
  ["9. Your information and our records", [
    "When you accept this agreement and use this site we record: your name, position, work email, company, the invite used, the date and time, your IP address and browser details, and basic access logs. We use them to prove acceptance, secure the site, manage the Beta Program and contact you about it.",
    "We handle personal information under the Data Privacy Act of 2012 (Republic Act No. 10173) and keep it only as long as needed for these purposes and our legal needs. You may contact us at hello@fusionedge.com about your information.",
    "You confirm you have the right to give us the personal details you provide.",
  ]],
  ["10. Term and what happens at the end", [
    "This agreement starts when you accept it and applies until the Beta Program ends or either side ends your participation by notice. Your duties about Confidential Information continue for five (5) years after the end of the Beta Program, and for any trade secret for as long as it remains a trade secret.",
    "When asked, or when your participation ends, you must stop using the Beta Program, delete or return all Confidential Information and software, and confirm this to us in writing if we ask.",
  ]],
  ["11. If something goes wrong", [
    "Damages alone may not be enough to protect CIM if you breach sections 4 or 5, so CIM may seek an injunction or other urgent court relief in addition to any other remedy, without needing to post a bond to the extent the law allows. You will pay CIM's reasonable costs, including legal fees, of enforcing this agreement against you if a court finds you in breach.",
  ]],
  ["12. Governing law and disputes", [
    "The laws of the Republic of the Philippines govern this agreement. The parties will first try to settle any dispute in good faith. If that fails, the courts of Makati City have exclusive jurisdiction, except that CIM may seek urgent relief in any court that has jurisdiction over the person or the information.",
  ]],
  ["13. General", [
    "(a) This is the whole agreement about its subject and replaces earlier discussions about it. If CIM publishes a new version, you will be asked to accept it to keep using the site.",
    "(b) You agree that accepting this agreement electronically, by entering your details and confirming, has the same effect as a signature, and that our records of your acceptance are valid evidence of it.",
    "(c) If any part is found unenforceable, the rest stays in force. Failing to enforce a right is not a waiver of it.",
    "(d) You may not transfer this agreement. CIM may transfer it to a successor of its business.",
    "(e) This agreement does not create a partnership, employment, or any duty on either side to buy, sell or continue working together. You may not use CIM's or FusionEdge's name or logos publicly without written permission.",
    "(f) Sections 3 to 13 continue after this agreement ends where needed to give them effect.",
  ]],
];
