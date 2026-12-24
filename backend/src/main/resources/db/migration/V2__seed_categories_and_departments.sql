-- Seed core Roles, Municipal Departments, and Civic Issue Categories

INSERT INTO roles (id, name, description) VALUES
(1, 'CITIZEN', 'Neighborhood Resident & Issue Reporter'),
(2, 'ADMIN', 'Municipal Operations Administrator');

INSERT INTO departments (id, code, name, description, contact_email, sla_hours, active) VALUES
(1, 'ROADS', 'Roads and Transportation', 'Pothole repair, road resurfacing, medians, signage, and traffic signal civil works.', 'roads@civicconnect.gov.demo', 48, TRUE),
(2, 'LIGHTING', 'Electricity and Streetlights', 'Streetlight poles, LED luminaires, feeder boxes, and electrical outage restoration.', 'lighting@civicconnect.gov.demo', 24, TRUE),
(3, 'WATER', 'Water Supply', 'Mainline water leaks, broken distribution valves, pressure faults, and hydrant maintenance.', 'water@civicconnect.gov.demo', 18, TRUE),
(4, 'SANITATION', 'Sanitation and Waste Management', 'Overflowing community bins, solid waste pickup, and public hygiene clearance.', 'sanitation@civicconnect.gov.demo', 24, TRUE),
(5, 'DRAINAGE', 'Drainage and Sewage', 'Stormwater drains, blocked culverts, manhole covers, and sewer overflow response.', 'drainage@civicconnect.gov.demo', 24, TRUE),
(6, 'INFRA', 'Public Infrastructure', 'Parks, benches, sidewalks, fallen trees, and municipal public property upkeep.', 'infra@civicconnect.gov.demo', 72, TRUE);

INSERT INTO issue_categories (id, slug, name, description, icon_key, color_hex, default_department_id, active) VALUES
(1, 'roads-potholes', 'Roads and potholes', 'Potholes, broken asphalt, uneven crossings, and road damage.', 'road', '#EA580C', 1, TRUE),
(2, 'streetlights', 'Streetlights', 'Non-working streetlights, flickering lamps, and exposed wiring.', 'lightbulb', '#D97706', 2, TRUE),
(3, 'water-leakage', 'Water supply and leakage', 'Burst water pipes, leaking meters, and supply contamination.', 'droplets', '#0284C7', 3, TRUE),
(4, 'garbage-sanitation', 'Garbage and sanitation', 'Overflowing bins, illegal dumping, and missed waste collection.', 'trash', '#65A30D', 4, TRUE),
(5, 'drainage-sewage', 'Drainage and sewage', 'Blocked storm drains, sewage backup, and open manholes.', 'waves', '#7C3AED', 5, TRUE),
(6, 'traffic-signals', 'Traffic and signals', 'Malfunctioning traffic lights, faded zebra crossings, and hazard signs.', 'traffic', '#DC2626', 1, TRUE),
(7, 'public-infrastructure', 'Public infrastructure', 'Damaged benches, footpaths, park utilities, and fallen trees.', 'building', '#0D9488', 6, TRUE),
(8, 'other', 'Other', 'Neighborhood civic utilities or safety hazards not listed above.', 'alert', '#475569', 6, TRUE);
