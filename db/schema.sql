DROP TABLE IF EXISTS applications CASCADE;
DROP TABLE IF EXISTS vacancies CASCADE;
DROP TABLE IF EXISTS companies CASCADE;

CREATE TABLE companies
(
    id         uuid PRIMARY KEY     DEFAULT gen_random_uuid(),
    name       text        NOT NULL UNIQUE,
    city       text        NOT NULL,
    website    text,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE vacancies
(
    id                 uuid PRIMARY KEY     DEFAULT gen_random_uuid(),
    company_id         uuid        NOT NULL REFERENCES companies (id) ON DELETE RESTRICT,
    title              text        NOT NULL,
    city               text        NOT NULL,
    employment         text        NOT NULL CHECK (employment IN ('full-time', 'part-time', 'internship')),
    salary_from        integer     NOT NULL CHECK (salary_from >= 0),
    salary_to          integer     NOT NULL CHECK (salary_to >= salary_from),
    remote             boolean     NOT NULL DEFAULT false,
    deadline           date        NOT NULL,
    applications_count integer     NOT NULL DEFAULT 0 CHECK (applications_count >= 0),
    created_at         timestamptz NOT NULL DEFAULT now(),
    updated_at         timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE applications
(
    id              uuid PRIMARY KEY     DEFAULT gen_random_uuid(),
    vacancy_id      uuid        NOT NULL REFERENCES vacancies (id) ON DELETE RESTRICT,
    candidate_name  text        NOT NULL,
    candidate_email text        NOT NULL,
    status          text        NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'reviewed', 'interview', 'accepted', 'rejected')),
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (vacancy_id, candidate_email)
);

CREATE INDEX idx_vacancies_company_id ON vacancies (company_id);
CREATE INDEX idx_applications_vacancy_id ON applications (vacancy_id);
CREATE INDEX idx_vacancies_title ON vacancies (title);
CREATE INDEX idx_vacancies_employment ON vacancies (employment);
