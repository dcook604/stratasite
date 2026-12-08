-- CreateTable
CREATE TABLE "ev_survey_responses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "submission_id" TEXT NOT NULL,
    "unit_number" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "answers" TEXT NOT NULL,
    "consent_accepted_at" DATETIME NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "ev_survey_responses_submission_id_key" ON "ev_survey_responses"("submission_id");

-- CreateIndex
CREATE UNIQUE INDEX "ev_survey_responses_unit_number_email_key" ON "ev_survey_responses"("unit_number", "email");

