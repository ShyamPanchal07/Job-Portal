-- ============================================
-- Job Portal Database - MySQL
-- Import via phpMyAdmin or: mysql -u root < job_portal.sql
-- ============================================

CREATE DATABASE IF NOT EXISTS job_portal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE job_portal;

-- ----------------------------
-- Admin accounts
-- ----------------------------
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS jobs;
DROP TABLE IF EXISTS companies;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS branches;
DROP TABLE IF EXISTS admins;

-- ----------------------------
-- Branches / Departments (source of truth for dropdowns)
-- ----------------------------
CREATE TABLE branches (
    branch_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO branches (name) VALUES
('Information Technology'),
('Computer Engineering'),
('Civil Engineering'),
('Mechanical Engineering'),
('Electrical Engineering'),
('Chemical Engineering'),
('EC Engineering');

CREATE TABLE admins (
    admin_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(80) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Password for default admin is: admin123
INSERT INTO admins (username, password_hash) VALUES
('admin', '$2y$10$rvcxTfxqiwQUM0JKELSjDe8xueAsb.SLxoehpn/R2MB.LWARb6KzO');

-- ----------------------------
-- Registered job seekers
-- ----------------------------
CREATE TABLE users (
    user_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    mobile VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    department VARCHAR(120) NOT NULL,
    resume_path VARCHAR(512) DEFAULT NULL COMMENT 'Resume from registration',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------
-- Employers / company profiles
-- ----------------------------
CREATE TABLE companies (
    company_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    logo_path VARCHAR(512) NOT NULL,
    banner_path VARCHAR(512) NOT NULL,
    location VARCHAR(200) NOT NULL,
    short_description VARCHAR(500) NOT NULL,
    full_description TEXT NOT NULL,
    work_culture TEXT NOT NULL,
    salary_packages TEXT NOT NULL,
    gallery_paths TEXT NOT NULL COMMENT 'Comma-separated image paths',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ----------------------------
-- Job openings
-- ----------------------------
CREATE TABLE jobs (
    job_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    company_id INT UNSIGNED NOT NULL,
    job_role VARCHAR(200) NOT NULL,
    job_type VARCHAR(40) NOT NULL DEFAULT 'Full Time' COMMENT 'Full Time, Part Time, Internship, Training, Remote, Fresher, Freelance, Temporary',
    salary VARCHAR(120) NOT NULL,
    department VARCHAR(120) NOT NULL,
    short_description VARCHAR(500) NOT NULL,
    full_description TEXT,
    FOREIGN KEY (company_id) REFERENCES companies(company_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------
-- Applications (apply flow + downloads)
-- ----------------------------
CREATE TABLE applications (
    application_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED DEFAULT NULL,
    job_id INT UNSIGNED NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    department VARCHAR(120) NOT NULL,
    skills TEXT NOT NULL,
    resume_path VARCHAR(512) NOT NULL,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL,
    FOREIGN KEY (job_id) REFERENCES jobs(job_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- Sample companies (10 as requested)
-- Paths are relative to /job-portal/
-- ============================================
INSERT INTO companies (name, logo_path, banner_path, location, short_description, full_description, work_culture, salary_packages, gallery_paths) VALUES
('TCS', 'images/logos/tcs.svg', 'images/banners/banner-01.svg', 'Mumbai, India',
'Global IT services and consulting leader shaping digital transformations.',
'Tata Consultancy Services partners with enterprises worldwide across banking, retail, telecom, and more. Collaborate with cross-functional Agile teams delivering cloud-native solutions and resilient platforms.',
'Inclusive teams, mentorship programs, wellness initiatives, hybrid flexibility, hackathons quarterly.',
'Fresher: 3.5–4.6 LPA | Experienced: best-in-tier hikes + RSU equivalents for senior roles.',
'images/gallery/slide-a.png,images/gallery/slide-b.png,images/gallery/slide-c.png'),

('Infosys', 'images/logos/infosys.svg', 'images/banners/banner-02.svg', 'Bengaluru, India',
'Next-gen digital consulting with strong learning ecosystems.',
'Infosys provides design thinking-led engineering, cybersecurity, automation, and enterprise modernization for Fortune 500 customers.',
'Town halls with leadership, campuses with sports facilities, global rotation programs.',
'Fresher: 3.3–5.0 LPA | Specialist track with skill premiums.',
'images/gallery/slide-a.png,images/gallery/slide-d.png'),

('Wipro', 'images/logos/wipro.svg', 'images/banners/banner-03.svg', 'Bengaluru, India',
'Engineering the future across cloud, cybersecurity, AI.',
'Wipro engages in large-scale modernization programs emphasizing sustainability and responsible AI.',
'Mentorship coffee chats, CSR volunteering, agile guild communities.',
'Fresher: 3.2–4.5 LPA | Cloud certifications reimbursed.',
'images/gallery/slide-b.png,images/gallery/slide-c.png'),

('Google', 'images/logos/google.svg', 'images/banners/banner-04.svg', 'Mountain View, USA',
'Innovation-first culture building products billions use daily.',
'Google teams work on Search, Workspace, Ads infrastructure, Pixel, Maps and more with unmatched scale challenges.',
'20% project time, TGIF culture, world-class cafeterias, onsite wellness.',
'Industry-leading compensation + equity + generous benefits.',
'images/gallery/slide-a.png,images/gallery/slide-b.png,images/gallery/slide-d.png'),

('Microsoft', 'images/logos/microsoft.svg', 'images/banners/banner-05.svg', 'Redmond, USA',
'Cloud and productivity leader pushing Azure and Copilot forward.',
'Microsoft builds platforms that empower every person and organization on the planet to achieve more.',
'Growth mindset training, employee resource groups, hybrid smart offices.',
'High base + bonus + stock awards; strong international mobility.',
'images/gallery/slide-c.png,images/gallery/slide-d.png'),

('Reliance', 'images/logos/reliance.svg', 'images/banners/banner-06.svg', 'Mumbai, India',
'Conglomerate across digital, retail, energy, and telecom.',
'Reliance Jio and digital platforms offer scale engineering for India''s connected future.',
'Fast-paced execution, merit-led growth, large campus facilities.',
'Competitive packages with performance incentives.',
'images/gallery/slide-a.png,images/gallery/slide-c.png'),

('Tata Motors', 'images/logos/tata-motors.svg', 'images/banners/banner-07.svg', 'Pune, India',
'Global automotive leader in EV and commercial vehicles.',
'Engineering robust vehicle platforms, connected car cloud, and manufacturing digitization.',
'Safety-first shop floors, skill academies, innovation garages.',
'Engineering bands with shopfloor allowances; leadership development.',
'images/gallery/slide-b.png,images/gallery/slide-d.png'),

('IBM', 'images/logos/ibm.svg', 'images/banners/banner-08.svg', 'Armonk, USA',
'Hybrid cloud and AI for regulated industries.',
'IBM consulting and software teams deliver Red Hat OpenShift, watsonx, and mainframe modernization.',
'Continuous learning badges, flexible work, patent recognition programs.',
'Strong benefits with global salary benchmarking.',
'images/gallery/slide-a.png,images/gallery/slide-b.png'),

('L&T', 'images/logos/lt.svg', 'images/banners/banner-09.svg', 'Mumbai, India',
'EPC and technology conglomerate building national infrastructure.',
'Projects span smart cities, defense systems, heavy engineering, and IT services arm LTIMindtree partnerships.',
'Disciplined project culture, site safety leadership programs.',
'Graduate engineer training scheme with defined career ladders.',
'images/gallery/slide-c.png,images/gallery/slide-d.png'),

('Adani', 'images/logos/adani.svg', 'images/banners/banner-10.svg', 'Ahmedabad, India',
'Ports, logistics, energy, and green hydrogen at scale.',
'Technology teams digitize freight corridors, renewables telemetry, airport operations analytics.',
'Sprint-based delivery, KPI transparency, entrepreneurship encouraged.',
'Competitive compensation aligned with infrastructure sector.',
'images/gallery/slide-a.png,images/gallery/slide-d.png');

-- Additional sector companies (Civil / Mechanical / Electrical / Chemical)
INSERT INTO companies (name, logo_path, banner_path, location, short_description, full_description, work_culture, salary_packages, gallery_paths) VALUES
('Larsen & Toubro (Civil)', 'images/logos/lt-civil.svg', 'images/banners/banner-09.svg', 'Mumbai, India',
'Mega infrastructure delivery across metro, bridges, and smart cities.',
'Civil engineering projects across transportation, water, and industrial infrastructure with modern BIM coordination and strict safety standards.',
'Site-first safety culture, strong mentorship, structured training for graduate engineers.',
'Graduate: 4.5–7.5 LPA | Site allowances + project bonuses.',
'images/gallery/slide-b.png,images/gallery/slide-c.png,images/gallery/slide-d.png'),
('Shapoorji Pallonji', 'images/logos/sp.svg', 'images/banners/banner-06.svg', 'Pune, India',
'Construction and real estate projects with large-scale execution.',
'End-to-end EPC delivery with planning, quantity surveying, and site execution roles for civil graduates.',
'Ownership culture, cross-project mobility, training programs.',
'Graduate: 4.0–6.8 LPA | Performance incentives.',
'images/gallery/slide-a.png,images/gallery/slide-c.png,images/gallery/slide-d.png'),
('DLF', 'images/logos/dlf.svg', 'images/banners/banner-02.svg', 'Gurugram, India',
'Real estate development focused on quality delivery and planning.',
'Work on planning, site coordination, vendor management and civil QA/QC across premium developments.',
'Customer-first culture, structured project reviews.',
'Graduate: 4.2–6.2 LPA | Benefits as per band.',
'images/gallery/slide-b.png,images/gallery/slide-d.png,images/gallery/slide-c.png'),

('Mahindra', 'images/logos/mahindra.svg', 'images/banners/banner-07.svg', 'Pune, India',
'Automotive and farm equipment engineering with strong R&D.',
'Mechanical engineering roles in design, NVH testing, manufacturing processes and quality engineering.',
'Innovation labs, certification support, hands-on mentorship.',
'Graduate: 4.8–7.2 LPA | Plant benefits + incentives.',
'images/gallery/slide-a.png,images/gallery/slide-b.png,images/gallery/slide-c.png'),
('Bosch', 'images/logos/bosch.svg', 'images/banners/banner-05.svg', 'Bengaluru, India',
'Global engineering for automotive and industrial technologies.',
'Mechanical roles in product validation, tooling, manufacturing engineering and embedded mechatronics collaboration.',
'High learning culture, global exposure programs.',
'Graduate: 5.5–9.0 LPA | Skill-based increments.',
'images/gallery/slide-c.png,images/gallery/slide-d.png,images/gallery/slide-b.png'),

('Siemens', 'images/logos/siemens.svg', 'images/banners/banner-08.svg', 'Mumbai, India',
'Electrical engineering across power systems, automation, and rail.',
'Electrical roles in protection systems, automation panels, testing and commissioning, and PLC integrations.',
'Process excellence, safety and standards driven.',
'Graduate: 5.0–8.5 LPA | Certifications sponsored.',
'images/gallery/slide-a.png,images/gallery/slide-d.png,images/gallery/slide-b.png'),
('ABB', 'images/logos/abb.svg', 'images/banners/banner-03.svg', 'Bengaluru, India',
'Electrification and industrial automation at scale.',
'Work on drives, switchgear, industrial automation, and field service engineering for electrical graduates.',
'Customer impact culture with strong technical ladders.',
'Graduate: 5.2–8.0 LPA | Field allowances.',
'images/gallery/slide-b.png,images/gallery/slide-c.png,images/gallery/slide-a.png'),
('Schneider Electric', 'images/logos/schneider.svg', 'images/banners/banner-01.svg', 'Gurugram, India',
'Energy management and automation — sustainable electrification.',
'Electrical roles in energy automation, product engineering, and technical support for smart buildings.',
'Sustainability-first, inclusive teams.',
'Graduate: 5.0–8.2 LPA | Benefits + learning budget.',
'images/gallery/slide-d.png,images/gallery/slide-c.png,images/gallery/slide-b.png'),

('Reliance Chemical', 'images/logos/reliance-chem.svg', 'images/banners/banner-06.svg', 'Jamnagar, India',
'Chemical operations and process engineering in large refineries.',
'Chemical engineering roles in process optimization, safety, and plant performance analytics.',
'Safety and process discipline, high-impact operations.',
'Graduate: 5.0–9.0 LPA | Plant benefits + bonuses.',
'images/gallery/slide-a.png,images/gallery/slide-c.png,images/gallery/slide-d.png'),
('GNFC', 'images/logos/gnfc.svg', 'images/banners/banner-04.svg', 'Bharuch, India',
'Fertilizers and chemicals manufacturing with process excellence.',
'Chemical roles in production, quality, EHS compliance and process control.',
'Strong compliance culture, structured career paths.',
'Graduate: 4.5–7.5 LPA | Allowances.',
'images/gallery/slide-b.png,images/gallery/slide-d.png,images/gallery/slide-a.png'),
('Tata Chemicals', 'images/logos/tata-chem.svg', 'images/banners/banner-10.svg', 'Mumbai, India',
'Chemicals and consumer products with modern manufacturing.',
'Chemical engineering roles across operations, quality systems and plant reliability.',
'Quality-first culture, training-driven growth.',
'Graduate: 4.8–8.0 LPA | Benefits as per band.',
'images/gallery/slide-c.png,images/gallery/slide-a.png,images/gallery/slide-b.png');

-- Sample jobs (multiple per company) with job types for category filters
INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description) VALUES
(1, 'Associate Software Engineer', 'Full Time', '4.2 LPA', 'Computer Engineering', 'Build scalable microservices for enterprise clients.', 'Java/Spring Boot, PostgreSQL, CI/CD pipelines, client workshops.'),
(1, 'Data Analyst Trainee', 'Training', '3.9 LPA', 'Information Technology', 'Deliver dashboards and KPI tracking for telecom programs.', 'SQL, Python, visualization tools.'),
(2, 'Digital Consultant', 'Full Time', '5.0 LPA', 'Computer Engineering', 'Drive automation roadmaps across banking workloads.', 'RPA discovery, stakeholder workshops.'),
(3, 'Cloud Engineer', 'Remote', '4.8 LPA', 'Information Technology', 'Migrate workloads to hyperscaler landing zones.', 'Terraform, Kubernetes, FinOps tagging.'),
(4, 'Product Engineer II', 'Full Time', '$160k-$210k USD', 'Computer Engineering', 'Feature development for Workspace collaboration.', 'TypeScript/React, Kotlin services.'),
(5, 'Azure Platform Engineer', 'Full Time', '$145k-$185k USD', 'Information Technology', 'Reliability engineering for hyperscale workloads.', 'C#, ARM templates, telemetry.'),
(6, 'Digital Platform Engineer', 'Full Time', '9.5 LPA', 'Computer Engineering', 'API platforms for telecom digital stack.', 'Node.js, event-driven integrations.'),
(7, 'Embedded Software Engineer', 'Fresher', '6.8 LPA', 'Electrical Engineering', 'Firmware for EV controllers and telemetry.', 'C/C++, AUTOSAR awareness.'),
(8, 'Mainframe Modernization Consultant', 'Part Time', '$120k-$150k USD', 'Information Technology', 'COBOL to cloud migration programs.', 'Z/OS, modernization patterns.'),
(9, 'Structural Design Engineer', 'Internship', '7.5 LPA', 'Civil Engineering', 'Design validation for infra megaprojects.', 'STAAD, BIM coordination.'),
(10, 'Industrial IoT Analyst', 'Training', '8.5 LPA', 'EC Engineering', 'Sensor analytics across logistics hubs.', 'Time-series data, Grafana.');

-- Sector jobs using company name lookup (no dependency on auto-increment IDs)
INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Site Civil Engineer', 'Full Time', '6.2 LPA', 'Civil Engineering',
       'Site execution, QA/QC, BOQ tracking and contractor coordination.',
       'Civil execution role with site safety, measurement books, QA/QC documentation.'
FROM companies WHERE name = 'Larsen & Toubro (Civil)' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Quantity Surveyor (Civil)', 'Full Time', '5.6 LPA', 'Civil Engineering',
       'BOQ, billing, vendor reconciliation and estimation.',
       'QS role supporting site billing, rate analysis, and contractor reconciliation.'
FROM companies WHERE name = 'Shapoorji Pallonji' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Construction Planning Intern', 'Internship', '20k/month', 'Civil Engineering',
       'Planning, scheduling, and progress reporting.',
       'Assist project planning team with scheduling and progress dashboards.'
FROM companies WHERE name = 'DLF' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Mechanical Design Engineer', 'Full Time', '7.2 LPA', 'Mechanical Engineering',
       'Design parts, drawings, GD&T, and validation support.',
       'Mechanical design role using CAD, drawings, tolerance stack-up and prototype iterations.'
FROM companies WHERE name = 'Mahindra' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Manufacturing Engineer (Mechanical)', 'Training', '6.4 LPA', 'Mechanical Engineering',
       'Process planning, tooling, cycle time improvements.',
       'Manufacturing engineering training program focusing on lean, tooling and line balancing.'
FROM companies WHERE name = 'Bosch' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Electrical Commissioning Engineer', 'Full Time', '7.0 LPA', 'Electrical Engineering',
       'Testing, commissioning, and site integration of electrical panels.',
       'Commissioning role for panels, drives, and protection systems with documentation.'
FROM companies WHERE name = 'Siemens' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Automation Engineer (Electrical)', 'Full Time', '7.8 LPA', 'Electrical Engineering',
       'PLC/SCADA support and field integration.',
       'Automation engineering in industrial environments; PLC/SCADA support and commissioning.'
FROM companies WHERE name = 'ABB' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Energy Analyst (Electrical)', 'Remote', '6.8 LPA', 'Electrical Engineering',
       'Energy dashboards, audit reporting, and optimization recommendations.',
       'Remote role analyzing energy data, preparing audit reports, and optimization plans.'
FROM companies WHERE name = 'Schneider Electric' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Process Engineer (Chemical)', 'Full Time', '8.5 LPA', 'Chemical Engineering',
       'Process optimization, safety checks, and plant KPIs.',
       'Chemical process engineer role in operations; optimization, safety, KPIs.'
FROM companies WHERE name = 'Reliance Chemical' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'EHS Trainee (Chemical)', 'Training', '6.2 LPA', 'Chemical Engineering',
       'EHS compliance and safety program execution.',
       'Training role supporting EHS compliance, documentation and site audits.'
FROM companies WHERE name = 'GNFC' LIMIT 1;

INSERT INTO jobs (company_id, job_role, job_type, salary, department, short_description, full_description)
SELECT company_id, 'Quality Engineer (Chemical)', 'Part Time', '5.5 LPA', 'Chemical Engineering',
       'Quality systems and lab coordination.',
       'Quality role focusing on ISO documentation, lab testing coordination and CAPA.'
FROM companies WHERE name = 'Tata Chemicals' LIMIT 1;
