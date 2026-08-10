import { IsoControl, CrossFrameworkMapping, NonConformityItem } from '../types';

export const ISO_CONTROLS: IsoControl[] = [
  // ==========================================
  // Annex A.5: Organizational Controls (37 Controls)
  // ==========================================
  {
    id: 'A.5.1',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Policies for Information Security',
    description: 'Information security policy and topic-specific policies shall be defined, approved by management, published, communicated to and acknowledged by relevant personnel.',
    guidance: 'Ensure annual policy review cycles, formal executive sign-offs, and mandatory personnel acknowledgement logs.'
  },
  {
    id: 'A.5.2',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Information Security Roles and Responsibilities',
    description: 'Information security roles and responsibilities shall be defined and allocated according to the organization needs.',
    guidance: 'Maintain clear organizational charts, RACI matrices for security duties, and formal role appointment records.'
  },
  {
    id: 'A.5.3',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Segregation of Duties',
    description: 'Conflicting duties and conflicting areas of responsibility shall be segregated to reduce opportunities for unauthorized modification or misuse.',
    guidance: 'Enforce separation between software developers and production deployment admins, dual authorization for wire transfers/keys.'
  },
  {
    id: 'A.5.4',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Management Responsibilities',
    description: 'Management shall require all personnel to apply information security in accordance with the established information security policy and topic-specific policies.',
    guidance: 'Incorporate security responsibilities into job descriptions, performance appraisals, and executive oversight meetings.'
  },
  {
    id: 'A.5.5',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Contact with Authorities',
    description: 'The organization shall establish and maintain contact with relevant authorities.',
    guidance: 'Maintain an updated list of contacts for law enforcement, data protection authorities (GDPR/CCPA), and national CSIRTs.'
  },
  {
    id: 'A.5.6',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Contact with Special Interest Groups',
    description: 'The organization shall establish and maintain contact with special interest groups or other specialist security associations and professional networks.',
    guidance: 'Participate in ISACs, FIRST, OWASP, or vendor threat intelligence sharing forums.'
  },
  {
    id: 'A.5.7',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Threat Intelligence',
    description: 'Information relating to information security threats shall be collected and analyzed to produce threat intelligence.',
    guidance: 'Subscribe to commercial and open-source threat feeds (STIX/TAXII), integrate into SIEM/EDR, and issue security advisories.'
  },
  {
    id: 'A.5.8',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Information Security in Project Management',
    description: 'Information security shall be integrated into project management practices.',
    guidance: 'Require security risk assessments, threat modeling, and code security checks prior to production deployment.'
  },
  {
    id: 'A.5.9',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Inventory of Information and Other Associated Assets',
    description: 'An inventory of information and other associated assets, including owners, shall be developed and maintained.',
    guidance: 'Maintain an automated CMDB/asset register covering hardware, cloud assets, databases, and sensitive software services.'
  },
  {
    id: 'A.5.10',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Acceptable Use of Information and Other Associated Assets',
    description: 'Rules for the acceptable use and handling of information and other associated assets shall be identified, documented and implemented.',
    guidance: 'Publish acceptable use policies (AUP) covering BYOD, AI tool usage, email, and social engineering compliance.'
  },
  {
    id: 'A.5.11',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Return of Assets',
    description: 'Personnel and other interested parties as appropriate shall return all organization assets in their possession upon change or termination.',
    guidance: 'Enforce offboarding asset return checklists verified by HR and IT Operations.'
  },
  {
    id: 'A.5.12',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Classification of Information',
    description: 'Information shall be classified according to the information security needs of the organization based on confidentiality, integrity, availability and relevant interested party requirements.',
    guidance: 'Establish clear classification tiers (Public, Internal, Confidential, Restricted) and automated DLP tagging.'
  },
  {
    id: 'A.5.13',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Labelling of Information',
    description: 'An appropriate set of procedures for information labelling shall be developed and implemented in accordance with the classification scheme.',
    guidance: 'Apply visual header/footer stamps and cloud document metadata labels.'
  },
  {
    id: 'A.5.14',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Information Transfer',
    description: 'Information transfer rules, procedures or agreements shall be in place for all types of transfer facilities within the organization and between the organization and other parties.',
    guidance: 'Enforce TLS 1.3, SFTP, encrypted email gateways, and formal NDAs/DPAs prior to data transfer.'
  },
  {
    id: 'A.5.15',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Access Control Policy',
    description: 'Rules to control physical and logical access to information and other associated assets shall be established and documented based on business requirements.',
    guidance: 'Implement Least Privilege (PoLP), RBAC, and quarterly access review attestations.'
  },
  {
    id: 'A.5.16',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Identity Management',
    description: 'The full lifecycle of identities shall be managed.',
    guidance: 'Implement centralized IdP (Okta/Azure AD) with automated provisioning (SCIM) and deprovisioning.'
  },
  {
    id: 'A.5.17',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Authentication Information',
    description: 'Allocation and management of authentication information shall be controlled by a management process, including advising personnel on appropriate handling.',
    guidance: 'Enforce password manager tools, minimum complexity, prohibit shared accounts, and store hashes using Argon2id/bcrypt.'
  },
  {
    id: 'A.5.18',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Access Rights',
    description: 'Access rights to information and other associated assets shall be provisioned, reviewed, modified and removed in accordance with the organization\'s topic-specific policy on access control.',
    guidance: 'Conduct mandatory 90-day access certification campaigns for all privileged and sensitive applications.'
  },
  {
    id: 'A.5.19',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Information Security in Supplier Relationships',
    description: 'Processes and procedures shall be defined and implemented to manage the information security risks associated with the use of supplier products or services.',
    guidance: 'Conduct vendor risk assessments, require SOC 2 Type II or ISO 27001 certificates before onboarding.'
  },
  {
    id: 'A.5.20',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Addressing Information Security Within Supplier Agreements',
    description: 'Relevant information security requirements shall be established and agreed with each supplier that accesses, stores, processes or communicates the organization\'s information.',
    guidance: 'Include right-to-audit clauses, incident reporting SLAs (<24 hours), and breach indemnity clauses.'
  },
  {
    id: 'A.5.21',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Managing Information Security in the ICT Supply Chain',
    description: 'Processes and procedures shall be defined and implemented to manage the information security risks associated with the ICT products and services supply chain.',
    guidance: 'Audit open-source software dependencies (SBOM, Dependabot), third-party libraries, and cloud provider supply chains.'
  },
  {
    id: 'A.5.22',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Monitoring, Review and Change Management of Supplier Services',
    description: 'The organization shall regularly monitor, review, evaluate and manage changes in supplier information security practices and service delivery.',
    guidance: 'Perform annual vendor performance reviews and track changes in third-party architecture or subprocessors.'
  },
  {
    id: 'A.5.23',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Information Security for Use of Cloud Services',
    description: 'Processes for acquisition, use, management and exit from cloud services shall be established in accordance with the organization\'s information security requirements.',
    guidance: 'Maintain a cloud security baseline policy, CSPM scanning, and cloud exit/data export strategies.'
  },
  {
    id: 'A.5.24',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Information Security Incident Management Planning and Preparation',
    description: 'The organization shall plan and prepare for managing information security incidents by defining, establishing and communicating incident management processes.',
    guidance: 'Maintain tested IR playbooks, call trees, severity classification matrices, and regulatory notification workflows.'
  },
  {
    id: 'A.5.25',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Assessment and Decision on Information Security Events',
    description: 'The organization shall assess information security events and decide if they are to be categorized as information security incidents.',
    guidance: 'Define triage criteria, false-positive filtering, and automated escalation to the Incident Response Team.'
  },
  {
    id: 'A.5.26',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Response to Information Security Incidents',
    description: 'Information security incidents shall be responded to in accordance with the documented procedures.',
    guidance: 'Execute containment scripts, forensic preservation, external reporting, and executive briefings.'
  },
  {
    id: 'A.5.27',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Learning from Information Security Incidents',
    description: 'Knowledge gained from information security incidents shall be used to strengthen and improve the information security controls.',
    guidance: 'Conduct mandatory Post-Incident Reviews (PIR) within 7 days and track action items to closure.'
  },
  {
    id: 'A.5.28',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Collection of Evidence',
    description: 'The organization shall establish and implement procedures for the identification, collection, acquisition and preservation of evidence related to information security events.',
    guidance: 'Maintain cryptographic chain of custody, memory dumps, raw log hashes (SHA-256), and write-blocked storage.'
  },
  {
    id: 'A.5.29',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Information Security During Disruption',
    description: 'The organization shall plan how to maintain information security at an appropriate level during disruption.',
    guidance: 'Incorporate security controls into Business Continuity Plans (BCP) and Disaster Recovery (DR) testing.'
  },
  {
    id: 'A.5.30',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'ICT Readiness for Business Continuity',
    description: 'ICT readiness shall be planned, implemented, maintained and tested based on business continuity objectives and ICT continuity requirements.',
    guidance: 'Target RTO < 4 hours and RPO < 1 hour for critical workloads with biannual failover simulations.'
  },
  {
    id: 'A.5.31',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Legal, Statutory, Regulatory and Contractual Requirements',
    description: 'Legal, statutory, regulatory and contractual requirements relevant to information security and the organization\'s approach to satisfy these requirements shall be identified, documented and kept up to date.',
    guidance: 'Maintain a legal compliance register covering GDPR, CCPA, HIPAA, PCI-DSS, and local cybersecurity laws.'
  },
  {
    id: 'A.5.32',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Intellectual Property Rights',
    description: 'The organization shall implement appropriate procedures to protect intellectual property rights.',
    guidance: 'Verify software license compliance, open-source license scanning, and copyright protection mechanisms.'
  },
  {
    id: 'A.5.33',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Protection of Records',
    description: 'Records shall be protected from loss, destruction, falsification, unauthorized access and unauthorized release in accordance with legislative, regulatory, contractual and business requirements.',
    guidance: 'Enforce WORM (Write Once Read Many) storage for financial, audit, and legal retention archives.'
  },
  {
    id: 'A.5.34',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Privacy and Protection of PII',
    description: 'The organization shall identify and meet requirements regarding the protection of privacy and personally identifiable information (PII).',
    guidance: 'Appoint a Data Protection Officer (DPO), conduct DPIA for new processing, and enforce data minimization.'
  },
  {
    id: 'A.5.35',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Independent Review of Information Security',
    description: 'The organization\'s approach to managing information security and its implementation shall be reviewed independently at planned intervals or when significant changes occur.',
    guidance: 'Schedule annual external ISO 27001 surveillance audits and third-party penetration testing.'
  },
  {
    id: 'A.5.36',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Compliance with Policies and Standards for Information Security',
    description: 'Managers shall regularly review the compliance of information processing and procedures within their area of responsibility with the appropriate security policies, topic-specific policies and standards.',
    guidance: 'Conduct automated configuration compliance audits and internal department security health checks.'
  },
  {
    id: 'A.5.37',
    domain: 'A.5',
    domainName: 'Organizational Controls',
    title: 'Documented Operating Procedures',
    description: 'Operating procedures for information processing facilities shall be documented and made available to personnel who need them.',
    guidance: 'Maintain central Knowledge Base / Standard Operating Procedures (SOPs) with strict version history.'
  },

  // ==========================================
  // Annex A.6: People Controls (8 Controls)
  // ==========================================
  {
    id: 'A.6.1',
    domain: 'A.6',
    domainName: 'People Controls',
    title: 'Screening',
    description: 'Background verification checks on all candidates for employment shall be carried out prior to joining.',
    guidance: 'Conduct identity verification, criminal record checks, and credential validation based on role risk.'
  },
  {
    id: 'A.6.2',
    domain: 'A.6',
    domainName: 'People Controls',
    title: 'Terms and Conditions of Employment',
    description: 'The employment agreements shall state the personnel\'s and the organization\'s responsibilities for information security.',
    guidance: 'Include security duties, confidentiality commitments, and policy adherence requirements in employment contracts.'
  },
  {
    id: 'A.6.3',
    domain: 'A.6',
    domainName: 'People Controls',
    title: 'Information Security Awareness, Education and Training',
    description: 'Personnel shall receive appropriate security awareness, education and training and regular updates.',
    guidance: 'Run quarterly anti-phishing simulations, role-based secure coding training, and onboarding security briefings.'
  },
  {
    id: 'A.6.4',
    domain: 'A.6',
    domainName: 'People Controls',
    title: 'Disciplinary Process',
    description: 'A disciplinary process shall be formalized and communicated to take action against personnel who have committed an information security violation.',
    guidance: 'Publish clear escalation tiers for policy violations, coordinated with HR and Legal.'
  },
  {
    id: 'A.6.5',
    domain: 'A.6',
    domainName: 'People Controls',
    title: 'Responsibilities After Termination or Change of Employment',
    description: 'Information security responsibilities that remain valid after termination or change of employment shall be defined, enforced and communicated.',
    guidance: 'Enforce same-day automated account revocation, badge revocation, and asset return checklists.'
  },
  {
    id: 'A.6.6',
    domain: 'A.6',
    domainName: 'People Controls',
    title: 'Confidentiality or Non-Disclosure Agreements',
    description: 'Confidentiality or non-disclosure agreements reflecting the organization\'s needs for protection of information shall be identified, documented, regularly reviewed and signed by personnel.',
    guidance: 'Require signed NDAs prior to granting access to proprietary source code or confidential client data.'
  },
  {
    id: 'A.6.7',
    domain: 'A.6',
    domainName: 'People Controls',
    title: 'Remote Working',
    description: 'Security measures shall be implemented when personnel are working remotely to protect information accessed, processed or stored outside the organization\'s premises.',
    guidance: 'Mandate corporate VPN / Zero Trust Network Access (ZTNA), device posture checks, and split-tunneling policies.'
  },
  {
    id: 'A.6.8',
    domain: 'A.6',
    domainName: 'People Controls',
    title: 'Information Security Event Reporting',
    description: 'The organization shall provide a mechanism for personnel to report observed or suspected information security events through appropriate channels in a timely manner.',
    guidance: 'Provide a 1-click "Report Phishing" button in email clients and an anonymous security hotline/slack channel.'
  },

  // ==========================================
  // Annex A.7: Physical Controls (14 Controls)
  // ==========================================
  {
    id: 'A.7.1',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Physical Security Perimeters',
    description: 'Security perimeters shall be defined and used to protect areas that contain information and other associated assets.',
    guidance: 'Deploy badge readers, visitor escorts, CCTV surveillance, and secure physical key management.'
  },
  {
    id: 'A.7.2',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Physical Entry',
    description: 'Secure areas shall be protected by appropriate entry controls and access points.',
    guidance: 'Log all physical entry attempts, mandate visitor badges, and restrict data center access to authorized engineers.'
  },
  {
    id: 'A.7.3',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Securing Offices, Rooms and Facilities',
    description: 'Physical security for offices, rooms and facilities shall be designed and implemented.',
    guidance: 'Install lockable server racks, anti-tailgating turnstiles, and intrusion sensors.'
  },
  {
    id: 'A.7.4',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Physical Security Monitoring',
    description: 'Premises shall be continuously monitored for unauthorized physical access.',
    guidance: 'Maintain 24/7 CCTV recording with 90-day retention and automated motion alarms.'
  },
  {
    id: 'A.7.5',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Protecting Against Physical and Environmental Threats',
    description: 'Protection against physical and environmental threats shall be designed and implemented.',
    guidance: 'Install FM200/Novec fire suppression, water leak detection sensors, and raised flooring in server rooms.'
  },
  {
    id: 'A.7.6',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Working in Secure Areas',
    description: 'Security measures for working in secure areas shall be designed and implemented.',
    guidance: 'Prohibit photography/recording devices in secure operations centers (SOC/NOC) and server rooms.'
  },
  {
    id: 'A.7.7',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Clear Desk and Clear Screen',
    description: 'Clear desk rules for papers and removable storage media and clear screen rules for information processing facilities shall be defined and enforced.',
    guidance: 'Enforce automatic 5-minute screen lockouts and lockable storage cabinets for confidential documents.'
  },
  {
    id: 'A.7.8',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Equipment Siting and Protection',
    description: 'Equipment shall be sited securely and protected.',
    guidance: 'Position monitors away from public windows and protect power cables against accidental disconnection.'
  },
  {
    id: 'A.7.9',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Security of Assets Off-Premises',
    description: 'Off-premises assets shall be protected taking into account the different risks of working outside the organization\'s premises.',
    guidance: 'Require hardware cables locks, full-disk encryption, and remote-wipe capabilities for remote laptops.'
  },
  {
    id: 'A.7.10',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Storage Media',
    description: 'Storage media shall be managed through their lifecycle of acquisition, use, transportation and disposal in accordance with the organization\'s classification scheme.',
    guidance: 'Mandate AES-256 encryption for external drives and secure chain-of-custody for magnetic tapes/disks.'
  },
  {
    id: 'A.7.11',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Supporting Utilities',
    description: 'Information processing facilities shall be protected from power failures and other disruptions caused by failures in supporting utilities.',
    guidance: 'Maintain redundant UPS systems and dual diesel generator backup with monthly load testing.'
  },
  {
    id: 'A.7.12',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Cabling Security',
    description: 'Cabling carrying power, data or supporting information services shall be protected from interception, interference or damage.',
    guidance: 'Use armored conduits for network cables and separate power from data cables to prevent electromagnetic interference.'
  },
  {
    id: 'A.7.13',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Equipment Maintenance',
    description: 'Equipment shall be correctly maintained to ensure continued availability, integrity and confidentiality.',
    guidance: 'Execute vendor-recommended maintenance schedules and supervise external maintenance technicians.'
  },
  {
    id: 'A.7.14',
    domain: 'A.7',
    domainName: 'Physical Controls',
    title: 'Secure Disposal or Re-Use of Equipment',
    description: 'Items of equipment containing storage media shall be verified to ensure that any sensitive data and licensed software has been removed or securely overwritten prior to disposal or re-use.',
    guidance: 'Execute NIST SP 800-88 Rev 1 degaussing/shredding protocols and obtain formal Destruction Certificates.'
  },

  // ==========================================
  // Annex A.8: Technological Controls (34 Controls)
  // ==========================================
  {
    id: 'A.8.1',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'User Endpoint Devices',
    description: 'Information stored on, processed by or accessible via user endpoint devices shall be protected.',
    guidance: 'Enforce full-disk encryption (BitLocker/FileVault), EDR agent health, screen lockouts, and USB storage restrictions.'
  },
  {
    id: 'A.8.2',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Privileged Access Rights',
    description: 'The allocation and use of privileged access rights shall be restricted and managed.',
    guidance: 'Implement Just-In-Time (JIT) elevation via Privileged Access Management (PAM) tools and session recording.'
  },
  {
    id: 'A.8.3',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Information Access Restriction',
    description: 'Access to information and other associated assets shall be restricted in accordance with the established topic-specific policy on access control.',
    guidance: 'Enforce dynamic attribute-based access control (ABAC) and restrict production database direct access.'
  },
  {
    id: 'A.8.4',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Access to Source Code',
    description: 'Read and write access to source code, development tools and software libraries shall be appropriately managed.',
    guidance: 'Mandate signed commits, pull request peer reviews, and branch protection rules preventing direct main branch pushes.'
  },
  {
    id: 'A.8.5',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Secure Authentication',
    description: 'Secure authentication technologies and procedures shall be implemented based on information access restrictions.',
    guidance: 'Mandate Multi-Factor Authentication (MFA) across all SaaS, VPN, and IAM accounts with phishing-resistant FIDO2/WebAuthn.'
  },
  {
    id: 'A.8.6',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Capacity Management',
    description: 'The use of resources shall be monitored and adjusted in line with current and expected capacity requirements.',
    guidance: 'Monitor CPU, memory, storage disk utilization with automated auto-scaling and alert thresholds at 80%.'
  },
  {
    id: 'A.8.7',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Protection Against Malware',
    description: 'Protection against malware shall be implemented and supported by appropriate user awareness.',
    guidance: 'Deploy Next-Gen Antivirus (NGAV) / EDR with cloud behavioral detection and real-time signature updates.'
  },
  {
    id: 'A.8.8',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Management of Technical Vulnerabilities',
    description: 'Information about technical vulnerabilities of information systems in use shall be obtained and appropriate measures taken.',
    guidance: 'Establish SLAs for vulnerability remediation (Critical < 7 days, High < 14 days) and perform continuous patch management.'
  },
  {
    id: 'A.8.9',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Configuration Management',
    description: 'Configurations, including security configurations, of hardware, software, services and networks shall be established, documented, implemented, monitored and reviewed.',
    guidance: 'Use Infrastructure as Code (IaC) with CIS benchmarks and automated drift detection.'
  },
  {
    id: 'A.8.10',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Information Deletion',
    description: 'Information stored in information systems, devices or in any other storage media shall be deleted when no longer required.',
    guidance: 'Automate data retention deletion jobs and crypto-shredding for cloud objects.'
  },
  {
    id: 'A.8.11',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Data Masking',
    description: 'Data masking shall be used in accordance with the organization\'s topic-specific policy on access control and other related topic-specific policies.',
    guidance: 'Enforce dynamic data masking and pseudonymization for PII in non-production environments.'
  },
  {
    id: 'A.8.12',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Data Leakage Prevention',
    description: 'Data leakage prevention measures shall be applied to systems, networks and any other devices that process, store or transmit sensitive information.',
    guidance: 'Deploy endpoint and network DLP agents blocking unsanctioned cloud uploads and USB transfers.'
  },
  {
    id: 'A.8.13',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Information Backup',
    description: 'Backup copies of information, software and system images shall be taken and regularly tested in accordance with the agreed topic-specific policy on backup.',
    guidance: 'Maintain immutable 3-2-1 backup copies (air-gapped/WORM) and execute quarterly restoration tests.'
  },
  {
    id: 'A.8.14',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Redundancy of Information Processing Facilities',
    description: 'Information processing facilities shall be implemented with redundancy sufficient to meet availability requirements.',
    guidance: 'Deploy multi-AZ cloud deployments, load balancers, and redundant network paths.'
  },
  {
    id: 'A.8.15',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Logging',
    description: 'Logs that record activities, exceptions, faults and other relevant events shall be produced, kept, protected and analyzed.',
    guidance: 'Centralize audit logs in WORM storage, enable NTP clock synchronization, and restrict log modification access.'
  },
  {
    id: 'A.8.16',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Monitoring Activities',
    description: 'Networks, systems and applications shall be monitored for anomalous behavior and appropriate actions taken.',
    guidance: 'Ingest security logs (Windows, Syslog, EVE JSON, CloudTrail) into SIEM with 90+ days active retention and 1-year archive.'
  },
  {
    id: 'A.8.17',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Clock Synchronization',
    description: 'The clocks of all relevant information processing systems within the organization shall be synchronized to approved time sources.',
    guidance: 'Configure all servers, firewalls, and domain controllers to sync with stratum-1 NTP servers.'
  },
  {
    id: 'A.8.18',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Use of Privileged Utility Programs',
    description: 'The use of utility programs that might be capable of overriding system and application controls shall be restricted and tightly controlled.',
    guidance: 'Audit administrative tools (psexec, mimikatz, powershell bypass) and restrict launch permissions via AppLocker/WDAC.'
  },
  {
    id: 'A.8.19',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Installation of Software on Operational Systems',
    description: 'Procedures and measures shall be implemented to securely manage software installation on operational systems.',
    guidance: 'Block unauthorized executable installations using application whitelisting and corporate software catalogs.'
  },
  {
    id: 'A.8.20',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Network Security',
    description: 'Networks and network devices shall be secured, managed and controlled to protect information in systems and applications.',
    guidance: 'Deploy Next-Gen Firewalls (NGFW), IDS/IPS sensors, Zero Trust microsegmentation, and WAF protection.'
  },
  {
    id: 'A.8.21',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Security of Network Services',
    description: 'Security mechanisms, service levels and service requirements of network services shall be identified, implemented and monitored.',
    guidance: 'Audit DNSSEC, BGP routing protection, DDoS mitigation services, and encrypted VPN tunnels.'
  },
  {
    id: 'A.8.22',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Segregation of Networks',
    description: 'Groups of information services, users and information systems shall be segregated on networks.',
    guidance: 'Implement VLAN isolation for corporate, guest, IoT, PCI, and production server networks.'
  },
  {
    id: 'A.8.23',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Web Filtering',
    description: 'Access to external websites shall be managed to reduce exposure to malicious content.',
    guidance: 'Deploy Secure Web Gateway (SWG) with URL category blocking, SSL inspection, and malicious domain sinkholing.'
  },
  {
    id: 'A.8.24',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Use of Cryptography',
    description: 'Rules for the effective use of cryptography, including cryptographic key management, shall be defined and implemented.',
    guidance: 'Enforce TLS 1.3/AES-256 in transit and at rest, KMS key rotation policies, and strict prohibition of deprecated ciphers.'
  },
  {
    id: 'A.8.25',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Secure Development Life Cycle',
    description: 'Rules for the secure development of software and systems shall be established and applied.',
    guidance: 'Integrate SAST, DAST, and SCA scanning into CI/CD pipelines (GitHub Actions/GitLab CI).'
  },
  {
    id: 'A.8.26',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Application Security Requirements',
    description: 'Information security requirements shall be identified, specified and approved when developing or acquiring applications.',
    guidance: 'Define security requirements based on OWASP Top 10 and ASVS standards during initial scoping.'
  },
  {
    id: 'A.8.27',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Secure System Architecture and Engineering Principles',
    description: 'Principles for engineering secure systems shall be established, documented, maintained and applied.',
    guidance: 'Design for Defense-in-Depth, fail-safe defaults, Zero Trust architecture, and attack surface minimization.'
  },
  {
    id: 'A.8.28',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Secure Coding',
    description: 'Secure coding principles shall be applied to software development.',
    guidance: 'Enforce input sanitization, parameterized SQL queries, memory-safe languages, and anti-XSS encoding.'
  },
  {
    id: 'A.8.29',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Security Testing in Development and Acceptance',
    description: 'Security testing processes shall be defined and implemented in the development life cycle.',
    guidance: 'Conduct dynamic application security testing (DAST) and manual penetration testing before major releases.'
  },
  {
    id: 'A.8.30',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Outsourced Development',
    description: 'The organization shall supervise and monitor the activity of outsourced software development.',
    guidance: 'Require third-party software vendors to submit code security audit results and grant source code review access.'
  },
  {
    id: 'A.8.31',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Separation of Development, Test and Production Environments',
    description: 'Development, testing and production environments shall be separated and secured.',
    guidance: 'Enforce separate AWS accounts / GCP projects with distinct credentials for Dev, Test, and Prod.'
  },
  {
    id: 'A.8.32',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Change Management',
    description: 'Changes to information processing facilities and information systems shall be subject to change management procedures.',
    guidance: 'Require Change Advisory Board (CAB) approval, rollback plans, and peer review for all production changes.'
  },
  {
    id: 'A.8.33',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Test Information',
    description: 'Test information shall be appropriately selected, protected and managed.',
    guidance: 'Prohibit copy of live production databases containing unmasked PII into test environments.'
  },
  {
    id: 'A.8.34',
    domain: 'A.8',
    domainName: 'Technological Controls',
    title: 'Protection of Information Systems During Audit Testing',
    description: 'Audit tests and other operational evaluations involving assessment of operational systems shall be planned and agreed between the tester and appropriate management.',
    guidance: 'Schedule penetration tests during maintenance windows and restrict intrusive vulnerability scans.'
  }
];

