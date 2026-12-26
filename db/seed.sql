INSERT INTO companies (id, name, city, website)
VALUES ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'Zhangabergen Nurassyl Tech (254758)', 'Astana', 'https://qazwork.kz'),
       ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'Kaspi Tech', 'Almaty', 'https://kaspi.kz'),
       ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'Kolesa Group', 'Almaty', 'https://kolesa.group'),
       ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 'Freedom Finance Tech', 'Astana', 'https://ffin.kz'),
       ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5', 'Beeline Digital', 'Astana', 'https://beeline.kz'),
       ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6', 'EPAM Kazakhstan', 'Karaganda', 'https://epam.com');

INSERT INTO vacancies (id, company_id, title, city, employment, salary_from, salary_to, remote, deadline)
VALUES ('11111111-1111-4111-8111-111111111101', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'Junior Node.js Backend Intern',
        'Astana', 'internship', 200000, 300000, true, '2027-03-15'),
       ('11111111-1111-4111-8111-111111111102', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'Backend JavaScript Developer',
        'Almaty', 'full-time', 650000, 900000, false, '2027-04-01'),
       ('11111111-1111-4111-8111-111111111103', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'Frontend React Developer',
        'Almaty', 'full-time', 550000, 800000, true, '2027-03-25'),
       ('11111111-1111-4111-8111-111111111104', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 'QA Automation Intern',
        'Astana', 'internship', 180000, 250000, false, '2027-02-28'),
       ('11111111-1111-4111-8111-111111111105', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5',
        'Part-Time Technical Support Specialist', 'Astana', 'part-time', 150000, 220000, true, '2027-03-10'),
       ('11111111-1111-4111-8111-111111111106', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'Data Analyst Intern', 'Almaty',
        'internship', 220000, 320000, false, '2027-04-20'),
       ('11111111-1111-4111-8111-111111111107', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6', 'DevOps Engineer', 'Karaganda',
        'full-time', 750000, 1100000, true, '2027-05-01'),
       ('11111111-1111-4111-8111-111111111108', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'Part-Time UI/UX Designer',
        'Astana', 'part-time', 240000, 360000, true, '2027-04-10'),
       ('11111111-1111-4111-8111-111111111109', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'PostgreSQL Database Engineer',
        'Almaty', 'full-time', 700000, 950000, false, '2027-05-15'),
       ('11111111-1111-4111-8111-111111111110', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 'Mobile Flutter Intern',
        'Astana', 'internship', 190000, 270000, true, '2027-06-01');

INSERT INTO applications (id, vacancy_id, candidate_name, candidate_email, status)
VALUES ('22222222-2222-4222-8222-222222222201', '11111111-1111-4111-8111-111111111101', 'Aibek Nurlanov',
        'aibek@example.com', 'interview'),
       ('22222222-2222-4222-8222-222222222202', '11111111-1111-4111-8111-111111111102', 'Dana Serikova',
        'dana@example.com', 'applied'),
       ('22222222-2222-4222-8222-222222222203', '11111111-1111-4111-8111-111111111102', 'Timur Kassymov',
        'timur@example.com', 'reviewed'),
       ('22222222-2222-4222-8222-222222222204', '11111111-1111-4111-8111-111111111103', 'Madina Alimova',
        'madina@example.com', 'accepted'),
       ('22222222-2222-4222-8222-222222222205', '11111111-1111-4111-8111-111111111104', 'Arman Bekov',
        'arman@example.com', 'applied'),
       ('22222222-2222-4222-8222-222222222206', '11111111-1111-4111-8111-111111111101', 'Amina Tolegen',
        'amina@example.com', 'reviewed');

UPDATE vacancies v
SET applications_count = (SELECT COUNT(*) ::int
                          FROM applications a
                          WHERE a.vacancy_id = v.id);
