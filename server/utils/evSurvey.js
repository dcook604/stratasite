// EV charging survey definition, shared by the public page, the API and the admin results view.
// type: 'one' = single choice, 'many' = multiple choice, 'text' = free text.

const NONE_ACCEPTED = 'None of these';
const noEvPlanned = (a) => a.hasEv === 'No' && a.expectEv === 'Never';
const driver = (a) => !noEvPlanned(a);

export const EV_SURVEY_SECTIONS = [
  {
    title: 'About you',
    questions: [
      { id: 'respondentType', type: 'one', required: true, label: 'You are', options: ['Owner living here', 'Owner renting out the unit', 'Tenant'] },
      { id: 'stallCount', type: 'one', required: true, label: 'Parking stalls you use', options: ['None', 'One', 'Two or more'] },
      { id: 'stallNumbers', type: 'text', maxLength: 60, label: 'Stall number(s)', showIf: (a) => a.stallCount !== 'None' },
    ],
  },
  {
    title: 'Your interest in EV charging',
    questions: [
      { id: 'hasEv', type: 'one', required: true, label: 'Do you have an EV or plug-in hybrid?', options: ['Fully electric', 'Plug-in hybrid', 'No'] },
      { id: 'expectEv', type: 'one', label: 'When do you expect to get one?', options: ['Within 1 year', '1–2 years', '3–5 years', 'More than 5 years', 'Never', 'Not sure'], showIf: (a) => a.hasEv === 'No' },
      { id: 'wantCharging', type: 'one', required: true, label: 'Do you want EV charging available in our building?', options: ['Yes, I need it now', 'Yes, for the future', 'Neutral', 'No'] },
      { id: 'lackDelayed', type: 'one', label: 'Has the lack of charging stopped or delayed you from getting an EV?', options: ['Yes', 'No', 'Not applicable'] },
    ],
  },
  {
    title: 'Your charging habits',
    questions: [
      { id: 'chargeWhere', type: 'many', label: 'Where do you charge now, or expect to?', options: ['In our parkade', 'At work', 'Public chargers', 'Elsewhere', 'I expect to rely on home charging'], showIf: driver },
      { id: 'dailyDistance', type: 'one', label: 'How far do you drive on a typical day?', options: ['Under 30 km', '30–60 km', '61–100 km', 'Over 100 km'], showIf: driver },
      { id: 'chargeFrequency', type: 'one', label: 'How often would you charge at home?', options: ['Daily', '2–3 times a week', 'Once a week', 'Rarely'], showIf: driver },
      { id: 'plugInTimes', type: 'many', label: 'When would you usually plug in?', options: ['6 am–12 pm', '12–4 pm', '4–9 pm', '9 pm–6 am'], showIf: driver },
      { id: 'parkedDuration', type: 'one', label: 'How long is your car usually parked here when you charge?', options: ['Under 2 hours', '2–5 hours', '6–10 hours', 'Over 10 hours'], showIf: driver },
    ],
  },
  {
    title: 'Charging options',
    intro: 'Level 1 is an ordinary wall outlet and adds roughly 5–8 km of range per hour. Level 2 is a dedicated 240 V or 208 V charger and adds roughly 20–40 km per hour. Actual speed depends on the car and the setup.',
    questions: [
      { id: 'acceptableOptions', type: 'many', exclusive: NONE_ACCEPTED, label: 'Which options would you accept?', options: ['A Level 2 charger at my own stall', 'Every stall wired as "EV ready", with each owner adding a charger when needed', 'Shared Level 2 chargers that residents take turns using', 'A basic Level 1 outlet at my stall', NONE_ACCEPTED] },
      { id: 'preferredOption', type: 'one', label: 'Which one do you prefer?', options: (a) => (a.acceptableOptions || []).filter((o) => o !== NONE_ACCEPTED), showIf: (a) => (a.acceptableOptions || []).filter((o) => o !== NONE_ACCEPTED).length > 1 },
      { id: 'loadManagement', type: 'one', label: 'A load management system shares power between cars, so charging can slow down at busy times while still finishing overnight. Is that acceptable?', options: ['Yes', 'Yes, if my car is full by morning', 'No', 'Not sure'] },
      { id: 'sharedRules', type: 'many', exclusive: 'I would not use shared chargers', label: 'If chargers are shared, which rules would you accept?', options: ['Booking a time', 'A time limit per session', 'A fee for staying plugged in after charging', 'I would not use shared chargers'] },
    ],
  },
  {
    title: 'Costs and funding',
    intro: 'Typical BC costs before rebates: wiring a whole building as "EV ready" has averaged about $1,400 per stall, and a charger is about $1,500–$2,000. Adding stalls a few at a time has averaged about $3,000 per stall for wiring, plus the charger. Rebates may cover part of this while funding lasts. These are not quotes for Spectrum 4, and our costs could be higher or lower.',
    questions: [
      { id: 'whoPays', type: 'one', label: "Who should pay to upgrade the building's electrical system and wiring?", options: ['All owners', 'Only owners who use charging', 'A mix: all owners pay for shared wiring, users pay for chargers', 'Not sure'] },
      { id: 'maxWiring', type: 'one', label: 'The most you would pay, one time, for building wiring that serves your stall', options: ['$0', 'Up to $1,000', '$1,001–$2,000', '$2,001–$3,500', 'Over $3,500', 'Not sure'] },
      { id: 'maxCharger', type: 'one', label: 'The most you would pay, one time, for your own charger and its installation', options: ['$0', 'Up to $1,500', '$1,501–$2,000', '$2,001–$3,000', 'Over $3,000', 'Not applicable'] },
      { id: 'fundingMethods', type: 'many', exclusive: 'None', label: 'If all owners share the cost, which funding would you support?', options: ['Contingency reserve fund', 'Special levy', 'Higher strata fees over several years', 'Financing repaid by users', 'None'] },
      { id: 'payElectricity', type: 'one', label: 'Would you pay for the electricity you use, plus a reasonable administration fee?', options: ['Yes, billed by usage', 'Yes, as a flat monthly fee', 'No', 'Not applicable'] },
    ],
  },
  {
    title: 'Other electrical needs and comments',
    questions: [
      { id: 'otherLoads', type: 'many', exclusive: 'None', label: 'Do you have, or plan to add, any of these?', options: ['Heat pump or air conditioning', 'E-bike or scooter charging', 'Other large electrical load', 'None'] },
      { id: 'otherLoadDetail', type: 'text', maxLength: 200, label: 'Describe the other electrical load', showIf: (a) => (a.otherLoads || []).includes('Other large electrical load') },
      { id: 'concerns', type: 'many', exclusive: 'None', label: 'What concerns do you have?', options: ['Cost', 'Fire safety', 'Building electrical capacity', 'Fairness to non-EV owners', 'Access to chargers', 'Other', 'None'] },
      { id: 'otherConcernDetail', type: 'text', maxLength: 200, label: 'Describe your other concern', showIf: (a) => (a.concerns || []).includes('Other') },
      { id: 'comments', type: 'text', multiline: true, maxLength: 2000, label: 'Anything else council should know?' },
      { id: 'volunteer', type: 'one', label: 'Would you volunteer on an EV charging working group?', options: ['Yes', 'No'] },
    ],
  },
];