export const CROSS_FRAMEWORK_MAPPINGS: CrossFrameworkMapping[] = [
  {
    iso27001Control: 'A.8.5 (Secure Authentication)',
    iso27035Phase: 'Phase 1: Preparation & Prevention',
    iso31000Clause: 'Clause 5.5: Risk Treatment (Mitigation)',
    nistCsf: 'PR.AA-01 / PR.AC-01 (Identity & Access Management)',
    nist80053: 'IA-2 / IA-8 (MFA & Identification/Authentication)',
    description: 'Mandating MFA and phishing-resistant FIDO2 tokens prevents credential harvesting and unauthorized session hijacking.'
  },
  {
    iso27001Control: 'A.8.16 (Monitoring Activities)',
    iso27035Phase: 'Phase 2: Detection & Reporting',
    iso31000Clause: 'Clause 5.7: Monitoring and Review',
    nistCsf: 'DE.CM-01 / DE.AE-01 (Continuous Monitoring & Anomalies)',
    nist80053: 'AU-6 / SI-4 (Audit Review & Information System Monitoring)',
    description: 'Ingesting Windows security events, syslog, and network traffic into SIEM ensures early anomaly detection and audit retention.'
  },
  {
    iso27001Control: 'A.8.24 (Use of Cryptography)',
    iso27035Phase: 'Phase 1: Preparation & Protection',
    iso31000Clause: 'Clause 5.5: Risk Treatment (Data Protection)',
    nistCsf: 'PR.DS-01 / PR.DS-02 (Data-at-Rest & In-Transit Encryption)',
    nist80053: 'SC-8 / SC-13 (Transmission Confidentiality & Cryptographic Protection)',
    description: 'Enforcing AES-256 and TLS 1.3 safeguards sensitive PII and intellectual property against network interception.'
  },
  {
    iso27001Control: 'A.5.24 (Incident Management Planning)',
    iso27035Phase: 'Phase 1: Plan & Prepare',
    iso31000Clause: 'Clause 5.4.2: Risk Assessment & Context',
    nistCsf: 'RS.MA-01 / RS.RP-01 (Incident Management Execution)',
    nist80053: 'IR-4 / IR-8 (Incident Handling & Testing)',
    description: 'Formalized incident response playbooks, severity classification, and call trees ensure rapid containment during breaches.'
  },
  {
    iso27001Control: 'A.6.5 (Responsibilities After Termination)',
    iso27035Phase: 'Phase 1: Preparation / Insider Threat Control',
    iso31000Clause: 'Clause 5.4.3: Risk Evaluation (Personnel Risk)',
    nistCsf: 'PR.AA-05 (User Identity Lifecycle De-provisioning)',
    nist80053: 'PS-4 / PS-5 (Personnel Termination & Transfer Access Revocation)',
    description: 'Same-day automated deprovisioning blocks former employees from retaining SSO or repository push permissions.'
  },
  {
    iso27001Control: 'A.8.8 (Management of Technical Vulnerabilities)',
    iso27035Phase: 'Phase 1: Vulnerability Detection & Patching',
    iso31000Clause: 'Clause 5.5: Risk Treatment & Vulnerability SLA',
    nistCsf: 'ID.RA-01 / PR.PS-02 (Vulnerability Management & Patching)',
    nist80053: 'RA-5 / SI-2 (Vulnerability Monitoring & Flaw Remediation)',
    description: 'Automated vulnerability scanning and strict SLA remediation schedules eliminate exploit windows for external threat actors.'
  }
];

export interface IsoScenarioSample {
  id: string;
  name: string;
  controlId: string;
  domain: string;
  inputContent: string;
}

export const SAMPLE_ISO_SCENARIOS: IsoScenarioSample[] = [
  {
    id: 'iso-scen-1',
    name: 'Missing MFA on Remote VPN Gateway (A.8.5)',
    controlId: 'A.8.5',
    domain: 'A.8 Technological Controls',
    inputContent: `[AUDIT EVALUATION DRAFT - VPN & Identity Access Management]
System: Enterprise Perimeter Cisco AnyConnect VPN Gateway (vpn.corp-internal.com)
Authentication Configuration:
- Authentication Protocol: RADIUS linked to Active Directory
- Primary Auth: Single Factor Username + Password
- MFA Status: DISABLED for contractors and legacy developer accounts due to compatibility complaints
- Active Sessions: 1,420 active concurrent connections
- Incident History: 3 unauthorized logins detected in past month originating from foreign IP ranges (45.142.214.18) using brute-forced AD credentials.`
  },
  {
    id: 'iso-scen-2',
    name: 'Unencrypted S3 Bucket Storing PII (A.8.24 & A.5.15)',
    controlId: 'A.8.24',
    domain: 'A.8 Technological Controls',
    inputContent: `[AUDIT EVIDENCE - AWS CloudTrail & Terraform IaC Audit]
Resource: arn:aws:s3:::prod-customer-pii-backups-2026
Configuration State:
- Public Read Access: Block Public Access set to FALSE
- SSE-KMS Encryption: Disabled (Objects stored in plaintext unencrypted HTTP)
- Access Logging: Disabled
- Data Classification: Strictly Confidential (Contains 450,000 customer SSNs, credit card hashes, and passport scans)
- Access Key Audit: Key AKIAIOSFODNN7EXAMPLE actively pulling GetObject calls from external TOR exit node.`
  },
  {
    id: 'iso-scen-3',
    name: 'SIEM Log Retention Below 90 Days Policy (A.8.16)',
    controlId: 'A.8.16',
    domain: 'A.8 Technological Controls',
    inputContent: `[AUDIT FINDING - SIEM Log Storage & Monitoring Review]
Platform: Splunk Enterprise / Elasticsearch Cluster
Audit Ingestion Metrics:
- Current Active Log Retention Policy: 14 days due to cloud storage cost caps
- Cold Log Archival: Not configured
- Log Source Ingestion Gaps: Domain Controller Security Event Logs 4624/4688 disabled on 40% of branch workstations
- Incident Response Impact: Unable to perform historical root-cause analysis for breach occurring 45 days ago.`
  },
  {
    id: 'iso-scen-4',
    name: 'Missing Employee Offboarding Revocation (A.6.5)',
    controlId: 'A.6.5',
    domain: 'A.6 People Controls',
    inputContent: `[AUDIT EVIDENCE - HR & IT Offboarding Alignment Sample]
Sample Size: 15 terminated employees in Q2 2026
Audit Findings:
- Active Directory Accounts: 4 accounts remained active for > 10 days post-termination
- GitHub Enterprise SSO: 3 terminated developers still possessed repository push access
- Corporate Laptop Return: 2 laptops unreturned with local BitLocker keys unverified
- Offboarding SLA Compliance: 60% failure rate against mandatory 24-hour revocation SLA.`
  }
];