export const EV_SURVEY_QUESTIONS = EV_SURVEY_SECTIONS.flatMap((s) => s.questions);

export const isVisible = (question, answers) => !question.showIf || question.showIf(answers);
export const optionsFor = (question, answers) =>
  typeof question.options === 'function' ? question.options(answers) : question.options;

// Keeps only visible questions with valid values. Returns { answers } or { error }.
export function cleanAnswers(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Missing survey answers' };
  const answers = {};
  // Questions are ordered so that showIf only depends on earlier, already-cleaned answers
  for (const q of EV_SURVEY_QUESTIONS) {
    if (!isVisible(q, answers)) continue;
    const value = input[q.id];
    const empty = value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0);
    if (empty) {
      if (q.required) return { error: `Please answer: ${q.label}`, field: q.id };
      continue;
    }
    const invalid = { error: `Invalid answer for: ${q.label}`, field: q.id };
    if (q.type === 'text') {
      if (typeof value !== 'string' || value.trim().length > q.maxLength) return invalid;
      if (value.trim()) answers[q.id] = value.trim();
    } else if (q.type === 'one') {
      if (!optionsFor(q, answers).includes(value)) return invalid;
      answers[q.id] = value;
    } else {
      if (!Array.isArray(value) || !value.every((v) => optionsFor(q, answers).includes(v))) return invalid;
      const unique = [...new Set(value)];
      if (q.exclusive && unique.includes(q.exclusive) && unique.length > 1) return invalid;
      answers[q.id] = unique;
    }
  }
  return { answers };
}