export const INITIAL_NON_CONFORMITIES: NonConformityItem[] = [
  {
    id: 'NC-2026-001',
    title: 'Single-Factor RADIUS Auth on Perimeter VPN (A.8.5)',
    controlId: 'A.8.5',
    severity: 'MAJOR_NC',
    targetDate: '2026-08-30',
    owner: 'IAM Lead Engineer',
    status: 'OPEN',
    createdAt: '2026-08-01',
    details: 'Contractor VPN access lacks compulsory FIDO2/MFA authentication enforcement.'
  },
  {
    id: 'NC-2026-002',
    title: 'SIEM Active Log Retention Capped at 14 Days (A.8.16)',
    controlId: 'A.8.16',
    severity: 'MINOR_NC',
    targetDate: '2026-09-15',
    owner: 'SOC Operations Lead',
    status: 'IN_PROGRESS',
    createdAt: '2026-08-04',
    details: 'Log retention policy fails 90-day minimum active storage requirement specified in ISMS.'
  },
  {
    id: 'OFI-2026-003',
    title: 'Automated Deprovisioning SCIM Sync Delay (A.6.5)',
    controlId: 'A.6.5',
    severity: 'OFI',
    targetDate: '2026-10-01',
    owner: 'HR Systems Admin',
    status: 'VERIFIED',
    createdAt: '2026-07-20',
    details: 'Implement real-time webhook triggers between Workday HR portal and Azure AD to eliminate 4-hour batch delay.'
  }
];
